"use client";

/**
 * useJoinGame hook for Next.js frontend.
 *
 * Flow:
 * 1. GET /api/v1/players/:wallet/nonce   → obtain server-provided nonce.
 * 2. Sign an EIP‑4361 (SIWE) message with that nonce.
 * 3. POST /api/v1/auth/verify { message, signature } → bearer token.
 * 4. POST /api/v1/matchmaking { game_type } with Authorization header.
 * 5. If the response indicates a match already exists (matched:true or vs_cpu)
 *    → return immediately.
 * 6. Else subscribe to MatchmakingChannel until a matched event arrives,
 *    or until a 90 s timeout. If Action Cable is unavailable (rejected,
 *    disconnected, or not confirmed in time), poll
 *    GET /api/v1/game_sessions/:id instead. Cable and polling never run together.
 *
 * Returns an object:
 * { joinGame(), isLoading, isWaiting, error, token, match }
 */

import { useState, useCallback, useEffect, useRef } from "react";
import { waitForCableMatch } from '../utils/matchmaking';
import { useWallet } from "../context/WalletContext";
import { useTranslations } from "../components/LanguageContext";
import { getAddress, verifyMessage } from "ethers";
import { GAME_API_BASE, fetchGameApi, readJson, fetchSimulatedToken } from "../utils/gameApi";
import { isSimulation } from "../utils/simulation";
import { useSimulation } from "../context/SimulationContext";

const GAME_TYPE = "logic";
const POLL_INTERVAL_MS = 2000;
const MAX_WAIT_ATTEMPTS = 45; // ~90 seconds
const CANCELLED_MESSAGE = "Matchmaking cancelled";
// Session statuses that end matchmaking without a match.
const TERMINAL_SESSION_STATUSES = new Set(["expired", "cancelled"]);

/** Builds an EIP‑4361 (SIWE) plain‑text message. */
function buildSiweMessage({ domain, address, uri, chainId, nonce, issuedAt }) {
  return [
    `${domain} wants you to sign in with your Ethereum account:`,
    address,
    "",
    "Sign in with Ethereum",
    "",
    `URI: ${uri}`,
    `Version: 1`,
    `Chain ID: ${chainId}`,
    `Nonce: ${nonce}`,
    `Issued At: ${issuedAt}`,
  ].join("\n");
}

/** Fetches the server‑issued nonce for a wallet. */
async function fetchServerNonce(walletAddress, t) {
  const res = await fetchGameApi(
    `/api/v1/players/${walletAddress.toLowerCase()}/nonce`,
    undefined,
    t("game.errors.serviceUnavailable")
  );
  if (!res.ok) {
    throw new Error(t("game.errors.signInStart"));
  }
  const data = await readJson(res, t("game.errors.signInStart"));
  if (!data.nonce) {
    throw new Error(t("game.errors.signInStart"));
  }
  return data.nonce;
}

/** Waits `ms`, rejecting early if the signal aborts. */
function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer);
      reject(new Error(CANCELLED_MESSAGE));
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

/**
 * Fallback used only when Action Cable is unavailable. Polls the session until
 * it leaves "waiting". Stops on expiry/cancel, abort, or the attempt limit.
 * Resolves to the same shape as the Cable path: { session_id, vs_cpu, matched: true }.
 */
async function waitForMatch({ sessionId, bearerToken, signal, t }) {
  for (let attempt = 0; attempt < MAX_WAIT_ATTEMPTS; attempt += 1) {
    if (signal.aborted) throw new Error(CANCELLED_MESSAGE);
    let res;
    try {
      // Polls must run one after another, so each awaits the previous one.
      // eslint-disable-next-line no-await-in-loop
      res = await fetchGameApi(`/api/v1/game_sessions/${sessionId}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${bearerToken}`,
        },
        signal,
      }, t("game.errors.serviceUnavailable"));
    } catch (error) {
      if (signal.aborted) throw new Error(CANCELLED_MESSAGE);
      throw error;
    }
    if (!res.ok) {
      throw new Error(t("game.errors.matchStatus"));
    }
    // eslint-disable-next-line no-await-in-loop
    const data = await readJson(res, t("game.errors.matchStatus"));
    if (signal.aborted) throw new Error(CANCELLED_MESSAGE);
    if (TERMINAL_SESSION_STATUSES.has(data.status)) {
      throw new Error(t("game.errors.opponentTimeout"));
    }
    // The GET response reports the session status; "waiting" means no opponent yet.
    if (data.status && data.status !== "waiting") {
      return { session_id: data.id ?? sessionId, vs_cpu: Boolean(data.is_vs_cpu), matched: true };
    }
    // eslint-disable-next-line no-await-in-loop
    await sleep(POLL_INTERVAL_MS, signal);
  }
  throw new Error(t("game.errors.opponentTimeout"));
}

/**
 * Waits for an opponent over Action Cable. Falls back to polling only when
 * Cable reports itself unavailable. Timeout and cancel errors propagate.
 */
async function waitForOpponent({ matchData, bearerToken, signal, t }) {
  try {
    return await waitForCableMatch({
      apiUrl: GAME_API_BASE,
      token: matchData.matchmaking_token,
      authToken: bearerToken,
      signal,
      timeoutMessage: t("game.errors.opponentTimeout"),
      failureMessage: t("game.errors.matchmaking"),
    });
  } catch (error) {
    // CABLE_UNAVAILABLE is set by waitForCableMatch (matchmaking.js).
    if (error?.code !== "CABLE_UNAVAILABLE") throw error;
  }
  if (!matchData.session_id) throw new Error(t("game.errors.matchmaking"));
  return waitForMatch({ sessionId: matchData.session_id, bearerToken, signal, t });
}

export function useJoinGame() {
  const { provider, account, chainId } = useWallet();
  const { t } = useTranslations();
  const { simulation: simulationOn } = useSimulation();
  const [isLoading, setIsLoading] = useState(false);
  const [isWaiting, setIsWaiting] = useState(false);
  const [error, setError] = useState(null);
  // Tokens are kept per mode so a simulated token is never sent on real
  // requests (and vice versa).
  const [tokens, setTokens] = useState({ real: null, sim: null });
  const [match, setMatch] = useState(null);
  const pendingWait = useRef(null);

  useEffect(() => () => pendingWait.current?.abort(), [account, provider]);

  // Switching mode drops any in-flight matchmaking and the previous match.
  useEffect(() => {
    pendingWait.current?.abort();
    setMatch(null);
    setError(null);
    setIsWaiting(false);
  }, [simulationOn]);

  const joinGame = useCallback(async (gameType = GAME_TYPE) => {
    const simulation = isSimulation();
    const mode = simulation ? "sim" : "real";
    if (!account || (!simulation && !provider)) {
      throw new Error(t("game.errors.walletNotConnected"));
    }

    setIsLoading(true);
    setError(null);

    try {
      let bearerToken;
      if (simulation) {
        // Simulation: no nonce/SIWE; the backend issues a token for the wallet.
        bearerToken = await fetchSimulatedToken(account, {
          unavailable: t("game.errors.serviceUnavailable"),
          failure: t("game.errors.walletVerification"),
        });
      } else {
        // 1. Get server nonce
        const nonce = await fetchServerNonce(account, t);
        // Use the address from the signer itself. Wallet context state can be
        // stale after switching accounts/providers in an injected wallet.
        const signer = await provider.getSigner();
        const signerAddress = getAddress(await signer.getAddress());
        if (signerAddress.toLowerCase() !== account.toLowerCase()) {
          throw new Error(t("game.errors.walletChanged"));
        }

        // 2. Build & sign SIWE message
        const domain = typeof window !== "undefined" ? window.location.host : "corruptedpigs.com";
        const uri = typeof window !== "undefined" ? window.location.origin : `https://${domain}`;
        const issuedAt = new Date().toISOString();
        const message = buildSiweMessage({
          domain,
          address: signerAddress,
          uri,
          chainId: chainId ?? 137,
          nonce,
          issuedAt,
        });
        // ethers handles wallet-specific personal_sign encoding and address
        // formatting. Manually issuing personal_sign then falling back to this
        // call duplicated the same request and could pass a mismatched address.
        const signature = await signer.signMessage(message);
        const recoveredAddress = getAddress(verifyMessage(message, signature));
        if (recoveredAddress !== signerAddress) {
          throw new Error(t("game.errors.signatureAccountMismatch"));
        }

        // 3. Verify auth
        const verifyRes = await fetchGameApi("/api/v1/auth/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message, signature }),
        }, t("game.errors.serviceUnavailable"));
        if (!verifyRes.ok) {
          throw new Error(t("game.errors.walletVerification"));
        }
        const verifyData = await readJson(verifyRes, t("game.errors.walletVerification"));
        bearerToken = verifyData.token;
        if (!bearerToken) {
          throw new Error(t("game.errors.walletVerification"));
        }
      }
      setTokens((prev) => ({ ...prev, [mode]: bearerToken }));

      // 4. Join matchmaking
      const matchRes = await fetchGameApi("/api/v1/matchmaking", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${bearerToken}`,
        },
        body: JSON.stringify({ game_type: gameType }),
      }, t("game.errors.serviceUnavailable"));
      if (!matchRes.ok) {
        throw new Error(t("game.errors.matchmaking"));
      }
      const matchData = await readJson(matchRes, t("game.errors.matchmaking"));

      // Immediate match? start game.
      if (matchData.matched || matchData.vs_cpu) {
        setMatch(matchData);
        return { token: bearerToken, match: matchData, matched: true };
      }
      // Else wait for opponent
      if (!matchData.matchmaking_token) throw new Error(t('game.errors.matchmaking'));
      setIsWaiting(true);
      const controller = new AbortController();
      pendingWait.current?.abort();
      pendingWait.current = controller;
      const waitingMatch = await waitForOpponent({
        matchData,
        bearerToken,
        signal: controller.signal,
        t,
      });
      pendingWait.current = null;
      setIsWaiting(false);
      setMatch(waitingMatch);
      return { token: bearerToken, match: waitingMatch, matched: true };
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
      throw err;
    } finally {
      setIsWaiting(false);
      setIsLoading(false);
    }
  }, [provider, account, chainId, t]);

  const token = tokens[simulationOn ? "sim" : "real"];
  return { joinGame, isLoading, isWaiting, error, token, match };
}

export { waitForMatch };

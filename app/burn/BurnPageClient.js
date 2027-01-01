"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import NavbarWithConnectWallet from "../../ui/components/homepage/navbar_with_connect_wallet";
import BurnReasons from "../components/burn/BurnReasons";
import BurnCardPicker from "../components/burn/BurnCardPicker";
import CharityPicker from "../components/burn/CharityPicker";
import BurnConfirmModal from "../components/burn/BurnConfirmModal";
import { useTranslations } from "../components/LanguageContext";
import { useWallet } from "../context/WalletContext";
import { useWalletNFTs } from "../hooks/useWalletNFTs";
import { fetchCharities } from "../utils/gameApi";
import { checkAndPersistFlag } from "../utils/featureFlags";
import { POLYGON_EXPLORER_URL } from "../utils/web3Config";
import {
  BURN_POWER_BONUS, STRENGTH_MIN_CARDS, burnableCards, burnErrorKey, cardKey,
  interpolate, previewBurn, safeReturnPath, savePendingBurnCharity,
} from "../utils/burn";

// idle → confirm (modal) → wallet (awaiting signature) → pending (mined?) → success | error
export default function BurnPageClient() {
  const searchParams = useSearchParams();
  const { t } = useTranslations();
  const {
    account, isSimulation, isConnecting, connectWallet, isPolygonNetwork, switchToPolygon,
    burnNft, burnedCount, refreshBurnedCount,
  } = useWallet();
  const { nfts, isLoading, error: nftsError, refresh: refreshNfts } = useWalletNFTs();

  const [mounted, setMounted] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [charityState, setCharityState] = useState({ status: "loading", charities: [] });
  const [selectedKey, setSelectedKey] = useState(null);
  const [charityId, setCharityId] = useState(null);
  const [txState, setTxState] = useState("idle");
  const [txHash, setTxHash] = useState(null);
  const [txError, setTxError] = useState(null);
  const [burnedKeys, setBurnedKeys] = useState([]);
  const [lastBurn, setLastBurn] = useState(null);

  const returnPath = safeReturnPath(searchParams.get("return"));

  useEffect(() => {
    setMounted(true);
    setUnlocked(checkAndPersistFlag("burn", searchParams));
  }, [searchParams]);

  const loadCharities = useCallback((signal) => {
    setCharityState({ status: "loading", charities: [] });
    fetchCharities({ signal })
      .then((data) => {
        const charities = data.charities || [];
        setCharityState({ status: "ready", charities });
        const featured = charities.find((c) => c.highlighted) || charities[0];
        setCharityId((current) => current ?? (featured ? String(featured.id) : null));
      })
      .catch((e) => {
        if (e?.name !== "AbortError") setCharityState({ status: "error", charities: [] });
      });
  }, []);

  useEffect(() => {
    if (!unlocked) return undefined;
    const c = new AbortController();
    loadCharities(c.signal);
    return () => c.abort();
  }, [unlocked, loadCharities]);

  // Alchemy can lag a few blocks behind a burn: hide burned cards locally.
  const cards = useMemo(
    () => burnableCards(nfts).filter((c) => !burnedKeys.includes(cardKey(c))),
    [nfts, burnedKeys],
  );
  const selectedCard = cards.find((c) => cardKey(c) === selectedKey) || null;
  const selectedCharity = charityState.charities.find((c) => String(c.id) === String(charityId)) || null;
  const preview = selectedCard ? previewBurn(cards, selectedKey) : null;

  useEffect(() => {
    if (selectedKey && !selectedCard && txState === "idle") setSelectedKey(null);
  }, [selectedKey, selectedCard, txState]);

  const busy = txState === "wallet" || txState === "pending";
  const canReview = Boolean(selectedCard && selectedCharity && !preview?.lastCard && !busy);

  const handleBurn = async () => {
    if (!selectedCard) return;
    const card = selectedCard;
    const charity = selectedCharity;
    setTxError(null);
    setTxHash(null);
    setTxState("wallet");
    try {
      const tx = await burnNft(card.tokenId);
      setTxHash(tx.hash);
      savePendingBurnCharity(tx.hash, { tokenId: card.tokenId, charityId: charity?.id ?? null, account });
      setTxState("pending");
      await tx.wait();
      setBurnedKeys((keys) => [...keys, cardKey(card)]);
      setLastBurn({ card, charity });
      setSelectedKey(null);
      setTxState("success");
      refreshBurnedCount();
      refreshNfts();
    } catch (err) {
      console.error("Burn error:", err);
      const { key, detail } = burnErrorKey(err);
      setTxError(key === "generic" && detail ? `${t("burnPage.errors.generic")} (${detail})` : t(`burnPage.errors.${key}`));
      setTxState("error");
    }
  };

  const reset = () => {
    setTxState("idle");
    setTxError(null);
    setTxHash(null);
    setLastBurn(null);
  };

  if (!mounted) return null;
  if (!unlocked) return <Locked t={t} />;

  return (
    <div className="min-h-screen" style={{ background: "hsl(270 59% 10%)" }}>
      <NavbarWithConnectWallet show_logo={true} />
      <main className="mx-auto max-w-5xl px-4 pb-16 pt-28">
        <h1 className="mb-2 font-display text-5xl tracking-wider text-white text-glow-pink sm:text-6xl">{t("burnPage.title")}</h1>
        <p className="mb-8 font-heading text-sm uppercase tracking-widest text-purple-300/70">{t("burnPage.subtitle")}</p>

        <BurnReasons cardCount={account && !isSimulation ? cards.length : null} />

        {txState === "success" && lastBurn ? (
          <Success t={t} lastBurn={lastBurn} burnedCount={burnedCount} txHash={txHash} returnPath={returnPath} onAgain={reset} />
        ) : isSimulation ? (
          <Notice>{t("burnPage.simulation")}</Notice>
        ) : !account ? (
          <div className="flex flex-col items-start gap-3">
            <p className="text-purple-200/80">{t("burnPage.connect")}</p>
            <button type="button" onClick={connectWallet} disabled={isConnecting} className="btn btn-primary">
              {isConnecting ? t("burnPage.connecting") : t("burnPage.connectButton")}
            </button>
          </div>
        ) : !isPolygonNetwork() ? (
          <div className="flex flex-col items-start gap-3">
            <p className="text-amber-300">{t("burnPage.wrongNetwork")}</p>
            <button type="button" onClick={switchToPolygon} className="btn btn-warning">{t("burnPage.switchNetwork")}</button>
          </div>
        ) : (
          <>
            {burnedCount !== null && (
              <p className="mb-6 font-heading text-xs uppercase tracking-wider text-purple-300/70">
                {interpolate(t("burnPage.burnedSoFar"), { count: burnedCount })}
              </p>
            )}

            <section aria-labelledby="burn-step1" className="mb-10">
              <h2 id="burn-step1" className="mb-1 font-heading text-lg uppercase tracking-wider text-white">{t("burnPage.step1")}</h2>
              {isLoading ? (
                <p className="text-purple-300/60">{t("burnPage.loadingCards")}</p>
              ) : nftsError ? (
                <div className="flex items-center gap-3">
                  <p className="text-pink-300">{t("burnPage.cardsError")}</p>
                  <button type="button" onClick={refreshNfts} className="font-heading text-xs uppercase tracking-wider text-primary hover:underline">{t("burnPage.retry")}</button>
                </div>
              ) : cards.length === 0 ? (
                <div className="flex items-center gap-3">
                  <p className="text-purple-200/80">{t("burnPage.noCards")}</p>
                  <Link href="/mint" className="btn btn-sm btn-primary">{t("burnPage.getCards")}</Link>
                </div>
              ) : (
                <>
                  <p className="mb-4 text-xs text-purple-300/60">{t("burnPage.weakestFirst")}</p>
                  <BurnCardPicker cards={cards} selectedKey={selectedKey} onSelect={setSelectedKey} disabled={busy} />
                  {preview && (
                    <div className="mt-6 rounded-xl border border-yellow-400/30 bg-black/40 p-4" data-testid="burn-preview">
                      <h3 className="mb-1 font-heading text-sm uppercase tracking-wider text-accent">{t("burnPage.previewTitle")}</h3>
                      {preview.lastCard ? (
                        <p role="alert" className="text-sm text-red-300">{t("burnPage.lastCardWarning")}</p>
                      ) : (
                        <>
                          <p className="text-sm text-white">
                            {interpolate(t("burnPage.previewCards"), { count: preview.remainingCount })}:{" "}
                            {interpolate(t("burnPage.previewPower"), { before: preview.powerBefore, after: preview.powerAfter })}
                          </p>
                          {preview.belowStrengthMin && (
                            <p role="alert" className="mt-2 text-sm text-amber-300">
                              {interpolate(t("burnPage.belowMinWarning"), { min: STRENGTH_MIN_CARDS })}
                            </p>
                          )}
                          <p className="mt-2 text-xs text-purple-300/60">{interpolate(t("burnPage.powerPending"), { bonus: BURN_POWER_BONUS })}</p>
                        </>
                      )}
                    </div>
                  )}
                </>
              )}
            </section>

            {cards.length > 0 && (
              <section aria-labelledby="burn-step2" className="mb-10">
                <h2 id="burn-step2" className="mb-4 font-heading text-lg uppercase tracking-wider text-white">{t("burnPage.step2")}</h2>
                <CharityPicker
                  status={charityState.status}
                  charities={charityState.charities}
                  selectedId={charityId}
                  onSelect={setCharityId}
                  onRetry={() => loadCharities()}
                  disabled={busy}
                />
              </section>
            )}

            {cards.length > 0 && (
              <div className="flex flex-col items-start gap-3">
                {(txState === "wallet" || txState === "pending") && (
                  <div role="status" className="flex items-center gap-3 text-purple-200">
                    <span className="loading loading-spinner loading-sm text-orange-500" />
                    <span>{txState === "wallet" ? t("burnPage.waitingWallet") : t("burnPage.pending")}</span>
                    {txHash && <TxLink t={t} hash={txHash} />}
                  </div>
                )}
                {txState === "error" && txError && <p role="alert" className="text-sm text-red-300">{txError}</p>}
                <button
                  type="button"
                  data-testid="burn-review"
                  disabled={!canReview}
                  onClick={() => setTxState("confirm")}
                  className="rounded-xl bg-gradient-to-r from-orange-600 to-pink-600 px-8 py-4 font-display text-xl tracking-wide text-white transition-all hover:shadow-[0_0_25px_rgba(255,120,0,0.5)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  🔥 {!selectedCard ? t("burnPage.chooseCard") : !selectedCharity ? t("burnPage.chooseCharity") : t("burnPage.reviewButton")}
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {txState === "confirm" && selectedCard && (
        <BurnConfirmModal card={selectedCard} charity={selectedCharity} onCancel={() => setTxState("idle")} onConfirm={handleBurn} />
      )}
    </div>
  );
}

function Notice({ children }) {
  return <p role="status" className="rounded-lg border border-yellow-400/40 bg-yellow-400/10 px-4 py-3 text-sm text-yellow-200">{children}</p>;
}

function TxLink({ t, hash }) {
  return (
    <a href={`${POLYGON_EXPLORER_URL}tx/${hash}`} target="_blank" rel="noopener noreferrer" className="text-xs text-pink-400 underline underline-offset-2 hover:text-pink-300">
      {t("burnPage.viewTx")} ↗
    </a>
  );
}

function Success({ t, lastBurn, burnedCount, txHash, returnPath, onAgain }) {
  return (
    <section role="status" data-testid="burn-success" className="rounded-2xl border border-orange-500/40 bg-black/50 p-6">
      <h2 className="mb-2 font-display text-4xl tracking-wider text-white">{t("burnPage.successTitle")}</h2>
      {lastBurn.charity && (
        <p className="mb-1 text-purple-100">{interpolate(t("burnPage.successCharity"), { charity: lastBurn.charity.name })}</p>
      )}
      {burnedCount !== null && (
        <p className="mb-1 text-sm text-purple-200/80">{interpolate(t("burnPage.successCount"), { count: burnedCount })}</p>
      )}
      <p className="mb-4 text-xs text-purple-300/60">{t("burnPage.successRecordNote")}</p>
      {txHash && <div className="mb-5"><TxLink t={t} hash={txHash} /></div>}
      <div className="flex flex-wrap gap-3">
        <Link href={returnPath || "/games"} className="btn btn-primary">
          {returnPath && returnPath !== "/games" ? t("burnPage.goBack") : t("burnPage.playStrength")}
        </Link>
        <button type="button" onClick={onAgain} className="btn btn-outline btn-warning">{t("burnPage.burnAnother")}</button>
      </div>
    </section>
  );
}

function Locked({ t }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center" style={{ background: "hsl(270 59% 10%)" }}>
      <div className="mb-6 text-7xl">🐷</div>
      <h1 className="mb-3 font-display text-4xl uppercase text-white text-glow-pink">{t("burnPage.lockedTitle")}</h1>
      <p className="max-w-sm font-heading text-sm leading-relaxed text-purple-300/60">{t("burnPage.lockedText")}</p>
    </div>
  );
}

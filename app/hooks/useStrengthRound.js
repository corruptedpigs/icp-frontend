"use client";

import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchGameSession, submitPick, submitSquad, subscribeGameSession } from '../utils/gameSessionApi';

const POLL_MS = 2000;

/**
 * Phase of one Strength round, from the server's `state` (docs/GAME_API.md):
 *   select → waitingOpponentSquad → pick → waitingOpponentPick → result
 */
export function derivePhase({ state, result, squadLocked, pickSent }) {
  if (result) return 'result';
  const locked = squadLocked || state?.submitted_moves?.includes('select_cards');
  if (!locked) return 'select';
  if (!state?.cards_locked) return 'waitingOpponentSquad';
  const picked = pickSent || (state?.my_pick !== null && state?.my_pick !== undefined);
  return picked ? 'waitingOpponentPick' : 'pick';
}

export function useStrengthRound({ sessionId, token }) {
  const [squadLocked, setSquadLocked] = useState(false);
  const [pickSent, setPickSent] = useState(false);
  const [server, setServer] = useState(null);
  const [liveResult, setLiveResult] = useState(null); // from game_resolved / inline sim result
  const [chain, setChain] = useState(null); // latest blockchain_status event
  const [expired, setExpired] = useState(false);
  const [error, setError] = useState(null);
  const refreshRef = useRef(() => {});

  const refresh = useCallback(async () => {
    if (!sessionId || !token) return;
    try {
      setServer(await fetchGameSession(sessionId, token));
    } catch (e) {
      setError(e);
    }
  }, [sessionId, token]);
  refreshRef.current = refresh;

  const result = liveResult ?? server?.result ?? null;
  const state = server?.state ?? null;
  const phase = derivePhase({ state, result, squadLocked, pickSent });
  const polling = phase !== 'select' && phase !== 'result';

  useEffect(() => {
    if (!sessionId || !token) return undefined;
    refreshRef.current();
    return subscribeGameSession(sessionId, token, (event) => {
      if (event?.type === 'game_resolved') setLiveResult(event);
      else if (event?.type === 'blockchain_status') setChain({ status: event.status, tx_hash: event.tx_hash });
      else if (event?.type === 'expired') setExpired(true);
      refreshRef.current();
    });
  }, [sessionId, token]);

  useEffect(() => {
    if (!polling) return undefined;
    const id = setInterval(() => refreshRef.current(), POLL_MS);
    return () => clearInterval(id);
  }, [polling]);

  const isExpired = expired || server?.status === 'expired';

  const lockSquad = useCallback(async (cards) => {
    setError(null);
    await submitSquad(sessionId, token, cards);
    setSquadLocked(true);
    refresh();
  }, [sessionId, token, refresh]);

  const pickCard = useCallback(async (index) => {
    setError(null);
    const body = await submitPick(sessionId, token, index);
    setPickSent(true);
    if (body?.result) setLiveResult(body.result); // simulated sessions resolve inline
    refresh();
  }, [sessionId, token, refresh]);

  return { phase, server, state, result, chain, expired: isExpired, error, lockSquad, pickCard };
}

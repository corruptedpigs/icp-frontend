"use client";

import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchGameSession, submitPick, submitSquad, subscribeGameSession } from '../utils/gameSessionApi';

const POLL_MS = 2000;

/**
 * Phase of one Strength round, from the server's `state` (docs/GAME_API.md):
 *   select → waitingOpponentSquad → board (3 rounds of picks, then the result)
 * `result` without locked cards (opponent left during selection) is 'result'.
 */
export function derivePhase({ state, result, squadLocked }) {
  if (state?.cards_locked) return 'board';
  if (result) return 'result';
  const locked = squadLocked || state?.submitted_moves?.includes('select_cards');
  return locked ? 'waitingOpponentSquad' : 'select';
}

export function useStrengthRound({ sessionId, token }) {
  const [squadLocked, setSquadLocked] = useState(false);
  const [localPick, setLocalPick] = useState(null); // { round, index } sent this round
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
  const phase = derivePhase({ state, result, squadLocked });
  const polling = phase !== 'select' && !result;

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

  const round = state?.round ?? 1;
  const pickCard = useCallback(async (index) => {
    setError(null);
    const body = await submitPick(sessionId, token, index);
    setLocalPick({ round, index });
    if (body?.result) setLiveResult(body.result); // simulated sessions resolve inline
    refresh();
  }, [sessionId, token, refresh, round]);

  // Index picked in the current round (server value wins; local covers the gap before the next poll).
  const pendingPick = state?.my_pick ?? (localPick?.round === round ? localPick.index : null);

  return { phase, server, state, result, chain, pendingPick, expired: isExpired, error, lockSquad, pickCard };
}

"use client";

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useWallet } from './WalletContext';
import { useSimulation } from './SimulationContext';
import styles from '../../styles/Game.module.css';

const GameSessionContext = createContext(null);
const ARRIVAL_NOTICE_MS = 5000;

export function GameSessionProvider({ children }) {
  const { account } = useWallet();
  const { simulation } = useSimulation();
  const [session, setSession] = useState(null);
  const [showArrival, setShowArrival] = useState(false);
  const [record, setRecord] = useState({ wins: 0, losses: 0 });
  // Cards won minus cards lost in the game being played; shown live in the HUD.
  const [cardDelta, setCardDelta] = useState(0);
  const recorded = useRef(new Set());
  const [soundEnabled, setSoundEnabled] = useState(true);
  const audio = useRef(null);
  const sessionAccount = useRef(null);
  const opponentReady = Boolean(account && session?.account === account && session.match?.matched);

  useEffect(() => {
    setSession(null);
    setShowArrival(false);
    sessionAccount.current = null;
  }, [account, simulation]); // switching test mode resets the game session

  // The notice must not linger into the game (e.g. in front of the result).
  useEffect(() => {
    if (!showArrival) return undefined;
    const timer = setTimeout(() => setShowArrival(false), ARRIVAL_NOTICE_MS);
    return () => clearTimeout(timer);
  }, [showArrival]);

  useEffect(() => () => {
    audio.current?.context.close().catch(() => {});
  }, []);

  function beginJoin() {
    setSession(null);
    setShowArrival(false);
    sessionAccount.current = account;
    if (!soundEnabled) return;
    // Resume synchronously inside the Join click, before wallet/network awaits.
    // Keep this context alive so a match can sound even in a background tab.
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!audio.current) {
        const context = new AudioContext();
        const buffer = fetch('/sounds/02.ogg')
          .then(response => {
            if (!response.ok) throw new Error('Sound unavailable');
            return response.arrayBuffer();
          })
          .then(data => context.decodeAudioData(data))
          .catch(() => null);
        audio.current = { context, buffer };
      }
      audio.current.context.resume().catch(() => {});
    } catch {
      // Audio is optional; unsupported/blocked playback must not prevent joining.
    }
  }

  function completeJoin(match, token) {
    if (!account || sessionAccount.current !== account || !match?.matched) return;
    setSession({ account, match, token });
    setShowArrival(true);
    const prepared = audio.current;
    if (soundEnabled && prepared) {
      prepared.buffer.then(buffer => {
        if (!buffer || prepared.context.state !== 'running') return;
        const source = prepared.context.createBufferSource();
        source.buffer = buffer;
        source.connect(prepared.context.destination);
        source.start();
      }).catch(() => {});
    }
  }

  // Counts each session's result once (the result screen can re-render).
  function recordResult(sessionId, outcome) {
    if (!sessionId || recorded.current.has(sessionId)) return;
    recorded.current.add(sessionId);
    if (outcome === 'win') setRecord(r => ({ ...r, wins: r.wins + 1 }));
    if (outcome === 'lose') setRecord(r => ({ ...r, losses: r.losses + 1 }));
  }

  const gameSession = opponentReady && session?.match?.session_id
    ? { sessionId: session.match.session_id, token: session.token ?? null }
    : null;

  return (
    <GameSessionContext.Provider value={{ opponentReady, gameSession, record, recordResult, cardDelta, setCardDelta, beginJoin, completeJoin, soundEnabled, setSoundEnabled }}>
      {children}
      {showArrival && opponentReady && (
        <div role="status" aria-live="polite" className={styles.opponentArrival}>
          <span aria-hidden="true" className={styles.arrivalPulse} />
          <div className={styles.arrivalText}>
            <p className="font-bold text-xl uppercase tracking-wider">Opponent joined!</p>
            <p>Your game is ready. Select your squad.</p>
          </div>
          <button type="button" className="btn btn-sm btn-warning" onClick={() => setShowArrival(false)}>
            Got it
          </button>
        </div>
      )}
    </GameSessionContext.Provider>
  );
}

export function useGameSession() {
  return useContext(GameSessionContext);
}

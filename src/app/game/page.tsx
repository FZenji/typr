'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Gauge, Target, Timer, CheckCircle } from 'lucide-react';
import { useGameStore } from '@/lib/store';
import {
  setMessageHandler,
  broadcastToAll,
  sendToHost,
} from '@/lib/peer';
import { simulateBot, type BotSimulation } from '@/lib/bots';
import Countdown from '@/components/Countdown';
import TextDisplay from '@/components/TextDisplay';
import PlayerProgress from '@/components/PlayerProgress';
import KeyboardShortcuts from '@/components/KeyboardShortcuts';
import type { PeerMessage, FinishPayload, ProgressPayload } from '@/lib/types';

export default function GamePage() {
  const router = useRouter();
  const store = useGameStore();
  const isHost = store.localPlayerId === store.hostId;
  const inputRef = useRef<HTMLInputElement>(null);
  const botSimulations = useRef<BotSimulation[]>([]);
  const [typedText, setTypedText] = useState('');
  const [showCountdown, setShowCountdown] = useState(true);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [finished, setFinished] = useState(false);
  const totalKeystrokes = useRef(0);

  const targetText = store.targetText;

  // Redirect if no text set
  useEffect(() => {
    if (!targetText) {
      router.push('/');
    }
  }, [targetText, router]);

  // Setup P2P message handler
  useEffect(() => {
    setMessageHandler((msg: PeerMessage) => {
      switch (msg.type) {
        case 'PROGRESS_UPDATE': {
          const p = msg.payload as ProgressPayload;
          store.updatePlayer(p.id, {
            progress: p.progress,
            wpm: p.wpm,
            currentIndex: p.currentIndex,
          });
          // If host, relay to all
          if (isHost) {
            broadcastToAll(msg);
          }
          break;
        }
        case 'PLAYER_FINISH': {
          const f = msg.payload as FinishPayload;
          store.updatePlayer(f.id, { finished: true, finishTime: f.time });
          store.addFinisher(f.id);
          store.addResult({
            id: f.id,
            name: store.players.find((p) => p.id === f.id)?.name || 'Unknown',
            isBot: false,
            rank: store.finishOrder.length + 1,
            wpm: f.wpm,
            accuracy: f.accuracy,
            time: f.time,
            finished: true,
            correctChars: f.correctChars,
            totalChars: f.totalChars,
            totalKeystrokes: f.totalKeystrokes,
          });
          if (isHost) {
            broadcastToAll(msg);
          }
          break;
        }
        default:
          break;
      }
    });
  }, [store, isHost]);

  // Timer
  useEffect(() => {
    if (!startTime || finished) return;
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 100);
    return () => clearInterval(interval);
  }, [startTime, finished]);

  // Start bots after countdown
  const startBots = useCallback(() => {
    const bots = store.players.filter((p) => p.isBot);
    const sims = bots.map((bot) =>
      simulateBot(
        bot,
        targetText.length,
        store.settings.difficulty,
        (botId, currentIndex, wpm) => {
          const progress = (currentIndex / targetText.length) * 100;
          store.updatePlayer(botId, { currentIndex, wpm, progress });
        },
        (botId, wpm, time) => {
          store.updatePlayer(botId, { finished: true, finishTime: time });
          store.addFinisher(botId);
          const bot = store.players.find((p) => p.id === botId);
          store.addResult({
            id: botId,
            name: bot?.name || 'Bot',
            isBot: true,
            rank: useGameStore.getState().finishOrder.length,
            wpm,
            accuracy: 100,
            time,
            finished: true,
            correctChars: targetText.length,
            totalChars: targetText.length,
            totalKeystrokes: targetText.length,
          });
        }
      )
    );
    botSimulations.current = sims;
  }, [store, targetText]);

  // Cleanup bots on unmount
  useEffect(() => {
    return () => {
      botSimulations.current.forEach((sim) => clearInterval(sim.intervalId));
    };
  }, []);

  const handleCountdownComplete = useCallback(() => {
    setShowCountdown(false);
    const now = Date.now();
    setStartTime(now);
    store.setStartTime(now);
    store.setRoomState('playing');
    startBots();
    // Focus input for typing
    setTimeout(() => inputRef.current?.focus(), 100);
  }, [store, startBots]);

  // Auto-focus input on any keypress or tab switch
  useEffect(() => {
    if (showCountdown || finished) return;

    const focusInput = () => {
      if (inputRef.current && document.activeElement !== inputRef.current) {
        inputRef.current.focus();
      }
    };

    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        router.push('/');
        return;
      }
      // If typing a printable character and input isn't focused, focus it
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        focusInput();
      }
    };

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        setTimeout(focusInput, 100);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [showCountdown, finished, router]);

  // Compute WPM
  const computeWpm = useCallback(
    (charCount: number, elapsedMs: number) => {
      if (elapsedMs <= 0) return 0;
      const minutes = elapsedMs / 60000;
      return Math.round(charCount / 5 / minutes);
    },
    []
  );

  // Handle typing
  const handleInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (finished || !startTime) return;

      const value = e.target.value;
      totalKeystrokes.current++;

      // Only allow correct characters — must match text at each position
      // But we still capture what they type for accuracy tracking
      setTypedText(value);

      const currentIndex = value.length;
      const elapsedMs = Date.now() - startTime;
      const wpm = computeWpm(currentIndex, elapsedMs);

      // Count correct chars
      let correctChars = 0;
      for (let i = 0; i < value.length; i++) {
        if (value[i] === targetText[i]) correctChars++;
      }

      const progress = (currentIndex / targetText.length) * 100;

      store.updatePlayer(store.localPlayerId, {
        currentIndex,
        wpm,
        progress,
      });

      // Broadcast progress
      if (store.settings.mode === 'multiplayer') {
        const progressMsg: PeerMessage = {
          type: 'PROGRESS_UPDATE',
          payload: {
            id: store.localPlayerId,
            progress,
            wpm,
            currentIndex,
          } as ProgressPayload,
        };
        if (isHost) {
          broadcastToAll(progressMsg);
        } else {
          sendToHost(progressMsg);
        }
      }

      // Check if finished
      if (currentIndex >= targetText.length) {
        setFinished(true);
        const totalTime = (Date.now() - startTime) / 1000;
        const accuracy = correctChars / targetText.length * 100;

        store.updatePlayer(store.localPlayerId, {
          finished: true,
          finishTime: totalTime,
          accuracy,
        });
        store.addFinisher(store.localPlayerId);

        const result = {
          id: store.localPlayerId,
          name: store.localPlayerName,
          isBot: false,
          rank: useGameStore.getState().finishOrder.length,
          wpm,
          accuracy: Math.round(accuracy * 10) / 10,
          time: Math.round(totalTime * 10) / 10,
          finished: true,
          correctChars,
          totalChars: targetText.length,
          totalKeystrokes: totalKeystrokes.current,
        };

        store.addResult(result);

        // Broadcast finish
        if (store.settings.mode === 'multiplayer') {
          const finishMsg: PeerMessage = {
            type: 'PLAYER_FINISH',
            payload: {
              id: store.localPlayerId,
              wpm,
              accuracy: result.accuracy,
              time: result.time,
              correctChars,
              totalChars: targetText.length,
              totalKeystrokes: totalKeystrokes.current,
            } as FinishPayload,
          };
          if (isHost) {
            broadcastToAll(finishMsg);
          } else {
            sendToHost(finishMsg);
          }
        }

        // Navigate to results after short delay
        setTimeout(() => router.push('/results'), 1000);
      }
    },
    [finished, startTime, targetText, store, isHost, computeWpm, router]
  );

  // (keyboard shortcuts are handled in the global keydown listener above)

  // Stats
  const currentWpm = startTime
    ? computeWpm(typedText.length, Date.now() - startTime)
    : 0;
  const progressPct = targetText
    ? Math.round((typedText.length / targetText.length) * 100)
    : 0;

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!targetText) return null;

  return (
    <div className="page-container">
      <div className="page-content gap-lg">
        {showCountdown && <Countdown onComplete={handleCountdownComplete} />}

        {!showCountdown && (
          <>
            {/* Stats Bar */}
            <div
              className="flex justify-between items-center"
              style={{
                padding: '0.75rem 1rem',
                background: 'var(--bg-card)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border)',
              }}
            >
              <div className="stat">
                <span className="stat-value text-accent">{currentWpm}</span>
                <span className="stat-label"><Gauge size={11} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '0.25rem' }} />WPM</span>
              </div>
              <div className="stat" style={{ alignItems: 'center' }}>
                <span className="stat-value">{progressPct}%</span>
                <span className="stat-label"><Target size={11} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '0.25rem' }} />Progress</span>
              </div>
              <div className="stat" style={{ alignItems: 'flex-end' }}>
                <span className="stat-value mono">{formatTime(elapsed)}</span>
                <span className="stat-label"><Timer size={11} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '0.25rem' }} />Time</span>
              </div>
            </div>

            <div
              style={{ position: 'relative', cursor: 'text' }}
              onClick={() => inputRef.current?.focus()}
            >
              <TextDisplay
                text={targetText}
                typedText={typedText}
                currentIndex={typedText.length}
              />
              {/* Hidden input for typing */}
              <input
                ref={inputRef}
                value={typedText}
                onChange={handleInput}
                style={{
                  position: 'absolute',
                  opacity: 0,
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  cursor: 'text',
                  fontSize: '16px', // Prevent iOS zoom
                }}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                disabled={finished}
                id="typing-input"
              />
            </div>

            {/* Player Progress */}
            {store.players.length > 1 && (
              <div className="card">
                <PlayerProgress
                  players={store.players}
                  localPlayerId={store.localPlayerId}
                  textLength={targetText.length}
                />
              </div>
            )}

            {finished && (
              <div
                className="text-center animate-fade-in"
                style={{
                  padding: '1rem',
                  color: 'var(--success)',
                  fontSize: '1.2rem',
                  fontWeight: 600,
                }}
              >
                <CheckCircle size={20} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '0.5rem' }} /> Finished! Loading results...
              </div>
            )}
          </>
        )}
      </div>
      <KeyboardShortcuts />
    </div>
  );
}

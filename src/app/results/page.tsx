'use client';

import { useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Trophy, RotateCcw, Plus, ArrowLeft, Home } from 'lucide-react';
import { useGameStore } from '@/lib/store';
import { getRandomText } from '@/lib/texts';
import { createBots } from '@/lib/bots';
import { broadcastToAll } from '@/lib/peer';
import KeyboardShortcuts from '@/components/KeyboardShortcuts';

export default function ResultsPage() {
  const router = useRouter();
  const store = useGameStore();
  const isHost = store.localPlayerId === store.hostId;
  const isSolo =
    store.settings.mode === 'solo' || store.settings.mode === 'bots';

  // Sort results by time (fastest first), unfinished at bottom
  const sortedResults = useMemo(() => {
    const results = [...store.results];
    results.sort((a, b) => {
      if (a.finished && !b.finished) return -1;
      if (!a.finished && b.finished) return 1;
      return a.time - b.time;
    });
    return results.map((r, i) => ({ ...r, rank: i + 1 }));
  }, [store.results]);

  // Still-typing players
  const stillTyping = useMemo(() => {
    return store.players.filter(
      (p) => !p.finished && !store.results.find((r) => r.id === p.id)
    );
  }, [store.players, store.results]);

  // Find local player result
  const localResult = sortedResults.find(
    (r) => r.id === store.localPlayerId
  );

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;

      if (e.key === 'Escape') {
        router.push('/');
      }
      if (e.key === 'r' || e.key === 'R') {
        if (isSolo) {
          handlePractice();
        }
      }
      if (e.key === 'n' || e.key === 'N') {
        if (store.settings.mode === 'multiplayer') {
          handleBackToLobby();
        } else {
          handleNewGame();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const handlePractice = useCallback(() => {
    // Keep same text, reset game state for solo redo
    store.setRoomState('lobby');
    store.setResults([]);
    store.setStartTime(null);
    store.players.forEach((p) => {
      store.updatePlayer(p.id, {
        progress: 0,
        wpm: 0,
        finished: false,
        finishTime: null,
        currentIndex: 0,
        accuracy: 100,
      });
    });
    // Remove bots for redo
    const humanPlayers = store.players.filter((p) => !p.isBot);
    store.setPlayers(humanPlayers);

    // Re-add bots if mode is bots
    if (store.settings.mode === 'bots') {
      const bots = createBots(store.settings.botCount);
      bots.forEach((bot) => store.addPlayer(bot));
    }

    store.setRoomState('countdown');
    router.push('/game');
  }, [store, router]);

  const handleNewGame = useCallback(() => {
    const newText = getRandomText(store.settings.difficulty);
    store.setTargetText(newText);
    store.setResults([]);
    store.setStartTime(null);

    store.players.forEach((p) => {
      store.updatePlayer(p.id, {
        progress: 0,
        wpm: 0,
        finished: false,
        finishTime: null,
        currentIndex: 0,
        accuracy: 100,
      });
    });

    const humanPlayers = store.players.filter((p) => !p.isBot);
    store.setPlayers(humanPlayers);

    if (store.settings.mode === 'bots') {
      const bots = createBots(store.settings.botCount);
      bots.forEach((bot) => store.addPlayer(bot));
    }

    if (store.settings.mode === 'multiplayer') {
      broadcastToAll({
        type: 'GAME_START',
        payload: { text: newText },
      });
    }

    store.setRoomState('countdown');
    router.push('/game');
  }, [store, router]);

  const handleBackToLobby = useCallback(() => {
    store.resetGame();
    router.push('/lobby');
  }, [store, router]);

  const getRankEmoji = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  const getRankClass = (rank: number) => {
    if (rank === 1) return 'rank-1';
    if (rank === 2) return 'rank-2';
    if (rank === 3) return 'rank-3';
    return 'rank-other';
  };

  // Redirect if no results
  useEffect(() => {
    if (store.results.length === 0 && store.players.length === 0) {
      router.push('/');
    }
  }, [store.results, store.players, router]);

  return (
    <div className="page-container">
      <div className="page-content gap-xl" style={{ maxWidth: '700px' }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
          style={{ marginTop: '1rem' }}
        >
          <h1
            style={{
              fontSize: '2rem',
              fontWeight: 800,
              marginBottom: '0.25rem',
            }}
          >
            {localResult
              ? localResult.rank === 1
                ? <><Trophy size={28} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '0.5rem', color: 'var(--gold)' }} />Victory!</>
                : `Finished #${localResult.rank}`
              : 'Results'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            {store.settings.difficulty.charAt(0).toUpperCase() +
              store.settings.difficulty.slice(1)}{' '}
            difficulty
          </p>
        </motion.div>

        {/* Local Player Stats */}
        {localResult && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="card card-glow"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
              gap: '1.5rem',
              textAlign: 'center',
            }}
          >
            <div className="stat" style={{ alignItems: 'center' }}>
              <span
                className="stat-value"
                style={{ color: 'var(--accent)', fontSize: '2rem' }}
              >
                {localResult.wpm}
              </span>
              <span className="stat-label">WPM</span>
            </div>
            <div className="stat" style={{ alignItems: 'center' }}>
              <span
                className="stat-value"
                style={{
                  color:
                    localResult.accuracy >= 95
                      ? 'var(--success)'
                      : localResult.accuracy >= 80
                      ? 'var(--warning)'
                      : 'var(--error)',
                }}
              >
                {localResult.accuracy}%
              </span>
              <span className="stat-label">Accuracy</span>
            </div>
            <div className="stat" style={{ alignItems: 'center' }}>
              <span className="stat-value mono">{localResult.time}s</span>
              <span className="stat-label">Time</span>
            </div>
            <div className="stat" style={{ alignItems: 'center' }}>
              <span className="stat-value">
                {localResult.totalKeystrokes}
              </span>
              <span className="stat-label">Keystrokes</span>
            </div>
          </motion.div>
        )}

        {/* Leaderboard */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card flex-col gap-md"
        >
          <h3
            style={{
              fontSize: '0.85rem',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              color: 'var(--text-secondary)',
            }}
          >
            Leaderboard
          </h3>
          {sortedResults.map((result, i) => (
            <motion.div
              key={result.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * i }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                padding: '0.75rem',
                background:
                  result.id === store.localPlayerId
                    ? 'var(--accent-glow)'
                    : 'var(--bg-secondary)',
                borderRadius: 'var(--radius-sm)',
                border:
                  result.id === store.localPlayerId
                    ? '1px solid var(--border-accent)'
                    : '1px solid transparent',
              }}
            >
              <div className={`rank-badge ${getRankClass(result.rank)}`}>
                {result.rank <= 3 ? getRankEmoji(result.rank) : result.rank}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontWeight: 600,
                    fontSize: '0.95rem',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {result.name}
                  {result.id === store.localPlayerId && (
                    <span style={{ color: 'var(--accent)', marginLeft: '0.3rem' }}>
                       (you)
                    </span>
                  )}
                  {result.isBot && (
                    <span style={{ marginLeft: '0.3rem' }}>🤖</span>
                  )}
                </div>
                <div
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--text-tertiary)',
                  }}
                >
                  {result.finished
                    ? `${result.time}s • ${result.accuracy}% accuracy`
                    : 'Still typing...'}
                </div>
              </div>
              <div
                className="mono"
                style={{
                  fontSize: '1.1rem',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  flexShrink: 0,
                }}
              >
                {result.wpm}
                <span
                  style={{
                    fontSize: '0.65rem',
                    color: 'var(--text-tertiary)',
                    marginLeft: '0.2rem',
                  }}
                >
                  wpm
                </span>
              </div>
            </motion.div>
          ))}

          {/* Still typing */}
          {stillTyping.length > 0 && (
            <>
              <div
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--text-tertiary)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  marginTop: '0.5rem',
                }}
              >
                Still typing...
              </div>
              {stillTyping.map((player) => (
                <div
                  key={player.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    padding: '0.5rem 0.75rem',
                    opacity: 0.5,
                  }}
                >
                  <span style={{ fontSize: '0.85rem' }}>{player.name}</span>
                  <div
                    className="progress-track"
                    style={{ flex: 1, height: '4px' }}
                  >
                    <div
                      className="progress-fill"
                      style={{ width: `${player.progress}%` }}
                    />
                  </div>
                  <span
                    className="mono"
                    style={{
                      fontSize: '0.75rem',
                      color: 'var(--text-tertiary)',
                    }}
                  >
                    {Math.round(player.progress)}%
                  </span>
                </div>
              ))}
            </>
          )}
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex-col gap-sm"
        >
          {isSolo && (
            <button
              className="btn btn-secondary btn-lg w-full"
              onClick={handlePractice}
              id="practice-btn"
            >
              <RotateCcw size={16} /> Practice This Text
              <kbd className="kbd hide-mobile" style={{ marginLeft: '0.5rem' }}>R</kbd>
            </button>
          )}
          <button
            className="btn btn-primary btn-lg w-full"
            onClick={store.settings.mode === 'multiplayer' ? handleBackToLobby : handleNewGame}
            id="new-game-btn"
          >
            <Plus size={16} /> New Game
            <kbd
              className="kbd hide-mobile"
              style={{
                marginLeft: '0.5rem',
                background: 'rgba(0,0,0,0.2)',
                border: 'none',
                color: 'rgba(0,0,0,0.5)',
              }}
            >
              N
            </kbd>
          </button>

          <button
            className="btn btn-ghost w-full"
            onClick={() => router.push('/')}
          >
            <Home size={16} /> Home
            <kbd className="kbd hide-mobile" style={{ marginLeft: '0.5rem' }}>Esc</kbd>
          </button>
        </motion.div>
      </div>
      <KeyboardShortcuts />
    </div>
  );
}

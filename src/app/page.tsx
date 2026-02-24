'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Plus, LogIn, User, Keyboard } from 'lucide-react';
import { useGameStore } from '@/lib/store';
import KeyboardShortcuts from '@/components/KeyboardShortcuts';
import type { PeerMessage } from '@/lib/types';

export default function HomePage() {
  const router = useRouter();
  const [joinCode, setJoinCode] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [showJoin, setShowJoin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const store = useGameStore();

  const handleCreateRoom = useCallback(async () => {
    const name = playerName.trim() || 'Player';
    setLoading(true);
    setError('');
    try {
      // Dynamic import to avoid Firefox WebRTC error on page load
      const { createRoom, cleanup } = await import('@/lib/peer');
      cleanup();
      const { roomCode, peerId } = await createRoom();

      store.resetAll();
      store.setRoomCode(roomCode);
      store.setHostId(peerId);
      store.setLocalPlayer(peerId, name);
      store.setSettings({ mode: 'multiplayer' });
      store.addPlayer({
        id: peerId,
        name,
        isHost: true,
        isReady: true,
        isBot: false,
        progress: 0,
        wpm: 0,
        accuracy: 100,
        finished: false,
        finishTime: null,
        currentIndex: 0,
      });

      router.push('/lobby');
    } catch (err) {
      console.error(err);
      setError('Failed to create room. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [playerName, router, store]);

  const handleJoinRoom = useCallback(async () => {
    const name = playerName.trim() || 'Player';
    const code = joinCode.trim().toUpperCase();
    if (!code) {
      setError('Please enter a room code.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { joinRoom, cleanup, sendToHost } = await import('@/lib/peer');
      cleanup();
      const { peerId } = await joinRoom(code);

      store.resetAll();
      store.setRoomCode(code);
      store.setLocalPlayer(peerId, name);
      store.setSettings({ mode: 'multiplayer' });

      // Send join message to host
      setTimeout(() => {
        const msg: PeerMessage = {
          type: 'PLAYER_JOIN',
          payload: { name, id: peerId },
        };
        sendToHost(msg);
      }, 500);

      router.push('/lobby');
    } catch (err) {
      console.error(err);
      setError('Failed to join room. Check the code and try again.');
    } finally {
      setLoading(false);
    }
  }, [playerName, joinCode, router, store]);

  const handleSolo = useCallback(() => {
    store.resetAll();
    const id = 'local-player';
    const name = playerName.trim() || 'Player';
    store.setLocalPlayer(id, name);
    store.setHostId(id);
    store.setRoomCode('SOLO');
    store.setSettings({ mode: 'solo' });
    store.addPlayer({
      id,
      name,
      isHost: true,
      isReady: true,
      isBot: false,
      progress: 0,
      wpm: 0,
      accuracy: 100,
      finished: false,
      finishTime: null,
      currentIndex: 0,
    });
    router.push('/lobby');
  }, [playerName, router, store]);

  return (
    <div className="page-container" style={{ justifyContent: 'center' }}>
      <div className="page-content" style={{ alignItems: 'center', justifyContent: 'center', maxWidth: '480px' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex-col items-center gap-xl"
          style={{ width: '100%' }}
        >
          {/* Hero Title */}
          <div className="text-center">
            <motion.h1
              style={{
                fontSize: 'clamp(3rem, 10vw, 5rem)',
                fontWeight: 800,
                letterSpacing: '-0.04em',
                background: 'linear-gradient(135deg, var(--accent), #0099bb)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                lineHeight: 1.2,
                paddingBottom: '0.1em',
                marginBottom: '0.5rem',
              }}
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
            >
              Typr
            </motion.h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
              Real-time multiplayer type racing
            </p>
          </div>

          {/* Name Input */}
          <motion.div
            className="w-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <input
              className="input-field"
              placeholder="Your name"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              maxLength={20}
              style={{ textAlign: 'center', fontSize: '1.1rem' }}
            />
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            className="flex-col gap-md w-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <button
              className="btn btn-primary btn-lg w-full"
              onClick={handleCreateRoom}
              disabled={loading}
              id="create-room-btn"
            >
              <Plus size={18} />
              {loading ? 'Creating...' : 'Create Room'}
            </button>

            {!showJoin ? (
              <button
                className="btn btn-secondary btn-lg w-full"
                onClick={() => setShowJoin(true)}
                id="show-join-btn"
              >
                <LogIn size={18} />
                Join Room
              </button>
            ) : (
              <motion.div
                className="flex gap-sm w-full"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
              >
                <input
                  className="input-field"
                  placeholder="Room code"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  maxLength={6}
                  style={{
                    textAlign: 'center',
                    letterSpacing: '0.15em',
                    fontSize: '1.1rem',
                    flex: 1,
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleJoinRoom();
                  }}
                  autoFocus
                  id="join-code-input"
                />
                <button
                  className="btn btn-primary"
                  onClick={handleJoinRoom}
                  disabled={loading}
                  id="join-room-btn"
                >
                  <LogIn size={16} />
                  Join
                </button>
              </motion.div>
            )}

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                color: 'var(--text-muted)',
                fontSize: '0.8rem',
              }}
            >
              <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
              <span>or</span>
              <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
            </div>

            <button
              className="btn btn-secondary btn-lg w-full"
              onClick={handleSolo}
              id="solo-btn"
            >
              <Keyboard size={18} />
              Solo Practice
            </button>
          </motion.div>

          {error && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{ color: 'var(--error)', fontSize: '0.85rem', textAlign: 'center' }}
            >
              {error}
            </motion.p>
          )}

          {/* Keyboard hint */}
          <p
            className="hide-mobile"
            style={{
              color: 'var(--text-muted)',
              fontSize: '0.7rem',
              textAlign: 'center',
            }}
          >
            Press <kbd className="kbd">?</kbd> for keyboard shortcuts
          </p>
        </motion.div>
      </div>
      <KeyboardShortcuts />
    </div>
  );
}

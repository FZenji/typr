'use client';

import { useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Play, Crown, CheckCircle, Clock, Users } from 'lucide-react';
import { useGameStore } from '@/lib/store';
import {
  setMessageHandler,
  broadcastToAll,
  sendToHost,
  sendToPeer,
} from '@/lib/peer';
import { getRandomText } from '@/lib/texts';
import { createBots } from '@/lib/bots';
import RoomCode from '@/components/RoomCode';
import GameSettings from '@/components/GameSettings';
import KeyboardShortcuts from '@/components/KeyboardShortcuts';
import type { PeerMessage, Player } from '@/lib/types';

export default function LobbyPage() {
  const router = useRouter();
  const store = useGameStore();
  const isHost = store.localPlayerId === store.hostId;
  const playersRef = useRef(store.players);
  playersRef.current = store.players;

  // Handle incoming messages
  useEffect(() => {
    setMessageHandler((msg: PeerMessage, senderId: string) => {
      const state = useGameStore.getState();

      switch (msg.type) {
        case 'PLAYER_JOIN': {
          const payload = msg.payload as { name: string; id: string };
          const newPlayer: Player = {
            id: senderId,
            name: payload.name,
            isHost: false,
            isReady: false,
            isBot: false,
            progress: 0,
            wpm: 0,
            accuracy: 100,
            finished: false,
            finishTime: null,
            currentIndex: 0,
          };
          useGameStore.getState().addPlayer(newPlayer);

          // Broadcast updated player list
          setTimeout(() => {
            const updated = useGameStore.getState();
            broadcastToAll({
              type: 'PLAYER_LIST',
              payload: {
                players: updated.players,
                settings: updated.settings,
                hostId: updated.hostId,
              },
            });
          }, 100);
          break;
        }
        case 'PLAYER_LIST': {
          const payload = msg.payload as {
            players: Player[];
            settings: typeof state.settings;
            hostId: string;
          };
          store.setPlayers(payload.players);
          store.setSettings(payload.settings);
          store.setHostId(payload.hostId);
          break;
        }
        case 'SETTINGS_UPDATE': {
          const payload = msg.payload as typeof state.settings;
          store.setSettings(payload);
          break;
        }
        case 'GAME_START': {
          const payload = msg.payload as { text: string };
          store.setTargetText(payload.text);
          store.setRoomState('countdown');
          router.push('/game');
          break;
        }
        case 'PLAYER_LEAVE': {
          const payload = msg.payload as { id: string };
          store.removePlayer(payload.id);
          break;
        }
        default:
          break;
      }
    });
  }, [store, router]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;

      if (e.key === 'Escape') {
        router.push('/');
      }

      if (e.key === 'Tab' && !isHost && store.settings.mode === 'multiplayer') {
        e.preventDefault();
        toggleReady();
      }

      if (e.ctrlKey && e.key === 'Enter' && isHost) {
        e.preventDefault();
        handleStart();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const toggleReady = useCallback(() => {
    const current = store.players.find((p) => p.id === store.localPlayerId);
    if (!current) return;
    store.updatePlayer(store.localPlayerId, { isReady: !current.isReady });

    if (store.settings.mode === 'multiplayer') {
      sendToHost({
        type: 'PLAYER_LIST',
        payload: {
          players: useGameStore.getState().players,
          settings: store.settings,
          hostId: store.hostId,
        },
      });
    }
  }, [store]);

  const handleStart = useCallback(() => {
    if (!isHost) return;
    const text = getRandomText(store.settings.difficulty);

    // Add bots if in bot mode
    if (store.settings.mode === 'bots') {
      const bots = createBots(store.settings.botCount);
      bots.forEach((bot) => store.addPlayer(bot));
    }

    store.setTargetText(text);
    store.setRoomState('countdown');

    if (store.settings.mode === 'multiplayer') {
      broadcastToAll({
        type: 'GAME_START',
        payload: { text },
      });
    }

    router.push('/game');
  }, [isHost, store, router]);

  const allReady =
    store.settings.mode !== 'multiplayer' ||
    store.players.filter((p) => !p.isHost && !p.isBot).every((p) => p.isReady);

  return (
    <div className="page-container">
      <div className="page-content gap-xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <button className="btn btn-ghost" onClick={() => router.push('/')}>
            <ArrowLeft size={16} /> Back
          </button>
          {store.settings.mode === 'multiplayer' && (
            <RoomCode code={store.roomCode} />
          )}
          {store.settings.mode !== 'multiplayer' && (
            <span
              className="badge badge-accent"
              style={{ fontSize: '0.8rem' }}
            >
              {store.settings.mode === 'solo' ? 'Solo' : 'vs Bots'}
            </span>
          )}
        </motion.div>

        {/* Player List */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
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
            <Users size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '0.4rem' }} />
            Players ({store.players.filter((p) => !p.isBot).length})
          </h3>
          {store.players
            .filter((p) => !p.isBot)
            .map((player) => (
              <div
                key={player.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.6rem 0.75rem',
                  background: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-sm)',
                }}
              >
                <div className="flex items-center gap-sm">
                  <span
                    style={{
                      fontWeight: 600,
                      color:
                        player.id === store.localPlayerId
                          ? 'var(--accent)'
                          : 'var(--text-primary)',
                    }}
                  >
                    {player.name}
                    {player.id === store.localPlayerId && ' (you)'}
                  </span>
                  {player.isHost && (
                    <span className="badge badge-warning"><Crown size={10} /> Host</span>
                  )}
                </div>
                {player.isHost ? (
                  <span className="badge badge-success"><CheckCircle size={10} /> Ready</span>
                ) : player.isReady ? (
                  <span className="badge badge-success"><CheckCircle size={10} /> Ready</span>
                ) : (
                  <span className="badge" style={{ background: 'var(--bg-elevated)', color: 'var(--text-tertiary)' }}>
                    <Clock size={10} /> Waiting
                  </span>
                )}
              </div>
            ))}

          {/* Ready Toggle for non-host multiplayer */}
          {!isHost && store.settings.mode === 'multiplayer' && (
            <button
              className={`btn ${
                store.players.find((p) => p.id === store.localPlayerId)?.isReady
                  ? 'btn-danger'
                  : 'btn-primary'
              } w-full`}
              onClick={toggleReady}
            >
              {store.players.find((p) => p.id === store.localPlayerId)?.isReady
                ? 'Not Ready'
                : 'Ready Up'}
              <kbd className="kbd hide-mobile" style={{ marginLeft: '0.5rem' }}>Tab</kbd>
            </button>
          )}
        </motion.div>

        {/* Settings */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <GameSettings
            difficulty={store.settings.difficulty}
            mode={store.settings.mode}
            botCount={store.settings.botCount}
            isHost={isHost}
            onDifficultyChange={(d) => {
              store.setSettings({ difficulty: d });
              if (store.settings.mode === 'multiplayer') {
                broadcastToAll({
                  type: 'SETTINGS_UPDATE',
                  payload: { ...store.settings, difficulty: d },
                });
              }
            }}
            onModeChange={(m) => store.setSettings({ mode: m })}
            onBotCountChange={(n) => store.setSettings({ botCount: n })}
          />
        </motion.div>

        {/* Start Button (host only) */}
        {isHost && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <button
              className="btn btn-primary btn-lg w-full"
              onClick={handleStart}
              disabled={!allReady}
              id="start-game-btn"
              style={{
                animation: allReady ? 'glow-pulse 2s infinite' : 'none',
              }}
            >
              <Play size={18} />
              {allReady ? 'Start Game' : 'Waiting for players...'}
              <kbd className="kbd hide-mobile" style={{ marginLeft: '0.5rem', background: 'rgba(0,0,0,0.2)', border: 'none', color: 'rgba(0,0,0,0.5)' }}>
                Ctrl+Enter
              </kbd>
            </button>
          </motion.div>
        )}
      </div>
      <KeyboardShortcuts />
    </div>
  );
}

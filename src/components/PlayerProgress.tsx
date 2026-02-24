'use client';

import type { Player } from '@/lib/types';

interface PlayerProgressProps {
  players: Player[];
  localPlayerId: string;
  textLength: number;
}

export default function PlayerProgress({ players, localPlayerId, textLength }: PlayerProgressProps) {
  // Sort by progress but use stable keys (player.id) to prevent remount
  const sorted = [...players].sort((a, b) => b.currentIndex - a.currentIndex);

  return (
    <div className="flex-col gap-sm" style={{ width: '100%' }}>
      {sorted.map((player) => {
        const progress = textLength > 0 ? (player.currentIndex / textLength) * 100 : 0;
        const isLocal = player.id === localPlayerId;

        return (
          <div
            key={player.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.4rem 0',
            }}
          >
            <span
              style={{
                fontSize: '0.8rem',
                color: isLocal ? 'var(--accent)' : player.isBot ? 'var(--text-tertiary)' : 'var(--text-secondary)',
                width: '7rem',
                flexShrink: 0,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                fontWeight: isLocal ? 600 : 400,
              }}
            >
              {player.name}
              {isLocal && ' (you)'}
              {player.isBot && ' 🤖'}
            </span>
            <div className="progress-track" style={{ flex: 1 }}>
              <div
                className={`progress-fill ${player.finished ? 'progress-fill-success' : ''}`}
                style={{
                  width: `${progress}%`,
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
            <span
              className="mono"
              style={{
                fontSize: '0.75rem',
                color: 'var(--text-tertiary)',
                width: '3.5rem',
                textAlign: 'right',
                flexShrink: 0,
              }}
            >
              {player.wpm} wpm
            </span>
          </div>
        );
      })}
    </div>
  );
}

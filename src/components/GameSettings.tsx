'use client';

import type { Difficulty, GameMode } from '@/lib/types';
import { getDifficultyLabel } from '@/lib/texts';

interface GameSettingsProps {
  difficulty: Difficulty;
  mode: GameMode;
  botCount: number;
  isHost: boolean;
  onDifficultyChange: (d: Difficulty) => void;
  onModeChange: (m: GameMode) => void;
  onBotCountChange: (n: number) => void;
}

export default function GameSettings({
  difficulty,
  mode,
  botCount,
  isHost,
  onDifficultyChange,
  onModeChange,
  onBotCountChange,
}: GameSettingsProps) {
  const difficulties: Difficulty[] = ['easy', 'medium', 'hard'];

  return (
    <div className="card flex-col gap-lg">
      <h3
        style={{
          fontSize: '0.85rem',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          color: 'var(--text-secondary)',
        }}
      >
        Game Settings
      </h3>

      {/* Difficulty */}
      <div className="flex-col gap-sm">
        <label
          style={{
            fontSize: '0.8rem',
            color: 'var(--text-secondary)',
          }}
        >
          Difficulty
        </label>
        <div className="flex gap-sm" style={{ flexWrap: 'wrap' }}>
          {difficulties.map((d) => (
            <button
              key={d}
              className={`btn btn-sm ${difficulty === d ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => isHost && onDifficultyChange(d)}
              disabled={!isHost}
              title={getDifficultyLabel(d)}
            >
              {d.charAt(0).toUpperCase() + d.slice(1)}
            </button>
          ))}
        </div>
        <span style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>
          {getDifficultyLabel(difficulty)}
        </span>
      </div>

      {/* Mode */}
      {mode !== 'multiplayer' && (
        <div className="flex-col gap-sm">
          <label
            style={{
              fontSize: '0.8rem',
              color: 'var(--text-secondary)',
            }}
          >
            Opponents
          </label>
          <div className="flex gap-sm">
            <button
              className={`btn btn-sm ${mode === 'solo' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => onModeChange('solo')}
            >
              Solo
            </button>
            <button
              className={`btn btn-sm ${mode === 'bots' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => onModeChange('bots')}
            >
              Bots
            </button>
          </div>
        </div>
      )}

      {/* Bot Count */}
      {mode === 'bots' && (
        <div className="flex-col gap-sm">
          <label
            style={{
              fontSize: '0.8rem',
              color: 'var(--text-secondary)',
            }}
          >
            Number of Bots: {botCount}
          </label>
          <input
            type="range"
            min={1}
            max={7}
            value={botCount}
            onChange={(e) => onBotCountChange(parseInt(e.target.value))}
            style={{
              width: '100%',
              accentColor: 'var(--accent)',
            }}
          />
        </div>
      )}

      {!isHost && mode === 'multiplayer' && (
        <p
          style={{
            fontSize: '0.75rem',
            color: 'var(--text-tertiary)',
            fontStyle: 'italic',
          }}
        >
          Only the room host can change settings.
        </p>
      )}
    </div>
  );
}

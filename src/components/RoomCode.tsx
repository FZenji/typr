'use client';

import { useState, useCallback } from 'react';
import { Copy, Check } from 'lucide-react';

interface RoomCodeProps {
  code: string;
}

export default function RoomCode({ code }: RoomCodeProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [code]);

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '0.75rem 1.25rem',
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border-accent)',
        borderRadius: 'var(--radius-md)',
        cursor: 'pointer',
        transition: 'all var(--transition-fast)',
      }}
      onClick={handleCopy}
      title="Click to copy room code"
    >
      <span
        style={{
          fontSize: '0.7rem',
          color: 'var(--text-tertiary)',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
        }}
      >
        Room
      </span>
      <span
        className="mono"
        style={{
          fontSize: '1.5rem',
          fontWeight: 700,
          letterSpacing: '0.2em',
          color: 'var(--accent)',
        }}
      >
        {code}
      </span>
      {copied ? (
        <Check size={16} style={{ color: 'var(--success)' }} />
      ) : (
        <Copy size={16} style={{ color: 'var(--text-tertiary)' }} />
      )}
    </div>
  );
}

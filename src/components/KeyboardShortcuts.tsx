'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Shortcut {
  keys: string;
  description: string;
  context: string;
}

const shortcuts: Shortcut[] = [
  { keys: 'Ctrl + Enter', description: 'Start game', context: 'Lobby (host)' },
  { keys: 'Tab', description: 'Toggle ready', context: 'Lobby' },
  { keys: 'Escape', description: 'Leave room / Go home', context: 'Any' },
  { keys: 'R', description: 'Redo / Practice text', context: 'Results (solo)' },
  { keys: 'N', description: 'New game', context: 'Results' },
  { keys: '?', description: 'Show this help', context: 'Any' },
];

export default function KeyboardShortcuts() {
  const [open, setOpen] = useState(false);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Don't trigger when typing in inputs
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;

      if (e.key === '?') {
        e.preventDefault();
        setOpen((prev) => !prev);
      }

      if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    },
    [open]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <>
      {/* Help button */}
      <button
        className="btn btn-ghost btn-icon hide-mobile"
        onClick={() => setOpen(true)}
        style={{
          position: 'fixed',
          bottom: '1.5rem',
          right: '1.5rem',
          zIndex: 50,
          fontSize: '0.9rem',
          fontWeight: 700,
          width: '2rem',
          height: '2rem',
          borderRadius: '50%',
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
        }}
        title="Keyboard shortcuts (?)"
      >
        ?
      </button>

      {/* Modal */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(5, 5, 5, 0.85)',
              backdropFilter: 'blur(4px)',
              zIndex: 200,
            }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-lg)',
                padding: '2rem',
                maxWidth: '420px',
                width: '90%',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <h2
                style={{
                  fontSize: '1rem',
                  marginBottom: '1.5rem',
                  color: 'var(--text-primary)',
                }}
              >
                Keyboard Shortcuts
              </h2>
              <div className="flex-col gap-sm">
                {shortcuts.map((s) => (
                  <div
                    key={s.keys}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1rem',
                      padding: '0.4rem 0',
                    }}
                  >
                    <div className="flex items-center gap-sm">
                      <kbd className="kbd">{s.keys}</kbd>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span
                        style={{
                          fontSize: '0.85rem',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {s.description}
                      </span>
                      <span
                        style={{
                          fontSize: '0.65rem',
                          color: 'var(--text-tertiary)',
                          display: 'block',
                        }}
                      >
                        {s.context}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <button
                className="btn btn-secondary w-full"
                onClick={() => setOpen(false)}
                style={{ marginTop: '1.5rem' }}
              >
                Close <kbd className="kbd" style={{ marginLeft: '0.5rem' }}>Esc</kbd>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

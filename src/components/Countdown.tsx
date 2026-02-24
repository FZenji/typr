'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface CountdownProps {
  onComplete: () => void;
}

export default function Countdown({ onComplete }: CountdownProps) {
  const [value, setValue] = useState(3);

  useEffect(() => {
    if (value > 0) {
      const timer = setTimeout(() => setValue(value - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => onComplete(), 800);
      return () => clearTimeout(timer);
    }
  }, [value, onComplete]);

  return (
    <div className="countdown-overlay">
      <AnimatePresence mode="wait">
        <motion.div
          key={value}
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        >
          {value > 0 ? (
            <span className="countdown-number">{value}</span>
          ) : (
            <span className="countdown-go">GO!</span>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

'use client';

import { useMemo } from 'react';

interface TextDisplayProps {
  text: string;
  typedText: string;
  currentIndex: number;
}

export default function TextDisplay({ text, typedText, currentIndex }: TextDisplayProps) {
  const characters = useMemo(() => {
    return text.split('').map((char, index) => {
      let className = 'char char-upcoming';

      if (index < typedText.length) {
        className = typedText[index] === char ? 'char char-correct' : 'char char-incorrect';
      } else if (index === currentIndex) {
        className = 'char char-current';
      }

      return (
        <span key={index} className={className}>
          {char}
        </span>
      );
    });
  }, [text, typedText, currentIndex]);

  return <div className="text-display">{characters}</div>;
}

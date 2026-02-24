import type { Player } from './types';

const botNames = [
  'SwiftKeys', 'TypeStorm', 'KeyBlitz', 'RapidType',
  'FlashFingers', 'TurboTypist', 'SpeedDemon', 'ByteRunner',
  'NitroKeys', 'ThunderType', 'BlazeCursor', 'PixelPuncher',
];

const botDifficulties = {
  easy: { minWpm: 25, maxWpm: 50 },
  medium: { minWpm: 40, maxWpm: 80 },
  hard: { minWpm: 60, maxWpm: 120 },
};

export function createBot(index: number): Player {
  return {
    id: `bot-${index}`,
    name: botNames[index % botNames.length],
    isHost: false,
    isReady: true,
    isBot: true,
    progress: 0,
    wpm: 0,
    accuracy: 100,
    finished: false,
    finishTime: null,
    currentIndex: 0,
  };
}

export function createBots(count: number): Player[] {
  return Array.from({ length: count }, (_, i) => createBot(i));
}

export interface BotSimulation {
  intervalId: ReturnType<typeof setInterval>;
  botId: string;
}

export function simulateBot(
  bot: Player,
  textLength: number,
  difficulty: 'easy' | 'medium' | 'hard',
  onProgress: (botId: string, currentIndex: number, wpm: number) => void,
  onFinish: (botId: string, wpm: number, time: number) => void,
): BotSimulation {
  const { minWpm, maxWpm } = botDifficulties[difficulty];
  const targetWpm = minWpm + Math.random() * (maxWpm - minWpm);
  // Average word length ~5 chars, so chars per minute = wpm * 5
  const charsPerMinute = targetWpm * 5;
  const msPerChar = 60000 / charsPerMinute;
  // Add some variance
  const variance = 0.3;
  let currentIndex = 0;
  const startTime = Date.now();

  const intervalId = setInterval(() => {
    const jitter = 1 + (Math.random() - 0.5) * variance;
    const charsToAdd = Math.max(1, Math.round(jitter));
    currentIndex = Math.min(currentIndex + charsToAdd, textLength);
    const elapsed = (Date.now() - startTime) / 60000; // minutes
    const currentWpm = elapsed > 0 ? Math.round((currentIndex / 5) / elapsed) : 0;

    onProgress(bot.id, currentIndex, currentWpm);

    if (currentIndex >= textLength) {
      clearInterval(intervalId);
      const totalTime = (Date.now() - startTime) / 1000;
      onFinish(bot.id, currentWpm, totalTime);
    }
  }, msPerChar);

  return { intervalId, botId: bot.id };
}

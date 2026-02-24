export type Difficulty = 'easy' | 'medium' | 'hard';
export type GameMode = 'multiplayer' | 'solo' | 'bots';
export type RoomState = 'lobby' | 'countdown' | 'playing' | 'finished';

export interface Player {
  id: string;
  name: string;
  isHost: boolean;
  isReady: boolean;
  isBot: boolean;
  progress: number; // 0–100
  wpm: number;
  accuracy: number;
  finished: boolean;
  finishTime: number | null;
  currentIndex: number;
}

export interface GameSettings {
  difficulty: Difficulty;
  mode: GameMode;
  botCount: number;
}

export interface PlayerResult {
  id: string;
  name: string;
  isBot: boolean;
  rank: number;
  wpm: number;
  accuracy: number;
  time: number; // seconds
  finished: boolean;
  correctChars: number;
  totalChars: number;
  totalKeystrokes: number;
}

export type PeerMessageType =
  | 'PLAYER_JOIN'
  | 'PLAYER_LIST'
  | 'SETTINGS_UPDATE'
  | 'GAME_START'
  | 'COUNTDOWN'
  | 'PROGRESS_UPDATE'
  | 'PLAYER_FINISH'
  | 'GAME_END'
  | 'PLAYER_LEAVE'
  | 'KICK'
  | 'TEXT_ASSIGN';

export interface PeerMessage {
  type: PeerMessageType;
  payload: unknown;
}

export interface JoinPayload {
  name: string;
  id: string;
}

export interface ProgressPayload {
  id: string;
  progress: number;
  wpm: number;
  currentIndex: number;
}

export interface FinishPayload {
  id: string;
  wpm: number;
  accuracy: number;
  time: number;
  correctChars: number;
  totalChars: number;
  totalKeystrokes: number;
}

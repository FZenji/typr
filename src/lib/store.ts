import { create } from 'zustand';
import type { Player, GameSettings, RoomState, PlayerResult, Difficulty } from './types';

interface GameStore {
  // Room state
  roomCode: string;
  roomState: RoomState;
  hostId: string;
  localPlayerId: string;
  localPlayerName: string;
  players: Player[];

  // Game settings
  settings: GameSettings;

  // Typing state
  targetText: string;
  startTime: number | null;
  countdownValue: number | null;

  // Results
  results: PlayerResult[];
  finishOrder: string[];

  // Actions
  setRoomCode: (code: string) => void;
  setRoomState: (state: RoomState) => void;
  setHostId: (id: string) => void;
  setLocalPlayer: (id: string, name: string) => void;
  setPlayers: (players: Player[]) => void;
  addPlayer: (player: Player) => void;
  removePlayer: (id: string) => void;
  updatePlayer: (id: string, updates: Partial<Player>) => void;
  setSettings: (settings: Partial<GameSettings>) => void;
  setTargetText: (text: string) => void;
  setStartTime: (time: number | null) => void;
  setCountdownValue: (value: number | null) => void;
  addResult: (result: PlayerResult) => void;
  setResults: (results: PlayerResult[]) => void;
  addFinisher: (id: string) => void;
  resetGame: () => void;
  resetAll: () => void;
}

const defaultSettings: GameSettings = {
  difficulty: 'medium',
  mode: 'multiplayer',
  botCount: 0,
};

export const useGameStore = create<GameStore>((set) => ({
  roomCode: '',
  roomState: 'lobby',
  hostId: '',
  localPlayerId: '',
  localPlayerName: '',
  players: [],
  settings: { ...defaultSettings },
  targetText: '',
  startTime: null,
  countdownValue: null,
  results: [],
  finishOrder: [],

  setRoomCode: (code) => set({ roomCode: code }),
  setRoomState: (state) => set({ roomState: state }),
  setHostId: (id) => set({ hostId: id }),
  setLocalPlayer: (id, name) => set({ localPlayerId: id, localPlayerName: name }),
  setPlayers: (players) => set({ players }),
  addPlayer: (player) => set((s) => ({ players: [...s.players, player] })),
  removePlayer: (id) => set((s) => ({ players: s.players.filter((p) => p.id !== id) })),
  updatePlayer: (id, updates) =>
    set((s) => ({
      players: s.players.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    })),
  setSettings: (settings) =>
    set((s) => ({ settings: { ...s.settings, ...settings } })),
  setTargetText: (text) => set({ targetText: text }),
  setStartTime: (time) => set({ startTime: time }),
  setCountdownValue: (value) => set({ countdownValue: value }),
  addResult: (result) =>
    set((s) => {
      const existing = s.results.find((r) => r.id === result.id);
      if (existing) return s;
      return { results: [...s.results, result] };
    }),
  setResults: (results) => set({ results }),
  addFinisher: (id) =>
    set((s) => {
      if (s.finishOrder.includes(id)) return s;
      return { finishOrder: [...s.finishOrder, id] };
    }),
  resetGame: () =>
    set((s) => ({
      roomState: 'lobby',
      targetText: '',
      startTime: null,
      countdownValue: null,
      results: [],
      finishOrder: [],
      players: s.players.map((p) => ({
        ...p,
        progress: 0,
        wpm: 0,
        accuracy: 100,
        finished: false,
        finishTime: null,
        currentIndex: 0,
        isReady: p.isBot,
      })),
    })),
  resetAll: () =>
    set({
      roomCode: '',
      roomState: 'lobby',
      hostId: '',
      localPlayerId: '',
      localPlayerName: '',
      players: [],
      settings: { ...defaultSettings },
      targetText: '',
      startTime: null,
      countdownValue: null,
      results: [],
      finishOrder: [],
    }),
}));

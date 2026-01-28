import type { ValidatePlayerAnswerOutput as AIOutputType } from '@/ai/flows/validate-player-answer';

export interface Clue {
  value: number;
  clueText: string;
  answer: string;
  isDailyDouble: boolean;
  active: boolean;
  answered: boolean;
}

export interface Category {
  name: string;
  clues: Clue[];
}

export interface Player {
  id: string;
  name: string;
  score: number;
}

export interface BuzzedPlayer {
  playerId: string | null;
  answer: string | null;
  playerName: string;
  wager?: number; // For Daily Doubles
  buzzedAt?: number; // Timestamp for timer
}

export interface GameState {
  activeClue: {
    categoryIndex: number | null;
    clueIndex: number | null;
  } | null;
  buzzedPlayer: BuzzedPlayer | null;
  boardControl: string | null; // playerId
  gameEnded: boolean;
  timerStartedAt?: number | null; // When current timer started
  timerDuration?: number; // Duration in seconds
}

export interface GameData {
  id: string;
  code: string;
  categories: Category[];
  gameState: GameState;
  winnerId?: string; // Player who won the game
}

export type ValidatePlayerAnswerOutput = AIOutputType;

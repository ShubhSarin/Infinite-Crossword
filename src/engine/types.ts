export type Direction = 'across' | 'down';

export interface WordEntry {
  word: string;
  length: number;
  domain: string;
  clues: string[];
}

export interface Cell {
  x: number;
  y: number;
  letter: string;
  userInput: string;
  wordIds: string[];
  isStar: boolean;
  revealed?: boolean;
}

export interface PlacedWord {
  id: string;
  text: string;
  domain: string;
  x: number;
  y: number;
  direction: Direction;
  clues: string[];
  activeClueIdx: number;
  isStar: boolean;
  solved: boolean;
  spawnedAt?: number;
}

export interface BoardState {
  cells: Map<string, Cell>;
  words: Map<string, PlacedWord>;
  usedWords: Set<string>;
  nextWordNum: number;
  solvedCount: number;
  starExpansions: number;
}

export interface SerializedBoardState {
  cells: [string, Cell][];
  words: [string, PlacedWord][];
  usedWords: string[];
  nextWordNum: number;
  solvedCount: number;
  starExpansions: number;
}

export interface InputResult {
  state: BoardState;
  newlySolvedWordIds: string[];
  expandedWordIds: string[];
}

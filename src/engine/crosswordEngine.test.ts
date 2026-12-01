import { describe, expect, it } from 'vitest';
import wordsData from '../data/words.json';
import type { WordEntry } from './types';
import {
  canPlaceWord,
  cellKey,
  createEmptyBoard,
  expandFromStarMut,
  generateSeed,
  getActiveStarWords,
  getWordCells,
  placeWordMut,
  revealWord,
} from './crosswordEngine';

const pool = wordsData as WordEntry[];

function mulberry32(seed: number): () => number {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('Crossword Engine', () => {
  it('enforces valid intersections and rejects parallel adjacencies', () => {
    const state = createEmptyBoard();
    const mutex: WordEntry = { word: 'MUTEX', length: 5, domain: 'systems', clues: ['a', 'b'] };
    placeWordMut(state, mutex, 0, 0, 'across');

    expect(canPlaceWord(state, 'THREAD', 2, 0, 'down', true)).toBe(true);
    expect(canPlaceWord(state, 'STACK', 0, 1, 'across', true)).toBe(false);
    expect(canPlaceWord(state, 'CACHE', 5, 0, 'across', false)).toBe(false);
  });

  it('generates an 8-10 word seed with 2 active star words', () => {
    const rng = mulberry32(42);
    const state = generateSeed(pool, rng);

    expect(state.words.size).toBeGreaterThanOrEqual(8);
    expect(state.words.size).toBeLessThanOrEqual(10);
    expect(getActiveStarWords(state).length).toBe(2);
  });

  it('expands smoothly when a star word is solved via revealWord', () => {
    const rng = mulberry32(123);
    const state = generateSeed(pool, rng);
    const initialCount = state.words.size;
    const star = getActiveStarWords(state)[0];

    const res = revealWord(state, star.id, pool, rng);
    expect(res.newlySolvedWordIds).toContain(star.id);
    expect(res.expandedWordIds.length).toBeGreaterThanOrEqual(2);
    expect(res.state.words.size).toBeGreaterThan(initialCount);
    expect(getActiveStarWords(res.state).length).toBeGreaterThanOrEqual(2);
  });

  it('survives Monte Carlo 80+ consecutive star expansions without dead-ends', () => {
    const rng = mulberry32(999);
    const state = generateSeed(pool, rng);
    let deadEnds = 0;
    const targetExpansions = 80;

    for (let step = 0; step < targetExpansions; step++) {
      const stars = getActiveStarWords(state);
      if (stars.length === 0) {
        deadEnds++;
        break;
      }
      const chosen = stars[Math.floor(rng() * stars.length)];
      chosen.solved = true;
      for (const c of getWordCells(chosen)) {
        const cell = state.cells.get(cellKey(c.x, c.y));
        if (cell) cell.userInput = c.letter;
      }
      const added = expandFromStarMut(state, pool, chosen.id, rng);
      if (added.length === 0 && state.usedWords.size < pool.length - 10) {
        deadEnds++;
        break;
      }
    }

    expect(deadEnds).toBe(0);
    expect(state.words.size).toBeGreaterThan(200);
  });
});

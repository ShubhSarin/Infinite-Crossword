import type {
  BoardState,
  Cell,
  Direction,
  InputResult,
  PlacedWord,
  SerializedBoardState,
  WordEntry,
} from './types';

export function cellKey(x: number, y: number): string {
  return `${x},${y}`;
}

export function getWordCells(word: Pick<PlacedWord, 'x' | 'y' | 'direction' | 'text'>): Array<{ x: number; y: number; letter: string }> {
  const dx = word.direction === 'across' ? 1 : 0;
  const dy = word.direction === 'down' ? 1 : 0;
  const result: Array<{ x: number; y: number; letter: string }> = [];
  for (let i = 0; i < word.text.length; i++) {
    result.push({
      x: word.x + i * dx,
      y: word.y + i * dy,
      letter: word.text[i],
    });
  }
  return result;
}

export function cloneBoardState(state: BoardState): BoardState {
  const cells = new Map<string, Cell>();
  for (const [k, v] of state.cells) {
    cells.set(k, { ...v, wordIds: [...v.wordIds] });
  }
  const words = new Map<string, PlacedWord>();
  for (const [k, v] of state.words) {
    words.set(k, { ...v, clues: [...v.clues] });
  }
  return {
    cells,
    words,
    usedWords: new Set(state.usedWords),
    nextWordNum: state.nextWordNum,
    solvedCount: state.solvedCount,
    starExpansions: state.starExpansions,
  };
}

export function createEmptyBoard(): BoardState {
  return {
    cells: new Map(),
    words: new Map(),
    usedWords: new Set(),
    nextWordNum: 1,
    solvedCount: 0,
    starExpansions: 0,
  };
}

export function canPlaceWord(
  state: BoardState,
  text: string,
  x: number,
  y: number,
  direction: Direction,
  requireIntersection = true,
): boolean {
  const dx = direction === 'across' ? 1 : 0;
  const dy = direction === 'down' ? 1 : 0;

  if (state.cells.has(cellKey(x - dx, y - dy))) return false;
  if (state.cells.has(cellKey(x + text.length * dx, y + text.length * dy))) return false;

  let intersections = 0;

  for (let i = 0; i < text.length; i++) {
    const cx = x + i * dx;
    const cy = y + i * dy;
    const existing = state.cells.get(cellKey(cx, cy));

    if (existing) {
      if (existing.letter !== text[i]) return false;
      for (const wid of existing.wordIds) {
        const w = state.words.get(wid);
        if (w && w.direction === direction) return false;
      }
      intersections++;
    } else {
      const perp1 = state.cells.get(cellKey(cx - dy, cy - dx));
      const perp2 = state.cells.get(cellKey(cx + dy, cy + dx));
      if (perp1 || perp2) return false;
    }
  }

  return requireIntersection ? intersections >= 1 : true;
}

export function placeWordMut(
  state: BoardState,
  entry: WordEntry,
  x: number,
  y: number,
  direction: Direction,
  isStar = false,
  spawnedAt?: number,
): PlacedWord {
  const id = `w${state.nextWordNum++}`;
  const placed: PlacedWord = {
    id,
    text: entry.word,
    domain: entry.domain,
    x,
    y,
    direction,
    clues: [...entry.clues],
    activeClueIdx: 0,
    isStar,
    solved: false,
    spawnedAt,
  };

  state.words.set(id, placed);
  state.usedWords.add(entry.word);

  const dx = direction === 'across' ? 1 : 0;
  const dy = direction === 'down' ? 1 : 0;

  for (let i = 0; i < entry.word.length; i++) {
    const cx = x + i * dx;
    const cy = y + i * dy;
    const key = cellKey(cx, cy);
    const existing = state.cells.get(key);
    if (existing) {
      existing.wordIds.push(id);
      if (isStar) existing.isStar = true;
    } else {
      state.cells.set(key, {
        x: cx,
        y: cy,
        letter: entry.word[i],
        userInput: '',
        wordIds: [id],
        isStar,
      });
    }
  }

  return placed;
}

interface CandidatePlacement {
  entry: WordEntry;
  x: number;
  y: number;
  direction: Direction;
  score: number;
}

function scorePlacement(
  state: BoardState,
  text: string,
  x: number,
  y: number,
  direction: Direction,
  rng: () => number,
): number {
  const dx = direction === 'across' ? 1 : 0;
  const dy = direction === 'down' ? 1 : 0;
  const midX = x + (text.length * dx) / 2;
  const midY = y + (text.length * dy) / 2;

  let nearbyOccupied = 0;
  for (let ox = -3; ox <= 3; ox++) {
    for (let oy = -3; oy <= 3; oy++) {
      if (state.cells.has(cellKey(Math.round(midX) + ox, Math.round(midY) + oy))) {
        nearbyOccupied++;
      }
    }
  }

  const distFromOrigin = Math.hypot(midX, midY);
  const openness = 49 - nearbyOccupied;
  return openness * 2 + distFromOrigin * 0.6 + rng() * 8;
}

function buildLetterIndex(pool: WordEntry[], usedWords: Set<string>): Map<string, WordEntry[]> {
  const byLetter = new Map<string, WordEntry[]>();
  for (const entry of pool) {
    if (usedWords.has(entry.word)) continue;
    const uniqueLetters = new Set(entry.word);
    for (const ch of uniqueLetters) {
      let arr = byLetter.get(ch);
      if (!arr) {
        arr = [];
        byLetter.set(ch, arr);
      }
      arr.push(entry);
    }
  }
  return byLetter;
}

function findBestCandidateForAnchors(
  state: BoardState,
  anchors: Array<{ x: number; y: number; letter: string; preferredDirection?: Direction }>,
  pool: WordEntry[],
  rng: () => number,
): CandidatePlacement | null {
  const byLetter = buildLetterIndex(pool, state.usedWords);
  const candidates: CandidatePlacement[] = [];

  for (const anchor of anchors) {
    const matchingEntries = byLetter.get(anchor.letter);
    if (!matchingEntries || matchingEntries.length === 0) continue;

    const sampleSize = Math.min(matchingEntries.length, 36);
    for (let s = 0; s < sampleSize; s++) {
      const entry =
        sampleSize === matchingEntries.length
          ? matchingEntries[s]
          : matchingEntries[Math.floor(rng() * matchingEntries.length)];

      if (state.usedWords.has(entry.word)) continue;

      const dirs: Direction[] = anchor.preferredDirection
        ? [anchor.preferredDirection, anchor.preferredDirection === 'across' ? 'down' : 'across']
        : ['across', 'down'];

      for (let idx = 0; idx < entry.word.length; idx++) {
        if (entry.word[idx] !== anchor.letter) continue;
        for (const dir of dirs) {
          const startX = dir === 'across' ? anchor.x - idx : anchor.x;
          const startY = dir === 'down' ? anchor.y - idx : anchor.y;
          if (canPlaceWord(state, entry.word, startX, startY, dir, true)) {
            candidates.push({
              entry,
              x: startX,
              y: startY,
              direction: dir,
              score: scorePlacement(state, entry.word, startX, startY, dir, rng),
            });
          }
        }
      }
    }
  }

  if (candidates.length === 0) return null;
  candidates.sort((a, b) => b.score - a.score);
  const topK = Math.min(candidates.length, 5);
  return candidates[Math.floor(rng() * topK)];
}

export function getActiveStarWords(state: BoardState): PlacedWord[] {
  const active: PlacedWord[] = [];
  for (const w of state.words.values()) {
    if (w.isStar && !w.solved) active.push(w);
  }
  return active;
}

function markWordAsStarMut(state: BoardState, wordId: string): void {
  const w = state.words.get(wordId);
  if (!w || w.solved || w.isStar) return;
  w.isStar = true;
  for (const c of getWordCells(w)) {
    const cell = state.cells.get(cellKey(c.x, c.y));
    if (cell) cell.isStar = true;
  }
}

export function generateSeed(pool: WordEntry[], rng: () => number = Math.random): BoardState {
  const state = createEmptyBoard();
  const mediumWords = pool.filter((w) => w.length >= 5 && w.length <= 8);
  const firstPool = mediumWords.length > 0 ? mediumWords : pool;
  const first = firstPool[Math.floor(rng() * firstPool.length)];

  placeWordMut(state, first, -Math.floor(first.length / 2), 0, 'across', false, 0);

  const targetWords = 9;
  for (let attempt = 0; attempt < 25 && state.words.size < targetWords; attempt++) {
    const anchors: Array<{ x: number; y: number; letter: string; preferredDirection?: Direction }> = [];
    for (const cell of state.cells.values()) {
      if (cell.wordIds.length === 1) {
        const w = state.words.get(cell.wordIds[0]);
        anchors.push({
          x: cell.x,
          y: cell.y,
          letter: cell.letter,
          preferredDirection: w?.direction === 'across' ? 'down' : 'across',
        });
      }
    }
    const candidate = findBestCandidateForAnchors(state, anchors, pool, rng);
    if (!candidate) break;
    placeWordMut(state, candidate.entry, candidate.x, candidate.y, candidate.direction, false, 0);
  }

  const placedList = Array.from(state.words.values()).sort((a, b) => {
    const da = Math.hypot(a.x, a.y);
    const db = Math.hypot(b.x, b.y);
    return db - da;
  });

  const starCount = Math.min(2, placedList.length);
  for (let i = 0; i < starCount; i++) {
    markWordAsStarMut(state, placedList[i].id);
  }

  return state;
}

export function expandFromStarMut(
  state: BoardState,
  pool: WordEntry[],
  starWordId: string,
  rng: () => number = Math.random,
): string[] {
  const starWord = state.words.get(starWordId);
  const expandedIds: string[] = [];
  const targetNew = 3 + (rng() > 0.5 ? 1 : 0);
  const now = Date.now();

  const primaryAnchors: Array<{ x: number; y: number; letter: string; preferredDirection?: Direction }> = [];
  if (starWord) {
    const perp: Direction = starWord.direction === 'across' ? 'down' : 'across';
    for (const c of getWordCells(starWord)) {
      const cell = state.cells.get(cellKey(c.x, c.y));
      if (cell && cell.wordIds.length === 1) {
        primaryAnchors.push({ x: c.x, y: c.y, letter: c.letter, preferredDirection: perp });
      }
    }
  }

  for (let i = 0; i < targetNew; i++) {
    let candidate = findBestCandidateForAnchors(state, primaryAnchors, pool, rng);

    if (!candidate) {
      const frontierAnchors: Array<{ x: number; y: number; letter: string; preferredDirection?: Direction }> = [];
      for (const cell of state.cells.values()) {
        if (cell.wordIds.length === 1) {
          const w = state.words.get(cell.wordIds[0]);
          frontierAnchors.push({
            x: cell.x,
            y: cell.y,
            letter: cell.letter,
            preferredDirection: w?.direction === 'across' ? 'down' : 'across',
          });
        }
      }
      candidate = findBestCandidateForAnchors(state, frontierAnchors, pool, rng);
    }

    if (!candidate) break;
    const placed = placeWordMut(
      state,
      candidate.entry,
      candidate.x,
      candidate.y,
      candidate.direction,
      false,
      now,
    );
    expandedIds.push(placed.id);

    const perp: Direction = placed.direction === 'across' ? 'down' : 'across';
    for (const c of getWordCells(placed)) {
      const cell = state.cells.get(cellKey(c.x, c.y));
      if (cell && cell.wordIds.length === 1) {
        primaryAnchors.push({ x: c.x, y: c.y, letter: c.letter, preferredDirection: perp });
      }
    }
  }

  state.starExpansions++;

  const activeStars = getActiveStarWords(state);
  const desiredMin = 2;
  const desiredMax = 4;

  if (activeStars.length < desiredMax && expandedIds.length > 0) {
    const minNeeded = Math.max(1, desiredMin - activeStars.length);
    const desiredNew = Math.max(minNeeded, rng() < 0.5 ? 2 : 1);
    const toTag = Math.min(desiredNew, desiredMax - activeStars.length, expandedIds.length);
    const sortedNew = [...expandedIds].sort((a, b) => {
      const wa = state.words.get(a)!;
      const wb = state.words.get(b)!;
      return Math.hypot(wb.x, wb.y) - Math.hypot(wa.x, wa.y);
    });
    for (let i = 0; i < toTag; i++) {
      markWordAsStarMut(state, sortedNew[i]);
    }
  }

  if (getActiveStarWords(state).length < desiredMin) {
    const unsolvedNonStar = Array.from(state.words.values())
      .filter((w) => !w.solved && !w.isStar)
      .sort((a, b) => Math.hypot(b.x, b.y) - Math.hypot(a.x, a.y));
    while (getActiveStarWords(state).length < desiredMin && unsolvedNonStar.length > 0) {
      markWordAsStarMut(state, unsolvedNonStar.shift()!.id);
    }
  }

  return expandedIds;
}

export function checkAndSolveWordsMut(
  state: BoardState,
  pool: WordEntry[],
  candidateWordIds: Iterable<string>,
  rng: () => number = Math.random,
): { newlySolvedWordIds: string[]; expandedWordIds: string[] } {
  const newlySolvedWordIds: string[] = [];
  const expandedWordIds: string[] = [];

  for (const wid of candidateWordIds) {
    const w = state.words.get(wid);
    if (!w || w.solved) continue;
    const cells = getWordCells(w);
    const complete = cells.every((c) => {
      const cell = state.cells.get(cellKey(c.x, c.y));
      return cell && cell.userInput.toUpperCase() === c.letter;
    });
    if (complete) {
      w.solved = true;
      state.solvedCount++;
      newlySolvedWordIds.push(wid);
      if (w.isStar) {
        const added = expandFromStarMut(state, pool, wid, rng);
        expandedWordIds.push(...added);
      }
    }
  }

  return { newlySolvedWordIds, expandedWordIds };
}

export function setCellInput(
  state: BoardState,
  x: number,
  y: number,
  char: string,
  pool: WordEntry[],
  rng: () => number = Math.random,
): InputResult {
  const next = cloneBoardState(state);
  const cell = next.cells.get(cellKey(x, y));
  if (!cell) {
    return { state: next, newlySolvedWordIds: [], expandedWordIds: [] };
  }

  const allSolved = cell.wordIds.every((wid) => next.words.get(wid)?.solved);
  if (allSolved) {
    return { state: next, newlySolvedWordIds: [], expandedWordIds: [] };
  }

  cell.userInput = char ? char.toUpperCase().slice(0, 1) : '';
  const { newlySolvedWordIds, expandedWordIds } = checkAndSolveWordsMut(
    next,
    pool,
    cell.wordIds,
    rng,
  );

  return { state: next, newlySolvedWordIds, expandedWordIds };
}

export function revealCell(
  state: BoardState,
  x: number,
  y: number,
  pool: WordEntry[],
  rng: () => number = Math.random,
): InputResult {
  const next = cloneBoardState(state);
  const cell = next.cells.get(cellKey(x, y));
  if (!cell) {
    return { state: next, newlySolvedWordIds: [], expandedWordIds: [] };
  }
  cell.userInput = cell.letter;
  cell.revealed = true;
  const { newlySolvedWordIds, expandedWordIds } = checkAndSolveWordsMut(
    next,
    pool,
    cell.wordIds,
    rng,
  );
  return { state: next, newlySolvedWordIds, expandedWordIds };
}

export function revealWord(
  state: BoardState,
  wordId: string,
  pool: WordEntry[],
  rng: () => number = Math.random,
): InputResult {
  const next = cloneBoardState(state);
  const word = next.words.get(wordId);
  if (!word) {
    return { state: next, newlySolvedWordIds: [], expandedWordIds: [] };
  }
  const affectedWords = new Set<string>([wordId]);
  for (const c of getWordCells(word)) {
    const cell = next.cells.get(cellKey(c.x, c.y));
    if (cell) {
      cell.userInput = cell.letter;
      cell.revealed = true;
      for (const wid of cell.wordIds) affectedWords.add(wid);
    }
  }
  const { newlySolvedWordIds, expandedWordIds } = checkAndSolveWordsMut(
    next,
    pool,
    affectedWords,
    rng,
  );
  return { state: next, newlySolvedWordIds, expandedWordIds };
}

export function cycleWordClue(state: BoardState, wordId: string): BoardState {
  const next = cloneBoardState(state);
  const word = next.words.get(wordId);
  if (word && word.clues.length > 1) {
    word.activeClueIdx = (word.activeClueIdx + 1) % word.clues.length;
  }
  return next;
}

export function serializeBoardState(state: BoardState): SerializedBoardState {
  return {
    cells: Array.from(state.cells.entries()),
    words: Array.from(state.words.entries()),
    usedWords: Array.from(state.usedWords),
    nextWordNum: state.nextWordNum,
    solvedCount: state.solvedCount,
    starExpansions: state.starExpansions,
  };
}

export function deserializeBoardState(raw: SerializedBoardState): BoardState {
  return {
    cells: new Map(raw.cells),
    words: new Map(raw.words),
    usedWords: new Set(raw.usedWords),
    nextWordNum: raw.nextWordNum,
    solvedCount: raw.solvedCount,
    starExpansions: raw.starExpansions,
  };
}

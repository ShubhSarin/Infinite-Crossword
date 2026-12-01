import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { everydayWords } from './batches/everyday.mjs';
import { natureScienceWords } from './batches/nature_science.mjs';
import { cultureArtsWords } from './batches/culture_arts.mjs';
import { foodTravelWords } from './batches/food_travel.mjs';
import { historyWorldWords } from './batches/history_world.mjs';
import { artsLiteratureWords } from './batches/arts_literature.mjs';
import { bodyHealthWords } from './batches/body_health.mjs';
import { sportsLeisureWords } from './batches/sports_leisure.mjs';
import { wordsClassicWords } from './batches/words_classic.mjs';
import { systemsWords } from './batches/systems.mjs';
import { mlAiWords } from './batches/ml_ai.mjs';
import { webDevWords } from './batches/web_dev.mjs';
import { bridgeWords } from './batches/bridge.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));

function buildPack(raw, outFile) {
  const seen = new Set();
  const entries = [];
  for (const [wordRaw, domain, clues] of raw) {
    const word = String(wordRaw).trim().toUpperCase();
    if (!/^[A-Z]{4,10}$/.test(word)) continue;
    if (seen.has(word)) continue;
    const wordRegex = new RegExp(`\\b${word}\\b`, 'i');
    const cleanClues = clues.filter((c) => !wordRegex.test(c));
    if (cleanClues.length < 2) continue;
    seen.add(word);
    entries.push({ word, length: word.length, domain, clues: cleanClues });
  }
  const outPath = resolve(__dirname, '../src/data', outFile);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, JSON.stringify(entries, null, 2) + '\n', 'utf8');
  console.log(`Built ${entries.length} words -> src/data/${outFile}`);
}

buildPack(
  [
    ...everydayWords,
    ...natureScienceWords,
    ...cultureArtsWords,
    ...foodTravelWords,
    ...historyWorldWords,
    ...artsLiteratureWords,
    ...bodyHealthWords,
    ...sportsLeisureWords,
    ...wordsClassicWords,
  ],
  'words.json',
);
buildPack([...systemsWords, ...mlAiWords, ...webDevWords, ...bridgeWords], 'words-tech.json');

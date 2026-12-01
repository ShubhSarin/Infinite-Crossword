export type WordPackId = 'general' | 'tech';
export type BoardThemeId = 'twilight' | 'meadow' | 'fox' | 'moonwake';
export type ProductId = 'chill_pass_lifetime' | 'pack_tech' | 'hints_15' | 'hints_50' | 'gems_100';

export const REVIVE_GEM_COST = 25;
export const MAX_LIVES = 3;

const LEGACY_THEME_MAP: Record<string, BoardThemeId> = {
  broadsheet: 'twilight',
  study: 'twilight',
  sepia: 'fox',
  forest: 'moonwake',
  twilight: 'twilight',
  meadow: 'meadow',
  fox: 'fox',
  moonwake: 'moonwake',
};

export function normalizeThemeId(raw: unknown): BoardThemeId {
  if (typeof raw === 'string' && raw in LEGACY_THEME_MAP) {
    return LEGACY_THEME_MAP[raw];
  }
  return 'twilight';
}

export function getEditorialRank(totalSolved: number): string {
  if (totalSolved >= 250) return 'Luminary';
  if (totalSolved >= 120) return 'Keeper';
  if (totalSolved >= 50) return 'Botanist';
  if (totalSolved >= 15) return 'Wayfarer';
  return 'Seedling';
}

export interface PlayerProfile {
  hintTokens: number;
  gems: number;
  lastFreeHintDate: string;
  isPro: boolean;
  unlockedPacks: WordPackId[];
  activePack: WordPackId;
  activeTheme: BoardThemeId;
  soundEnabled: boolean;
  dailyStreak: number;
  bestStreak: number;
  lastDailySolvedDate: string;
}

const PROFILE_STORAGE_KEY = 'infinite-crossword-profile-v1';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getDailySeedNumber(dateKey = getTodayKey()): number {
  return Number(dateKey.replace(/-/g, '')) || 20261201;
}

export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function loadPlayerProfile(): PlayerProfile {
  const today = getTodayKey();
  const defaults: PlayerProfile = {
    hintTokens: 5,
    gems: 50,
    lastFreeHintDate: today,
    isPro: false,
    unlockedPacks: ['general'],
    activePack: 'general',
    activeTheme: 'twilight',
    soundEnabled: true,
    dailyStreak: 0,
    bestStreak: 0,
    lastDailySolvedDate: '',
  };

  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = { ...defaults, ...JSON.parse(raw) } as PlayerProfile;
    parsed.activeTheme = normalizeThemeId(parsed.activeTheme);
    if (parsed.lastFreeHintDate !== today) {
      parsed.hintTokens = parsed.hintTokens + 1;
      parsed.lastFreeHintDate = today;
    }
    return parsed;
  } catch {
    return defaults;
  }
}

export function savePlayerProfile(profile: PlayerProfile): void {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage errors
  }
}

export function recordDailySolve(profile: PlayerProfile): PlayerProfile {
  const today = getTodayKey();
  if (profile.lastDailySolvedDate === today) return profile;
  const yesterday = getYesterdayKey();
  const nextStreak = profile.lastDailySolvedDate === yesterday ? profile.dailyStreak + 1 : 1;
  return {
    ...profile,
    dailyStreak: nextStreak,
    bestStreak: Math.max(profile.bestStreak, nextStreak),
    lastDailySolvedDate: today,
  };
}

export function applyProductPurchase(profile: PlayerProfile, productId: ProductId): PlayerProfile {
  switch (productId) {
    case 'chill_pass_lifetime':
      return {
        ...profile,
        isPro: true,
        unlockedPacks: Array.from(new Set([...profile.unlockedPacks, 'general', 'tech'])),
        hintTokens: profile.hintTokens + 25,
        gems: profile.gems + 150,
      };
    case 'pack_tech':
      return {
        ...profile,
        unlockedPacks: Array.from(new Set([...profile.unlockedPacks, 'tech'])),
      };
    case 'hints_15':
      return {
        ...profile,
        hintTokens: profile.hintTokens + 15,
      };
    case 'hints_50':
      return {
        ...profile,
        hintTokens: profile.hintTokens + 50,
      };
    case 'gems_100':
      return {
        ...profile,
        gems: profile.gems + 100,
      };
  }
}

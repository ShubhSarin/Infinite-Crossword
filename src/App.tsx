import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { toast } from 'sonner';
import generalWordsData from '@/data/words.json';
import type { BoardState, Direction, PlacedWord, WordEntry } from '@/engine/types';
import {
  cellKey,
  cycleWordClue,
  deserializeBoardState,
  generateSeed,
  getWordCells,
  revealCell,
  serializeBoardState,
  setCellInput,
} from '@/engine/crosswordEngine';
import { CELL_STEP, InfiniteBoard } from '@/components/InfiniteBoard';
import { HudBar } from '@/components/HudBar';
import { ClueBar } from '@/components/ClueBar';
import { Minimap } from '@/components/Minimap';
import { MobileKeyboard } from '@/components/MobileKeyboard';
import { OnboardingModal } from '@/components/OnboardingModal';
import { StoreModal } from '@/components/StoreModal';
import { ShareModal } from '@/components/ShareModal';
import { LandingPage } from '@/components/LandingPage';
import { ReviveModal } from '@/components/ReviveModal';
import { Toaster } from '@/components/ui/sonner';
import { useChillTimer } from '@/hooks/useChillTimer';
import { initAds, showLightInterstitial, showRewardedAdForLetterHint } from '@/services/admob';
import {
  hapticCellSelect,
  hapticHintRevealed,
  hapticKeyTap,
  hapticStarExpand,
  hapticWordError,
  hapticWordSolved,
} from '@/services/haptics';
import {
  applyProductPurchase,
  createSeededRng,
  getDailySeedNumber,
  loadPlayerProfile,
  MAX_LIVES,
  recordDailySolve,
  REVIVE_GEM_COST,
  savePlayerProfile,
  type BoardThemeId,
  type PlayerProfile,
  type ProductId,
  type WordPackId,
} from '@/services/economy';
import {
  playKeyClick,
  playStarExpandArpeggio,
  playWordSolveChime,
} from '@/services/sound';

const BOARD_STORAGE_KEY = 'infinite-crossword-board-v2';
const LIVES_STORAGE_KEY = 'infinite-crossword-lives-v1';

function loadLives(pack: WordPackId, daily: boolean): number {
  const key = `${LIVES_STORAGE_KEY}-${pack}-${daily ? getDailySeedNumber() : 'endless'}`;
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null) {
      const n = Number(raw);
      if (Number.isFinite(n) && n >= 0 && n <= MAX_LIVES) return n;
    }
  } catch {
    // ignore
  }
  return MAX_LIVES;
}

const PACKS: Record<WordPackId, WordEntry[]> = {
  general: generalWordsData as WordEntry[],
  tech: generalWordsData as WordEntry[],
};

function loadInitialBoard(pack: WordPackId, daily: boolean): BoardState {
  const key = `${BOARD_STORAGE_KEY}-${pack}-${daily ? getDailySeedNumber() : 'endless'}`;
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      const restored = deserializeBoardState(parsed);
      if (restored.words.size > 0) return restored;
    }
  } catch {
    // fall back to fresh seed
  }
  const rng = daily ? createSeededRng(getDailySeedNumber()) : Math.random;
  return generateSeed(PACKS[pack], rng);
}

export function App() {
  const [screen, setScreen] = useState<'landing' | 'game'>('landing');
  const [profile, setProfile] = useState<PlayerProfile>(loadPlayerProfile);
  const [isDailyMode, setIsDailyMode] = useState(false);
  const [board, setBoard] = useState<BoardState>(() => loadInitialBoard(profile.activePack, false));
  const [lives, setLives] = useState<number>(() => loadLives(profile.activePack, false));
  const [direction, setDirection] = useState<Direction>('across');
  const [activeCell, setActiveCell] = useState<{ x: number; y: number } | null>(() => {
    const firstWord = Array.from(board.words.values())[0];
    return firstWord ? { x: firstWord.x, y: firstWord.y } : null;
  });
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [recentSpawnTimestamp, setRecentSpawnTimestamp] = useState(0);
  const [adLoading, setAdLoading] = useState(false);
  const [showCheckErrors, setShowCheckErrors] = useState(false);
  const [errorWordId, setErrorWordId] = useState<string | null>(null);
  const [showStore, setShowStore] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const errorFlashTimerRef = useRef<number | null>(null);

  const { activeSeconds, isPaused, recordActivity, resetTimer } = useChillTimer();
  const pool = PACKS[profile.activePack];

  const isMobileUI =
    Capacitor.isNativePlatform() ||
    (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches);

  useEffect(() => {
    initAds();
    return () => {
      if (errorFlashTimerRef.current !== null) {
        window.clearTimeout(errorFlashTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    savePlayerProfile(profile);
    document.documentElement.setAttribute('data-theme', profile.activeTheme);
  }, [profile]);

  useEffect(() => {
    const key = `${BOARD_STORAGE_KEY}-${profile.activePack}-${isDailyMode ? getDailySeedNumber() : 'endless'}`;
    const livesKey = `${LIVES_STORAGE_KEY}-${profile.activePack}-${isDailyMode ? getDailySeedNumber() : 'endless'}`;
    try {
      localStorage.setItem(key, JSON.stringify(serializeBoardState(board)));
      localStorage.setItem(livesKey, String(lives));
    } catch {
      // ignore quota errors
    }
  }, [board, lives, profile.activePack, isDailyMode]);

  const activeWord: PlacedWord | null = useMemo(() => {
    if (!activeCell) return null;
    const cell = board.cells.get(cellKey(activeCell.x, activeCell.y));
    if (!cell || cell.wordIds.length === 0) return null;
    const exact = cell.wordIds
      .map((id) => board.words.get(id))
      .find((w) => w && w.direction === direction);
    return exact ?? board.words.get(cell.wordIds[0]) ?? null;
  }, [board, activeCell, direction]);

  const isCompactViewport =
    typeof window !== 'undefined' ? window.innerWidth < 768 : false;

  const panToCoords = useCallback(
    (gx: number, gy: number, targetZoom = zoom) => {
      const compact = typeof window !== 'undefined' && window.innerWidth < 768;
      setPan({
        x: -(gx * CELL_STEP + CELL_STEP / 2) * targetZoom,
        y: -(gy * CELL_STEP + CELL_STEP / 2) * targetZoom - (compact || isMobileUI ? 145 : 65),
      });
    },
    [zoom, isMobileUI],
  );

  const panToWord = useCallback(
    (word: PlacedWord | null, targetZoom = zoom) => {
      if (!word) return;
      const cells = getWordCells(word);
      const mid = cells[Math.floor(cells.length / 2)];
      panToCoords(mid.x, mid.y, targetZoom);
    },
    [panToCoords, zoom],
  );

  useEffect(() => {
    if (screen !== 'game') return;
    const firstWord = activeWord ?? Array.from(board.words.values())[0] ?? null;
    if (!firstWord) return;
    const nextZoom = isCompactViewport ? 0.8 : 1;
    setZoom(nextZoom);
    panToWord(firstWord, nextZoom);
    // Run once when entering the game screen
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen]);

  const handleSolveSideEffects = useCallback(
    (nextBoard: BoardState, newlySolvedIds: string[], expandedIds: string[]) => {
      if (newlySolvedIds.length > 0) {
        const gemReward = newlySolvedIds.length * 5 + (expandedIds.length > 0 ? 15 : 0);

        if (expandedIds.length > 0) {
          hapticStarExpand();
          playStarExpandArpeggio(profile.soundEnabled);
          const spawned = nextBoard.words.get(expandedIds[0])?.spawnedAt ?? Date.now();
          setRecentSpawnTimestamp(spawned);
          toast.success(`Hidden frontier bloomed · +${gemReward} Gems`);
        } else {
          hapticWordSolved();
          playWordSolveChime(profile.soundEnabled);
          toast.success(`Word bloomed · +${gemReward} Gems`);
        }

        setProfile((p) => {
          const withGems = { ...p, gems: p.gems + gemReward };
          return isDailyMode ? recordDailySolve(withGems) : withGems;
        });

        if (!profile.isPro && nextBoard.solvedCount > 0 && nextBoard.solvedCount % 15 === 0) {
          showLightInterstitial();
        }
      }
    },
    [isDailyMode, profile.isPro, profile.soundEnabled],
  );

  const handleCellClick = useCallback(
    (x: number, y: number) => {
      recordActivity();
      hapticCellSelect();
      const cell = board.cells.get(cellKey(x, y));
      if (!cell) return;

      if (activeCell && activeCell.x === x && activeCell.y === y && cell.wordIds.length > 1) {
        setDirection((d) => (d === 'across' ? 'down' : 'across'));
        return;
      }

      setActiveCell({ x, y });
      const hasCurrentDir = cell.wordIds.some((id) => board.words.get(id)?.direction === direction);
      if (!hasCurrentDir) {
        const firstW = board.words.get(cell.wordIds[0]);
        if (firstW) setDirection(firstW.direction);
      }
    },
    [activeCell, board, direction, recordActivity],
  );

  const advanceInWord = useCallback(
    (word: PlacedWord, fromX: number, fromY: number, currentBoard: BoardState) => {
      const cells = getWordCells(word);
      const idx = cells.findIndex((c) => c.x === fromX && c.y === fromY);
      if (idx === -1) return;
      for (let i = idx + 1; i < cells.length; i++) {
        const c = currentBoard.cells.get(cellKey(cells[i].x, cells[i].y));
        if (c && !c.userInput) {
          setActiveCell({ x: cells[i].x, y: cells[i].y });
          return;
        }
      }
      if (idx + 1 < cells.length) {
        setActiveCell({ x: cells[idx + 1].x, y: cells[idx + 1].y });
      }
    },
    [],
  );

  const jumpToUnsolvedWord = useCallback(
    (reverse = false) => {
      const unsolved = Array.from(board.words.values()).filter((w) => !w.solved);
      if (unsolved.length === 0) return;
      hapticCellSelect();
      const curIdx = activeWord ? unsolved.findIndex((w) => w.id === activeWord.id) : -1;
      const nextIdx = reverse
        ? (curIdx - 1 + unsolved.length) % unsolved.length
        : (curIdx + 1) % unsolved.length;
      const target = unsolved[nextIdx];
      setDirection(target.direction);
      const cells = getWordCells(target);
      const firstEmpty =
        cells.find((c) => !board.cells.get(cellKey(c.x, c.y))?.userInput) ?? cells[0];
      setActiveCell({ x: firstEmpty.x, y: firstEmpty.y });
      panToWord(target);
    },
    [activeWord, board, panToWord],
  );

  const handleToggleDirection = useCallback(() => {
    if (!activeCell) return;
    recordActivity();
    const cell = board.cells.get(cellKey(activeCell.x, activeCell.y));
    if (cell && cell.wordIds.length > 1) {
      hapticCellSelect();
      setDirection((d) => (d === 'across' ? 'down' : 'across'));
    }
  }, [activeCell, board, recordActivity]);

  const triggerWordErrorFlash = useCallback((wordId: string, nextLives: number) => {
    if (errorFlashTimerRef.current !== null) {
      window.clearTimeout(errorFlashTimerRef.current);
    }
    setErrorWordId(wordId);
    hapticWordError();
    toast.error(
      nextLives > 0
        ? `Not quite right · ${nextLives} ${nextLives === 1 ? 'heart' : 'hearts'} left`
        : 'Out of lives — restore 3 hearts to keep growing',
    );
    errorFlashTimerRef.current = window.setTimeout(() => {
      setErrorWordId(null);
      errorFlashTimerRef.current = null;
    }, 900);
  }, []);

  const handleLetterInput = useCallback(
    (letter: string) => {
      if (!activeCell) return;
      recordActivity();
      hapticKeyTap();
      playKeyClick(profile.soundEnabled);
      setShowCheckErrors(false);
      const res = setCellInput(board, activeCell.x, activeCell.y, letter.toUpperCase(), pool);
      setBoard(res.state);
      handleSolveSideEffects(res.state, res.newlySolvedWordIds, res.expandedWordIds);
      if (activeWord) {
        const updatedWord = res.state.words.get(activeWord.id);
        if (updatedWord && !updatedWord.solved) {
          const allFilled = getWordCells(updatedWord).every((c) => {
            const cell = res.state.cells.get(cellKey(c.x, c.y));
            return Boolean(cell && cell.userInput.length > 0);
          });
          if (allFilled) {
            const nextLives = Math.max(0, lives - 1);
            setLives(nextLives);
            triggerWordErrorFlash(updatedWord.id, nextLives);
          }
        }
        advanceInWord(activeWord, activeCell.x, activeCell.y, res.state);
      }
    },
    [
      activeCell,
      activeWord,
      advanceInWord,
      board,
      handleSolveSideEffects,
      lives,
      pool,
      profile.soundEnabled,
      recordActivity,
      triggerWordErrorFlash,
    ],
  );

  const handleBackspace = useCallback(() => {
    if (!activeCell) return;
    recordActivity();
    hapticKeyTap();
    playKeyClick(profile.soundEnabled);
    setShowCheckErrors(false);
    setErrorWordId(null);
    const cell = board.cells.get(cellKey(activeCell.x, activeCell.y));
    if (!cell) return;
    if (cell.userInput) {
      const res = setCellInput(board, activeCell.x, activeCell.y, '', pool);
      setBoard(res.state);
    } else if (activeWord) {
      const cells = getWordCells(activeWord);
      const idx = cells.findIndex((c) => c.x === activeCell.x && c.y === activeCell.y);
      if (idx > 0) {
        const prev = cells[idx - 1];
        setActiveCell({ x: prev.x, y: prev.y });
        const res = setCellInput(board, prev.x, prev.y, '', pool);
        setBoard(res.state);
      }
    }
  }, [activeCell, activeWord, board, pool, profile.soundEnabled, recordActivity]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (screen !== 'game' || showStore || showShare || showGuide || lives <= 0) return;
      if (e.metaKey || e.ctrlKey) return;

      if (e.altKey && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        if (activeWord) {
          recordActivity();
          hapticCellSelect();
          setBoard((b) => cycleWordClue(b, activeWord.id));
        }
        return;
      }

      if (e.key === 'Tab') {
        e.preventDefault();
        recordActivity();
        jumpToUnsolvedWord(e.shiftKey);
        return;
      }

      if (!activeCell) return;

      if (e.key === ' ') {
        e.preventDefault();
        handleToggleDirection();
        return;
      }

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        recordActivity();
        const dx = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        const dy = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
        const nx = activeCell.x + dx;
        const ny = activeCell.y + dy;
        if (board.cells.has(cellKey(nx, ny))) {
          hapticCellSelect();
          setActiveCell({ x: nx, y: ny });
          if (dx !== 0) setDirection('across');
          if (dy !== 0) setDirection('down');
        }
        return;
      }

      if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
        return;
      }

      if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        handleLetterInput(e.key);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeCell,
    activeWord,
    board,
    handleBackspace,
    handleLetterInput,
    handleToggleDirection,
    jumpToUnsolvedWord,
    lives,
    recordActivity,
    screen,
    showGuide,
    showShare,
    showStore,
  ]);

  const handleRevealLetter = async () => {
    if (!activeCell || adLoading) return;
    const cell = board.cells.get(cellKey(activeCell.x, activeCell.y));
    if (!cell || cell.userInput.toUpperCase() === cell.letter) return;

    recordActivity();

    if (profile.hintTokens > 0) {
      setProfile((p) => ({ ...p, hintTokens: Math.max(0, p.hintTokens - 1) }));
    } else if (!profile.isPro) {
      setAdLoading(true);
      try {
        const rewarded = await showRewardedAdForLetterHint();
        if (!rewarded) return;
      } finally {
        setAdLoading(false);
      }
    }

    hapticHintRevealed();
    const res = revealCell(board, activeCell.x, activeCell.y, pool);
    setBoard(res.state);
    handleSolveSideEffects(res.state, res.newlySolvedWordIds, res.expandedWordIds);
  };

  const switchBoard = (nextPack: WordPackId, nextDaily: boolean, forceFresh = false) => {
    const nextBoard = forceFresh
      ? generateSeed(
          PACKS[nextPack],
          nextDaily ? createSeededRng(getDailySeedNumber()) : Math.random,
        )
      : loadInitialBoard(nextPack, nextDaily);
    setBoard(nextBoard);
    setLives(forceFresh ? MAX_LIVES : loadLives(nextPack, nextDaily));
    const firstWord = Array.from(nextBoard.words.values())[0];
    setActiveCell(firstWord ? { x: firstWord.x, y: firstWord.y } : null);
    setDirection(firstWord?.direction ?? 'across');
    setPan({ x: 0, y: 0 });
    setZoom(1);
    setRecentSpawnTimestamp(0);
    setShowCheckErrors(false);
    if (forceFresh) resetTimer();
  };

  const handleReviveWithAd = async () => {
    if (adLoading) return;
    setAdLoading(true);
    try {
      const rewarded = await showRewardedAdForLetterHint();
      if (rewarded) {
        hapticWordSolved();
        setLives(MAX_LIVES);
        toast.success('3 hearts restored');
      }
    } finally {
      setAdLoading(false);
    }
  };

  const handleReviveWithGems = () => {
    if (profile.gems < REVIVE_GEM_COST) return;
    hapticWordSolved();
    setProfile((p) => ({ ...p, gems: p.gems - REVIVE_GEM_COST }));
    setLives(MAX_LIVES);
    toast.success(`3 hearts restored · -${REVIVE_GEM_COST} Gems`);
  };

  const handleResetWorld = () => {
    hapticCellSelect();
    switchBoard(profile.activePack, isDailyMode, true);
    toast.info('Planted a fresh word garden');
  };

  const handleToggleDaily = () => {
    hapticCellSelect();
    const nextDaily = !isDailyMode;
    setIsDailyMode(nextDaily);
    switchBoard(profile.activePack, nextDaily, false);
    toast.info(nextDaily ? 'Switched to Daily Seed' : 'Switched to Endless Garden');
  };

  const handleSelectTheme = (theme: BoardThemeId) => {
    hapticCellSelect();
    setProfile((p) => ({ ...p, activeTheme: theme }));
  };

  const handlePurchase = (productId: ProductId) => {
    hapticWordSolved();
    setProfile((p) => applyProductPurchase(p, productId));
    toast.success('Garden pack unlocked');
  };

  const handleWatchAdForHint = async () => {
    if (adLoading) return;
    setAdLoading(true);
    try {
      const rewarded = await showRewardedAdForLetterHint();
      if (rewarded) {
        hapticHintRevealed();
        setProfile((p) => ({ ...p, hintTokens: p.hintTokens + 1 }));
        toast.success('+1 Hint token earned');
      }
    } finally {
      setAdLoading(false);
    }
  };

  if (screen === 'landing') {
    return (
      <>
        <Toaster />
        <LandingPage
          profile={profile}
          solvedCount={board.solvedCount}
          totalWords={board.words.size}
          lives={lives}
          onPlayEndless={() => {
            hapticCellSelect();
            if (isDailyMode) {
              setIsDailyMode(false);
              switchBoard(profile.activePack, false, false);
            }
            setScreen('game');
          }}
          onPlayDaily={() => {
            hapticCellSelect();
            setIsDailyMode(true);
            switchBoard(profile.activePack, true, false);
            setScreen('game');
          }}
          onOpenStore={() => {
            hapticCellSelect();
            setShowStore(true);
          }}
          onOpenGuide={() => {
            hapticCellSelect();
            setShowGuide(true);
          }}
        />

        {showStore && (
          <StoreModal
            profile={profile}
            adLoading={adLoading}
            onClose={() => setShowStore(false)}
            onSelectTheme={handleSelectTheme}
            onPurchase={handlePurchase}
            onWatchAdForHint={handleWatchAdForHint}
          />
        )}

        {showGuide && <OnboardingModal onStart={() => setShowGuide(false)} />}
      </>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-background text-foreground">
      <Toaster />

      <HudBar
        activeSeconds={activeSeconds}
        isPaused={isPaused}
        solvedCount={board.solvedCount}
        totalWords={board.words.size}
        lives={lives}
        gems={profile.gems}
        hintTokens={profile.hintTokens}
        isPro={profile.isPro}
        isDailyMode={isDailyMode}
        dailyStreak={profile.dailyStreak}
        soundEnabled={profile.soundEnabled}
        adLoading={adLoading}
        onGoHome={() => {
          hapticCellSelect();
          setScreen('landing');
        }}
        onRevealLetter={handleRevealLetter}
        onCheckBoard={() => {
          hapticCellSelect();
          setShowCheckErrors((v) => !v);
        }}
        onToggleDaily={handleToggleDaily}
        onToggleSound={() => setProfile((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
        onOpenStore={() => {
          hapticCellSelect();
          setShowStore(true);
        }}
        onOpenShare={() => {
          hapticCellSelect();
          setShowShare(true);
        }}
        onRecenter={() => {
          hapticCellSelect();
          panToWord(activeWord);
        }}
        onNewBoard={() => {
          hapticCellSelect();
          switchBoard(profile.activePack, isDailyMode, true);
        }}
      />

      <InfiniteBoard
        board={board}
        activeCell={activeCell}
        activeWord={activeWord}
        pan={pan}
        zoom={zoom}
        onPanChange={setPan}
        onZoomChange={setZoom}
        onCellClick={handleCellClick}
        recentSpawnTimestamp={recentSpawnTimestamp}
        showCheckErrors={showCheckErrors}
        errorWordId={errorWordId}
      />

      <Minimap board={board} activeCell={activeCell} onJumpTo={panToCoords} />

      {/* Bottom Clue Dock & Mobile Keyboard */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2 px-3 pb-3">
        <div className="pointer-events-auto flex w-full flex-col items-center gap-2">
          <ClueBar
            word={activeWord}
            onCycleClue={() => {
              if (!activeWord) return;
              recordActivity();
              hapticCellSelect();
              setBoard((b) => cycleWordClue(b, activeWord.id));
            }}
            onNextUnsolved={() => {
              recordActivity();
              jumpToUnsolvedWord(false);
            }}
          />

          <div className={isMobileUI ? 'flex w-full justify-center' : 'flex w-full justify-center md:hidden'}>
            <MobileKeyboard
              onLetter={handleLetterInput}
              onBackspace={handleBackspace}
              onToggleDirection={handleToggleDirection}
            />
          </div>
        </div>
      </div>

      {lives <= 0 && (
        <ReviveModal
          solvedCount={board.solvedCount}
          gems={profile.gems}
          adLoading={adLoading}
          onReviveWithAd={handleReviveWithAd}
          onReviveWithGems={handleReviveWithGems}
          onResetWorld={handleResetWorld}
        />
      )}

      {showStore && (
        <StoreModal
          profile={profile}
          adLoading={adLoading}
          onClose={() => setShowStore(false)}
          onSelectTheme={handleSelectTheme}
          onPurchase={handlePurchase}
          onWatchAdForHint={handleWatchAdForHint}
        />
      )}

      {showShare && (
        <ShareModal
          board={board}
          activeSeconds={activeSeconds}
          dailyStreak={profile.dailyStreak}
          isDailyMode={isDailyMode}
          onClose={() => setShowShare(false)}
        />
      )}
    </div>
  );
}

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ChevronLeft, Lock, RotateCcw, X } from 'lucide-react';
import { AppId } from '../../../types';
import {
  GRID_SIZE,
  TOTAL_MINES,
  MineCell,
  createEmptyBoard,
  populateMinesAfterFirstClick,
  revealCellOnBoard,
  getNeighbors,
} from './minesweeperLogic';
import { useSettings } from '../../../context/SettingsContext';
import { vibrate, playTapSound, playUnlockSound, playGlitchSound } from '../../../utils/haptics';
import { CellScuffOverlay, CrimsonCrossMarker, BoardSnowOverlay } from './MinesweeperArtwork';

const NUMBER_COLORS: Record<number, string> = {
  1: 'text-[#7dd3fc]',
  2: 'text-[#6ee7b7]',
  3: 'text-[#f87171]',
  4: 'text-[#c084fc]',
  5: 'text-[#fbbf24]',
};

const MINESWEEPER_STORAGE_KEY = 'ios18_minesweeper_state_v1';

type GameStatus = 'idle' | 'playing' | 'won' | 'lost';

interface StoredMinesweeperState {
  board: MineCell[];
  status: GameStatus;
  elapsed: number;
}

function loadStoredGame(): StoredMinesweeperState {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(MINESWEEPER_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.board) && parsed.board.length === GRID_SIZE * GRID_SIZE) {
          return {
            board: parsed.board,
            status: parsed.status || 'idle',
            elapsed: typeof parsed.elapsed === 'number' ? parsed.elapsed : 0,
          };
        }
      }
    } catch {
      // Fallback
    }
  }
  return {
    board: createEmptyBoard(GRID_SIZE),
    status: 'idle',
    elapsed: 0,
  };
}

export const MinesweeperApp: React.FC<{
  onBack: () => void;
  onNavigateApp?: (appId: AppId) => void;
}> = ({ onBack, onNavigateApp }) => {
  const { unlockQuestStep, cipherCode } = useSettings();
  const reducedMotion = useReducedMotion();

  const [gameState, setGameState] = useState<StoredMinesweeperState>(loadStoredGame);
  const [flagMode, setFlagMode] = useState(false);

  const { board, status, elapsed } = gameState;

  useEffect(() => {
    try {
      window.localStorage.setItem(MINESWEEPER_STORAGE_KEY, JSON.stringify(gameState));
    } catch {
      // Ignore
    }
  }, [gameState]);

  useEffect(() => {
    if (status !== 'playing') return;
    const interval = setInterval(() => {
      setGameState((prev) =>
        prev.status === 'playing' ? { ...prev, elapsed: Math.min(3599, prev.elapsed + 1) } : prev
      );
    }, 1000);
    return () => clearInterval(interval);
  }, [status]);

  const handleNewGame = useCallback(() => {
    vibrate(18);
    playTapSound(480, 0.04);
    setGameState({
      board: createEmptyBoard(GRID_SIZE),
      status: 'idle',
      elapsed: 0,
    });
    setFlagMode(false);
  }, []);

  useEffect(() => {
    const onReset = () => {
      setGameState({
        board: createEmptyBoard(GRID_SIZE),
        status: 'idle',
        elapsed: 0,
      });
      setFlagMode(false);
      try {
        window.localStorage.removeItem(MINESWEEPER_STORAGE_KEY);
      } catch {}
    };
    window.addEventListener('ios18_quest_reset', onReset);
    return () => window.removeEventListener('ios18_quest_reset', onReset);
  }, []);

  const triggerWinCelebration = useCallback(() => {
    vibrate([40, 80, 140]);
    playUnlockSound();
    unlockQuestStep('minesweeper');
    confetti({
      particleCount: 70,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#e2e8f0', '#94a3b8', '#ef4444', '#ffffff'],
    });
  }, [unlockQuestStep]);

  const toggleFlag = (index: number) => {
    if (status === 'won' || status === 'lost') return;
    const cell = board[index];
    if (!cell || cell.isRevealed) return;

    vibrate(15);
    playTapSound(620, 0.04);
    setGameState((prev) => ({
      ...prev,
      board: prev.board.map((c, idx) => (idx === index ? { ...c, isFlagged: !c.isFlagged } : c)),
    }));
  };

  const handleCellAction = (index: number) => {
    if (status === 'won' || status === 'lost') return;
    const currentCell = board[index];
    if (!currentCell) return;

    if (flagMode) {
      toggleFlag(index);
      return;
    }

    if (currentCell.isFlagged) return;

    if (currentCell.isRevealed && currentCell.neighborMines > 0) {
      const neighbors = getNeighbors(index, GRID_SIZE);
      const flaggedCount = neighbors.filter((nIdx) => board[nIdx].isFlagged).length;
      if (flaggedCount === currentCell.neighborMines) {
        let nextBoard = board;
        let hitMine = false;
        let won = false;
        for (const nIdx of neighbors) {
          if (!nextBoard[nIdx].isRevealed && !nextBoard[nIdx].isFlagged) {
            const res = revealCellOnBoard(nextBoard, nIdx, GRID_SIZE);
            nextBoard = res.board;
            if (res.hitMine) hitMine = true;
            if (res.won) won = true;
          }
        }
        setGameState((prev) => ({
          ...prev,
          board: nextBoard,
          status: hitMine ? 'lost' : won ? 'won' : prev.status,
        }));
        if (hitMine) {
          vibrate([70, 60, 90]);
          playGlitchSound();
        } else if (won) {
          triggerWinCelebration();
        } else {
          vibrate(12);
          playTapSound(540, 0.04);
        }
      }
      return;
    }

    if (currentCell.isRevealed) return;

    let workingBoard = board;
    let nextStatus: GameStatus = status;
    if (status === 'idle') {
      workingBoard = populateMinesAfterFirstClick(board, index, TOTAL_MINES, GRID_SIZE);
      nextStatus = 'playing';
    }

    const result = revealCellOnBoard(workingBoard, index, GRID_SIZE);
    if (result.hitMine) {
      nextStatus = 'lost';
      vibrate([70, 60, 90]);
      playGlitchSound();
    } else if (result.won) {
      nextStatus = 'won';
      triggerWinCelebration();
    } else {
      vibrate(12);
      playTapSound(540, 0.04);
    }

    setGameState((prev) => ({
      ...prev,
      board: result.board,
      status: nextStatus,
    }));
  };

  const flagsCount = board.filter((c) => c.isFlagged).length;
  const minesRemaining = Math.max(0, TOTAL_MINES - flagsCount);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-[#07080c] text-white select-none z-30 overflow-hidden font-mono">
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'radial-gradient(circle at 18% 22%, rgba(226,232,240,0.45) 1px, transparent 1.5px), radial-gradient(circle at 82% 16%, rgba(226,232,240,0.35) 1.5px, transparent 2px), radial-gradient(circle at 68% 78%, rgba(226,232,240,0.4) 1px, transparent 1.5px), radial-gradient(circle at 24% 84%, rgba(226,232,240,0.3) 1.5px, transparent 2px)',
          backgroundSize: '180px 180px',
        }}
      />

      <header className="relative z-20 flex items-center justify-between px-3.5 py-2.5 border-b border-white/10 bg-[#090b10]/90 backdrop-blur-md font-sans">
        <button
          type="button"
          onClick={() => {
            vibrate(15);
            playTapSound(420, 0.04);
            onBack();
          }}
          aria-label="Назад из Сапёра"
          className="flex items-center gap-1 text-zinc-300 hover:text-white active:scale-95 transition-all py-1 px-1.5 -ml-1 rounded-lg"
        >
          <ChevronLeft className="w-5 h-5 stroke-[2.2]" />
          <span className="text-sm font-medium">Назад</span>
        </button>

        <span className="text-xs font-mono uppercase tracking-[0.2em] text-zinc-300">
          САПЁР • СЕКТОР 6x6
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleNewGame}
            aria-label="Новая партия"
            title="Перезапустить сектор"
            className="w-7 h-7 rounded-lg bg-white/[0.06] hover:bg-white/12 active:scale-90 border border-white/10 flex items-center justify-center text-zinc-300 transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              vibrate(15);
              playTapSound(400, 0.04);
              onBack();
            }}
            aria-label="Закрыть сапёр"
            className="w-7 h-7 rounded-lg bg-white/[0.06] hover:bg-white/12 active:scale-90 border border-white/10 flex items-center justify-center text-zinc-300 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="relative z-10 flex-1 overflow-y-auto px-4 pt-2.5 pb-7 flex flex-col items-center justify-between gap-2 overscroll-contain touch-pan-y">
        <div className="w-full max-w-[320px] shrink-0 space-y-2">
          <div className="w-full rounded-lg bg-[#0d0f15]/95 border border-white/20 px-4 py-2 flex items-center justify-between shadow-[0_8px_24px_rgba(0,0,0,0.65)]">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400">МИНЫ:</div>
              <div className="text-xl font-bold text-[#e05252] leading-tight mt-0.5">
                {String(minesRemaining).padStart(2, '0')}
              </div>
            </div>

            <div className="text-center">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">СЕКТОР:</div>
              <div className="text-xl font-bold text-white leading-tight mt-0.5">6x6</div>
            </div>

            <div className="text-right">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">ВРЕМЯ:</div>
              <div className="text-xl font-bold text-[#e05252] leading-tight mt-0.5">
                {formatTimer(elapsed)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              data-testid="minesweeper-mode-dig"
              onClick={() => {
                vibrate(10);
                playTapSound(500, 0.03);
                setFlagMode(false);
              }}
              className={`py-2 px-2 rounded-lg text-xs font-mono font-bold tracking-wider transition-all border ${
                !flagMode
                  ? 'bg-[#161922] text-white border-[#c84b4b] shadow-[0_0_12px_rgba(200,75,75,0.25),inset_0_0_8px_rgba(200,75,75,0.12)]'
                  : 'bg-[#0e1017] text-slate-400 border-white/15 hover:text-slate-200'
              }`}
            >
              [ ВЗЛОМ СЕКТОРА ]
            </button>

            <button
              type="button"
              data-testid="minesweeper-mode-flag"
              onClick={() => {
                vibrate(10);
                playTapSound(520, 0.03);
                setFlagMode(true);
              }}
              className={`py-2 px-2 rounded-lg text-xs font-mono font-bold tracking-wider transition-all border ${
                flagMode
                  ? 'bg-[#161922] text-white border-[#c84b4b] shadow-[0_0_12px_rgba(200,75,75,0.25),inset_0_0_8px_rgba(200,75,75,0.12)]'
                  : 'bg-[#0e1017] text-slate-400 border-white/15 hover:text-slate-200'
              }`}
            >
              [ МЕТКА (<span className="text-[#e05252]">†</span>) ]
            </button>
          </div>
        </div>

        <motion.div
          animate={status === 'lost' && !reducedMotion ? { x: [-8, 8, -6, 6, -3, 3, 0] } : { x: 0 }}
          transition={{ duration: 0.35 }}
          data-testid="minesweeper-grid"
          className="phone-minesweeper-grid relative w-full max-w-[320px] aspect-square mx-auto shrink-0 p-[8px] bg-[#06080d] border border-slate-300/25 rounded-2xl overflow-hidden shadow-[0_18px_45px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.14)] grid grid-cols-6 grid-rows-6 gap-[5px]"
        >
          {board.map((cell) => {
            const isRevealed = cell.isRevealed;
            const isMine = cell.isMine;
            const isFlagged = cell.isFlagged;
            const numberColor = NUMBER_COLORS[cell.neighborMines] || 'text-[#fbbf24]';

            return (
              <button
                key={cell.index}
                type="button"
                data-testid={`mine-cell-${cell.index}`}
                data-revealed={isRevealed ? 'true' : 'false'}
                onClick={() => handleCellAction(cell.index)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  toggleFlag(cell.index);
                }}
                aria-label={`Клетка ${cell.row + 1}-${cell.col + 1}`}
                style={{
                  backgroundImage: isRevealed
                    ? undefined
                    : 'linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.06) 45%, rgba(0,0,0,0.22) 100%)',
                }}
                className={`relative w-full h-full min-w-0 min-h-0 rounded-[7px] font-mono flex items-center justify-center transition-all duration-150 select-none overflow-hidden ${
                  isRevealed
                    ? isMine
                      ? 'bg-[#3b1219] border border-[#ef4444]/80 text-[#fca5a5] shadow-[inset_0_2px_10px_rgba(239,68,68,0.4)]'
                      : 'bg-[#07090f] border border-white/[0.045] shadow-[inset_0_3px_8px_rgba(0,0,0,0.95)]'
                    : 'bg-[#404b68] hover:bg-[#4c597a] active:scale-[0.95] active:bg-[#323b52] border-t border-l border-white/40 border-r border-b border-r-black/65 border-b-black/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.32),inset_0_-2px_0_rgba(0,0,0,0.48),0_2px_5px_rgba(0,0,0,0.55)] cursor-pointer'
                }`}
              >
                {!isRevealed && <CellScuffOverlay index={cell.index} isRevealed={false} />}

                {isRevealed && !isMine && cell.neighborMines === 0 && (
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-slate-500/20"
                  />
                )}

                {!isRevealed && isFlagged && <CrimsonCrossMarker className="w-6 h-7 relative z-10" />}

                {isRevealed && isMine && (
                  <span className="text-lg font-black text-[#ef4444] drop-shadow-[0_0_8px_rgba(239,68,68,0.85)] relative z-10">
                    ✦
                  </span>
                )}

                {isRevealed && !isMine && cell.neighborMines > 0 && (
                  <span
                    className={`text-[24px] font-mono font-extrabold leading-none select-none relative z-10 ${numberColor}`}
                    style={{ textShadow: '0 0 12px rgba(255,255,255,0.18)' }}
                  >
                    {cell.neighborMines}
                  </span>
                )}
              </button>
            );
          })}

          <BoardSnowOverlay />
        </motion.div>

        <div className="w-full max-w-[320px] shrink-0 min-h-[60px] flex items-center">
          <AnimatePresence mode="wait">
            {status === 'won' ? (
              <motion.div
                key="won-system-card"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                data-testid="minesweeper-win-banner"
                className="w-full p-3 rounded-xl bg-[#1a1c22]/95 border border-white/20 shadow-[0_12px_30px_rgba(0,0,0,0.8)] font-sans"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-white tracking-wide">
                    ПодвалГрам • <span className="font-mono text-amber-300">КОД ПЕРЕХВАЧЕН</span>
                  </div>
                  <button
                    type="button"
                    onClick={onBack}
                    className="text-[11px] font-mono text-zinc-400 hover:text-white transition-colors"
                  >
                    [ ЗАКРЫТЬ ]
                  </button>
                </div>
                <div className="text-xs text-zinc-200 mt-1 leading-relaxed font-mono">
                  Последние 2 цифры: <strong className="text-amber-300">••27</strong>
                  <span className="text-zinc-400"> · шифр: </span>
                  <strong className="text-white">{cipherCode}</strong>
                </div>
                {onNavigateApp && (
                  <button
                    type="button"
                    data-testid="minesweeper-open-safe-btn"
                    onClick={() => {
                      vibrate(25);
                      playTapSound(580, 0.05);
                      onNavigateApp('safe');
                    }}
                    className="mt-2.5 w-full py-2 px-3 rounded-lg bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 hover:brightness-110 active:scale-[0.98] text-xs font-sans font-bold text-white flex items-center justify-center gap-1.5 shadow-[0_6px_18px_rgba(244,63,94,0.35)] transition-all"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Открыть VIP Сейф →</span>
                  </button>
                )}
              </motion.div>
            ) : status === 'lost' ? (
              <motion.div
                key="lost-system-card"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="w-full p-3 rounded-xl bg-[#221215]/95 border border-[#c84b4b]/50 shadow-[0_12px_30px_rgba(0,0,0,0.8)] flex items-center justify-between gap-3 font-mono"
              >
                <div className="text-xs text-rose-200 leading-snug">
                  <div className="font-bold text-[#ef4444]">СЕКТОР ПОВРЕЖДЁН</div>
                  <div className="text-[11px] text-zinc-300 mt-0.5">
                    Сработала мина. Повторите взлом.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleNewGame}
                  className="px-3 py-2 rounded-lg bg-[#c84b4b] hover:bg-[#d95353] active:scale-95 text-xs font-bold text-white shrink-0 transition-all"
                >
                  [ ЗАНОВО ]
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="idle-system-card"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full py-2 px-3 rounded-xl bg-[#0d0f15]/80 border border-white/10 text-center text-[11px] font-mono text-slate-400"
              >
                Взломайте все безопасные сектора (4 мины), чтобы перехватить данные
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default MinesweeperApp;

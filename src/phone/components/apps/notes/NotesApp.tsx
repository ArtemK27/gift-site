import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Pin, Search, AlertTriangle, X } from 'lucide-react';
import { vibrate, playTapSound, playUnlockSound } from '../../../utils/haptics';
import { useSettings } from '../../../context/SettingsContext';
import {
  BagInventoryItem,
  BudgetChecklistItem,
  DEFAULT_BAG_ITEMS,
  DEFAULT_BUDGET_ITEMS,
  LYRIC_SLOTS,
  NOTES_BAGS_STORAGE_KEY,
  NOTES_BUDGET_STORAGE_KEY,
  NOTES_LYRICS_STORAGE_KEY,
} from './notesData';
import { RootNoteView } from './RootNoteView';
import { BudgetNoteView } from './BudgetNoteView';
import { LyricsNoteView } from './LyricsNoteView';
import { BagsNoteView } from './BagsNoteView';

export interface NotesAppProps {
  onBack: () => void;
}

export const NotesApp: React.FC<NotesAppProps> = ({ onBack }) => {
  const { questProgress, unlockQuestStep } = useSettings();
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [spoilerSparks, setSpoilerSparks] = useState<number[]>([]);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sparkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isSecondDigitRevealed = Boolean(questProgress.notesUnlocked);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) clearTimeout(toastTimerRef.current);
      if (sparkTimerRef.current !== null) clearTimeout(sparkTimerRef.current);
    };
  }, []);

  const [bagItems, setBagItems] = useState<BagInventoryItem[]>(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const raw = window.localStorage.getItem(NOTES_BAGS_STORAGE_KEY);
        if (raw) return JSON.parse(raw);
      } catch {}
    }
    return DEFAULT_BAG_ITEMS;
  });

  const [budgetItems, setBudgetItems] = useState<BudgetChecklistItem[]>(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const raw = window.localStorage.getItem(NOTES_BUDGET_STORAGE_KEY);
        if (raw) return JSON.parse(raw);
      } catch {}
    }
    return DEFAULT_BUDGET_ITEMS;
  });

  const [lyricIndices, setLyricIndices] = useState<[number, number, number]>(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const raw = window.localStorage.getItem(NOTES_LYRICS_STORAGE_KEY);
        if (raw) return JSON.parse(raw);
      } catch {}
    }
    return [0, 0, 0];
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(NOTES_BAGS_STORAGE_KEY, JSON.stringify(bagItems));
    } catch {}
  }, [bagItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(NOTES_BUDGET_STORAGE_KEY, JSON.stringify(budgetItems));
    } catch {}
  }, [budgetItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(NOTES_LYRICS_STORAGE_KEY, JSON.stringify(lyricIndices));
    } catch {}
  }, [lyricIndices]);

  useEffect(() => {
    const onReset = () => {
      setBagItems(DEFAULT_BAG_ITEMS);
      setBudgetItems(DEFAULT_BUDGET_ITEMS);
      setLyricIndices([0, 0, 0]);
      try {
        window.localStorage.removeItem(NOTES_BAGS_STORAGE_KEY);
        window.localStorage.removeItem(NOTES_BUDGET_STORAGE_KEY);
        window.localStorage.removeItem(NOTES_LYRICS_STORAGE_KEY);
      } catch {}
    };
    window.addEventListener('ios18_quest_reset', onReset);
    return () => window.removeEventListener('ios18_quest_reset', onReset);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 2300);
  };

  const handleToggleBagItem = (item: BagInventoryItem) => {
    vibrate(18);
    playTapSound(640, 0.04);
    setBagItems((prev) =>
      prev.map((entry) => (entry.id === item.id ? { ...entry, packed: !entry.packed } : entry))
    );
  };

  const handleToggleBudgetItem = (item: BudgetChecklistItem) => {
    if (item.lockedByCreator) {
      vibrate([40, 60, 40]);
      playTapSound(220, 0.06);
      showToast('madk1d запретил менять этот пункт 🔥');
      return;
    }
    vibrate(20);
    playTapSound(680, 0.04);
    setBudgetItems((prev) =>
      prev.map((entry) => (entry.id === item.id ? { ...entry, checked: !entry.checked } : entry))
    );
  };

  const handleScratchSpoiler = () => {
    if (isSecondDigitRevealed) return;
    vibrate([30, 50, 80]);
    playUnlockSound();
    setSpoilerSparks([1, 2, 3, 4, 5, 6, 7, 8]);
    unlockQuestStep('notes');
    if (sparkTimerRef.current !== null) clearTimeout(sparkTimerRef.current);
    sparkTimerRef.current = setTimeout(() => setSpoilerSparks([]), 800);
  };

  const handleCycleLyricSlot = (slotIdx: 0 | 1 | 2) => {
    vibrate(18);
    playTapSound(520 + slotIdx * 80, 0.04);
    setLyricIndices((prev) => {
      const next: [number, number, number] = [...prev] as [number, number, number];
      next[slotIdx] = (next[slotIdx] + 1) % LYRIC_SLOTS[slotIdx].length;
      return next;
    });
  };

  const notesList = [
    {
      id: 'note-bags' as const,
      title: '👜 Список сумок Игоря (НЕ ТРОГАТЬ!!)',
      date: '31.12.26',
      excerpt: 'Birkin 30 Crocodile из Парижа, Kelly 25 Himalaya, запас валерьянки...',
      pinned: true,
    },
    {
      id: 'note-budget' as const,
      title: '💸 Смета НГ 2027 (Общак)',
      date: '31.12.26',
      excerpt: 'Пентхаус, икра в тарелках Hermès, концертный звук, бенгальские огни...',
      pinned: false,
    },
    {
      id: 'note-lyrics' as const,
      title: '🦇 Черновик трека (Kai Angel × madk1d)',
      date: '31.12.26',
      excerpt: `${LYRIC_SLOTS[0][lyricIndices[0]]} • ${LYRIC_SLOTS[1][lyricIndices[1]]}...`,
      pinned: false,
    },
    {
      id: 'note-root' as const,
      title: '🔐 Wi-Fi и шпаргалка пентхауса',
      date: '31.12.26',
      excerpt: 'Wi-Fi: VIP_Birkin_5G • Домофон 2027# • Шпаргалка по VIP-Сейфу...',
      pinned: false,
    },
  ];

  const normalizedQuery = searchQuery.trim().toLocaleLowerCase('ru');
  const filteredNotes = normalizedQuery
    ? notesList.filter(
        (n) =>
          n.title.toLocaleLowerCase('ru').includes(normalizedQuery) ||
          n.excerpt.toLocaleLowerCase('ru').includes(normalizedQuery)
      )
    : notesList;

  const pinnedNotes = filteredNotes.filter((n) => n.pinned);
  const otherNotes = filteredNotes.filter((n) => !n.pinned);
  const activeNote = notesList.find((n) => n.id === activeNoteId);

  return (
    <div
      data-testid="notes-app"
      className="relative w-full h-full flex flex-col bg-black text-white select-none z-30 overflow-hidden font-sans"
    >
      <header className="shrink-0 flex items-center justify-between px-4 h-[46px] bg-black/90 backdrop-blur-xl border-b border-white/[0.08] z-20">
        <button
          type="button"
          onClick={() => {
            vibrate(15);
            playTapSound(400, 0.04);
            if (activeNoteId) {
              setActiveNoteId(null);
            } else {
              onBack();
            }
          }}
          aria-label="Назад к списку"
          className="flex items-center gap-0.5 text-[#ffd60a] text-[15px] font-normal active:opacity-55 transition-opacity -ml-1.5 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5 stroke-[2.3]" />
          <span>{activeNoteId ? 'Заметки' : 'Домой'}</span>
        </button>

        <span className="text-[12.5px] text-white/40 tabular-nums">
          {activeNote ? 'Сохранено' : `${filteredNotes.length} заметки`}
        </span>
      </header>

      <div className="flex-1 min-h-0 overflow-y-auto px-4 pt-2 pb-8 bg-black overscroll-contain touch-pan-y">
        <AnimatePresence mode="wait">
          {!activeNote ? (
            <motion.div
              key="notes-list"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.18 }}
              className="space-y-4"
            >
              <div>
                <h1 className="text-[28px] font-bold tracking-tight text-white leading-tight">
                  Заметки
                </h1>
                <p className="text-xs text-zinc-500 mt-0.5">iPhone Игоря Синяка • iCloud</p>
              </div>

              <label className="flex items-center justify-between px-3 py-2 rounded-[10px] bg-[#1c1c1e] text-zinc-400 text-sm gap-2">
                <Search className="w-4 h-4 text-zinc-500 shrink-0" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Поиск по заметкам"
                  className="w-full bg-transparent text-[14.5px] text-white placeholder:text-zinc-500 outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Очистить поиск"
                    onClick={() => setSearchQuery('')}
                    className="text-zinc-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </label>

              {pinnedNotes.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 px-1 text-[12.5px] font-semibold text-zinc-400">
                    <Pin className="w-3.5 h-3.5 text-[#eab308]" />
                    <span>Закреплённые</span>
                  </div>

                  <div className="rounded-[12px] bg-[#1c1c1e] overflow-hidden">
                    {pinnedNotes.map((note) => (
                      <div
                        key={note.id}
                        data-testid={`note-item-${note.id}`}
                        onClick={() => {
                          vibrate(20);
                          playTapSound(520, 0.04);
                          setActiveNoteId(note.id);
                        }}
                        className="px-4 py-3 active:bg-white/[0.08] cursor-pointer transition-colors"
                      >
                        <h3 className="text-[14.5px] font-semibold text-white truncate">
                          {note.title}
                        </h3>
                        <div className="flex items-center gap-2 text-[12.5px] mt-0.5">
                          <span className="text-zinc-400 shrink-0">{note.date}</span>
                          <span className="truncate text-zinc-500">{note.excerpt}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {otherNotes.length > 0 && (
                <div className="space-y-1.5">
                  <div className="px-1 text-[12.5px] font-semibold text-zinc-400">
                    <span>Декабрь</span>
                  </div>

                  <div className="rounded-[12px] bg-[#1c1c1e] overflow-hidden divide-y divide-white/[0.08]">
                    {otherNotes.map((note) => (
                      <div
                        key={note.id}
                        data-testid={`note-item-${note.id}`}
                        onClick={() => {
                          vibrate(20);
                          playTapSound(520, 0.04);
                          setActiveNoteId(note.id);
                        }}
                        className="px-4 py-3 active:bg-white/[0.08] cursor-pointer transition-colors"
                      >
                        <h3 className="text-[14.5px] font-semibold text-white truncate">
                          {note.title}
                        </h3>
                        <div className="flex items-center gap-2 text-[12.5px] mt-0.5">
                          <span className="text-zinc-400 shrink-0">{note.date}</span>
                          <span className="truncate text-zinc-500">{note.excerpt}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {filteredNotes.length === 0 && (
                <p className="py-8 text-center text-sm text-zinc-500">Заметки не найдены</p>
              )}
            </motion.div>
          ) : (
            <motion.div
              key={`note-detail-${activeNote.id}`}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 18 }}
              transition={{ duration: 0.18 }}
              className="py-1 bg-black"
            >
              <div className="text-center text-[12px] text-zinc-500 mb-2.5">
                31 декабря 2026 г. в 22:15
              </div>
              <h1 className="text-[20px] font-bold tracking-tight text-white leading-snug mb-4">
                {activeNote.title}
              </h1>

              {activeNote.id === 'note-bags' && (
                <BagsNoteView items={bagItems} onToggleItem={handleToggleBagItem} />
              )}

              {activeNote.id === 'note-budget' && (
                <BudgetNoteView items={budgetItems} onToggleItem={handleToggleBudgetItem} />
              )}

              {activeNote.id === 'note-lyrics' && (
                <LyricsNoteView lyricIndices={lyricIndices} onCycleSlot={handleCycleLyricSlot} />
              )}

              {activeNote.id === 'note-root' && (
                <RootNoteView
                  isSecondDigitRevealed={isSecondDigitRevealed}
                  spoilerSparks={spoilerSparks}
                  onScratchSpoiler={handleScratchSpoiler}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {toastMessage && (
          <motion.div
            data-testid="notes-toast"
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            className="absolute bottom-8 left-5 right-5 z-50 px-4 py-3 rounded-[14px] bg-[#2c2c2e]/95 backdrop-blur-xl text-white text-[13px] font-medium flex items-center justify-center gap-2 shadow-2xl pointer-events-none"
          >
            <AlertTriangle className="w-4 h-4 text-[#eab308] shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotesApp;

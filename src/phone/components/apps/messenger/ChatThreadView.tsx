import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Bomb, KeyRound, Lock, MessageCircle, Send, Smile, Sparkles } from 'lucide-react';
import { ThreadId, ThreadStory, getDialogueStep, isThreadLockedByStory } from './storyData';
import { MessengerState } from '../../../context/MessengerContext';
import { QuestProgressState } from '../minesweeper/minesweeperLogic';
import { AppId } from '../../../types';
import { playTapSound, vibrate } from '../../../utils/haptics';
import { MessageBubble } from './MessageBubble';
import { StickerDrawer } from './StickerDrawer';
import { CharacterAvatar } from './CharacterAvatar';

interface ChatThreadViewProps {
  thread: ThreadStory;
  state: MessengerState;
  questProgress: QuestProgressState;
  cipherCode: string;
  stickersOpen: boolean;
  reducedMotion: boolean;
  onToggleStickers: () => void;
  onCloseStickers: () => void;
  onSetDraft: (value: string) => void;
  onReveal: (id: string) => void;
  onSelectChoice: (choiceId: string) => void;
  onSendText: () => void;
  onSendSticker: (image: string, caption: string) => void;
  onOpenThread: (id: ThreadId) => void;
  onNavigateApp?: (app: AppId) => void;
}

export const ChatThreadView: React.FC<ChatThreadViewProps> = ({
  thread,
  state,
  questProgress,
  cipherCode,
  stickersOpen,
  reducedMotion,
  onToggleStickers,
  onCloseStickers,
  onSetDraft,
  onReveal,
  onSelectChoice,
  onSendText,
  onSendSticker,
  onOpenThread,
  onNavigateApp,
}) => {
  const [unreadBelowCount, setUnreadBelowCount] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const prevThreadIdRef = useRef<string | null>(null);
  const prevMsgCountRef = useRef<number>(0);
  const isNearBottomRef = useRef<boolean>(true);

  const committeeUnlocked = Boolean(questProgress.committeeUnlocked || state.clueRevealed);
  const isPreHackLocked = isThreadLockedByStory(thread.id, committeeUnlocked);

  const messages = isPreHackLocked ? [] : state.messages[thread.id] || thread.initialMessages;
  const isTypingHere = !isPreHackLocked && state.typing?.threadId === thread.id;
  const typingSenderName = isTypingHere ? state.typing?.senderName : null;

  const currentStepId = isPreHackLocked ? null : state.stepByThread[thread.id] ?? null;
  const currentStep = getDialogueStep(thread.id, currentStepId);
  const activeChoices = !isTypingHere && currentStep?.choices ? currentStep.choices : [];
  const activeCta = !isTypingHere ? currentStep?.cta : undefined;

  // When Minesweeper is already won, let committee/madk1d CTA point straight to VIP Safe!
  const effectiveCta =
    (thread.id === 'committee' && committeeUnlocked && questProgress.minesweeperUnlocked) ||
    (thread.id === 'madk1d' && activeCta && questProgress.minesweeperUnlocked)
      ? {
          appId: 'safe' as const,
          label: 'Открыть VIP Сейф →',
          subtitle: `Полный код собран: ${cipherCode}`,
        }
      : activeCta;

  const handleMessagesScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom <= 72;
    isNearBottomRef.current = nearBottom;
    if (nearBottom && unreadBelowCount > 0) {
      setUnreadBelowCount(0);
    }
  };

  const scrollToBottom = (smooth = true) => {
    const el = scrollRef.current;
    if (!el) return;
    isNearBottomRef.current = true;
    setUnreadBelowCount(0);
    if (!smooth || reducedMotion) {
      el.scrollTop = el.scrollHeight;
    } else {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const isNewThreadOpen = prevThreadIdRef.current !== thread.id;
    if (isNewThreadOpen) {
      prevThreadIdRef.current = thread.id;
      prevMsgCountRef.current = messages.length;
      isNearBottomRef.current = true;
      setUnreadBelowCount(0);
      el.scrollTop = el.scrollHeight;
      requestAnimationFrame(() => {
        if (scrollRef.current && isNearBottomRef.current) {
          scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
      });
      return;
    }

    if (messages.length > prevMsgCountRef.current) {
      const addedCount = messages.length - prevMsgCountRef.current;
      const lastMsg = messages[messages.length - 1];
      prevMsgCountRef.current = messages.length;

      if (lastMsg?.isMe || isNearBottomRef.current) {
        scrollToBottom(true);
      } else {
        setUnreadBelowCount((prev) => prev + addedCount);
      }
    }
  }, [thread.id, messages.length, reducedMotion]);

  useEffect(() => {
    if (!isTypingHere) return;
    if (isNearBottomRef.current) {
      scrollToBottom(true);
    }
  }, [isTypingHere, typingSenderName]);

  return (
    <motion.div
      key={`thread-view-${thread.id}`}
      initial={reducedMotion ? false : { opacity: 0, x: 56, scale: 0.98 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 56, scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 380, damping: 32, mass: 0.75 }}
      className="absolute inset-0 w-full h-full flex flex-col overflow-hidden bg-[#0b0c11]"
    >
      <AnimatePresence>
        {thread.id === 'committee' && (state.clueRevealed || questProgress.committeeUnlocked) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="shrink-0 bg-gradient-to-r from-amber-500/15 via-rose-500/10 to-transparent border-b border-amber-400/25 px-4 py-2 text-xs text-amber-200 flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2 min-w-0">
              <KeyRound size={14} className="text-amber-300 shrink-0" />
              <span className="truncate">
                Первые 2 цифры: <strong>24••</strong>{' '}
                <span className="text-zinc-400">· шифр {cipherCode}</span>
              </span>
            </div>
            {onNavigateApp && !questProgress.minesweeperUnlocked && (
              <button
                type="button"
                onClick={() => {
                  vibrate(20);
                  playTapSound(540, 0.04);
                  onNavigateApp('minesweeper');
                }}
                className="px-2.5 py-1 rounded-full bg-amber-500/25 hover:bg-amber-500/35 border border-amber-400/40 text-[11px] font-semibold text-amber-100 shrink-0 transition-colors"
              >
                Сапёр →
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {isPreHackLocked ? (
        <div
          data-testid={`prehack-gate-${thread.id}`}
          className="flex-1 min-h-0 flex flex-col items-center justify-center px-6 text-center pb-12"
        >
          <div className="relative mb-4">
            <div className="p-[2px] rounded-full bg-gradient-to-tr from-zinc-600 via-zinc-700 to-zinc-800 shadow-lg">
              <CharacterAvatar
                src={thread.avatar}
                initials={thread.fallbackInitials}
                gradient={thread.avatarGradient}
                alt={thread.title}
                className="w-16 h-16 border-2 border-[#0b0c11] opacity-85"
                textClassName="text-lg"
              />
            </div>
            <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#161a24] border border-white/15 flex items-center justify-center text-sky-400 shadow">
              <MessageCircle size={13} />
            </span>
          </div>

          <h2 className="text-base font-bold text-white mb-1.5">Пока тишина</h2>
          <p className="text-[13px] text-zinc-400 leading-relaxed max-w-[270px] mb-6">
            Они ещё не знают, что ты в телефоне Игоря — загляни сначала в общий чат «Закрытый VIP
            2027»
          </p>

          <motion.button
            type="button"
            data-testid="goto-committee-btn"
            whileTap={reducedMotion ? undefined : { scale: 0.96 }}
            onClick={() => {
              vibrate(20);
              playTapSound(560, 0.04);
              onOpenThread('committee');
            }}
            className="w-full max-w-[270px] px-4 py-3 rounded-2xl bg-gradient-to-r from-[#2563eb] via-[#3b82f6] to-sky-500 hover:brightness-110 text-white text-sm font-bold shadow-[0_8px_24px_rgba(59,130,246,0.35)] border border-sky-300/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <span>Перейти в общий чат →</span>
          </motion.button>
        </div>
      ) : (
        <>
          <div
            ref={scrollRef}
            onScroll={handleMessagesScroll}
            data-testid="chat-messages"
            className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y px-3 py-3 space-y-2"
          >
            {messages.map((msg, idx) => (
              <MessageBubble
                key={msg.id}
                msg={msg}
                idx={idx}
                threadId={thread.id}
                isRevealed={Boolean(state.revealed[msg.id])}
                reducedMotion={reducedMotion}
                onReveal={onReveal}
              />
            ))}

            {isTypingHere && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 pl-10"
              >
                <span className="flex items-center gap-1 px-3 py-2 rounded-[16px] rounded-bl-[4px] bg-[#1d2633] border border-white/[0.06]">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-bounce" />
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-bounce"
                    style={{ animationDelay: '150ms' }}
                  />
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-bounce"
                    style={{ animationDelay: '300ms' }}
                  />
                </span>
                <p className="text-xs text-sky-300" role="status">
                  {typingSenderName || thread.title} печатает…
                </p>
              </motion.div>
            )}
          </div>

          <AnimatePresence>
            {unreadBelowCount > 0 && (
              <motion.button
                type="button"
                initial={{ opacity: 0, y: 12, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.9 }}
                onClick={() => {
                  vibrate(15);
                  playTapSound(520, 0.03);
                  scrollToBottom(true);
                }}
                className="absolute bottom-[132px] right-4 z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#2866d9]/95 hover:bg-[#3b82f6] text-white text-xs font-semibold shadow-[0_6px_20px_rgba(0,0,0,0.6)] border border-sky-300/30 backdrop-blur-md"
              >
                <span>Новые сообщения ({unreadBelowCount}) ↓</span>
              </motion.button>
            )}
          </AnimatePresence>

          {/* Bottom Interactive Tray: Quick-Reply Pills + Action CTA + Compact Input */}
          <div className="phone-chat-tray shrink-0 min-w-0 border-t border-white/10 bg-[#14151b]/95 backdrop-blur-xl px-3 pt-2.5 pb-9 space-y-2">
            <AnimatePresence initial={false}>
              {activeChoices.length > 0 && (
                <motion.div
                  key={`choices-${currentStepId}`}
                  data-testid="quick-replies-tray"
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  transition={{ duration: 0.18 }}
                  className="flex flex-col gap-1.5"
                >
                  <div className="flex items-center gap-1.5 px-1 text-[10px] font-semibold uppercase tracking-wider text-sky-300/80">
                    <Sparkles size={11} />
                    <span>Выбери ответ</span>
                  </div>
                  {activeChoices.map((choice) => (
                    <motion.button
                      key={choice.id}
                      type="button"
                      data-testid={`quick-reply-${choice.id}`}
                      whileTap={reducedMotion ? undefined : { scale: 0.975 }}
                      onClick={() => {
                        vibrate(20);
                        playTapSound(560, 0.04);
                        onSelectChoice(choice.id);
                      }}
                      className="w-full text-left px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-[#1e3a8a]/70 via-[#1d4ed8]/55 to-[#2563eb]/45 hover:from-[#1e40af]/85 hover:to-[#3b82f6]/65 border border-sky-400/35 text-[13px] font-semibold text-white shadow-[0_4px_16px_rgba(37,99,235,0.2)] flex items-center justify-between gap-2 transition-all cursor-pointer"
                    >
                      <span className="leading-snug">{choice.label}</span>
                      <ArrowRight size={15} className="shrink-0 text-sky-300" />
                    </motion.button>
                  ))}
                </motion.div>
              )}

              {effectiveCta && onNavigateApp && (
                <motion.div
                  key={`cta-${effectiveCta.appId}`}
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  <motion.button
                    type="button"
                    data-testid={`thread-cta-${effectiveCta.appId}`}
                    whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                    onClick={() => {
                      vibrate(25);
                      playTapSound(600, 0.05);
                      onNavigateApp(effectiveCta.appId);
                    }}
                    className="w-full px-4 py-3 rounded-2xl bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 hover:brightness-110 text-white shadow-[0_8px_24px_rgba(244,63,94,0.35)] border border-white/20 flex items-center justify-between gap-3 transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 text-left">
                      <span className="w-8 h-8 rounded-xl bg-black/25 flex items-center justify-center shrink-0">
                        {effectiveCta.appId === 'safe' ? (
                          <Lock size={16} className="text-amber-200" />
                        ) : (
                          <Bomb size={16} className="text-amber-200" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold leading-tight">{effectiveCta.label}</div>
                        {effectiveCta.subtitle && (
                          <div className="text-[11px] text-white/85 truncate mt-0.5">
                            {effectiveCta.subtitle}
                          </div>
                        )}
                      </div>
                    </div>
                    <ArrowRight size={18} className="shrink-0" />
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>

            {activeChoices.length === 0 && (
              <>
                <StickerDrawer
                  isOpen={stickersOpen}
                  reducedMotion={reducedMotion}
                  onSelectSticker={(image, caption) => {
                    onSendSticker(image, caption);
                    onCloseStickers();
                  }}
                />

                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    onSendText();
                  }}
                  className="flex items-center gap-2 min-w-0"
                >
                  <button
                    type="button"
                    aria-label="Открыть стикеры"
                    aria-expanded={stickersOpen}
                    onClick={() => {
                      vibrate(12);
                      playTapSound(480, 0.03);
                      onToggleStickers();
                    }}
                    className={`w-9 h-9 shrink-0 grid place-items-center rounded-full border transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 ${
                      stickersOpen
                        ? 'bg-sky-500/25 border-sky-400/50 text-sky-300'
                        : 'bg-white/[0.08] border-white/10 text-zinc-200 hover:bg-white/15'
                    }`}
                  >
                    <Smile size={19} />
                  </button>
                  <input
                    aria-label="Сообщение"
                    placeholder="Написать своё сообщение…"
                    value={state.draft[thread.id] || ''}
                    onChange={(event) => onSetDraft(event.target.value)}
                    className="min-w-0 flex-1 h-9 px-3.5 rounded-2xl bg-white/[0.08] border border-white/10 text-sm placeholder:text-zinc-400 outline-none focus:border-sky-500 transition-colors"
                  />
                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.9 }}
                    aria-label="Отправить сообщение"
                    disabled={!(state.draft[thread.id] || '').trim()}
                    className="w-9 h-9 shrink-0 grid place-items-center rounded-full bg-gradient-to-tr from-[#2866d9] to-[#3b82f6] disabled:opacity-40 shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <Send size={16} />
                  </motion.button>
                </form>
              </>
            )}
          </div>
        </>
      )}
    </motion.div>
  );
};

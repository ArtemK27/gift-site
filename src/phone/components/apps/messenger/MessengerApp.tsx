import React, { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, X } from 'lucide-react';
import { useMessenger } from '../../../context/MessengerContext';
import { useSettings } from '../../../context/SettingsContext';
import { THREADS, ThreadId, isThreadLockedByStory } from './storyData';
import { playTapSound, vibrate } from '../../../utils/haptics';
import { AppId } from '../../../types';
import { ChatListView } from './ChatListView';
import { ChatThreadView } from './ChatThreadView';
import { CharacterAvatar } from './CharacterAvatar';
import { StoryViewerModal } from './StoryViewerModal';
import { ApartmentMapModal } from './ApartmentMapModal';

export const MessengerApp: React.FC<{
  onBack: () => void;
  onOpenApp?: (app: AppId) => void;
  onNavigateApp?: (app: AppId) => void;
}> = ({ onBack, onOpenApp, onNavigateApp }) => {
  const {
    state,
    unreadCount,
    openThread,
    setDraft,
    reveal,
    markStoryViewed,
    selectChoice,
    sendText,
    sendSticker,
  } = useMessenger();
  const { questProgress, cipherCode } = useSettings();
  const [stickersOpen, setStickersOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeStory, setActiveStory] = useState<{ index: number; openId: number } | null>(null);
  const [locationMapOpen, setLocationMapOpen] = useState(false);
  const storyOpenSeqRef = useRef(0);
  const activeStoryRef = useRef(activeStory);
  activeStoryRef.current = activeStory;
  const suppressThreadOpenUntilRef = useRef(0);
  const reducedMotion = !!useReducedMotion();

  const handleOpenStory = useCallback((storyIndex: number) => {
    storyOpenSeqRef.current += 1;
    setActiveStory({ index: storyIndex, openId: storyOpenSeqRef.current });
  }, []);

  const handleCloseStory = useCallback(() => {
    suppressThreadOpenUntilRef.current = Date.now() + 400;
    setActiveStory(null);
  }, []);

  const navigateApp = onNavigateApp ?? onOpenApp;
  const committeeUnlocked = Boolean(questProgress.committeeUnlocked || state.clueRevealed);
  const thread = THREADS.find((item) => item.id === state.activeThread);
  const isThreadPreHackLocked = Boolean(
    thread && isThreadLockedByStory(thread.id, committeeUnlocked)
  );
  const isTypingInActiveThread = Boolean(
    thread && !isThreadPreHackLocked && state.typing?.threadId === thread.id
  );

  const goBack = () => {
    vibrate(15);
    playTapSound(420, 0.04);
    if (thread) {
      openThread(null);
      setStickersOpen(false);
    } else {
      onBack();
    }
  };

  const handleOpenThread = (id: ThreadId) => {
    if (activeStoryRef.current !== null || Date.now() < suppressThreadOpenUntilRef.current) {
      return;
    }
    vibrate(18);
    playTapSound(520, 0.04);
    openThread(id);
  };

  return (
    <div className="relative w-full h-full min-w-0 flex flex-col bg-[#0b0c11] select-none text-white overflow-hidden">
      <header className="relative z-20 shrink-0 h-[62px] border-b border-white/10 bg-[#111218]/95 backdrop-blur-xl overflow-hidden">
        <AnimatePresence initial={false}>
          {thread ? (
            <motion.div
              key={`header-${thread.id}`}
              initial={reducedMotion ? false : { opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 24 }}
              transition={{ type: 'spring', stiffness: 400, damping: 32, mass: 0.75 }}
              className="absolute inset-0 px-3 flex items-center gap-2.5 min-w-0"
            >
              <button
                type="button"
                aria-label="Назад к чатам"
                onClick={goBack}
                className="w-10 h-10 grid place-items-center shrink-0 rounded-full hover:bg-white/10 active:scale-90 transition-transform text-sky-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
              >
                <ChevronLeft size={23} />
              </button>

              <div className="relative shrink-0">
                <div
                  className={`p-[1.5px] rounded-full bg-gradient-to-tr ${thread.accent.ring}`}
                >
                  <CharacterAvatar
                    src={thread.avatar}
                    initials={thread.fallbackInitials}
                    gradient={thread.avatarGradient}
                    alt={thread.title}
                    className="w-9 h-9 border border-[#111218]"
                    textClassName="text-xs"
                  />
                </div>
                <span
                  className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#111218] ${thread.accent.dot}`}
                />
              </div>

              <div className="min-w-0 flex-1 pr-2">
                <h1 className="text-sm font-semibold truncate">{thread.title}</h1>
                <p className="text-xs text-[#a3a7b4] truncate">
                  {isTypingInActiveThread ? (
                    <span className="text-sky-400 font-medium">
                      {state.typing?.senderName} печатает…
                    </span>
                  ) : isThreadPreHackLocked ? (
                    thread.preHackSubtitle || 'пока тишина'
                  ) : (
                    thread.subtitle
                  )}
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="header-list"
              initial={reducedMotion ? false : { opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -20 }}
              transition={{ type: 'spring', stiffness: 400, damping: 32, mass: 0.75 }}
              className="absolute inset-0 px-3 pl-4 flex items-center justify-between min-w-0"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-sky-100 to-sky-300 bg-clip-text text-transparent">
                    ПодвалГрам
                  </h1>
                  <span className="text-[10px] font-mono text-sky-300/80">
                    · {unreadCount > 0 ? `${unreadCount} непрочит.` : `${THREADS.length} чатов`}
                  </span>
                </div>
                <p className="text-xs text-[#a3a7b4]">
                  Сообщения · Шифр: <span className="font-mono text-amber-300">{cipherCode}</span>
                </p>
              </div>
              <button
                type="button"
                aria-label="Закрыть мессенджер"
                onClick={onBack}
                className="w-9 h-9 grid place-items-center shrink-0 rounded-full bg-white/[0.08] hover:bg-white/15 active:scale-90 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
              >
                <X size={18} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <div className="relative flex-1 min-h-0 overflow-hidden">
        <AnimatePresence initial={false}>
          {!thread ? (
            <ChatListView
              key="chat-list-view"
              state={state}
              committeeUnlocked={committeeUnlocked}
              query={query}
              reducedMotion={reducedMotion}
              onQueryChange={setQuery}
              onOpenThread={handleOpenThread}
              onOpenStory={handleOpenStory}
            />
          ) : (
            <ChatThreadView
              key={`thread-view-${thread.id}`}
              thread={thread}
              state={state}
              questProgress={questProgress}
              cipherCode={cipherCode}
              stickersOpen={stickersOpen}
              reducedMotion={reducedMotion}
              onToggleStickers={() => setStickersOpen((v) => !v)}
              onCloseStickers={() => setStickersOpen(false)}
              onSetDraft={(val) => setDraft(thread.id, val)}
              onReveal={reveal}
              onSelectChoice={(choiceId) => selectChoice(thread.id, choiceId)}
              onSendText={() => sendText(thread.id)}
              onSendSticker={(image, caption) => sendSticker(thread.id, image, caption)}
              onOpenThread={handleOpenThread}
              onNavigateApp={navigateApp}
              onOpenLocationMap={() => setLocationMapOpen(true)}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Fullscreen Stories Viewer clipped strictly inside the phone viewport */}
      <AnimatePresence>
        {activeStory !== null && (
          <StoryViewerModal
            key={activeStory.openId}
            initialStoryIndex={activeStory.index}
            reducedMotion={reducedMotion}
            onMarkViewed={markStoryViewed}
            onClose={handleCloseStory}
          />
        )}
      </AnimatePresence>

      {/* Fullscreen Interactive Apartment Map Modal */}
      <AnimatePresence>
        {locationMapOpen && (
          <ApartmentMapModal
            reducedMotion={reducedMotion}
            onClose={() => setLocationMapOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default MessengerApp;

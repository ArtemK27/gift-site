import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Search, Sparkles, X } from 'lucide-react';
import { THREADS, ThreadId } from './storyData';
import { MessengerState } from '../../../context/MessengerContext';
import { CharacterAvatar } from './CharacterAvatar';
import { StoriesBar } from './StoriesBar';

interface ChatListViewProps {
  state: MessengerState;
  committeeUnlocked: boolean;
  query: string;
  reducedMotion: boolean;
  onQueryChange: (q: string) => void;
  onOpenThread: (id: ThreadId) => void;
  onOpenStory: (storyIndex: number) => void;
}

export const ChatListView: React.FC<ChatListViewProps> = ({
  state,
  committeeUnlocked,
  query,
  reducedMotion,
  onQueryChange,
  onOpenThread,
  onOpenStory,
}) => {
  const normalizedQuery = query.trim().toLocaleLowerCase('ru');
  const visibleThreads = THREADS.filter((item) =>
    item.title.toLocaleLowerCase('ru').includes(normalizedQuery)
  );

  return (
    <motion.div
      key="chat-list-view"
      initial={reducedMotion ? false : { opacity: 0, x: -42, scale: 0.98 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -42, scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 380, damping: 32, mass: 0.75 }}
      className="absolute inset-0 w-full h-full overflow-y-auto overscroll-contain touch-pan-y pb-8 bg-[#0b0c11]"
    >
      <StoriesBar
        viewedStories={state.viewedStories}
        reducedMotion={reducedMotion}
        onOpenStory={onOpenStory}
      />

      <label className="mx-4 mt-3 mb-2 flex items-center gap-2 h-10 px-3.5 rounded-2xl bg-white/[0.07] border border-white/[0.08] focus-within:border-sky-500/50 focus-within:bg-white/[0.1] text-zinc-400 transition-colors">
        <Search size={17} className="shrink-0 text-zinc-400" />
        <span className="sr-only">Поиск чатов</span>
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Поиск чатов"
          className="w-full bg-transparent text-sm text-white placeholder:text-zinc-400 outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange('')}
            className="text-xs text-zinc-400 hover:text-white"
          >
            <X size={14} />
          </button>
        )}
      </label>

      <div className="divide-y divide-white/[0.06]">
        {visibleThreads.map((item, idx) => {
          const isPreHackLocked = Boolean(item.requiresCommitteeUnlock && !committeeUnlocked);
          const threadMessages = isPreHackLocked
            ? []
            : state.messages[item.id] || item.initialMessages;
          const last = threadMessages[threadMessages.length - 1];
          const threadUnreadCount = isPreHackLocked ? 0 : state.unreadCounts[item.id] || 0;
          const isUnread = threadUnreadCount > 0;
          const showQuestIndicator = item.id === 'committee' && !committeeUnlocked;

          const previewPrefix = isPreHackLocked
            ? ''
            : last?.isMe
            ? 'Вы: '
            : last?.isVoiceNote
            ? '🎤 Голосовое · '
            : last?.isSticker
            ? 'Стикер · '
            : last?.isSpoilerPhoto || last?.photoUrl
            ? 'Фото · '
            : '';

          const previewText = isPreHackLocked
            ? item.preHackPreview || 'Пока тишина • зайди в общий чат'
            : last?.isVoiceNote
            ? last.voiceTranscript || last.voiceDuration || 'Голосовое сообщение'
            : last?.text || '';

          return (
            <motion.button
              key={item.id}
              type="button"
              aria-label={`Открыть чат ${item.title}`}
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: idx * 0.035 }}
              whileTap={reducedMotion ? undefined : { scale: 0.975 }}
              onClick={() => onOpenThread(item.id)}
              className="group w-full min-w-0 flex items-center gap-3.5 px-4 py-3 text-left hover:bg-white/[0.05] active:bg-white/[0.10] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
            >
              <span className="relative shrink-0">
                <span
                  className={`block p-[2px] rounded-full bg-gradient-to-tr ${
                    isPreHackLocked ? 'from-zinc-600/70 to-zinc-800/80' : item.accent.ring
                  } shadow-md group-hover:scale-105 transition-transform duration-200`}
                >
                  <CharacterAvatar
                    src={item.avatar}
                    initials={item.fallbackInitials}
                    gradient={item.avatarGradient}
                    alt={item.title}
                    className={`w-12 h-12 border border-[#0b0c11] ${
                      isPreHackLocked ? 'opacity-75' : ''
                    }`}
                    textClassName="text-sm"
                  />
                </span>
                <span
                  className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#0b0c11] ${
                    isPreHackLocked ? 'bg-zinc-600' : item.accent.dot
                  }`}
                />
              </span>

              <span className="flex-1 min-w-0">
                <span className="flex items-center justify-between gap-2">
                  <span
                    className={`text-sm truncate group-hover:text-sky-200 transition-colors ${
                      isUnread
                        ? 'font-bold text-white'
                        : isPreHackLocked
                        ? 'font-medium text-white/75'
                        : 'font-semibold text-white/90'
                    }`}
                  >
                    {item.title}
                  </span>
                  <span
                    className={`text-[11px] font-mono shrink-0 ${
                      isUnread ? 'text-sky-400 font-semibold' : 'text-zinc-500'
                    }`}
                  >
                    {isPreHackLocked ? '' : last?.time || ''}
                  </span>
                </span>
                <span className="flex items-center justify-between gap-2 mt-1">
                  <span
                    className={`block text-sm truncate ${
                      isUnread
                        ? 'text-zinc-200 font-medium'
                        : isPreHackLocked
                        ? 'text-zinc-500 italic text-xs'
                        : 'text-zinc-400'
                    }`}
                  >
                    {!isPreHackLocked && last?.isMe ? (
                      <span className="text-sky-400">Вы: </span>
                    ) : (
                      previewPrefix
                    )}
                    {previewText}
                  </span>
                  <span className="flex items-center gap-1.5 shrink-0">
                    {showQuestIndicator && (
                      <span className="w-5 h-5 rounded-full bg-gradient-to-tr from-amber-500 to-rose-500 text-black text-[10px] font-bold grid place-items-center shadow-sm">
                        <Sparkles size={11} />
                      </span>
                    )}
                    {isUnread && (
                      <span
                        data-testid={`unread-dot-${item.id}`}
                        title={`Непрочитанных сообщений: ${threadUnreadCount}`}
                        className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#3b82f6] text-white text-[11px] font-bold grid place-items-center shadow-[0_0_10px_rgba(59,130,246,0.75)] shrink-0 tabular-nums"
                      >
                        {threadUnreadCount}
                      </span>
                    )}
                    <ChevronRight
                      size={15}
                      className="text-zinc-600 group-hover:text-zinc-300 group-hover:translate-x-0.5 transition-all"
                    />
                  </span>
                </span>
              </span>
            </motion.button>
          );
        })}
      </div>

      {visibleThreads.length === 0 && (
        <p className="p-6 text-sm text-zinc-400 text-center">Чатов с таким именем нет</p>
      )}
    </motion.div>
  );
};

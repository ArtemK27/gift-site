import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
} from 'react';
import { ChatMessage } from '../types';
import { playNotificationSound, vibrate } from '../utils/haptics';
import {
  CHARACTERS,
  MINESWEEPER_WIN_COMMITTEE_MESSAGE,
  THREADS,
  ThreadId,
  buildCharacterMessage,
  getDialogueStep,
  getThreadById,
} from '../components/apps/messenger/storyData';
import { useSettings } from './SettingsContext';

export const MESSENGER_STORAGE_KEY = 'ios18_messenger_state_v3';

export interface TypingStatus {
  threadId: ThreadId;
  senderName: string;
}

export type MessengerState = {
  messages: Record<ThreadId, ChatMessage[]>;
  stepByThread: Record<ThreadId, string | null>;
  unreadThreads: Record<ThreadId, boolean>;
  viewedStories: Record<string, boolean>;
  revealed: Record<string, boolean>;
  activeThread: ThreadId | null;
  draft: Record<ThreadId, string>;
  typing: TypingStatus | null;
  clueRevealed: boolean;
  minesweeperRewardSent: boolean;
};

const createDefaultState = (): MessengerState => ({
  messages: Object.fromEntries(
    THREADS.map((thread) => [thread.id, [...thread.initialMessages]])
  ) as Record<ThreadId, ChatMessage[]>,
  stepByThread: Object.fromEntries(
    THREADS.map((thread) => [thread.id, thread.initialStepId])
  ) as Record<ThreadId, string | null>,
  unreadThreads: {
    committee: true,
    igor: true,
    kai: true,
    wanning: true,
    madk1d: true,
  },
  viewedStories: {},
  revealed: {},
  activeThread: null,
  draft: { committee: '', igor: '', kai: '', wanning: '', madk1d: '' },
  typing: null,
  clueRevealed: false,
  minesweeperRewardSent: false,
});

const loadInitialState = (): MessengerState => {
  const fallback = createDefaultState();
  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(MESSENGER_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      ...fallback,
      messages: parsed.messages ? { ...fallback.messages, ...parsed.messages } : fallback.messages,
      stepByThread: parsed.stepByThread
        ? { ...fallback.stepByThread, ...parsed.stepByThread }
        : fallback.stepByThread,
      unreadThreads: parsed.unreadThreads
        ? { ...fallback.unreadThreads, ...parsed.unreadThreads }
        : fallback.unreadThreads,
      viewedStories: parsed.viewedStories || {},
      revealed: parsed.revealed || {},
      clueRevealed: Boolean(parsed.clueRevealed),
      minesweeperRewardSent: Boolean(parsed.minesweeperRewardSent),
    };
  } catch {
    return fallback;
  }
};

type MessengerActions = {
  state: MessengerState;
  unreadCount: number;
  openThread: (id: ThreadId | null) => void;
  setDraft: (id: ThreadId, value: string) => void;
  reveal: (id: string) => void;
  markStoryViewed: (storyId: string) => void;
  selectChoice: (threadId: ThreadId, choiceId: string) => void;
  sendText: (id: ThreadId) => void;
  sendSticker: (id: ThreadId, image: string, caption: string) => void;
};

const MessengerContext = createContext<MessengerActions | null>(null);

export const MessengerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { questProgress, unlockQuestStep } = useSettings();
  const [state, setState] = useState<MessengerState>(loadInitialState);
  const timers = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const busyThreadsRef = useRef<Set<ThreadId>>(new Set());
  const sequence = useRef(200);
  const freeReplyCounter = useRef<Record<ThreadId, number>>({
    committee: 0,
    igor: 0,
    kai: 0,
    wanning: 0,
    madk1d: 0,
  });
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    try {
      const persisted = {
        messages: state.messages,
        stepByThread: state.stepByThread,
        unreadThreads: state.unreadThreads,
        viewedStories: state.viewedStories,
        revealed: state.revealed,
        clueRevealed: state.clueRevealed,
        minesweeperRewardSent: state.minesweeperRewardSent,
      };
      window.localStorage.setItem(MESSENGER_STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore storage errors
    }
  }, [
    state.messages,
    state.stepByThread,
    state.unreadThreads,
    state.viewedStories,
    state.revealed,
    state.clueRevealed,
    state.minesweeperRewardSent,
  ]);

  useEffect(() => {
    if (state.clueRevealed && !questProgress.committeeUnlocked) {
      unlockQuestStep('committee');
    }
  }, [state.clueRevealed, questProgress.committeeUnlocked, unlockQuestStep]);

  useEffect(() => {
    if (questProgress.minesweeperUnlocked && !state.minesweeperRewardSent) {
      setState((prev) => {
        if (prev.minesweeperRewardSent) return prev;
        const alreadyExists = prev.messages.committee.some(
          (m) => m.id === MINESWEEPER_WIN_COMMITTEE_MESSAGE.id
        );
        return {
          ...prev,
          minesweeperRewardSent: true,
          messages: {
            ...prev.messages,
            committee: alreadyExists
              ? prev.messages.committee
              : [...prev.messages.committee, MINESWEEPER_WIN_COMMITTEE_MESSAGE],
          },
          unreadThreads: {
            ...prev.unreadThreads,
            committee: prev.activeThread !== 'committee',
          },
        };
      });
    }
  }, [questProgress.minesweeperUnlocked, state.minesweeperRewardSent]);

  useEffect(() => {
    const clearAllTimers = () => {
      timers.current.forEach(clearTimeout);
      timers.current.clear();
      busyThreadsRef.current.clear();
    };

    const reset = () => {
      clearAllTimers();
      sequence.current = 200;
      freeReplyCounter.current = { committee: 0, igor: 0, kai: 0, wanning: 0, madk1d: 0 };
      setState(createDefaultState());
      try {
        window.localStorage.removeItem(MESSENGER_STORAGE_KEY);
      } catch {}
    };
    window.addEventListener('ios18_quest_reset', reset);
    return () => {
      window.removeEventListener('ios18_quest_reset', reset);
      clearAllTimers();
    };
  }, []);

  const later = useCallback((callback: () => void, delay: number) => {
    const id = setTimeout(() => {
      timers.current.delete(id);
      callback();
    }, delay);
    timers.current.add(id);
  }, []);

  const addMessage = useCallback((id: ThreadId, msg: ChatMessage) => {
    setState((prev) => ({
      ...prev,
      messages: { ...prev.messages, [id]: [...prev.messages[id], msg] },
      unreadThreads:
        !msg.isMe && prev.activeThread !== id
          ? { ...prev.unreadThreads, [id]: true }
          : prev.unreadThreads,
    }));
  }, []);

  const selectChoice = useCallback(
    (threadId: ThreadId, choiceId: string) => {
      if (busyThreadsRef.current.has(threadId)) return;

      const currentStepId = stateRef.current.stepByThread[threadId];
      const step = getDialogueStep(threadId, currentStepId);
      const choice = step?.choices?.find((c) => c.id === choiceId);
      if (!choice) return;

      busyThreadsRef.current.add(threadId);

      // Immediately append user's selected quick-reply bubble & hide choices while typing
      const userMsg: ChatMessage = {
        id: `choice-${++sequence.current}`,
        sender: 'Вы',
        avatar: '',
        text: choice.userMessage || choice.label,
        time: '23:56',
        isMe: true,
      };
      setState((prev) => ({
        ...prev,
        messages: { ...prev.messages, [threadId]: [...prev.messages[threadId], userMsg] },
        stepByThread: { ...prev.stepByThread, [threadId]: null },
      }));

      let elapsed = 260;

      choice.replies.forEach((replySpec, index) => {
        const sender = CHARACTERS[replySpec.senderId];
        const typingStart = elapsed;
        const duration = replySpec.delayMs ?? 950;
        const deliverAt = typingStart + duration;

        later(() => {
          setState((prev) => ({
            ...prev,
            typing: { threadId, senderName: sender.name },
          }));
        }, typingStart);

        later(() => {
          const msg = buildCharacterMessage(
            replySpec.id || `reply-${threadId}-${++sequence.current}`,
            replySpec.senderId,
            replySpec,
            index === choice.replies.length - 1 ? '23:57' : '23:56'
          );
          const isLast = index === choice.replies.length - 1;
          setState((prev) => ({
            ...prev,
            typing: isLast && prev.typing?.threadId === threadId ? null : prev.typing,
            messages: { ...prev.messages, [threadId]: [...prev.messages[threadId], msg] },
            unreadThreads:
              prev.activeThread !== threadId
                ? { ...prev.unreadThreads, [threadId]: true }
                : prev.unreadThreads,
            stepByThread: isLast
              ? { ...prev.stepByThread, [threadId]: choice.nextStepId }
              : prev.stepByThread,
            clueRevealed:
              isLast && choice.unlockAction === 'committee' ? true : prev.clueRevealed,
          }));

          playNotificationSound();

          if (isLast) {
            busyThreadsRef.current.delete(threadId);
            if (choice.unlockAction === 'committee') {
              unlockQuestStep('committee');
              vibrate([30, 50, 40]);
            }
          }
        }, deliverAt);

        elapsed = deliverAt + 240;
      });

      if (choice.replies.length === 0) {
        busyThreadsRef.current.delete(threadId);
        setState((prev) => ({
          ...prev,
          stepByThread: { ...prev.stepByThread, [threadId]: choice.nextStepId },
        }));
      }
    },
    [later, unlockQuestStep]
  );

  const sendFreeReply = useCallback(
    (id: ThreadId) => {
      if (busyThreadsRef.current.has(id)) return;
      const story = getThreadById(id);
      if (!story || story.freeTextReplies.length === 0) return;

      const idx = freeReplyCounter.current[id] % story.freeTextReplies.length;
      freeReplyCounter.current[id] += 1;
      const picked = story.freeTextReplies[idx];
      const sender = CHARACTERS[picked.senderId];

      later(() => {
        setState((prev) => ({ ...prev, typing: { threadId: id, senderName: sender.name } }));
      }, 380);

      later(() => {
        setState((prev) => ({
          ...prev,
          typing: prev.typing?.threadId === id ? null : prev.typing,
        }));
        addMessage(
          id,
          buildCharacterMessage(
            `free-${++sequence.current}`,
            picked.senderId,
            { text: picked.text, time: '23:58' },
            '23:58'
          )
        );
        playNotificationSound();
      }, 1350);
    },
    [addMessage, later]
  );

  const sendText = useCallback(
    (id: ThreadId) => {
      const text = stateRef.current.draft[id].trim();
      if (!text) return;
      addMessage(id, {
        id: `mine-${++sequence.current}`,
        sender: 'Вы',
        avatar: '',
        text,
        time: '23:57',
        isMe: true,
      });
      setState((prev) => ({ ...prev, draft: { ...prev.draft, [id]: '' } }));
      sendFreeReply(id);
    },
    [addMessage, sendFreeReply]
  );

  const sendSticker = useCallback(
    (id: ThreadId, image: string, caption: string) => {
      addMessage(id, {
        id: `sticker-${++sequence.current}`,
        sender: 'Вы',
        avatar: '',
        text: caption,
        time: '23:57',
        isMe: true,
        isSticker: true,
        stickerUrl: image,
      });
      sendFreeReply(id);
    },
    [addMessage, sendFreeReply]
  );

  const openThread = useCallback((activeThread: ThreadId | null) => {
    setState((prev) => ({
      ...prev,
      activeThread,
      unreadThreads: activeThread
        ? { ...prev.unreadThreads, [activeThread]: false }
        : prev.unreadThreads,
    }));
  }, []);

  const setDraft = useCallback((id: ThreadId, value: string) => {
    setState((prev) => ({ ...prev, draft: { ...prev.draft, [id]: value } }));
  }, []);

  const reveal = useCallback((id: string) => {
    setState((prev) => ({ ...prev, revealed: { ...prev.revealed, [id]: true } }));
  }, []);

  const markStoryViewed = useCallback((storyId: string) => {
    setState((prev) => {
      if (prev.viewedStories[storyId]) return prev;
      return {
        ...prev,
        viewedStories: { ...prev.viewedStories, [storyId]: true },
      };
    });
  }, []);

  const unreadCount = useMemo(
    () => Object.values(state.unreadThreads).filter(Boolean).length,
    [state.unreadThreads]
  );

  const value = useMemo<MessengerActions>(
    () => ({
      state,
      unreadCount,
      openThread,
      setDraft,
      reveal,
      markStoryViewed,
      selectChoice,
      sendText,
      sendSticker,
    }),
    [
      state,
      unreadCount,
      openThread,
      setDraft,
      reveal,
      markStoryViewed,
      selectChoice,
      sendText,
      sendSticker,
    ]
  );

  return <MessengerContext.Provider value={value}>{children}</MessengerContext.Provider>;
};

export const useMessenger = () => {
  const value = useContext(MessengerContext);
  if (!value) throw new Error('MessengerProvider is required');
  return value;
};

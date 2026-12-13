/**
 * ============================================================================
 * ПОДВАЛГРАМ — ДЕКЛАРАТИВНЫЙ СЦЕНАРИЙ (ДИАЛОГИ, ПЕРСОНАЖИ, СТОРИС)
 * ============================================================================
 *
 * Сюжет: подруга взломала телефон Игоря Синяка — у неё доступ к его галерее
 * (включая компроматное фото с Егором Кридом) и к доставке Hermès Birkin из Парижа.
 *
 * 2-этапная прогрессия:
 * - Этап 0 (до взлома Игоря в общем чате): активен только «Закрытый VIP 2027 🎄»,
 *   личные чаты молчат и ведут в общий чат, чтобы не было спойлеров и нестыковок.
 * - Этап 1 (после победы в общем чате): лички Игоря, Kai Angel и madk1d
 *   автоматически оживают с реакциями и подарками.
 */

import { AppId, ChatMessage } from '../../../types';

export type CharacterId = 'igor' | 'kai' | 'madk1d';
export type ThreadId = 'committee' | 'igor' | 'kai' | 'madk1d';

export interface CharacterProfile {
  id: CharacterId;
  name: string;
  shortName: string;
  role: string;
  /** Optional path under ./assets/... — if omitted, renders sleek monogram avatar */
  avatar?: string;
  fallbackInitials: string;
  /** Tailwind gradient for monogram avatar / story ring */
  accentGradient: string;
  /** Tailwind text color for sender name in group chat */
  nameColor: string;
}

export interface DialogueReplyMessage {
  id?: string;
  senderId: CharacterId;
  /** Typing delay in ms before this message appears */
  delayMs?: number;
  text?: string;
  time?: string;
  isSpoilerPhoto?: boolean;
  photoUrl?: string;
  isSticker?: boolean;
  stickerUrl?: string;
  isVoiceNote?: boolean;
  voiceDuration?: string;
  voiceTranscript?: string;
  voiceBars?: number[];
  isLocationMap?: boolean;
  locationTitle?: string;
  locationSubtitle?: string;
}

export interface DialogueChoice {
  id: string;
  /** Text displayed on the Quick-Reply button */
  label: string;
  /** Optional text sent into the chat bubble (defaults to label) */
  userMessage?: string;
  /** Sequential character replies shown after tapping this choice */
  replies: DialogueReplyMessage[];
  /** Next step ID in `thread.steps`, or null when dialogue arc is complete */
  nextStepId: string | null;
  /** Optional quest unlock triggered when the replies finish */
  unlockAction?: 'committee';
}

export interface ThreadActionCta {
  appId: Exclude<AppId, null>;
  label: string;
  subtitle?: string;
}

export interface DialogueStep {
  id: string;
  choices?: DialogueChoice[];
  cta?: ThreadActionCta;
}

export interface ThreadAccent {
  ring: string;
  badge: string;
  dot: string;
}

export interface ThreadStory {
  id: ThreadId;
  title: string;
  subtitle: string;
  isGroup?: boolean;
  characterId?: CharacterId;
  avatar?: string;
  fallbackInitials: string;
  avatarGradient: string;
  accent: ThreadAccent;
  /** When true, DM stays quiet until the player breaks Igor in the group chat */
  requiresCommitteeUnlock?: boolean;
  preHackSubtitle?: string;
  preHackPreview?: string;
  initialMessages: ChatMessage[];
  initialStepId: string | null;
  /** Messages delivered automatically into this DM right after `committeeUnlocked` */
  postHackMessages?: ChatMessage[];
  /** Step activated right after `committeeUnlocked` */
  postHackStepId?: string | null;
  steps: Record<string, DialogueStep>;
  /** Fallback replies if the user types custom text or sends a sticker */
  freeTextReplies: { senderId: CharacterId; text: string }[];
}

export interface StorySlide {
  id: string;
  /** Optional photo or animated WebP/GIF under ./assets/...; if omitted, renders a stylized editorial gradient card */
  image?: string;
  /** When true (animated GIF/WebP), skips static Ken Burns zoom so animation plays crisply */
  isAnimated?: boolean;
  /** CSS gradient background used when `image` is omitted or loading */
  gradient: string;
  badge?: string;
  headline?: string;
  caption: string;
  timeLabel: string;
  durationMs?: number;
}

export interface StoryItem {
  id: string;
  characterId: CharacterId;
  ringGradient: string;
  slides: StorySlide[];
}

// ============================================================================
// 1. РЕЕСТР ПЕРСОНАЖЕЙ (ТОЛЬКО 3 РЕАЛЬНЫХ ПЕРСОНАЖА)
// ============================================================================

export const CHARACTERS: Record<CharacterId, CharacterProfile> = {
  igor: {
    id: 'igor',
    name: 'Игорь Синяк',
    shortName: 'Игорь',
    role: 'Хранитель Birkin',
    avatar: './assets/avatar_igor_sinyak.webp',
    fallbackInitials: 'ИС',
    accentGradient: 'from-rose-500 via-amber-400 to-amber-600',
    nameColor: 'text-[#fbbf24]',
  },
  kai: {
    id: 'kai',
    name: 'Kai Angel',
    shortName: 'Kai',
    role: 'VIPERR / Dark Chrome',
    avatar: './assets/avatar_kai_angel.webp',
    fallbackInitials: 'KA',
    accentGradient: 'from-fuchsia-500 via-purple-600 to-zinc-900',
    nameColor: 'text-[#38bdf8]',
  },
  madk1d: {
    id: 'madk1d',
    name: 'madk1d',
    shortName: 'madk1d',
    role: 'Новогодний хаос',
    avatar: './assets/avatar_madk1d.webp',
    fallbackInitials: 'm1',
    accentGradient: 'from-red-600 via-rose-500 to-violet-700',
    nameColor: 'text-[#fb7185]',
  },
};

/** Helper to turn a concise character line into a full ChatMessage */
export function buildCharacterMessage(
  id: string,
  senderId: CharacterId,
  data: Omit<DialogueReplyMessage, 'id' | 'senderId' | 'delayMs'>,
  fallbackTime = '23:55'
): ChatMessage {
  const char = CHARACTERS[senderId];
  return {
    id,
    senderId,
    sender: char.name,
    senderRole: char.role,
    avatar: char.avatar,
    text: data.text,
    time: data.time || fallbackTime,
    isSpoilerPhoto: data.isSpoilerPhoto,
    photoUrl: data.photoUrl,
    isSticker: data.isSticker,
    stickerUrl: data.stickerUrl,
    isVoiceNote: data.isVoiceNote,
    voiceDuration: data.voiceDuration,
    voiceTranscript: data.voiceTranscript,
    voiceBars: data.voiceBars,
    isLocationMap: data.isLocationMap,
    locationTitle: data.locationTitle,
    locationSubtitle: data.locationSubtitle,
  };
}

// ============================================================================
// 2. СТОРИС (TELEGRAM-STYLE STORIES BAR)
// ============================================================================

export const STORIES_DATA: StoryItem[] = [
  {
    id: 'story-igor',
    characterId: 'igor',
    ringGradient: 'from-amber-400 via-rose-500 to-fuchsia-500',
    slides: [
      {
        id: 'st-igor-1',
        image: './assets/story_igor.webp',
        gradient: 'linear-gradient(155deg, #3b0716 0%, #7c1d37 48%, #16040a 100%)',
        caption:
          'Девочки, моя лимитка Birkin из Парижа уже у курьера!! Не дышите, я реально щас расплачусь ✨🥂',
        timeLabel: 'сегодня в 23:40',
        durationMs: 5000,
      },
      {
        id: 'st-igor-2',
        image: './assets/gallery_igor_snow_glam.webp',
        gradient: 'linear-gradient(155deg, #270712 0%, #5c1026 45%, #b45309 100%)',
        caption: 'Чуть занесло у ёлки, но шампанское не пролила ✨🥂',
        timeLabel: 'сегодня в 23:48',
        durationMs: 5000,
      },
    ],
  },
  {
    id: 'story-kai',
    characterId: 'kai',
    ringGradient: 'from-fuchsia-500 via-purple-500 to-sky-400',
    slides: [
      {
        id: 'st-kai-1',
        image: './assets/story_kai_tree.webp',
        gradient: 'linear-gradient(160deg, #090910 0%, #2e1065 55%, #07070c 100%)',
        caption: 'мишура в лесу, снег в лицо, ноль суеты 🦇❄️',
        timeLabel: 'сегодня в 23:42',
        durationMs: 5000,
      },
      {
        id: 'st-kai-2',
        image: './assets/gallery_group_ny.webp',
        gradient: 'linear-gradient(160deg, #0c0c14 0%, #3b0764 52%, #07070b 100%)',
        caption: 'меня заставили сфоткаться у ёлки. спасите 🦇',
        timeLabel: 'сегодня в 23:46',
        durationMs: 5000,
      },
    ],
  },
  {
    id: 'story-madk1d',
    characterId: 'madk1d',
    ringGradient: 'from-red-500 via-rose-500 to-violet-500',
    slides: [
      {
        id: 'st-madk1d-1',
        image: './assets/story_madk1d.webp',
        gradient: 'linear-gradient(150deg, #19040a 0%, #7f1d1d 45%, #3b0764 100%)',
        caption:
          'вышел в футболке в сугроб чисто ради новогоднего кадра 💀 колпак санты на месте',
        timeLabel: 'сегодня в 23:50',
        durationMs: 5000,
      },
      {
        id: 'st-madk1d-2',
        image: './assets/story_madk1d_wings.webp',
        isAnimated: true,
        gradient: 'linear-gradient(150deg, #090910 0%, #4c0519 48%, #1e1b4b 100%)',
        caption: 'с наступающим, залетай в сапёр 💀🔥',
        timeLabel: 'сегодня в 23:54',
        durationMs: 6000,
      },
    ],
  },
];

// ============================================================================
// 3. ЧАТЫ И ВЕТВЯЩИЕСЯ ДИАЛОГИ (QUICK REPLIES + 2-STAGE GATING)
// ============================================================================

export const THREADS: ThreadStory[] = [
  // --------------------------------------------------------------------------
  // ГЛАВНЫЙ ГРУППОВОЙ ЧАТ КВЕСТА (ОТКРЫВАЕТ ПЕРВЫЕ 2 ЦИФРЫ: 24••)
  // --------------------------------------------------------------------------
  {
    id: 'committee',
    title: 'Закрытый VIP 2027 🎄',
    subtitle: 'Игорь Синяк, Kai Angel, madk1d',
    isGroup: true,
    avatar: './assets/avatar_group_dog.webp',
    fallbackInitials: 'VIP',
    avatarGradient: 'from-rose-500 via-amber-400 to-purple-500',
    accent: {
      ring: 'from-rose-500 via-amber-400 to-purple-500',
      badge: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
      dot: 'bg-emerald-400',
    },
    initialMessages: [
      buildCharacterMessage('c1', 'igor', {
        text: 'СТОП ВСЕ! 👜 Мои Birkin из Парижа уже в пути! Главный подарок заперт в VIP Сейфе — код никому не скажу!',
        time: '23:51',
      }),
      buildCharacterMessage('c2', 'kai', {
        text: 'расслабься всем реально пофиг на твои пакеты',
        time: '23:52',
      }),
      buildCharacterMessage('c3', 'madk1d', {
        text: 'стой погоди а кто щас онлайн с телефона синяка сидит 👀',
        time: '23:53',
      }),
    ],
    initialStepId: 'hack_intro',
    steps: {
      hack_intro: {
        id: 'hack_intro',
        choices: [
          {
            id: 'c-hack-order',
            label: 'Я взломала твой телефон, Игорь. И у меня доступ к заказу Birkin 😈',
            replies: [
              {
                senderId: 'igor',
                delayMs: 850,
                text: 'ЧТО?! КАКОЙ ДОСТУП?! НЕ ТРОГАЙ ДОСТАВКУ!! ТАМ МОЯ BIRKIN ИЗ ПАРИЖА 😱',
              },
              {
                senderId: 'kai',
                delayMs: 900,
                text: 'давай дожимай его он уже сыпется',
              },
              {
                senderId: 'madk1d',
                delayMs: 800,
                text: 'ахахах погнали 🍿',
              },
            ],
            nextStepId: 'blackmail_igor',
          },
          {
            id: 'c-hack-courier',
            label: 'Кто терял айфон? Я нашла. И да, Игорь, курьер уже у ворот',
            replies: [
              {
                senderId: 'igor',
                delayMs: 850,
                text: 'ЧТО?! КАКОЙ КУРЬЕР?! НЕ ОТМЕНЯЙ ДОСТАВКУ!! ТАМ МОЯ BIRKIN ИЗ ПАРИЖА 😱',
              },
              {
                senderId: 'kai',
                delayMs: 900,
                text: 'давай дожимай его он уже сыпется',
              },
              {
                senderId: 'madk1d',
                delayMs: 800,
                text: 'ахахах погнали 🍿',
              },
            ],
            nextStepId: 'blackmail_igor',
          },
        ],
      },
      blackmail_igor: {
        id: 'blackmail_igor',
        choices: [
          {
            id: 'c-blackmail-birkin',
            label: '10 секунд. Или меняю адрес доставки Birkin на шаурмичную',
            unlockAction: 'committee',
            replies: [
              {
                senderId: 'igor',
                delayMs: 800,
                isVoiceNote: true,
                voiceDuration: '0:07',
                voiceBars: [25, 55, 88, 65, 95, 78, 100, 62, 92, 48, 84, 70, 96, 40, 65, 30],
                voiceTranscript:
                  'ААААА НЕТ ТОЛЬКО НЕ ШАУРМИЧНАЯ!! ТАМ КРОКОДИЛОВАЯ КОЖА ИЗ ПАРИЖА У МЕНЯ ПУЛЬС 200 ПОЖАЛУЙСТА!!',
              },
              {
                senderId: 'igor',
                delayMs: 1000,
                text: 'ВСЕ, Я БОЛЬШЕ НЕ МОГУ! ЗАБЕРИТЕ МОЙ ПАРОЛЬ! ОН ВЕЗДЕ 24•• ! ОТСТАНЬТЕ ОТ МОЕЙ СУМКИ!',
              },
              {
                senderId: 'kai',
                delayMs: 850,
                text: 'сдулся за 10 секунд. позорник даже смотреть противно',
              },
              {
                senderId: 'madk1d',
                delayMs: 850,
                text: 'ахахах лох а говорил никому не скажу 💀',
              },
              {
                senderId: 'kai',
                delayMs: 1050,
                text: 'вторую половину кода синяк в панике уронил в сапёр. там 4 мины — разминируй и забирай сейф',
              },
            ],
            nextStepId: 'done',
          },
          {
            id: 'c-blackmail-photo',
            label: 'Отдавай код. Или солью твоё фото с Егором Кридом из галереи 👀',
            unlockAction: 'committee',
            replies: [
              {
                senderId: 'igor',
                delayMs: 800,
                isVoiceNote: true,
                voiceDuration: '0:07',
                voiceBars: [30, 60, 82, 94, 58, 90, 74, 100, 68, 86, 52, 76, 88, 45, 55, 28],
                voiceTranscript:
                  'ААААА НЕТ ТОЛЬКО НЕ ФОТО С ЕГОРОМ!! НЕ СЛИВАЙ ПОЖАЛУЙСТА У МЕНЯ ПУЛЬС 200 Я ЩАС В ОБМОРОК УПАДУ!!',
              },
              {
                senderId: 'igor',
                delayMs: 1000,
                text: 'ВСЕ, Я БОЛЬШЕ НЕ МОГУ! ЗАБЕРИТЕ МОЙ ПАРОЛЬ! ОН ВЕЗДЕ 24•• ! ТОЛЬКО НЕ ТРОГАЙ ГАЛЕРЕЮ И МОИ СУМКИ!',
              },
              {
                senderId: 'kai',
                delayMs: 850,
                text: 'сдулся за 10 секунд. позорник даже смотреть противно',
              },
              {
                senderId: 'madk1d',
                delayMs: 850,
                text: 'ахахах лох а говорил никому не скажу 💀',
              },
              {
                senderId: 'kai',
                delayMs: 1050,
                text: 'вторую половину кода синяк в панике уронил в сапёр. там 4 мины — разминируй и забирай сейф',
              },
            ],
            nextStepId: 'done',
          },
        ],
      },
      done: {
        id: 'done',
        cta: {
          appId: 'minesweeper',
          label: 'Открыть Сапёр →',
          subtitle: 'Разминируй 4 мины и забери вторую половину кода',
        },
      },
    },
    freeTextReplies: [
      {
        senderId: 'kai',
        text: 'жми кнопки снизу не тяни он и так уже еле дышит',
      },
      {
        senderId: 'igor',
        text: 'БОЖЕЧКИ ДЕВОЧКИ НЕ ПИШИТЕ МНЕ СЮДА Я ПЬЮ ВАЛЕРЬЯНКУ!!',
      },
    ],
  },

  // --------------------------------------------------------------------------
  // ЛИЧНЫЙ ЧАТ 1: ИГОРЬ СИНЯК (ОТКРЫВАЕТСЯ ПОСЛЕ ВЗЛОМА В ОБЩЕМ ЧАТЕ)
  // --------------------------------------------------------------------------
  {
    id: 'igor',
    title: 'Игорь Синяк',
    subtitle: 'в сети • паника 👜',
    characterId: 'igor',
    avatar: CHARACTERS.igor.avatar,
    fallbackInitials: CHARACTERS.igor.fallbackInitials,
    avatarGradient: CHARACTERS.igor.accentGradient,
    accent: {
      ring: 'from-amber-400 via-rose-500 to-red-600',
      badge: 'bg-amber-500/15 text-amber-200 border-amber-400/30',
      dot: 'bg-emerald-400',
    },
    requiresCommitteeUnlock: true,
    preHackSubtitle: 'пока не в курсе про взлом',
    preHackPreview: 'Пока тишина • зайди в общий чат',
    initialMessages: [],
    initialStepId: null,
    postHackMessages: [
      buildCharacterMessage('ig1', 'igor', {
        text: 'Умоляю хватит лазить в моём телефоне 😭',
        time: '23:57',
      }),
      buildCharacterMessage('ig2', 'igor', {
        isLocationMap: true,
        locationTitle: 'Шкаф • Забирай',
        locationSubtitle: 'Геолокация • Диван → Шкаф (~6 м)',
        text: 'Короче вот точка — забирай всё в шкафу в комнате напротив и просто отстань от меня и моих сумок!!',
        time: '23:57',
      }),
    ],
    postHackStepId: 'step1',
    steps: {
      step1: {
        id: 'step1',
        choices: [
          {
            id: 'ig-1a',
            label: 'О, в шкафу? Пошла проверять 👀',
            replies: [
              {
                senderId: 'igor',
                delayMs: 850,
                text: 'Клянусь там лежит кое-что мягкое, забирай и забудь пароль от моего айфона 😭👜',
              },
              {
                senderId: 'igor',
                delayMs: 900,
                text: 'И с Новым 2027, королева… только НЕ ТРОГАЙ МОЮ ДОСТАВКУ ИЗ ПАРИЖА 🥂✨',
              },
            ],
            nextStepId: null,
          },
          {
            id: 'ig-1b',
            label: 'Если там что-то норм — подумаю 💅',
            replies: [
              {
                senderId: 'igor',
                delayMs: 850,
                text: 'ДЕВОЧКИ ТЫ ХУЖЕ НАЛОГОВОЙ!! Клянусь там лежит кое-что мягкое, забирай и забудь пароль от моего айфона 😭👜',
              },
              {
                senderId: 'igor',
                delayMs: 900,
                text: 'Ладно, не злюсь. Сияй в 2027 громче всех, зайка 🥂✨',
              },
            ],
            nextStepId: null,
          },
        ],
      },
    },
    freeTextReplies: [
      {
        senderId: 'igor',
        text: 'БОЖЕЧКИ Я ПЬЮ ВАЛЕРЬЯНКУ, ЗАБИРАЙ ВСЁ ИЗ ШКАФА И НЕ ТРОГАЙ МОЮ BIRKIN!! 😭👜',
      },
    ],
  },

  // --------------------------------------------------------------------------
  // ЛИЧНЫЙ ЧАТ 2: KAI ANGEL (ФОТО С КОЗОЙ НА ЦЕПИ + DARK CHROME ВАЙБ)
  // --------------------------------------------------------------------------
  {
    id: 'kai',
    title: 'Kai Angel',
    subtitle: 'слушает are you happy? 🦇',
    characterId: 'kai',
    avatar: CHARACTERS.kai.avatar,
    fallbackInitials: CHARACTERS.kai.fallbackInitials,
    avatarGradient: CHARACTERS.kai.accentGradient,
    accent: {
      ring: 'from-fuchsia-500 to-purple-600',
      badge: 'bg-fuchsia-500/15 text-fuchsia-200 border-fuchsia-400/30',
      dot: 'bg-fuchsia-400',
    },
    requiresCommitteeUnlock: true,
    preHackSubtitle: 'пока не в курсе про взлом',
    preHackPreview: 'Пока тишина • зайди в общий чат',
    initialMessages: [],
    initialStepId: null,
    postHackMessages: [
      buildCharacterMessage('k1', 'kai', {
        photoUrl: './assets/photo_kai_goat.webp',
        text: 'Мы?',
        time: '23:57',
      }),
    ],
    postHackStepId: 'step1',
    steps: {
      step1: {
        id: 'step1',
        choices: [
          {
            id: 'kai-1b',
            label: 'подожди а кто из нас на цепи? 💀',
            replies: [
              {
                senderId: 'kai',
                delayMs: 850,
                text: 'решишь сама когда откроешь сейф 🦇',
              },
              {
                senderId: 'kai',
                delayMs: 950,
                text: 'с наступающим 2027. трек уже крутится в верхнем острове',
              },
            ],
            nextStepId: null,
          },
        ],
      },
    },
    freeTextReplies: [
      {
        senderId: 'kai',
        text: 'на связи. забери свой подарок в сейфе 🦇',
      },
    ],
  },

  // --------------------------------------------------------------------------
  // ЛИЧНЫЙ ЧАТ 3: MADK1D (ЖИВОЙ CASUAL-ВАЙБ, ПОДКОЛЫ ПРО САПЁР)
  // --------------------------------------------------------------------------
  {
    id: 'madk1d',
    title: 'madk1d',
    subtitle: 'онлайн • 2027 hype 🔥',
    characterId: 'madk1d',
    avatar: CHARACTERS.madk1d.avatar,
    fallbackInitials: CHARACTERS.madk1d.fallbackInitials,
    avatarGradient: CHARACTERS.madk1d.accentGradient,
    accent: {
      ring: 'from-red-500 via-rose-500 to-violet-600',
      badge: 'bg-rose-500/15 text-rose-200 border-rose-400/30',
      dot: 'bg-rose-400',
    },
    requiresCommitteeUnlock: true,
    preHackSubtitle: 'пока не в курсе про взлом',
    preHackPreview: 'Пока тишина • зайди в общий чат',
    initialMessages: [],
    initialStepId: null,
    postHackMessages: [
      buildCharacterMessage('m1', 'madk1d', {
        text: 'йоу с наступающим 🔥 синяк носится со своей сумкой как с ядерным чемоданчиком',
        time: '23:57',
      }),
      buildCharacterMessage('m2', 'madk1d', {
        text: 'жестко ты его развела ахахах залетай в сапер я в тебя верю ✊',
        time: '23:58',
      }),
    ],
    postHackStepId: 'step1',
    steps: {
      step1: {
        id: 'step1',
        choices: [
          {
            id: 'm-1a',
            label: 'Да он сам сдался за 10 секунд 💀',
            replies: [
              {
                senderId: 'madk1d',
                delayMs: 800,
                text: 'реально рекорд по сливу пароля ахахах',
              },
              {
                senderId: 'madk1d',
                delayMs: 900,
                text: 'ну давай закрывай эти 4 мины и забирай сейф, я потом в сторис выложу если сольёшься 💀',
              },
            ],
            nextStepId: 'done',
          },
          {
            id: 'm-1b',
            label: 'А если я подорвусь на первой мине?',
            replies: [
              {
                senderId: 'madk1d',
                delayMs: 800,
                text: 'если подорвешься я не приеду спасать 💀',
              },
              {
                senderId: 'madk1d',
                delayMs: 900,
                text: 'шучу давай там 4 мины всего ты ж на парах в него рубишься, изи закроешь 🔥',
              },
            ],
            nextStepId: 'done',
          },
        ],
      },
      done: {
        id: 'done',
        cta: {
          appId: 'minesweeper',
          label: 'Залететь в Сапёр →',
          subtitle: '4 мины отделяют от VIP Сейфа',
        },
      },
    },
    freeTextReplies: [
      {
        senderId: 'madk1d',
        text: 'го в сапер закрывай уже эти 4 мины 🔥',
      },
    ],
  },
];

// ============================================================================
// 4. СОБЫТИЕ ПОСЛЕ ПОБЕДЫ В «САПЁРЕ» & СТИКЕРЫ
// ============================================================================

export const MINESWEEPER_WIN_COMMITTEE_MESSAGE: ChatMessage = buildCharacterMessage(
  'committee-minesweeper-win',
  'kai',
  {
    text: 'красиво закрыла 6×6 🦇 лови последние 2 цифры — ••27. полный код от сейфа: 2427',
    time: '23:59',
  }
);

export const STICKERS = [
  {
    id: 'st-1',
    name: 'Люкс Биркин',
    image: './assets/avatar_igor_sinyak.webp',
    caption: 'Не трогай сумку! 👜',
  },
  {
    id: 'st-2',
    name: 'Мы? 🐐',
    image: './assets/photo_kai_goat.webp',
    caption: 'Мы? 🐐🖤',
  },
  {
    id: 'st-3',
    name: 'Ангел 2027',
    image: './assets/photo_madk1d_wings.webp',
    caption: 'С Новым 2027 🪽🔥',
  },
];

/** Pure helper used by MessengerContext and unit tests to fetch a thread definition */
export function getThreadById(id: ThreadId): ThreadStory | undefined {
  return THREADS.find((t) => t.id === id);
}

/** Pure helper to fetch a dialogue step for a thread */
export function getDialogueStep(threadId: ThreadId, stepId: string | null): DialogueStep | null {
  if (!stepId) return null;
  const thread = getThreadById(threadId);
  if (!thread) return null;
  return thread.steps[stepId] ?? null;
}

/** Pure helper to check whether a DM is still in pre-hack quiet mode */
export function isThreadLockedByStory(threadId: ThreadId, committeeUnlocked: boolean): boolean {
  const thread = getThreadById(threadId);
  if (!thread?.requiresCommitteeUnlock) return false;
  return !committeeUnlocked;
}

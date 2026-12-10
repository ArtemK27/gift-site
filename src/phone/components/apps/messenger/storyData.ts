/**
 * ============================================================================
 * ПОДВАЛГРАМ — ДЕКЛАРАТИВНЫЙ СЦЕНАРИЙ (ДИАЛОГИ, ПЕРСОНАЖИ, СТОРИС)
 * ============================================================================
 *
 * Сюжет: подруга взломала телефон Игоря Синяка — у неё доступ к его галерее
 * (включая компроматное фото с Серёжей) и к доставке Hermès Birkin из Парижа.
 *
 * Как быстро править реплики и добавлять новые ветки:
 * 1. Персонажи живут в `CHARACTERS` (имя, аватарка, инициалы, цвета).
 * 2. Сторис живут в `STORIES_DATA` — каждый объект содержит массив `slides`.
 * 3. Чаты живут в `THREADS`. У каждого чата есть:
 *    - `initialMessages`: стартовые сообщения при первом входе;
 *    - `initialStepId`: ID первого шага с кнопками быстрого ответа;
 *    - `steps`: словарь шагов (`choices`, `replies`, `nextStepId`, `unlockAction`, `cta`).
 */

import { AppId, ChatMessage } from '../../../types';

export type CharacterId = 'igor' | 'kai' | 'wanning' | 'madk1d';
export type ThreadId = 'committee' | 'igor' | 'kai' | 'wanning' | 'madk1d';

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
  initialMessages: ChatMessage[];
  initialStepId: string | null;
  steps: Record<string, DialogueStep>;
  /** Fallback replies if the user types custom text or sends a sticker */
  freeTextReplies: { senderId: CharacterId; text: string }[];
}

export interface StorySlide {
  id: string;
  /** Optional photo under ./assets/...; if omitted, renders a stylized editorial gradient card */
  image?: string;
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
// 1. РЕЕСТР ПЕРСОНАЖЕЙ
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
  wanning: {
    id: 'wanning',
    name: 'Чу Ваньнин',
    shortName: 'Ваньнин',
    role: 'Пик Сишэн',
    avatar: './assets/avatar_chu_wanning.webp',
    fallbackInitials: 'ЧВ',
    accentGradient: 'from-cyan-400 via-sky-500 to-indigo-600',
    nameColor: 'text-[#34d399]',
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
        badge: 'ПАРИЖ → VIP 👜',
        caption: 'Девочки, моя лимитка Birkin из Парижа уже у курьера!! Не дышите, я реально щас расплачусь ✨🥂',
        timeLabel: '18 мин назад',
        durationMs: 5000,
      },
      {
        id: 'st-igor-2',
        gradient: 'linear-gradient(155deg, #270712 0%, #5c1026 45%, #b45309 100%)',
        badge: 'VIP СЕЙФ 🔒',
        headline: 'НИКОМУ НИ СЛОВА',
        caption: 'Запер главный подарок в сейф и поставил супер-секретный пароль. Хрен кто подберёт 💅',
        timeLabel: '6 мин назад',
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
        badge: '00:00 • DARK FOREST',
        caption: 'мишура в лесу, снег в лицо, ноль суеты 🦇❄️',
        timeLabel: '14 мин назад',
        durationMs: 5000,
      },
      {
        id: 'st-kai-2',
        gradient: 'linear-gradient(160deg, #0c0c14 0%, #3b0764 52%, #07070b 100%)',
        badge: 'VIPERR ❄️',
        headline: 'HEAVY METAL 2027',
        caption: 'синяк сорок минут выбирал фильтр на фотку с пакетом. смотреть тяжело',
        timeLabel: '9 мин назад',
        durationMs: 5000,
      },
    ],
  },
  {
    id: 'story-wanning',
    characterId: 'wanning',
    ringGradient: 'from-cyan-300 via-sky-400 to-indigo-500',
    slides: [
      {
        id: 'st-wanning-1',
        // TODO: replace with high-res story_wanning.webp
        gradient: 'linear-gradient(160deg, #041524 0%, #0c4a6e 50%, #020b15 100%)',
        badge: 'ПИК СИШЭН • СНЕГОПАД',
        headline: 'ЗИМНЯЯ ТИШИНА',
        caption: 'Хунтуни готовы. Надеюсь, эта новогодняя ночь пройдёт без лишнего шума 🥟❄️',
        timeLabel: '22 мин назад',
        durationMs: 5000,
      },
      {
        id: 'st-wanning-2',
        // TODO: replace with high-res story_wanning.webp
        gradient: 'linear-gradient(160deg, #061829 0%, #1e3a5f 55%, #030a14 100%)',
        badge: 'ЗИМНИЙ ВЕЧЕР',
        headline: 'БЕСПЕЧНОСТЬ',
        caption: 'Кто-то оставил телефон без присмотра, и теперь в беседе паника. Удивительная беспечность.',
        timeLabel: '11 мин назад',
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
        badge: 'СНЕГ & КЕПКА ❄️',
        caption: 'вышел в футболке в сугроб чисто ради новогоднего кадра 💀 колпак санты на месте',
        timeLabel: '4 мин назад',
        durationMs: 5000,
      },
      {
        id: 'st-madk1d-2',
        gradient: 'linear-gradient(150deg, #090910 0%, #4c0519 48%, #1e1b4b 100%)',
        badge: 'ЧАТ ГОРИТ 🔥',
        headline: 'СИНЯК НА ГРАНИ',
        caption: 'там кто-то взломал айфон игоря ахахах залетай в общий чат пока он не упал в обморок 👀',
        timeLabel: '2 мин назад',
        durationMs: 5000,
      },
    ],
  },
];

// ============================================================================
// 3. ЧАТЫ И ВЕТВЯЩИЕСЯ ДИАЛОГИ (QUICK REPLIES)
// ============================================================================

export const THREADS: ThreadStory[] = [
  // --------------------------------------------------------------------------
  // ГЛАВНЫЙ ГРУППОВОЙ ЧАТ КВЕСТА (ОТКРЫВАЕТ ПЕРВЫЕ 2 ЦИФРЫ: 24••)
  // --------------------------------------------------------------------------
  {
    id: 'committee',
    title: 'Закрытый VIP 2027 🎄',
    subtitle: 'Игорь Синяк, Kai Angel, Чу Ваньнин, madk1d',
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
        text: 'СТОП ВСЕ! 👜 Мои Birkin из Парижа уже в пути! А главный подарок заперт в VIP Сейфе — код не скажу никому!',
        time: '23:51',
      }),
      buildCharacterMessage('c2', 'kai', {
        text: 'расслабься всем реально пофиг на твои пакеты',
        time: '23:52',
      }),
      buildCharacterMessage('c3', 'wanning', {
        text: 'Объясните, почему я нахожусь в одной беседе с человеком, трясущимся над кожаным мешком, и юношами в тёмных очках.',
        time: '23:53',
      }),
      buildCharacterMessage('c4', 'madk1d', {
        text: 'чел в белом не кипишуй там походу кто-то уже в телефоне лазит 👀',
        time: '23:54',
      }),
    ],
    initialStepId: 'hack_intro',
    steps: {
      hack_intro: {
        id: 'hack_intro',
        choices: [
          {
            id: 'c-hack-order',
            label: 'Я взломала ваш телефон. И у меня доступ к твоему заказу, Игорь 😈',
            replies: [
              {
                senderId: 'igor',
                delayMs: 850,
                text: 'ЧТО?! КАКОЙ ДОСТУП?! НЕ ТРОГАЙ ДОСТАВКУ!! ТАМ МОЯ BIRKIN ИЗ ПАРИЖА 😱',
              },
              {
                senderId: 'wanning',
                delayMs: 1000,
                text: 'Смелость похвальная. Если подарок предназначен ей — отдай код, Игорь.',
              },
              {
                senderId: 'kai',
                delayMs: 900,
                text: 'давай дожимай его он уже на грани',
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
                text: 'ЧТО?! КАКОЙ КУРЬЕР?! ОТМЕНИ ДОСТАВКУ!! ТАМ МОЯ BIRKIN ИЗ ПАРИЖА 😱',
              },
              {
                senderId: 'wanning',
                delayMs: 1000,
                text: 'Смелость похвальная. Если подарок предназначен ей — отдай код, Игорь.',
              },
              {
                senderId: 'kai',
                delayMs: 900,
                text: 'давай дожимай его он уже на грани',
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
            label: '10 секунд. Или меняю адрес доставки на шаурмичную',
            unlockAction: 'committee',
            replies: [
              {
                senderId: 'igor',
                delayMs: 800,
                isVoiceNote: true,
                voiceDuration: '0:07',
                voiceBars: [25, 55, 88, 65, 95, 78, 100, 62, 92, 48, 84, 70, 96, 40, 65, 30],
                voiceTranscript:
                  'ААААА НЕТ! ТОЛЬКО НЕ BIRKIN И НЕ ФОТО С СЕРЁЖЕЙ! У МЕНЯ ПУЛЬС 200 Я ЩАС В ОБМОРОК УПАДУ ПОЖАЛУЙСТА!!',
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
                text: 'остальные 2 цифры (••27) он в панике скинул в сапёр. там всего 4 мины разберёшься за полминуты 🦇',
              },
            ],
            nextStepId: 'done',
          },
          {
            id: 'c-blackmail-photo',
            label: 'Отдавай код. Или солью фото, где вы с Серёжей спите в обнимку',
            unlockAction: 'committee',
            replies: [
              {
                senderId: 'igor',
                delayMs: 800,
                isVoiceNote: true,
                voiceDuration: '0:07',
                voiceBars: [30, 60, 82, 94, 58, 90, 74, 100, 68, 86, 52, 76, 88, 45, 55, 28],
                voiceTranscript:
                  'ААААА НЕТ! ТОЛЬКО НЕ BIRKIN И НЕ ФОТО С СЕРЁЖЕЙ! У МЕНЯ ПУЛЬС 200 Я ЩАС В ОБМОРОК УПАДУ ПОЖАЛУЙСТА!!',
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
                text: 'остальные 2 цифры (••27) он в панике скинул в сапёр. там всего 4 мины разберёшься за полминуты 🦇',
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
          subtitle: 'Забери последние 2 цифры кода (••27)',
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
  // ЛИЧНЫЙ ЧАТ 1: ИГОРЬ СИНЯК (ПАНИКА ИЗ-ЗА ФОТО С СЕРЁЖЕЙ + BIRKIN)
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
    initialMessages: [
      buildCharacterMessage('ig1', 'igor', {
        text: 'Ты правда видела фото с Серёжей?.. УДАЛИ. Я заплачу, клянусь',
        time: '23:46',
      }),
      buildCharacterMessage('ig2', 'igor', {
        text: 'У меня руки трясутся я даже бокал держать не могу 😭',
        time: '23:47',
      }),
    ],
    initialStepId: 'step1',
    steps: {
      step1: {
        id: 'step1',
        choices: [
          {
            id: 'ig-1a',
            label: 'Смотря сколько предложишь 💅',
            replies: [
              {
                senderId: 'igor',
                delayMs: 850,
                text: 'БОЖЕЧКИ ТЫ ХУЖЕ НАЛОГОВОЙ!! Всё, держи откупной, только НИКОМУ НЕ ПОКАЗЫВАЙ ЭТО ФОТО!!',
              },
              {
                senderId: 'igor',
                delayMs: 1000,
                isSpoilerPhoto: true,
                // TODO: replace with './assets/photo_igor_birkin_note.webp' — сумка Birkin со скотчем и бумажкой «С НОВЫМ ГОДОМ, ХАКЕР! УДАЛИ ФОТО»
                photoUrl: './assets/art_spoiler_sangwoo.webp',
                text: 'Прилепил бумажку скотчем прямо на Birkin: «С НОВЫМ ГОДОМ, ХАКЕР! УДАЛИ ФОТО» 😭 Надеюсь ты довольна!!',
              },
              {
                senderId: 'igor',
                delayMs: 900,
                text: 'Забирай свой подарок из Сейфа и с Новым 2027, королева 👑🥂',
              },
            ],
            nextStepId: null,
          },
          {
            id: 'ig-1b',
            label: 'Ладно, не плачь. Что там под ёлкой кроме сумки?',
            replies: [
              {
                senderId: 'igor',
                delayMs: 850,
                text: 'Девочки, я щас реально расплачусь от облегчения!! Под ёлкой твой подарок в VIP Сейфе и вот это — только СОТРИ ГАЛЕРЕЮ!!',
              },
              {
                senderId: 'igor',
                delayMs: 1000,
                isSpoilerPhoto: true,
                // TODO: replace with './assets/photo_igor_birkin_note.webp' — сумка Birkin со скотчем и бумажкой «С НОВЫМ ГОДОМ, ХАКЕР! УДАЛИ ФОТО»
                photoUrl: './assets/art_spoiler_sangwoo.webp',
                text: 'Аж записку скотчем к Birkin приклеил «С НОВЫМ ГОДОМ, ХАКЕР! УДАЛИ ФОТО» 😭 Руки до сих пор трясутся!!',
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
        text: 'БОЖЕЧКИ Я В СПА НА НЕРВНОЙ ПОЧВЕ, ТОЛЬКО УДАЛИ ФОТО С СЕРЁЖЕЙ!! 😭🥂',
      },
    ],
  },

  // --------------------------------------------------------------------------
  // ЛИЧНЫЙ ЧАТ 2: ЧУ ВАНЬНИН (ТЯНЬВЭНЬ, ТАСЯНЬ-ЦЗЮНЬ, ЗАЯЧЬИ УШКИ)
  // --------------------------------------------------------------------------
  {
    id: 'wanning',
    title: 'Чу Ваньнин',
    subtitle: 'в сети • пик Сишэн ❄️',
    characterId: 'wanning',
    avatar: CHARACTERS.wanning.avatar,
    fallbackInitials: CHARACTERS.wanning.fallbackInitials,
    avatarGradient: CHARACTERS.wanning.accentGradient,
    accent: {
      ring: 'from-cyan-400 to-sky-500',
      badge: 'bg-cyan-500/15 text-cyan-200 border-cyan-400/30',
      dot: 'bg-emerald-400',
    },
    initialMessages: [
      buildCharacterMessage('w1', 'wanning', {
        text: 'Твой знакомый Игорь пытался повязать бант «Люкс» на моего кота. Я едва удержал Тяньвэнь.',
        time: '23:44',
      }),
      buildCharacterMessage('w2', 'wanning', {
        text: 'Снаружи метель. Ты тепло одета?',
        time: '23:46',
      }),
    ],
    initialStepId: 'step1',
    steps: {
      step1: {
        id: 'step1',
        choices: [
          {
            id: 'w-1a',
            label: 'Да, спасибо. А можно я солью твоё фото с зайчиками? 👀',
            replies: [
              {
                senderId: 'wanning',
                delayMs: 900,
                text: 'Откуда у тебя это фото?.. Надеюсь, Тасянь-Цзюнь его не увидит.',
              },
              {
                senderId: 'wanning',
                delayMs: 1000,
                isSpoilerPhoto: true,
                // TODO: replace with './assets/photo_wanning_bunnies.webp' — суровый Ваньнин с заячьими ушками и бокалом шампанского
                photoUrl: './assets/art_spoiler_erha.webp',
                text: 'Немедленно забудь о его существовании. Это было недоразумение.',
              },
              {
                senderId: 'wanning',
                delayMs: 950,
                text: 'Пусть в новом году рядом всегда будут те, кто бережёт тебя. С Новым годом.',
              },
            ],
            nextStepId: null,
          },
          {
            id: 'w-1b',
            label: 'Тепло! Но фотку с ушками я уже нашла в галерее 🐰',
            replies: [
              {
                senderId: 'wanning',
                delayMs: 900,
                text: 'Откуда у тебя это фото?.. Надеюсь, Тасянь-Цзюнь его не увидит.',
              },
              {
                senderId: 'wanning',
                delayMs: 1000,
                isSpoilerPhoto: true,
                // TODO: replace with './assets/photo_wanning_bunnies.webp' — суровый Ваньнин с заячьими ушками и бокалом шампанского
                photoUrl: './assets/art_spoiler_erha.webp',
                text: 'Если этот снимок окажется в общей беседе, Тяньвэнь я больше сдерживать не стану.',
              },
              {
                senderId: 'wanning',
                delayMs: 950,
                text: 'Пусть в новом году рядом всегда будут те, кто бережёт тебя. С Новым годом.',
              },
            ],
            nextStepId: null,
          },
        ],
      },
    },
    freeTextReplies: [
      {
        senderId: 'wanning',
        text: 'Не засиживайся допоздна на холодном ветру. С праздником.',
      },
    ],
  },

  // --------------------------------------------------------------------------
  // ЛИЧНЫЙ ЧАТ 3: KAI ANGEL (DARK OPIUM / VIPERR + СПОЙЛЕР-ФОТО + ТИЗЕР ЯНВАРЯ)
  // --------------------------------------------------------------------------
  {
    id: 'kai',
    title: 'Kai Angel',
    subtitle: 'слушает VIPERR • dark chrome 🦇',
    characterId: 'kai',
    avatar: CHARACTERS.kai.avatar,
    fallbackInitials: CHARACTERS.kai.fallbackInitials,
    avatarGradient: CHARACTERS.kai.accentGradient,
    accent: {
      ring: 'from-fuchsia-500 to-purple-600',
      badge: 'bg-fuchsia-500/15 text-fuchsia-200 border-fuchsia-400/30',
      dot: 'bg-fuchsia-400',
    },
    initialMessages: [
      buildCharacterMessage('k1', 'kai', {
        text: 'с наступающим 2027 🦇',
        time: '23:45',
      }),
      buildCharacterMessage('k2', 'kai', {
        isSpoilerPhoto: true,
        // TODO: replace with './assets/photo_kai_ny_flash.webp' — ночное фото со вспышкой в зеркале лифта / чёрная ёлка / серебро
        photoUrl: './assets/art_spoiler_viperr.webp',
        text: 'зацени че снял пока синяк орал. ток никому не сливай ❄️',
        time: '23:47',
      }),
    ],
    initialStepId: 'step1',
    steps: {
      step1: {
        id: 'step1',
        choices: [
          {
            id: 'kai-1a',
            label: 'вайб нереальный 🖤 включаю трек',
            replies: [
              {
                senderId: 'kai',
                delayMs: 850,
                text: 'знал что тебе зайдёт. трек уже крутится в верхнем острове 🦇',
              },
              {
                senderId: 'kai',
                delayMs: 950,
                // TODO: plug Jan 1–7 daily episodes / unlockable messages right here
                text: 'ты тут единственная с нормальным вкусом. не подведи в сапере',
              },
            ],
            nextStepId: null,
          },
          {
            id: 'kai-1b',
            label: 'выглядит дорого, почти как мои нервы после Синяка',
            replies: [
              {
                senderId: 'kai',
                delayMs: 850,
                text: 'знал что тебе зайдёт. трек уже крутится в верхнем острове 🦇',
              },
              {
                senderId: 'kai',
                delayMs: 950,
                // TODO: plug Jan 1–7 daily episodes / unlockable messages right here
                text: 'ты тут единственная с нормальным вкусом. не подведи в сапере',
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
  // ЛИЧНЫЙ ЧАТ 4: MADK1D (ЖИВОЙ CASUAL-ВАЙБ, ПОДКОЛЫ ПРО САПЁР)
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
    initialMessages: [
      buildCharacterMessage('m1', 'madk1d', {
        text: 'йоу с наступающим 🔥 синяк носится со своей сумкой как с ядерным чемоданчиком',
        time: '23:49',
      }),
      buildCharacterMessage('m2', 'madk1d', {
        text: 'жестко ты его развела ахахах залетай в сапер я в тебя верю ✊',
        time: '23:50',
      }),
    ],
    initialStepId: 'step1',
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
            nextStepId: null,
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
            nextStepId: null,
          },
        ],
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
    name: 'VIP Пряник',
    image: './assets/sticker_sangwoo.webp',
    caption: 'С Новым Годом 2027 🎄',
  },
  {
    id: 'st-2',
    name: 'Кот Шицзунь',
    image: './assets/sticker_chu_wanning.webp',
    caption: 'Хунтуни готовы! 🥟',
  },
  {
    id: 'st-3',
    name: 'Viperr Конфетти',
    image: './assets/sticker_viperr.webp',
    caption: 'Heavy Metal 2027 🦇✨',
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

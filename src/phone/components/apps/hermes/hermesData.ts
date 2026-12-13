export type HermesOrderStatus = 'in_transit' | 'redirected_shaurma' | 'cancelled';
export type HermesActionKind = 'redirect_shaurma' | 'cancel_order';

export interface HermesOrderBag {
  id: string;
  name: string;
  edition: string;
  price: string;
  image: string;
  objectPosition?: string;
}

export interface HermesTimelineStep {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  state: 'done' | 'active' | 'alert' | 'pending';
}

export interface HermesOrderViewModel {
  status: HermesOrderStatus;
  badgeText: string;
  badgeTone: 'gold' | 'amber' | 'crimson';
  headlineStatus: string;
  routeLabel: string;
  etaLabel: string;
  igorPulseBpm: number;
  igorMood: string;
  progressSteps: number;
  steps: HermesTimelineStep[];
}

export const HERMES_STORAGE_KEY = 'ios18_hermes_order_v1';
export const HERMES_ORDER_TOTAL = '€ 119 800';

export const HERMES_ORDER_BAGS: HermesOrderBag[] = [
  {
    id: 'birkin-vert-cypress',
    name: 'Birkin 30 Vert Cypress',
    edition: 'Кожа Togo · Золотая фурнитура',
    price: '€ 18 400',
    image: './assets/hermes_birkin_vert_cypress.webp',
    objectPosition: '50% 42%',
  },
  {
    id: 'birkin-etoupe',
    name: 'Birkin 25 Etoupe',
    edition: 'Кожа Togo · Контрастная строчка',
    price: '€ 16 900',
    image: './assets/hermes_birkin_etoupe.webp',
    objectPosition: '50% 0%',
  },
  {
    id: 'birkin-niloticus',
    name: 'Birkin 30 Niloticus Crocodile',
    edition: 'Пристёгнута в Rolls-Royce · Спецдоставка',
    price: '€ 84 500',
    image: './assets/gallery_birkin_rolls.webp',
    objectPosition: '50% 48%',
  },
];

export function isValidHermesStatus(value: unknown): value is HermesOrderStatus {
  return value === 'in_transit' || value === 'redirected_shaurma' || value === 'cancelled';
}

export function applyHermesAction(action: HermesActionKind): HermesOrderStatus {
  return action === 'redirect_shaurma' ? 'redirected_shaurma' : 'cancelled';
}

export function getHermesOrderViewModel(status: HermesOrderStatus): HermesOrderViewModel {
  if (status === 'redirected_shaurma') {
    return {
      status,
      badgeText: 'Адрес изменён',
      badgeTone: 'amber',
      headlineStatus: 'Курьер свернул к шаурмичной у метро · Игорь рыдает',
      routeLabel: 'Париж → «Шаурма 24/7» у метро',
      etaLabel: 'Прибытие к ларьку через 4 мин',
      igorPulseBpm: 204,
      igorMood: 'Пьёт валерьянку в шубе',
      progressSteps: 3,
      steps: [
        {
          id: 's1',
          title: 'Бутик Hermès Paris',
          subtitle: '24 Rue du Faubourg Saint-Honoré · 3 оранжевых бокса',
          time: '29 дек',
          state: 'done',
        },
        {
          id: 's2',
          title: 'Частный борт CDG → Город',
          subtitle: 'Таможенное оформление пройдено · Страховка € 119 800',
          time: '18:10',
          state: 'done',
        },
        {
          id: 's3',
          title: 'Адрес изменён с iPhone владельца',
          subtitle: 'Rolls-Royce свернул к «Шаурме 24/7» у метро',
          time: 'Сейчас',
          state: 'alert',
        },
        {
          id: 's4',
          title: 'Выдача у ларька «Шаурма 24/7»',
          subtitle: 'Игорь бежит по сугробам на каблуках',
          time: '~4 мин',
          state: 'pending',
        },
      ],
    };
  }

  if (status === 'cancelled') {
    return {
      status,
      badgeText: 'Заказ отменён',
      badgeTone: 'crimson',
      headlineStatus: 'Заказ отменён · Все 3 Birkin летят обратно в Париж',
      routeLabel: 'Аэропорт → Париж (возврат)',
      etaLabel: 'Отмена подтверждена',
      igorPulseBpm: 218,
      igorMood: 'Упал в обморок на диван',
      progressSteps: 2,
      steps: [
        {
          id: 's1',
          title: 'Бутик Hermès Paris',
          subtitle: '24 Rue du Faubourg Saint-Honoré · 3 редких лота',
          time: '29 дек',
          state: 'done',
        },
        {
          id: 's2',
          title: 'Частный борт CDG → Город',
          subtitle: 'Доставлено в бронированном кейсе',
          time: '18:10',
          state: 'done',
        },
        {
          id: 's3',
          title: 'Заказ аннулирован с устройства владельца',
          subtitle: 'Rolls-Royce развернулся обратно в аэропорт',
          time: 'Сейчас',
          state: 'alert',
        },
        {
          id: 's4',
          title: 'Возврат в бутик Парижа',
          subtitle: 'Слёзы Игоря не покрываются страховкой Hermès',
          time: 'Отменено',
          state: 'pending',
        },
      ],
    };
  }

  return {
    status: 'in_transit',
    badgeText: 'В пути к вам',
    badgeTone: 'gold',
    headlineStatus: 'Три сумки Birkin уже в городе и едут к пентхаусу',
    routeLabel: 'Париж → Пентхаус Игоря',
    etaLabel: 'Сегодня, до 00:00',
    igorPulseBpm: 94,
    igorMood: 'Спокоен (пока не знает)',
    progressSteps: 3,
    steps: [
      {
        id: 's1',
        title: 'Бутик Hermès Paris',
        subtitle: '24 Rue du Faubourg Saint-Honoré · Сертификаты подлинности',
        time: '29 дек',
        state: 'done',
      },
      {
        id: 's2',
        title: 'Частный борт CDG → Город',
        subtitle: 'Таможня пройдена · Контроль температуры',
        time: '18:10',
        state: 'done',
      },
      {
        id: 's3',
        title: 'Курьер на Rolls-Royce в пути',
        subtitle: 'Сумки пристёгнуты на заднем сиденье с шампанским',
        time: '23:54',
        state: 'active',
      },
      {
        id: 's4',
        title: 'Вручение лично в руки Игорю',
        subtitle: 'Ожидается подпись владельца и селфи для сторис',
        time: 'До 00:00',
        state: 'pending',
      },
    ],
  };
}

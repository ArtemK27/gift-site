export interface BudgetChecklistItem {
  id: string;
  title: string;
  note: string;
  checked: boolean;
  lockedBySangwoo?: boolean;
}

export const NOTES_BUDGET_STORAGE_KEY = 'ios18_notes_budget_v2';
export const NOTES_LYRICS_STORAGE_KEY = 'ios18_notes_lyrics_v2';

export const DEFAULT_BUDGET_ITEMS: BudgetChecklistItem[] = [
  {
    id: 'b1',
    title: 'Аренда пентхауса на 31 декабря',
    note: 'Оплатил: Тасянь-Цзюнь (древними золотыми слитками, риелтор в шоке)',
    checked: true,
  },
  {
    id: 'b2',
    title: 'Игристое, мандарины и икра',
    note: 'Ответственный: Игорь Синяк (требует подавать оливье только в тарелках Hermes)',
    checked: true,
  },
  {
    id: 'b3',
    title: 'Концертный звук и черная мишура',
    note: 'Ответственные: Kai Angel & 9mice',
    checked: true,
  },
  {
    id: 'b4',
    title: 'Купить бенгальские огни, чтобы устроить шоу',
    note: 'Ответственный: madk1d (НЕ ТРОГАТЬ 🔥)',
    checked: false,
    lockedBySangwoo: true,
  },
  {
    id: 'b5',
    title: 'Секретный подарок в VIP-Сейф',
    note: 'Скинулись все (Статус: Заблокировано кодом)',
    checked: true,
  },
];

export const LYRIC_SLOTS: string[][] = [
  ['Rick Owens в сугробе', 'рублюсь в Сапёра на паре', 'ем оливье в подвале'],
  [
    'Archive Balenciaga под бой курантов',
    'леплю хунтуни с Чу Ваньнином',
    'прячусь от 10 чемоданов Синяка',
  ],
  [
    'Heavy Metal 2027 в пентхаусе',
    'ищу код от Сейфа под ёлкой',
    'жмякаю Жабу удачи за мандарины',
  ],
];

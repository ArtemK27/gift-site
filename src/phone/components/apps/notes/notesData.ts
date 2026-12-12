export interface BudgetChecklistItem {
  id: string;
  title: string;
  note: string;
  checked: boolean;
  lockedByCreator?: boolean;
}

export const NOTES_BUDGET_STORAGE_KEY = 'ios18_notes_budget_v3';
export const NOTES_LYRICS_STORAGE_KEY = 'ios18_notes_lyrics_v3';

export const DEFAULT_BUDGET_ITEMS: BudgetChecklistItem[] = [
  {
    id: 'b1',
    title: 'Аренда пентхауса на 31 декабря',
    note: 'Оплатил: Игорь Синяк (по карте VIP Black, потом полчаса проверял чек)',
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
    note: 'Ответственный: Kai Angel (VIPERR dark chrome сетап)',
    checked: true,
  },
  {
    id: 'b4',
    title: 'Купить бенгальские огни, чтобы устроить шоу',
    note: 'Ответственный: madk1d (НЕ ТРОГАТЬ 🔥)',
    checked: false,
    lockedByCreator: true,
  },
  {
    id: 'b5',
    title: 'Секретный подарок в VIP-Сейф',
    note: 'Скинулись все (Статус: Заблокировано кодом)',
    checked: true,
  },
];

export const LYRIC_SLOTS: string[][] = [
  ['Rick Owens в сугробе', 'рублюсь в Сапёра на паре', 'взломала айфон Синяка'],
  [
    'Archive Balenciaga под бой курантов',
    'лечу с белыми крыльями как madk1d',
    'прячусь от 10 чемоданов Синяка',
  ],
  [
    'Heavy Metal 2027 в пентхаусе',
    'ищу код от Сейфа под ёлкой',
    'врубаю «are you happy?» в сугробе',
  ],
];

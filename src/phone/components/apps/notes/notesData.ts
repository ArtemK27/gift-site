export interface BudgetChecklistItem {
  id: string;
  title: string;
  note: string;
  checked: boolean;
  lockedByCreator?: boolean;
}

export interface BagInventoryItem {
  id: string;
  name: string;
  status: string;
  priceTag: string;
  packed: boolean;
}

export const NOTES_BUDGET_STORAGE_KEY = 'ios18_notes_budget_v3';
export const NOTES_LYRICS_STORAGE_KEY = 'ios18_notes_lyrics_v3';
export const NOTES_BAGS_STORAGE_KEY = 'ios18_notes_bags_v1';

export const DEFAULT_BAG_ITEMS: BagInventoryItem[] = [
  {
    id: 'bag-1',
    name: 'Hermès Birkin 30 Niloticus Crocodile',
    status: 'Летит из Парижа • НЕ ОТДАВАТЬ КУРЬЕРУ В ШАУРМИЧНУЮ!!',
    priceTag: '€84 500',
    packed: false,
  },
  {
    id: 'bag-2',
    name: 'Hermès Kelly 25 Himalaya Matte',
    status: 'В пыльнике на верхней полке • дышать рядом через раз',
    priceTag: '€120 000',
    packed: true,
  },
  {
    id: 'bag-3',
    name: 'Birkin 25 Rose Sakura (зимний выход)',
    status: 'Пристегнуть ремнём безопасности в Rolls-Royce',
    priceTag: '€31 000',
    packed: true,
  },
  {
    id: 'bag-4',
    name: 'Набор валерьянки и салфеток для слёз',
    status: 'Экстренный комплект на случай взлома айфона',
    priceTag: '350 ₽',
    packed: true,
  },
];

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
    note: 'Ответственный: Игорь Синяк (требует подавать оливье только в тарелках Hermès)',
    checked: true,
  },
  {
    id: 'b3',
    title: 'Концертный звук и чёрная мишура',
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

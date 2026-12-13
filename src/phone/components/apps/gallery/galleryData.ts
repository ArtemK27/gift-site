import { GalleryItem } from '../../../types';

export const GALLERY_FAVORITES_STORAGE_KEY = 'ios18_gallery_favorites_v1';

export const DEFAULT_GALLERY_FAVORITES: Record<string, boolean> = {
  'g-1': true,
  'g-2': true,
};

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'g-1',
    title: 'Новогодний сбор 2027',
    subtitle: 'madk1d, Kai Angel и Игорь у ёлки',
    image: './assets/gallery_group_ny.webp',
    date: '31 декабря 2026 г., 23:40',
    tag: 'VIP CREW',
  },
  {
    id: 'g-2',
    title: 'НЕ УДАЛЯТЬ!!',
    subtitle: 'Секретный архив Игоря (с Егором Кридом 👀)',
    image: './assets/gallery_igor_egor.webp',
    date: '30 декабря 2026 г., 09:14',
    tag: 'КОМПРОМАТ',
  },
  {
    id: 'g-3',
    title: 'Пристегнула малышку',
    subtitle: 'Крокодиловая Birkin в Rolls-Royce с шампанским',
    image: './assets/gallery_birkin_rolls.webp',
    date: '31 декабря 2026 г., 18:22',
    tag: 'ЛЮКС',
  },
  {
    id: 'g-4',
    title: 'Снежный гламур',
    subtitle: 'Чуть занесло у ёлки, но бокал цел',
    image: './assets/gallery_igor_snow_glam.webp',
    date: '31 декабря 2026 г., 22:15',
    tag: 'ЗИМА 2027',
  },
  {
    id: 'g-5',
    title: 'Трон из сумок',
    subtitle: 'Когда спросили, куда делся новогодний бюджет',
    image: './assets/gallery_igor_bag_mountain.webp',
    date: '29 декабря 2026 г., 16:45',
    tag: 'БИРКИН',
  },
  {
    id: 'g-6',
    title: 'Взятие Эрмесовки',
    subtitle: 'Редкое полотно: передышка после бутика в Париже',
    image: './assets/gallery_hermes_battle.webp',
    date: '28 декабря 2026 г., 14:08',
    tag: 'АРХИВ',
  },
  {
    id: 'g-7',
    title: 'Скрытый альбом: КТО ТАМ?',
    subtitle: 'Пасхалка прошлого года с дверью «КТО ТАМ?»',
    image: '',
    date: 'Архив 2026 🚪',
    tag: 'SECRET',
    isEasterEgg: true,
  },
];

export const REAL_GALLERY_PHOTOS: GalleryItem[] = GALLERY_ITEMS.filter(
  (item) => !item.isEasterEgg && !item.isPlaceholder
);

export interface ArchivePhotoItem {
  id: string;
  image: string;
  title: string;
  caption: string;
  yearLabel: string;
}

/**
 * ============================================================================
 * АРХИВ ПРОШЛОГО ГОДА ДЛЯ ПАСХАЛКИ «КТО ТАМ?»
 * ============================================================================
 * Как добавить или заменить фото, вылетающие из двери после 3-го стука:
 *   1. Положи картинки (.webp / .jpg / .png) в папку: public/assets/archive/
 *   2. Добавь или отредактируй запись в массиве PAST_YEAR_ARCHIVE_PHOTOS ниже.
 *   3. Они автоматически пролётом вылетят из открытой двери и попадут в карусель.
 */
export const PAST_YEAR_ARCHIVE_PHOTOS: ArchivePhotoItem[] = [
  {
    id: 'arch-dog',
    image: './assets/archive/archive_dog_santa.webp',
    title: 'Пёсик-Санта из прошлого года',
    caption: 'Тот самый щенок в колпаке с прошлого поздравления 🐶🎅',
    yearLabel: 'НГ 2026',
  },
  {
    id: 'arch-karych',
    image: './assets/archive/archive_karych.webp',
    title: 'Кар-Карыч у камина',
    caption: 'Ждал тебя с подарком у ёлки целый год 🎄🎁',
    yearLabel: 'НГ 2026',
  },
  {
    id: 'arch-ronaldo',
    image: './assets/archive/archive_ronaldo.webp',
    title: 'SIUUU и пряник',
    caption: 'Новогодний настрой уровня Лиги Чемпионов 🍪🎅',
    yearLabel: 'НГ 2026',
  },
  {
    id: 'arch-s1',
    image: './assets/archive/archive_slide1.webp',
    title: 'Классика архива #1',
    caption: 'Легендарный новогодний кадр из старого поздравления 🎅',
    yearLabel: 'АРХИВ',
  },
  {
    id: 'arch-s2',
    image: './assets/archive/archive_slide2.webp',
    title: 'Классика архива #2',
    caption: 'Уютный свитер с оленем и праздничный вайб 🦌✨',
    yearLabel: 'АРХИВ',
  },
  {
    id: 'arch-s3',
    image: './assets/archive/archive_slide3.webp',
    title: 'Классика архива #3',
    caption: 'Снежный колпак и спокойствие в новогоднюю ночь ❄️',
    yearLabel: 'АРХИВ',
  },
  {
    id: 'arch-s4',
    image: './assets/archive/archive_slide4.webp',
    title: 'Классика архива #4',
    caption: 'С Новым годом — тёплые воспоминания всегда рядом ✨',
    yearLabel: 'АРХИВ',
  },
];

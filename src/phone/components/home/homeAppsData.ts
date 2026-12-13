import {
  MessageCircle,
  Lock,
  FileText,
  Image as ImageIcon,
  Settings,
  Clock,
  CloudSnow,
  ShoppingBag,
  Bomb,
  LucideIcon,
} from 'lucide-react';
import { AppId } from '../../types';

export interface AppItemConfig {
  id: Exclude<AppId, null>;
  name: string;
  icon: LucideIcon;
  badge?: string;
  legacyBadge?: string;
  bg: string;
  iconColor?: string;
}

export const PAGE_0_APPS: AppItemConfig[] = [
  {
    id: 'messenger',
    name: 'ПодвалГрам',
    icon: MessageCircle,
    legacyBadge: '5',
    bg: 'bg-gradient-to-tr from-sky-400 via-sky-500 to-blue-600',
  },
  {
    id: 'minesweeper',
    name: 'Сапёр',
    icon: Bomb,
    legacyBadge: '6×6',
    bg: 'bg-gradient-to-tr from-slate-400 via-slate-500 to-slate-700',
  },
  {
    id: 'safe',
    name: 'VIP Сейф',
    icon: Lock,
    legacyBadge: 'PIN',
    bg: 'bg-gradient-to-tr from-amber-400 via-rose-500 to-purple-600',
  },
  {
    id: 'gallery',
    name: 'Фото',
    icon: ImageIcon,
    legacyBadge: '3D',
    bg: 'bg-gradient-to-tr from-pink-500 via-purple-500 to-indigo-600',
  },
  {
    id: 'settings',
    name: 'Настройки',
    icon: Settings,
    bg: 'bg-gradient-to-tr from-zinc-700 to-zinc-600',
  },
];

export const PAGE_1_APPS: AppItemConfig[] = [
  {
    id: 'notes',
    name: 'Заметки',
    icon: FileText,
    legacyBadge: '3',
    bg: 'bg-gradient-to-tr from-yellow-300 via-amber-400 to-amber-500',
  },
  {
    id: 'hermes',
    name: 'Hermès VIP',
    icon: ShoppingBag,
    legacyBadge: 'VIP',
    bg: 'bg-gradient-to-tr from-orange-600 via-amber-600 to-zinc-900',
    iconColor: 'text-amber-200',
  },
  {
    id: 'weather',
    name: 'Погода',
    icon: CloudSnow,
    legacyBadge: '-20°',
    bg: 'bg-gradient-to-tr from-sky-400 via-blue-500 to-indigo-600',
  },
  {
    id: 'clock',
    name: 'Часы',
    icon: Clock,
    legacyBadge: '00:00',
    bg: 'bg-gradient-to-tr from-zinc-900 via-zinc-800 to-black',
  },
];

export const DOCK_APPS: AppItemConfig[] = [
  {
    id: 'messenger',
    name: 'ПодвалГрам',
    icon: MessageCircle,
    bg: 'bg-gradient-to-tr from-sky-400 via-sky-500 to-blue-600',
  },
  {
    id: 'minesweeper',
    name: 'Сапёр',
    icon: Bomb,
    bg: 'bg-gradient-to-tr from-slate-400 via-slate-500 to-slate-700',
  },
  {
    id: 'safe',
    name: 'VIP Сейф',
    icon: Lock,
    bg: 'bg-gradient-to-tr from-amber-400 via-rose-500 to-purple-600',
  },
  {
    id: 'gallery',
    name: 'Фото',
    icon: ImageIcon,
    bg: 'bg-gradient-to-tr from-pink-500 via-purple-500 to-indigo-600',
  },
];

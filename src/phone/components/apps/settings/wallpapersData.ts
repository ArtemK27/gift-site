import { CloudSnow, Flame, Moon } from 'lucide-react';
import { WallpaperId } from '../../../context/SettingsContext';

export interface WallpaperThemeOption {
  id: WallpaperId;
  title: string;
  description: string;
  gradient: string;
  icon: typeof CloudSnow;
  accent: string;
}

export const WALLPAPER_OPTIONS: WallpaperThemeOption[] = [
  {
    id: 'newyear',
    title: 'Новогодняя ночь',
    description: 'OLED + Снегопад + Лепестки сянься',
    gradient: 'from-[#07090e] via-[#0f172a] to-[#1e1b4b]',
    icon: CloudSnow,
    accent: 'border-cyan-400/40 text-cyan-300',
  },
  {
    id: 'sangwoo',
    title: 'Пентхаус Игоря',
    description: 'Люкс Биркин • бордовый бархат и золотые искры',
    gradient: 'from-[#140407] via-[#2a0812] to-[#4c0519]',
    icon: Flame,
    accent: 'border-red-500/40 text-red-300',
  },
  {
    id: 'sisheng',
    title: 'Пик Сишэн',
    description: 'Лазурный туман + морозные кристаллы',
    gradient: 'from-[#03131d] via-[#082f49] to-[#0c4a6e]',
    icon: Moon,
    accent: 'border-sky-400/40 text-sky-300',
  },
];

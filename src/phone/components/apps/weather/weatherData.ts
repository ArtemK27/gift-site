export const HOURLY_FORECAST = [
  { time: 'Сейчас', temp: '-20°', icon: '❄️', highlight: false, note: '' },
  { time: '23:00', temp: '-20°', icon: '❄️', highlight: false, note: '' },
  { time: '00:00', temp: '-20°', icon: '🎆', highlight: true, note: 'Новый Год! Салют' },
  { time: '01:00', temp: '-21°', icon: '🌙', highlight: false, note: '' },
  { time: '02:00', temp: '-22°', icon: '☁️', highlight: false, note: '' },
  { time: '03:00', temp: '-22°', icon: '🦇', highlight: true, note: 'Рейв VIPERR' },
  { time: '04:00', temp: '-23°', icon: '❄️', highlight: false, note: '' },
  { time: '05:00', temp: '-24°', icon: '❄️', highlight: false, note: '' },
  { time: '06:00', temp: '-22°', icon: '🌅', highlight: false, note: '' },
] as const;

export const TEN_DAY_FORECAST = [
  { day: 'Сегодня', icon: '❄️', min: -24, max: -17, currentMinOffset: 25, currentMaxOffset: 70 },
  { day: 'Ср 1 янв', icon: '🎆', min: -22, max: -16, currentMinOffset: 30, currentMaxOffset: 78 },
  { day: 'Чт 2 янв', icon: '☁️', min: -25, max: -18, currentMinOffset: 20, currentMaxOffset: 65 },
  { day: 'Пт 3 янв', icon: '❄️', min: -26, max: -19, currentMinOffset: 15, currentMaxOffset: 60 },
  { day: 'Сб 4 янв', icon: '🥟', min: -21, max: -15, currentMinOffset: 35, currentMaxOffset: 85 },
  { day: 'Вс 5 янв', icon: '🦇', min: -20, max: -14, currentMinOffset: 40, currentMaxOffset: 92 },
  { day: 'Пн 6 янв', icon: '❄️', min: -23, max: -17, currentMinOffset: 28, currentMaxOffset: 72 },
  { day: 'Вт 7 янв', icon: '✨', min: -24, max: -18, currentMinOffset: 22, currentMaxOffset: 68 },
  { day: 'Ср 8 янв', icon: '☁️', min: -27, max: -20, currentMinOffset: 10, currentMaxOffset: 55 },
  { day: 'Чт 9 янв', icon: '❄️', min: -25, max: -19, currentMinOffset: 18, currentMaxOffset: 62 },
] as const;

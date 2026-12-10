# PROJECT_STATE.md — Архитектура, состояние и инструкция склейки проекта

> **Назначение файла:** живая документация Stage 2 («Чужой телефон / iOS 18 — Новогодний Сюрприз 2027»). Здесь описаны архитектура, карта файлов, механика квеста, правила поддержки и точная пошаговая инструкция склейки с Stage 1 (`..\gift-site2`).

---

## 1. Обзор и двухэтапная архитектура

Проект разделён на два независимых модуля с единым контрактом переключения фаз:

- **Этап 1 (Начальный экран / открытка)** — разрабатывается отдельно в соседнем репозитории `..\gift-site2` (`src/intro/IntroExperience.tsx`).
  - В текущем проекте `gift-site` вместо него стоит лёгкая заглушка [`src/intro/IntroStub.tsx`](src/intro/IntroStub.tsx).
  - Старая версия начального экрана (`BaitScreen` + 8 файлов `bait/*`) полностью сохранена в `_archive/old-intro/` (вне `src/`, не попадает в сборку и `tsc`).
- **Этап 2 («Чужой телефон» / iOS 18)** — полностью автономный модуль внутри [`src/phone/`](src/phone/).
  - Единая точка входа: `PhoneExperience` (`src/phone/index.ts` / `src/phone/PhoneExperience.tsx`).
  - Стили полностью изолированы в `src/phone/phone.css` под контейнером `.phone-stage` и не ломают скролл или светлую тему Этапа 1.
  - Все 9 приложений подгружаются лениво (`React.lazy` + `Suspense`).
  - При размонтировании (`onReplayIntro`) освобождаются HTML5 `Audio` и `AudioContext` (`disposeHapticsAudio()`).

### URL-параметры отладки (`src/routeParams.ts`)
- `/` — открывает заглушку `IntroStub` (Этап 1).
- `?scene=phone` или `?scene=lock` — сразу открывает `PhoneExperience` на `LockScreen` (совместимо с `gift-site2`).
- `?autostart=1` или `?scene=home` — сразу открывает `PhoneExperience` на `HomeScreen` (обратная совместимость).

---

## 2. Карта файлов проекта

```text
gift-site/
├── _archive/old-intro/                  # Архив старого BaitScreen + bait/* + README.md (вне сборки)
├── public/assets/                       # Ассеты Этапа 2 (аватары, спойлер-арты, стикеры, обложки, mp3)
├── PROJECT_STATE.md                     # Этот файл
└── src/
    ├── main.tsx                         # Монтирование React
    ├── index.css                        # Минимальный корневой стиль для standalone-разработки
    ├── routeParams.ts                   # Парсер URL (?autostart=1, ?scene=phone|lock|home)
    ├── App.tsx                          # Тонкий оркестратор фаз ('intro' <-> 'phone'), зеркало gift-site2/src/App.tsx
    ├── intro/
    │   └── IntroStub.tsx                # Заглушка Этапа 1 с контрактом onComplete()
    ├── __tests__/
    │   └── phone.test.ts                # Юнит-тесты (node:test через tsx, вне src/phone/ для чистой склейки)
    └── phone/                           # 100% АВТОНОМНЫЙ МОДУЛЬ ЭТАПА 2 (без тестовых/внешних импортов)
        ├── index.ts                     # Публичный barrel-экспорт (PhoneExperience, типы)
        ├── PhoneExperience.tsx          # Корень Этапа 2: Providers + PhoneShell + Lock/Home + Lazy Apps
        ├── phone.css                    # Изолированные стили (.phone-stage, keyframes, scrollbars)
        ├── types.ts                     # Типы PhoneExperienceProps, PhoneScreen, AppId, модели данных
        ├── context/
        │   ├── SettingsContext.tsx      # Настройки (звук, вибрация, обои), квест-прогресс, шифр, сброс (только ios18_*/ny2027_*)
        │   ├── AudioContext.tsx         # Плеер Dynamic Island (3 трека, автопауза при mute/hidden, чистый teardown)
        │   └── MessengerContext.tsx     # Чаты «ПодвалГрам», таймеры ответов (Set), персистентность
        ├── utils/
        │   ├── haptics.ts               # Глобальные флаги, vibrate, AudioContext lifecycle + disposeHapticsAudio + реэкспорт SFX
        │   ├── soundEffects.ts          # Процедурные Web Audio SFX (тап, глитч, уведомление, замок, лёд, жаба, шлюз, затвор)
        │   └── timeZoneUtils.ts         # Время UTC+10 (МСК+7), обратный отсчёт до 2027 и счётчик в 2027
        ├── components/
        │   ├── AppWindow.tsx            # Spring-окно приложения с поддержкой prefers-reduced-motion
        │   ├── PhoneShell.tsx           # Рамка iPhone 16 Pro, статус-бар UTC+10, DynamicIsland, Home Indicator (Pointer Events)
        │   ├── DynamicIsland.tsx        # GPU-вращение пластинки (CSS animation-play-state), эквалайзер, раскрывающийся плеер
        │   ├── LiveWallpaper.tsx        # Космический чёрный фон с падающими частицами (dt-независимый, DPR, pause on hidden) — НЕ МЕНЯТЬ визуал!
        │   ├── screens/
        │   │   ├── LockScreen.tsx       # Экран блокировки (y-drag с возвратом dragSnapToOrigin, защита от ложных кликов, вспышка камеры)
        │   │   └── HomeScreen.tsx       # Рабочий стол на 2 страницы со свайпом и защитой от случайного запуска после свайпа
        │   ├── home/
        │   │   ├── AppIcon.tsx          # Обёртка иконки (поддерживает бейджи и флаг USE_LEGACY_APP_ICONS)
        │   │   ├── CustomAppIcons.tsx   # Многослойные векторные SVG-иконки всех 9 приложений
        │   │   ├── FrogClickerWidget.tsx# Виджет «Жаба удачи 2027» (useAnimationControls без пересоздания SVG, очистка частиц)
        │   │   ├── HomeDock.tsx         # Нижний док (резервный компонент)
        │   │   ├── HomeWidgets.tsx      # Виджеты Страницы 1 (2027 UTC+10 + VIP Сейф) и Страницы 2 (Жаба + Атмосфера)
        │   │   └── homeAppsData.ts      # Реестр приложений по страницам (PAGE_0_APPS, PAGE_1_APPS)
        │   └── apps/
        │       ├── safe/                # VIP Сейф (модульная структура):
        │       │   ├── SafeApp.tsx          # Координатор и localStorage
        │       │   ├── SafePinPad.tsx       # Ввод 4-значного ПИН-кода (2427 / 2027)
        │       │   ├── SafeBreachStage.tsx  # 3-этапный шлюз (hold-to-advance / release-to-rewind + FX canvas)
        │       │   ├── safeKinematics.ts    # Чистая кинематика + предрасчитанные SVG-пути 21 шестерни (GEAR_PATHS_BY_ID)
        │       │   ├── VaultDoorLayer.tsx   # Этап 1 (0–35%): двустворчатая дверь и 6-лучевой штурвал
        │       │   ├── VaultGearsLayer.tsx  # Этап 2 (35–70%): 21 шестерня в 3 эшелонах глубины
        │       │   ├── VaultLasersLayer.tsx # Этап 3 (70–100%): 9 неоново-красных лазеров
        │       │   ├── FrostedVoucherCard.tsx# Ледяной ваучер со стираемым инеем (>= 80%)
        │       │   ├── GiftSelectionCards.tsx# Карточки «Золотое Яблоко» и «Ozon»
        │       │   └── GiftVictoryModal.tsx # Финальное окно с промокодом и копированием
        │       ├── messenger/           # ПодвалГрам:
        │       │   ├── MessengerApp.tsx     # Оркестратор с плавным push/pop на absolute-слоях
        │       │   ├── ChatListView.tsx     # Список чатов и поиск
        │       │   ├── ChatThreadView.tsx   # Диалог, умный автоскролл, банеры квеста, форма ввода
        │       │   ├── MessageBubble.tsx    # Текст, спойлер-фото, стикеры
        │       │   ├── StickerDrawer.tsx    # Выдвижная панель стикеров
        │       │   └── messengerStory.ts    # Сюжет чатов и реакций
        │       ├── notes/               # Заметки (Apple Notes Dark):
        │       │   ├── NotesApp.tsx         # Список заметок, живой поиск, тосты
        │       │   ├── notesData.ts         # Смета и слоты текста VIPERR
        │       │   ├── RootNoteView.tsx     # Зашифрованная/расшифрованная заметка ROOT и спойлер-цифра «4»
        │       │   ├── BudgetNoteView.tsx   # Чек-лист закупок (пункт Сану заблокирован)
        │       │   └── LyricsNoteView.tsx   # Интерактивный черновик трека VIPERR
        │       ├── minesweeper/         # Сапёр 6×6 (4 мины):
        │       │   ├── MinesweeperApp.tsx   # Игровое поле, HUD, персистентность
        │       │   ├── minesweeperLogic.ts  # Чистая логика поля и форматирование шифра
        │       │   └── MinesweeperArtwork.tsx# Потертости плиток, готический крест, сугробы рамки
        │       ├── clock/               # Часы:
        │       │   ├── ClockApp.tsx         # Шапка и табы
        │       │   ├── WorldClockTab.tsx    # Мировые часы UTC+10 и обратный отсчёт / счётчик 2027
        │       │   ├── AlarmsTab.tsx        # Праздничные будильники
        │       │   ├── StopwatchTab.tsx     # Изолированный секундомер 60fps
        │       │   └── CountdownTimerTab.tsx# Кольцевой таймер 2027 (корректен и до, и после полуночи)
        │       ├── weather/             # Погода:
        │       │   ├── WeatherApp.tsx       # Прогноз -20° и запуск метели
        │       │   ├── WeatherBlizzardCanvas.tsx # Вихревой снегопад (dt-независимый, DPR, visibility)
        │       │   └── weatherData.ts       # Почасовой и 10-дневный прогнозы
        │       ├── gallery/             # Фото:
        │       │   ├── GalleryApp.tsx       # Сетка альбомов и фильтр «Избранное»
        │       │   ├── PhotoViewerModal.tsx # Полноэкранный просмотр, EXIF и пасхалка «КТО ТАМ?»
        │       │   └── galleryData.ts       # Данные галереи
        │       ├── settings/            # Настройки:
        │       │   ├── SettingsApp.tsx      # Звук, вибрация, обои, сброс квеста, кнопка возврата к Этапу 1
        │       │   └── wallpapersData.ts    # Конфигурация 3 тем обоев
        │       └── console/             # Консоль (>_):
        │           ├── ConsoleApp.tsx       # Оболочка SSH-терминала
        │           └── ConsoleMiniGame.tsx  # Модульная мини-игра дешифровки 3 SSH-узлов
```

---

## 3. Инструкция по склейке с `..\gift-site2` (Этап 1 + Этап 2)

`src/phone/` спроектирован так, чтобы встроиться в `..\gift-site2` заменой одного компонента `PhonePlaceholder`.

### Шаг 1. Скопировать папку модуля
Скопировать целиком папку:
```powershell
Copy-Item -Recurse -Force "d:\My creation\programming\Antigravity\TEST\gift-site\src\phone" "d:\My creation\programming\Antigravity\TEST\gift-site2\src\phone"
```
(Старый `gift-site2\src\phone\PhonePlaceholder.tsx` можно удалить или оставить рядом.)

### Шаг 2. Скопировать ассеты Этапа 2
Проверено: пересечений имён между `gift-site/public/assets` и `gift-site2/public/assets` **нет**.
Скопировать нужные файлы в `gift-site2/public/assets/`:
- `art_spoiler_erha.jpg`, `art_spoiler_sangwoo.jpg`, `art_spoiler_viperr.jpg`
- `avatar_chu_wanning.jpg`, `avatar_kai_angel.jpg`, `avatar_mo_ran.jpg`, `avatar_sangwoo.jpg`
- `cover-erha.jpg`, `cover-sangwoo.jpg`, `cover-viperr.jpg`
- `sticker_chu_wanning.png`, `sticker_sangwoo.png`, `sticker_viperr.png`
- `audio/erha-snow-melody.mp3`, `audio/sangwoo-lullaby.mp3`, `audio/viperr-heavy-metal.mp3`

Оба проекта используют `base: './'` в `vite.config.ts`, поэтому все относительные пути `./assets/...` работают без изменений.

### Шаг 3. Установить 3 зависимости в `gift-site2`
В папке `..\gift-site2`:
```powershell
npm.cmd install framer-motion lucide-react canvas-confetti
npm.cmd install -D @types/canvas-confetti
```

### Шаг 4. Подключить `PhoneExperience` в `gift-site2/src/App.tsx`
Заменить импорт `PhonePlaceholder` на ленивый импорт `PhoneExperience`, чтобы Этап 2 не замедлял первый экран Сцены 1:

```tsx
import { Suspense, lazy, useCallback, useMemo, useState } from 'react';
import { IntroExperience } from './intro/IntroExperience';
import { parseSceneParams, stripSceneParam, type SceneId } from './intro/sceneParams';

const PhoneExperience = lazy(() => import('./phone/PhoneExperience'));

// ...внутри App():
if (phase === 'phone') {
  return (
    <Suspense
      fallback={
        <div className="fixed inset-0 bg-[#010103] flex items-center justify-center">
          <div className="w-7 h-7 rounded-full border-2 border-white/15 border-t-white/80 animate-spin" />
        </div>
      }
    >
      <PhoneExperience onReplayIntro={handleReplayIntro} />
    </Suspense>
  );
}
```

### Шаг 5. Опциональный чанк в `gift-site2/vite.config.ts`
Чтобы `framer-motion` выносился в отдельный ленивый чанк и не попадал в бандл Этапа 1, можно добавить в `manualChunks`:
```ts
if (id.includes('node_modules/framer-motion')) {
  return 'phone-motion';
}
```

### Замечания по совместимости (Tailwind v3 → v4 и ресурсы)
- В `src/phone/` используются стандартные утилиты Tailwind (без зависимостей от кастомных токенов `tailwind.config.js`), поэтому код совместим с Tailwind CSS v4 в `gift-site2`.
- Все стили `src/phone/phone.css` ограничены селектором `.phone-stage` и не трогают глобальный `body` (скролл Lenis/GSAP в `gift-site2` остаётся нетронутым).
- При нажатии «Вернуться к открытке (Этап 1)» в Настройках телефона вызывается `onReplayIntro()`, `PhoneExperience` размонтируется и автоматически останавливает музыку + закрывает Web Audio `AudioContext`.
- Сброс прогресса в Настройках удаляет только ключи `ios18_*` и `ny2027_*` из `localStorage`, не затрагивая данные Этапа 1.

---

## 4. Механика квеста и состояния `SettingsContext`

- `ios18_gift_settings` — настройки (`soundEnabled`, `hapticsEnabled`, `wallpaper`).
- `ios18_quest_progress` — прогресс квеста:
  - `committeeUnlocked` — отправка стикера в чат «Новогодний Комитет 🎄» (`2?2?`).
  - `rootNoteDecrypted` — прохождение 3 узлов в «Консоли (`>_`)», открывает заметку `ROOT`.
  - `notesUnlocked` — стирание защитной полоски в заметке `ROOT`, открывает 2-ю цифру (`4` → `?4??`).
  - `minesweeperUnlocked` — победа в «Сапёре» (`6×6`, 4 мины), открывает 4-ю цифру (`7` → `???7`).
  - Итоговый шифр: `2427` (также поддерживается `2027`).
- Прочие ключи `localStorage`: `ios18_messenger_state_v1`, `ios18_safe_state_v1`, `ios18_minesweeper_state_v1`, `ios18_notes_budget_v2`, `ios18_notes_lyrics_v2`, `ios18_frog_clicks_v1`.
- События окна: `ios18_quest_reset`, `ios18_quest_step_unlocked`.

---

## 5. Правила поддержки и команды

1. **Новое приложение:** создать папку в `src/phone/components/apps/<name>/`, добавить `id` в `AppId` (`src/phone/types.ts`), иконку в `CustomAppIcons.tsx`, запись в `homeAppsData.ts` и ленивый рендер в `PhoneExperience.tsx`.
2. **Не изменять визуальный стиль `LiveWallpaper.tsx`** (космический чёрный фон с падающими частицами и 3 палитры).
3. **Команды (PowerShell):**
   - `npm.cmd run dev` — локальный dev-сервер Vite.
   - `npm.cmd test` — юнит-тесты (`tsx --test src/__tests__/phone.test.ts`).
   - `npm.cmd run build` — проверка типов `tsc` + production-сборка `vite build`.
   - `npm.cmd run preview` — предпросмотр собранного `dist/`.

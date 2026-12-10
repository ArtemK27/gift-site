import test from 'node:test';
import assert from 'node:assert/strict';
import { formatTrackTime, clampProgressPercent } from '../phone/components/DynamicIsland';
import {
  CHARACTERS,
  STORIES_DATA,
  THREADS,
  MINESWEEPER_WIN_COMMITTEE_MESSAGE,
  getThreadById,
  getDialogueStep,
} from '../phone/components/apps/messenger/storyData';
import {
  GRID_SIZE,
  TOTAL_MINES,
  createEmptyBoard,
  populateMinesAfterFirstClick,
  revealCellOnBoard,
  formatCipherProgress,
  getNeighbors,
} from '../phone/components/apps/minesweeper/minesweeperLogic';
import { getUtc10TimeSnapshot } from '../phone/utils/timeZoneUtils';
import { PAGE_0_APPS, PAGE_1_APPS } from '../phone/components/home/homeAppsData';
import { GALLERY_ITEMS } from '../phone/components/apps/gallery/galleryData';
import {
  computeBreachKinematics,
  computeAngleDeltaDeg,
  GEAR_DEFINITIONS,
  GEAR_PATHS_BY_ID,
} from '../phone/components/apps/safe/safeKinematics';
import { parseAppRouteParams } from '../routeParams';

test('formatTrackTime formats seconds into m:ss accurately', () => {
  assert.equal(formatTrackTime(0), '0:00');
  assert.equal(formatTrackTime(5), '0:05');
  assert.equal(formatTrackTime(65), '1:05');
  assert.equal(formatTrackTime(125.9), '2:05');
  assert.equal(formatTrackTime(NaN), '0:00');
  assert.equal(formatTrackTime(-10), '0:00');
});

test('clampProgressPercent bounds progress between 0 and 100', () => {
  assert.equal(clampProgressPercent(0, 0), 0);
  assert.equal(clampProgressPercent(30, 120), 25);
  assert.equal(clampProgressPercent(150, 120), 100);
  assert.equal(clampProgressPercent(-5, 120), 0);
});

test('getUtc10TimeSnapshot computes UTC+10 time, countdown before 2027, and elapsed time in 2027', () => {
  const exactMidnightUtc10 = new Date(Date.UTC(2026, 11, 31, 14, 0, 5));
  const snap = getUtc10TimeSnapshot(exactMidnightUtc10);
  assert.equal(snap.hm, '00:00');
  assert.equal(snap.hms, '00:00:05');
  assert.equal(snap.dateLong, 'Пятница, 1 января');
  assert.equal(snap.isNewYearReached, true);
  assert.equal(snap.elapsedIn2027Hms, '00:00:05');

  const dayBeforeUtc10 = new Date(Date.UTC(2026, 11, 30, 14, 0, 0));
  const beforeSnap = getUtc10TimeSnapshot(dayBeforeUtc10);
  assert.equal(beforeSnap.isNewYearReached, false);
  assert.equal(beforeSnap.dateLong, 'Четверг, 31 декабря');
  assert.equal(beforeSnap.countdown.days, 1);
});

test('formatCipherProgress follows fast 2-step 00:00 flow (24?? + ??27 = 2427)', () => {
  assert.equal(
    formatCipherProgress({
      committeeUnlocked: false,
      notesUnlocked: false,
      minesweeperUnlocked: false,
    }),
    '????'
  );
  // Notes is optional and no longer changes the Safe cipher
  assert.equal(
    formatCipherProgress({
      committeeUnlocked: false,
      notesUnlocked: true,
      minesweeperUnlocked: false,
    }),
    '????'
  );
  assert.equal(
    formatCipherProgress({
      committeeUnlocked: true,
      notesUnlocked: false,
      minesweeperUnlocked: false,
    }),
    '24??'
  );
  assert.equal(
    formatCipherProgress({
      committeeUnlocked: false,
      notesUnlocked: false,
      minesweeperUnlocked: true,
    }),
    '??27'
  );
  assert.equal(
    formatCipherProgress({
      committeeUnlocked: true,
      notesUnlocked: false,
      minesweeperUnlocked: true,
    }),
    '2427'
  );
});

test('Minesweeper 6x6 board guarantees safe first click and wins when all 32 safe cells are revealed', () => {
  const empty = createEmptyBoard(GRID_SIZE);
  assert.equal(empty.length, 36);

  const firstClickIndex = 14;
  const populated = populateMinesAfterFirstClick(empty, firstClickIndex, TOTAL_MINES, GRID_SIZE);

  const mineCells = populated.filter((c) => c.isMine);
  assert.equal(mineCells.length, TOTAL_MINES);

  assert.equal(populated[firstClickIndex].isMine, false);
  for (const nIdx of getNeighbors(firstClickIndex, GRID_SIZE)) {
    assert.equal(populated[nIdx].isMine, false);
  }

  let current = populated;
  let won = false;
  for (const cell of current) {
    if (!cell.isMine && !current[cell.index].isRevealed) {
      const res = revealCellOnBoard(current, cell.index, GRID_SIZE);
      assert.equal(res.hitMine, false);
      current = res.board;
      won = res.won;
    }
  }
  assert.equal(won, true);
});

test('Messenger data-driven storyData includes 4 characters, 5 threads, stories, and Igor panic unlock flow', () => {
  assert.deepEqual(Object.keys(CHARACTERS).sort(), ['igor', 'kai', 'madk1d', 'wanning']);
  assert.equal(CHARACTERS.madk1d.avatar, './assets/avatar_madk1d.webp');
  assert.equal(THREADS.length, 5);
  assert.equal(STORIES_DATA.length, 4);

  for (const story of STORIES_DATA) {
    assert.ok(CHARACTERS[story.characterId]);
    assert.ok(story.slides.length >= 1);
    for (const slide of story.slides) {
      if (slide.image) {
        assert.ok(
          !slide.image.includes('avatar_'),
          `Story slide ${slide.id} must not stretch small avatar ${slide.image}`
        );
      }
    }
  }
  const igorStory = STORIES_DATA.find((s) => s.characterId === 'igor');
  assert.ok(igorStory?.slides.some((sl) => sl.image === './assets/story_igor.webp'));
  const kaiStory = STORIES_DATA.find((s) => s.characterId === 'kai');
  assert.ok(kaiStory?.slides.some((sl) => sl.image === './assets/story_kai_tree.webp'));
  const madk1dStory = STORIES_DATA.find((s) => s.characterId === 'madk1d');
  assert.ok(madk1dStory?.slides.some((sl) => sl.image === './assets/story_madk1d.webp'));

  const committee = getThreadById('committee');
  assert.ok(committee);
  assert.equal(committee.avatar, './assets/avatar_group_dog.webp');
  assert.equal(committee.initialStepId, 'hack_intro');
  const introStep = getDialogueStep('committee', committee.initialStepId);
  assert.ok(introStep?.choices && introStep.choices.length >= 2);

  const blackmailStep = getDialogueStep('committee', introStep.choices[0].nextStepId);
  assert.equal(blackmailStep?.id, 'blackmail_igor');
  assert.ok(blackmailStep?.choices && blackmailStep.choices.length >= 2);

  for (const panicChoice of blackmailStep.choices) {
    assert.equal(panicChoice.unlockAction, 'committee');
    assert.ok(
      panicChoice.replies.some(
        (r) =>
          r.senderId === 'igor' &&
          r.text ===
            'ВСЕ, Я БОЛЬШЕ НЕ МОГУ! ЗАБЕРИТЕ МОЙ ПАРОЛЬ! ОН ВЕЗДЕ 24•• ! ОТСТАНЬТЕ ОТ МОЕЙ СУМКИ!'
      )
    );
    const doneStep = getDialogueStep('committee', panicChoice.nextStepId);
    assert.equal(doneStep?.cta?.appId, 'minesweeper');
  }

  assert.ok(MINESWEEPER_WIN_COMMITTEE_MESSAGE.text?.includes('2427'));
});

test('Gallery contains new NYE crew & Igor/Egor photos, 3 descriptive placeholders, and easter egg', () => {
  assert.equal(GALLERY_ITEMS.length, 6);
  const realPhotos = GALLERY_ITEMS.filter((i) => !i.isPlaceholder && !i.isEasterEgg);
  const placeholders = GALLERY_ITEMS.filter((i) => i.isPlaceholder);
  const easterEggs = GALLERY_ITEMS.filter((i) => i.isEasterEgg);
  assert.deepEqual(
    realPhotos.map((p) => p.image),
    ['./assets/gallery_group_ny.webp', './assets/gallery_igor_egor.webp']
  );
  assert.equal(placeholders.length, 3);
  for (const ph of placeholders) {
    assert.ok(ph.placeholderHint && ph.placeholderHint.length > 10);
  }
  assert.equal(easterEggs.length, 1);
});

test('HomeScreen puts 4 core apps on Page 1 and 5 explore-later apps on Page 2', () => {
  assert.deepEqual(
    PAGE_0_APPS.map((a) => a.id),
    ['messenger', 'minesweeper', 'safe', 'gallery']
  );
  assert.deepEqual(
    PAGE_1_APPS.map((a) => a.id),
    ['notes', 'console', 'weather', 'clock', 'settings']
  );
});

test('computeBreachKinematics computes 3-stage vault breach and clamps out-of-bounds progress', () => {
  const underflow = computeBreachKinematics(-25);
  assert.equal(underflow.clampedProgress, 0);
  assert.equal(underflow.activeStage, 1);

  const at0 = computeBreachKinematics(0);
  assert.equal(at0.activeStage, 1);
  assert.equal(at0.wheelRotationDeg, 0);
  assert.equal(at0.doorSplitProgress, 0);
  assert.equal(at0.activeLasersCount, 9);

  const at35 = computeBreachKinematics(35);
  assert.equal(at35.activeStage, 2);
  assert.equal(at35.wheelRotationDeg, 420);
  assert.equal(at35.doorSplitProgress, 1);

  const at64 = computeBreachKinematics(64);
  assert.equal(at64.activeStage, 2);
  assert.equal(at64.gearsAligned, true);
  assert.equal(at64.gears.length, 21);

  const at70 = computeBreachKinematics(70);
  assert.equal(at70.activeStage, 3);
  assert.equal(at70.gearSplitProgress, 1);

  const at82 = computeBreachKinematics(82);
  assert.equal(at82.activeStage, 3);
  assert.equal(at82.lasers[0].status, 'off');
  assert.equal(at82.lasers[1].status, 'off');
  assert.equal(at82.lasers[2].status, 'off');
  assert.equal(at82.lasers[3].status, 'glitching');
  assert.equal(at82.allLasersOff, false);

  const at100 = computeBreachKinematics(100);
  assert.equal(at100.activeStage, 3);
  assert.equal(at100.activeLasersCount, 0);
  assert.equal(at100.allLasersOff, true);
  assert.equal(at100.isDoorsOpening, true);

  const overflow = computeBreachKinematics(140);
  assert.equal(overflow.clampedProgress, 100);
  assert.equal(overflow.allLasersOff, true);

  assert.equal(Math.round(computeAngleDeltaDeg(0, Math.PI / 2)), 90);
});

test('GEAR_PATHS_BY_ID precomputes valid SVG paths for all 21 vault gears', () => {
  assert.equal(GEAR_DEFINITIONS.length, 21);
  for (const gear of GEAR_DEFINITIONS) {
    const path = GEAR_PATHS_BY_ID[gear.id];
    assert.ok(typeof path === 'string' && path.startsWith('M ') && path.endsWith('Z'));
  }
});

test('parseAppRouteParams supports legacy ?autostart=1 and gift-site2 ?scene= params', () => {
  assert.deepEqual(parseAppRouteParams(''), {
    initialPhase: 'intro',
    initialPhoneScreen: 'lock',
  });
  assert.deepEqual(parseAppRouteParams('?autostart=1'), {
    initialPhase: 'phone',
    initialPhoneScreen: 'home',
  });
  assert.deepEqual(parseAppRouteParams('?scene=home'), {
    initialPhase: 'phone',
    initialPhoneScreen: 'home',
  });
  assert.deepEqual(parseAppRouteParams('?scene=phone'), {
    initialPhase: 'phone',
    initialPhoneScreen: 'lock',
  });
  assert.deepEqual(parseAppRouteParams('?scene=lock'), {
    initialPhase: 'phone',
    initialPhoneScreen: 'lock',
  });
});

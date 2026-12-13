import test from 'node:test';
import assert from 'node:assert/strict';
import { formatTrackTime, clampProgressPercent } from '../phone/components/DynamicIsland';
import {
  CHARACTERS,
  STORIES_DATA,
  THREADS,
  STICKERS,
  MINESWEEPER_WIN_COMMITTEE_MESSAGE,
  getThreadById,
  getDialogueStep,
  isThreadLockedByStory,
} from '../phone/components/apps/messenger/storyData';
import {
  resolveStoryNavigation,
  resolveStoryTransition,
} from '../phone/components/apps/messenger/StoryViewerModal';
import {
  MESSENGER_STORAGE_KEY,
  createDefaultMessengerState,
  applyCommitteeUnlockToState,
} from '../phone/context/MessengerContext';
import { DEFAULT_TRACKS } from '../phone/context/AudioContext';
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
import {
  GALLERY_ITEMS,
  REAL_GALLERY_PHOTOS,
  PAST_YEAR_ARCHIVE_PHOTOS,
} from '../phone/components/apps/gallery/galleryData';
import {
  HERMES_ORDER_BAGS,
  HERMES_STORAGE_KEY,
  applyHermesAction,
  getHermesOrderViewModel,
} from '../phone/components/apps/hermes/hermesData';
import { DEFAULT_BAG_ITEMS, NOTES_BAGS_STORAGE_KEY } from '../phone/components/apps/notes/notesData';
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

test('Messenger storyData has 3 real characters, 4 threads, branch-matched blackmail, zero 27 spoilers, and zero obsolete lore', () => {
  assert.deepEqual(Object.keys(CHARACTERS).sort(), ['igor', 'kai', 'madk1d']);
  assert.equal(CHARACTERS.madk1d.avatar, './assets/avatar_madk1d.webp');
  assert.equal(THREADS.length, 4);
  assert.equal(STORIES_DATA.length, 3);

  // Verify zero Chu Wanning / Erha / Sangwoo / art_spoiler_ / Серёжа leftovers in storyData
  const serializedStory = JSON.stringify({ CHARACTERS, STORIES_DATA, THREADS, STICKERS });
  for (const forbidden of [
    /wanning/i,
    /Ваньнин/i,
    /Мо Жань/i,
    /Сишэн/i,
    /хунтун/i,
    /erha/i,
    /Сану/i,
    /sangwoo/i,
    /art_spoiler_/i,
    /Серёж/i,
    /Сереж/i,
  ]) {
    assert.equal(
      forbidden.test(serializedStory),
      false,
      `Forbidden obsolete term matched in storyData: ${forbidden}`
    );
  }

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
  assert.equal(igorStory?.slides.length, 2);
  assert.deepEqual(
    igorStory?.slides.map((sl) => sl.image),
    ['./assets/story_igor.webp', './assets/gallery_igor_snow_glam.webp']
  );
  const kaiStory = STORIES_DATA.find((s) => s.characterId === 'kai');
  assert.equal(kaiStory?.slides.length, 2);
  assert.deepEqual(
    kaiStory?.slides.map((sl) => sl.image),
    ['./assets/story_kai_tree.webp', './assets/gallery_group_ny.webp']
  );
  const madk1dStory = STORIES_DATA.find((s) => s.characterId === 'madk1d');
  assert.equal(madk1dStory?.slides.length, 2);
  assert.deepEqual(
    madk1dStory?.slides.map((sl) => sl.image),
    ['./assets/story_madk1d.webp', './assets/story_madk1d_wings.webp']
  );
  assert.equal(madk1dStory?.slides[1].isAnimated, true);
  assert.equal(madk1dStory?.slides[1].durationMs, 6000);

  const committee = getThreadById('committee');
  assert.ok(committee);
  assert.equal(committee.avatar, './assets/avatar_group_dog.webp');
  assert.equal(committee.initialMessages.length, 3);
  assert.equal(committee.initialStepId, 'hack_intro');

  // Ensure ZERO code-digit "27" leaks anywhere in committee thread or Kai DM before winning Minesweeper
  const committeeSerialized = JSON.stringify(committee);
  assert.equal(/••27|\?\?27|2427|(?<!20)27/.test(committeeSerialized), false);
  const kaiThread = getThreadById('kai');
  assert.ok(kaiThread);
  assert.equal(/••27|\?\?27|2427|(?<!20)27/.test(JSON.stringify(kaiThread)), false);

  const introStep = getDialogueStep('committee', committee.initialStepId);
  assert.ok(introStep?.choices && introStep.choices.length >= 2);

  const blackmailStep = getDialogueStep('committee', introStep.choices[0].nextStepId);
  assert.equal(blackmailStep?.id, 'blackmail_igor');
  assert.ok(blackmailStep?.choices && blackmailStep.choices.length === 2);

  // Branch A: Birkin delivery -> shaurmichnaya (no photo / Egor mention)
  const birkinBranch = blackmailStep.choices.find((c) => c.id === 'c-blackmail-birkin');
  assert.ok(birkinBranch);
  assert.equal(birkinBranch.unlockAction, 'committee');
  const birkinVoice = birkinBranch.replies.find((r) => r.isVoiceNote);
  assert.ok(birkinVoice?.voiceTranscript?.includes('ШАУРМИЧНАЯ'));
  assert.equal(/ЕГОР|ФОТО/i.test(JSON.stringify(birkinBranch.replies)), false);

  // Branch B: Egor Kreed gallery photo (no shaurmichnaya mention)
  const photoBranch = blackmailStep.choices.find((c) => c.id === 'c-blackmail-photo');
  assert.ok(photoBranch);
  assert.equal(photoBranch.unlockAction, 'committee');
  assert.ok(photoBranch.label.includes('Егором Кридом'));
  const photoVoice = photoBranch.replies.find((r) => r.isVoiceNote);
  assert.ok(photoVoice?.voiceTranscript?.includes('ФОТО С ЕГОРОМ'));
  assert.equal(/ШАУРМИЧН/i.test(JSON.stringify(photoBranch.replies)), false);

  for (const panicChoice of blackmailStep.choices) {
    assert.ok(
      panicChoice.replies.some((r) => r.senderId === 'igor' && r.text?.includes('24••'))
    );
    const doneStep = getDialogueStep('committee', panicChoice.nextStepId);
    assert.equal(doneStep?.cta?.appId, 'minesweeper');
  }

  // Only post-Minesweeper-win message reveals 2427
  assert.ok(MINESWEEPER_WIN_COMMITTEE_MESSAGE.text?.includes('2427'));
});

test('Messenger 2-stage progression gates DMs pre-hack and unlocks them with post-hack replies after committee', () => {
  assert.equal(MESSENGER_STORAGE_KEY, 'ios18_messenger_state_v4');
  assert.equal(isThreadLockedByStory('committee', false), false);
  assert.equal(isThreadLockedByStory('igor', false), true);
  assert.equal(isThreadLockedByStory('kai', false), true);
  assert.equal(isThreadLockedByStory('madk1d', false), true);

  assert.equal(isThreadLockedByStory('igor', true), false);
  assert.equal(isThreadLockedByStory('kai', true), false);
  assert.equal(isThreadLockedByStory('madk1d', true), false);

  const stage0 = createDefaultMessengerState();
  assert.equal(stage0.dmsUnlocked, false);
  assert.deepEqual(stage0.unreadCounts, { committee: 3, igor: 0, kai: 0, madk1d: 0 });
  assert.equal(stage0.messages.igor.length, 0);
  assert.equal(stage0.messages.kai.length, 0);
  assert.equal(stage0.messages.madk1d.length, 0);

  const stage1 = applyCommitteeUnlockToState(stage0);
  assert.equal(stage1.dmsUnlocked, true);
  assert.ok(stage1.messages.igor.length >= 2);
  assert.ok(stage1.messages.igor.some((m) => m.text?.includes('в шкафу')));
  const igorMapMsg = stage1.messages.igor.find((m) => m.isLocationMap);
  assert.ok(igorMapMsg, 'Igor DM should include an interactive geolocation map bubble');
  assert.equal(igorMapMsg.locationTitle, 'Шкаф • Забирай');
  assert.ok(
    stage1.messages.kai.some(
      (m) => m.photoUrl === './assets/photo_kai_goat.webp' && m.text === 'Мы?' && !m.isSpoilerPhoto
    )
  );
  assert.ok(stage1.messages.madk1d.length >= 2);
  assert.ok(stage1.unreadCounts.igor > 0);
  assert.ok(stage1.unreadCounts.kai > 0);
  assert.ok(stage1.unreadCounts.madk1d > 0);
});

test('AudioContext DEFAULT_TRACKS serves the 3 compressed real tracks with matching covers', () => {
  assert.equal(DEFAULT_TRACKS.length, 3);
  assert.deepEqual(
    DEFAULT_TRACKS.map((t) => ({ artist: t.artist, title: t.title, src: t.src, cover: t.cover })),
    [
      {
        artist: 'Kai Angel',
        title: 'are you happy?',
        src: './assets/audio/Kai_Angel_-_are_you_happy.mp3',
        cover: './assets/story_kai_tree.webp',
      },
      {
        artist: 'madk1d',
        title: 'TV',
        src: './assets/audio/TV.mp3',
        cover: './assets/photo_madk1d_wings.webp',
      },
      {
        artist: 'VIPERR',
        title: 'Heavy Metal NY',
        src: './assets/audio/viperr-heavy-metal.mp3',
        cover: './assets/photo_kai_goat.webp',
      },
    ]
  );
  assert.equal(DEFAULT_TRACKS[0].duration, 192);
  assert.equal(DEFAULT_TRACKS[1].duration, 189);
  assert.equal(DEFAULT_TRACKS[2].duration, 55);
});

test('StoryViewerModal resolveStoryNavigation & resolveStoryTransition advance across Igor -> Kai -> madk1d and back', () => {
  assert.deepEqual(resolveStoryNavigation(0, 2, 'next'), { type: 'slide', slideIndex: 1 });
  assert.deepEqual(resolveStoryNavigation(1, 2, 'next'), { type: 'close' });
  assert.deepEqual(resolveStoryNavigation(1, 2, 'prev'), { type: 'slide', slideIndex: 0 });
  assert.deepEqual(resolveStoryNavigation(0, 2, 'prev'), { type: 'restart' });
  assert.deepEqual(resolveStoryNavigation(0, 0, 'next'), { type: 'close' });

  const counts = STORIES_DATA.map((s) => s.slides.length); // [2, 2, 2]
  assert.deepEqual(counts, [2, 2, 2]);
  // Forward across all 3 characters
  assert.deepEqual(resolveStoryTransition(0, 0, counts, 'next'), { type: 'slide', storyIndex: 0, slideIndex: 1 });
  assert.deepEqual(resolveStoryTransition(0, 1, counts, 'next'), { type: 'slide', storyIndex: 1, slideIndex: 0 });
  assert.deepEqual(resolveStoryTransition(1, 1, counts, 'next'), { type: 'slide', storyIndex: 2, slideIndex: 0 });
  assert.deepEqual(resolveStoryTransition(2, 0, counts, 'next'), { type: 'slide', storyIndex: 2, slideIndex: 1 });
  assert.deepEqual(resolveStoryTransition(2, 1, counts, 'next'), { type: 'close' });
  // Backward across characters
  assert.deepEqual(resolveStoryTransition(2, 0, counts, 'prev'), { type: 'slide', storyIndex: 1, slideIndex: 1 });
  assert.deepEqual(resolveStoryTransition(1, 0, counts, 'prev'), { type: 'slide', storyIndex: 0, slideIndex: 1 });
  assert.deepEqual(resolveStoryTransition(0, 0, counts, 'prev'), { type: 'restart', storyIndex: 0, slideIndex: 0 });
});

test('Gallery contains 6 real optimized WebP photos, 1 hidden easter egg, and 7 archive photos', () => {
  assert.equal(GALLERY_ITEMS.length, 7);
  assert.equal(REAL_GALLERY_PHOTOS.length, 6);
  const realPhotos = GALLERY_ITEMS.filter((i) => !i.isPlaceholder && !i.isEasterEgg);
  const placeholders = GALLERY_ITEMS.filter((i) => i.isPlaceholder);
  const easterEggs = GALLERY_ITEMS.filter((i) => i.isEasterEgg);
  assert.deepEqual(
    realPhotos.map((p) => p.image),
    [
      './assets/gallery_group_ny.webp',
      './assets/gallery_igor_egor.webp',
      './assets/gallery_birkin_rolls.webp',
      './assets/gallery_igor_snow_glam.webp',
      './assets/gallery_igor_bag_mountain.webp',
      './assets/gallery_hermes_battle.webp',
    ]
  );
  assert.equal(placeholders.length, 0);
  assert.equal(easterEggs.length, 1);
  assert.equal(easterEggs[0].id, 'g-7');
  assert.equal(PAST_YEAR_ARCHIVE_PHOTOS.length, 7);
  for (const photo of PAST_YEAR_ARCHIVE_PHOTOS) {
    assert.ok(photo.image.startsWith('./assets/archive/'));
    assert.ok(photo.image.endsWith('.webp'));
  }
});

test('HomeScreen puts 5 core apps (including Settings) on Page 1 and 4 explore-later apps (with Hermès VIP) on Page 2', () => {
  assert.deepEqual(
    PAGE_0_APPS.map((a) => a.id),
    ['messenger', 'minesweeper', 'safe', 'gallery', 'settings']
  );
  assert.deepEqual(
    PAGE_1_APPS.map((a) => a.id),
    ['notes', 'hermes', 'weather', 'clock']
  );
});

test('Hermes VIP order tracker persists under ios18_* prefix and raises Igor pulse to 200+ on sabotage', () => {
  assert.ok(HERMES_STORAGE_KEY.startsWith('ios18_'));
  assert.ok(NOTES_BAGS_STORAGE_KEY.startsWith('ios18_'));
  assert.equal(DEFAULT_BAG_ITEMS.length, 4);
  assert.equal(HERMES_ORDER_BAGS.length, 3);
  for (const bag of HERMES_ORDER_BAGS) {
    assert.ok(bag.image.startsWith('./assets/'));
    assert.ok(bag.image.endsWith('.webp'));
  }

  const initial = getHermesOrderViewModel('in_transit');
  assert.ok(initial.igorPulseBpm < 150);
  assert.equal(initial.steps.length, 4);

  const shaurmaStatus = applyHermesAction('redirect_shaurma');
  assert.equal(shaurmaStatus, 'redirected_shaurma');
  const shaurmaModel = getHermesOrderViewModel(shaurmaStatus);
  assert.ok(shaurmaModel.igorPulseBpm >= 200);
  assert.ok(shaurmaModel.headlineStatus.toLocaleLowerCase('ru').includes('шаурмичной'));

  const cancelStatus = applyHermesAction('cancel_order');
  assert.equal(cancelStatus, 'cancelled');
  const cancelModel = getHermesOrderViewModel(cancelStatus);
  assert.ok(cancelModel.igorPulseBpm >= 200);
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

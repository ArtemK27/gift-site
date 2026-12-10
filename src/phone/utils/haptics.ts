// Core haptics & Web Audio context lifecycle for Stage 2 ("Чужой телефон").

const SETTINGS_STORAGE_KEY = 'ios18_gift_settings';

let soundEnabled = true;
let hapticsEnabled = true;

try {
  if (typeof window !== 'undefined' && window.localStorage) {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (typeof parsed.soundEnabled === 'boolean') {
        soundEnabled = parsed.soundEnabled;
      }
      if (typeof parsed.hapticsEnabled === 'boolean') {
        hapticsEnabled = parsed.hapticsEnabled;
      }
    }
  }
} catch {
  // Ignore localStorage parsing error
}

export const setGlobalSound = (enabled: boolean) => {
  soundEnabled = enabled;
};

export const setGlobalHaptics = (enabled: boolean) => {
  hapticsEnabled = enabled;
};

export const getGlobalSound = () => soundEnabled;
export const getGlobalHaptics = () => hapticsEnabled;

export const vibrate = (pattern: number | number[] = 25) => {
  if (!hapticsEnabled) return;
  try {
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore unsupported vibration
  }
};

export const requestFullscreenMode = () => {
  try {
    const docEl = document.documentElement as HTMLElement & {
      requestFullscreen?: () => Promise<void>;
      webkitRequestFullscreen?: () => Promise<void>;
    };

    if (!document.fullscreenElement) {
      if (docEl.requestFullscreen) {
        docEl.requestFullscreen().catch(() => {});
      } else if (docEl.webkitRequestFullscreen) {
        docEl.webkitRequestFullscreen().catch(() => {});
      }
    }
  } catch {
    // Ignore fullscreen failure
  }
};

let audioCtx: AudioContext | null = null;

export const getAudioContext = (): AudioContext | null => {
  if (typeof window === 'undefined') return null;
  if (!audioCtx || audioCtx.state === 'closed') {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
};

export const primeAudioContext = () => {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
  } catch {
    // Ignore audio priming error
  }
};

/**
 * Cleanly releases the Web Audio context when PhoneExperience unmounts
 * (e.g., when returning to Stage 1 in gift-site2).
 */
export const disposeHapticsAudio = () => {
  if (!audioCtx) return;
  const ctx = audioCtx;
  audioCtx = null;
  try {
    if (ctx.state !== 'closed') {
      ctx.close().catch(() => {});
    }
  } catch {
    // Ignore close errors
  }
};

export {
  playTapSound,
  playGlitchSound,
  playNotificationSound,
  playUnlockSound,
  playScratchSound,
  playChimeSound,
  playFrogCroakSound,
  playAirlockOpenSound,
  playCameraShutterSound,
} from './soundEffects';

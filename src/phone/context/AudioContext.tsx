import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from 'react';
import { useSettings } from './SettingsContext';

export interface Track {
  id: string;
  title: string;
  artist: string;
  fandom: string;
  badge: string;
  src: string;
  cover: string;
  duration: number;
}

export const DEFAULT_TRACKS: Track[] = [
  {
    id: 'viperr-heavy-metal',
    title: 'Heavy Metal New Year',
    artist: 'VIPERR (Kai Angel & 9mice)',
    fandom: 'VIPERR',
    badge: 'LIVE 2027',
    src: './assets/audio/viperr-heavy-metal.mp3',
    cover: './assets/art_spoiler_viperr.webp',
    duration: 55,
  },
  {
    id: 'sangwoo-lullaby',
    title: 'Midnight Penthouse',
    artist: 'О Сану (Killing Stalking)',
    fandom: 'Killing Stalking',
    badge: 'PENTHOUSE',
    src: './assets/audio/sangwoo-lullaby.mp3',
    cover: './assets/art_spoiler_sangwoo.webp',
    duration: 53,
  },
  {
    id: 'erha-snow-melody',
    title: 'Snow at Sisheng Peak',
    artist: 'Чу Ваньнин & Мо Жань (Erha)',
    fandom: 'Erha',
    badge: 'SISHENG',
    src: './assets/audio/erha-snow-melody.mp3',
    cover: './assets/art_spoiler_erha.webp',
    duration: 15,
  },
];

export interface AudioContextType {
  tracks: Track[];
  currentTrackIndex: number;
  currentTrack: Track;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  seek: (seconds: number) => void;
  selectTrack: (index: number) => void;
}

const AudioContext = createContext<AudioContextType | null>(null);

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { soundEnabled } = useSettings();
  const [tracks] = useState<Track[]>(DEFAULT_TRACKS);
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(DEFAULT_TRACKS[0].duration);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedSrcRef = useRef<string | null>(null);
  const isPlayingRef = useRef<boolean>(isPlaying);
  const soundEnabledRef = useRef<boolean>(soundEnabled);
  const currentTimeRef = useRef<number>(currentTime);
  const currentTrackRef = useRef<Track>(tracks[currentTrackIndex] || tracks[0]);
  const hasUserInteractedRef = useRef<boolean>(
    typeof navigator !== 'undefined' &&
      'userActivation' in navigator &&
      Boolean(
        (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation
          ?.hasBeenActive
      )
  );
  const wasPlayingBeforeHiddenRef = useRef<boolean>(false);
  const wasPlayingBeforeMuteRef = useRef<boolean>(false);
  const fallbackTimerRef = useRef<number | null>(null);
  const pendingPlayRafRef = useRef<number | null>(null);

  isPlayingRef.current = isPlaying;
  soundEnabledRef.current = soundEnabled;
  currentTimeRef.current = currentTime;
  const currentTrack = tracks[currentTrackIndex] || tracks[0];
  currentTrackRef.current = currentTrack;

  const safePlayAudio = useCallback((audio: HTMLAudioElement | null, fromUserGesture = false) => {
    if (!audio || audio.error) return;
    if (fromUserGesture) {
      hasUserInteractedRef.current = true;
    }
    audio.muted = !soundEnabledRef.current;
    if (!soundEnabledRef.current) {
      audio.pause();
      return;
    }
    // Avoid pre-fetching or triggering autoplay aborts before user interaction
    if (!hasUserInteractedRef.current) {
      return;
    }
    const targetSrc = currentTrackRef.current.src;
    if (loadedSrcRef.current !== targetSrc) {
      audio.src = targetSrc;
      loadedSrcRef.current = targetSrc;
    }
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Autoplay policy or abort; gesture unlock or synthetic progress handles fallback
      });
    }
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.muted = !soundEnabled;
    }
    if (!soundEnabled) {
      wasPlayingBeforeMuteRef.current = isPlayingRef.current;
      audio?.pause();
      if (isPlayingRef.current) {
        setIsPlaying(false);
      }
    } else if (wasPlayingBeforeMuteRef.current && !document.hidden) {
      setIsPlaying(true);
      safePlayAudio(audio);
    }
  }, [soundEnabled, safePlayAudio]);

  const nextTrackRef = useRef<() => void>(() => {});
  const prevTrackIndexRef = useRef<number>(currentTrackIndex);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'none';
    audio.muted = !soundEnabledRef.current;
    audioRef.current = audio;
    loadedSrcRef.current = null;

    const onTimeUpdate = () => {
      if (!isNaN(audio.currentTime)) {
        setCurrentTime(Math.floor(audio.currentTime));
      }
    };

    const onLoadedMetadata = () => {
      if (!isNaN(audio.duration) && audio.duration > 0) {
        setDuration(Math.floor(audio.duration));
      }
    };

    const onCanPlay = () => {
      if (isPlayingRef.current && soundEnabledRef.current && audio.paused) {
        safePlayAudio(audio);
      }
    };

    const onEnded = () => {
      nextTrackRef.current();
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('ended', onEnded);

    if (isPlayingRef.current && soundEnabledRef.current && hasUserInteractedRef.current) {
      pendingPlayRafRef.current = requestAnimationFrame(() => {
        pendingPlayRafRef.current = null;
        if (audioRef.current === audio && isPlayingRef.current && soundEnabledRef.current) {
          safePlayAudio(audio);
        }
      });
    }

    return () => {
      if (pendingPlayRafRef.current !== null) {
        cancelAnimationFrame(pendingPlayRafRef.current);
        pendingPlayRafRef.current = null;
      }
      audio.pause();
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('canplay', onCanPlay);
      audio.removeEventListener('ended', onEnded);
      loadedSrcRef.current = null;
      audioRef.current = null;
    };
  }, [safePlayAudio]);

  // Resume audio on user gesture if browser autoplay blocked initial play
  useEffect(() => {
    const unlockAudioOnGesture = () => {
      hasUserInteractedRef.current = true;
      const audio = audioRef.current;
      if (!audio || audio.error || !audio.paused) return;
      if (isPlayingRef.current && soundEnabledRef.current) {
        safePlayAudio(audio, true);
      }
    };

    window.addEventListener('pointerdown', unlockAudioOnGesture, { capture: true, passive: true });
    window.addEventListener('keydown', unlockAudioOnGesture, { capture: true, passive: true });

    return () => {
      window.removeEventListener('pointerdown', unlockAudioOnGesture, { capture: true });
      window.removeEventListener('keydown', unlockAudioOnGesture, { capture: true });
    };
  }, [safePlayAudio]);

  useEffect(() => {
    if (prevTrackIndexRef.current === currentTrackIndex) {
      return;
    }
    prevTrackIndexRef.current = currentTrackIndex;

    const audio = audioRef.current;
    if (!audio) return;

    audio.pause();
    loadedSrcRef.current = null;
    audio.muted = !soundEnabledRef.current;
    setCurrentTime(0);
    setDuration(currentTrack.duration);

    if (isPlayingRef.current && soundEnabledRef.current && hasUserInteractedRef.current) {
      audio.src = currentTrack.src;
      loadedSrcRef.current = currentTrack.src;
      audio.currentTime = 0;
      safePlayAudio(audio);
    }
  }, [currentTrackIndex, currentTrack.src, currentTrack.duration, safePlayAudio]);

  useEffect(() => {
    if (!isPlaying) {
      if (fallbackTimerRef.current !== null) {
        clearInterval(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
      return;
    }

    fallbackTimerRef.current = window.setInterval(() => {
      const audio = audioRef.current;
      if (audio && !audio.paused && !isNaN(audio.currentTime) && audio.currentTime > 0) {
        return;
      }

      setCurrentTime((prev) => {
        const d = duration || currentTrack.duration;
        if (prev >= d) {
          nextTrackRef.current();
          return 0;
        }
        return prev + 1;
      });
    }, 1000);

    return () => {
      if (fallbackTimerRef.current !== null) {
        clearInterval(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
    };
  }, [isPlaying, duration, currentTrack.duration]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (isPlayingRef.current) {
          wasPlayingBeforeHiddenRef.current = true;
          audioRef.current?.pause();
          setIsPlaying(false);
        } else {
          wasPlayingBeforeHiddenRef.current = false;
        }
      } else if (wasPlayingBeforeHiddenRef.current && soundEnabledRef.current) {
        wasPlayingBeforeHiddenRef.current = false;
        setIsPlaying(true);
        safePlayAudio(audioRef.current);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [safePlayAudio]);

  const play = useCallback(() => {
    wasPlayingBeforeMuteRef.current = true;
    if (!soundEnabledRef.current) {
      return;
    }
    setIsPlaying(true);
    if (pendingPlayRafRef.current !== null) {
      cancelAnimationFrame(pendingPlayRafRef.current);
    }
    pendingPlayRafRef.current = requestAnimationFrame(() => {
      pendingPlayRafRef.current = null;
      if (isPlayingRef.current && soundEnabledRef.current) {
        safePlayAudio(audioRef.current);
      }
    });
  }, [safePlayAudio]);

  const pause = useCallback(() => {
    setIsPlaying(false);
    wasPlayingBeforeMuteRef.current = false;
    if (pendingPlayRafRef.current !== null) {
      cancelAnimationFrame(pendingPlayRafRef.current);
      pendingPlayRafRef.current = null;
    }
    audioRef.current?.pause();
  }, []);

  const togglePlay = useCallback(() => {
    hasUserInteractedRef.current = true;
    if (isPlayingRef.current) {
      pause();
    } else {
      wasPlayingBeforeMuteRef.current = true;
      if (!soundEnabledRef.current) return;
      setIsPlaying(true);
      safePlayAudio(audioRef.current, true);
    }
  }, [pause, safePlayAudio]);

  const nextTrack = useCallback(() => {
    setCurrentTrackIndex((prev) => (prev + 1) % tracks.length);
  }, [tracks.length]);

  const prevTrack = useCallback(() => {
    if (currentTimeRef.current > 3 && audioRef.current) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
    } else {
      setCurrentTrackIndex((prev) => (prev - 1 + tracks.length) % tracks.length);
    }
  }, [tracks.length]);

  nextTrackRef.current = nextTrack;

  const seek = useCallback((seconds: number) => {
    if (audioRef.current && !isNaN(seconds)) {
      audioRef.current.currentTime = seconds;
    }
    setCurrentTime(seconds);
  }, []);

  const selectTrack = useCallback(
    (index: number) => {
      if (index >= 0 && index < tracks.length) {
        setCurrentTrackIndex(index);
      }
    },
    [tracks.length]
  );

  const value = useMemo<AudioContextType>(
    () => ({
      tracks,
      currentTrackIndex,
      currentTrack,
      isPlaying,
      currentTime,
      duration: duration || currentTrack.duration,
      play,
      pause,
      togglePlay,
      nextTrack,
      prevTrack,
      seek,
      selectTrack,
    }),
    [
      tracks,
      currentTrackIndex,
      currentTrack,
      isPlaying,
      currentTime,
      duration,
      play,
      pause,
      togglePlay,
      nextTrack,
      prevTrack,
      seek,
      selectTrack,
    ]
  );

  return <AudioContext.Provider value={value}>{children}</AudioContext.Provider>;
};

export const useAudio = (): AudioContextType => {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error('useAudio must be used within an AudioProvider');
  }
  return context;
};

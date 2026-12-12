import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import './phone.css';
import { AppId, PhoneExperienceProps, PhoneScreen } from './types';
import { PhoneShell } from './components/PhoneShell';
import { AppWindow } from './components/AppWindow';
import { LockScreen } from './components/screens/LockScreen';
import { HomeScreen } from './components/screens/HomeScreen';
import { SettingsProvider } from './context/SettingsContext';
import { AudioProvider, useAudio } from './context/AudioContext';
import { MessengerProvider, useMessenger } from './context/MessengerContext';
import { disposeHapticsAudio, primeAudioContext } from './utils/haptics';

const MessengerApp = lazy(() => import('./components/apps/messenger/MessengerApp'));
const SafeApp = lazy(() => import('./components/apps/safe/SafeApp'));
const NotesApp = lazy(() => import('./components/apps/notes/NotesApp'));
const GalleryApp = lazy(() => import('./components/apps/gallery/GalleryApp'));
const SettingsApp = lazy(() => import('./components/apps/settings/SettingsApp'));
const ClockApp = lazy(() => import('./components/apps/clock/ClockApp'));
const WeatherApp = lazy(() => import('./components/apps/weather/WeatherApp'));
const MinesweeperApp = lazy(() => import('./components/apps/minesweeper/MinesweeperApp'));
const ConsoleApp = lazy(() => import('./components/apps/console/ConsoleApp'));

const VALID_APP_IDS: ReadonlySet<string> = new Set([
  'messenger',
  'safe',
  'notes',
  'gallery',
  'settings',
  'clock',
  'weather',
  'minesweeper',
  'console',
]);

const AppLoadingFallback: React.FC = () => (
  <div className="w-full h-full bg-[#06070a] flex items-center justify-center">
    <div className="w-6 h-6 rounded-full border-2 border-white/15 border-t-white/75 animate-spin" />
  </div>
);

const PhoneOSContent: React.FC<PhoneExperienceProps> = ({
  initialScreen = 'lock',
  onReplayIntro,
  autoStartMusic = false,
}) => {
  const [screen, setScreen] = useState<PhoneScreen>(initialScreen);
  const [activeApp, setActiveApp] = useState<AppId>(null);
  const [initialNoteId, setInitialNoteId] = useState<string | null>(null);
  const { openThread } = useMessenger();
  const { play: startPhoneMusic } = useAudio();
  const hasStartedPhoneMusicRef = useRef(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const handleFirstTouch = () => {
      primeAudioContext();
    };
    window.addEventListener('pointerdown', handleFirstTouch, { once: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstTouch);
      disposeHapticsAudio();
    };
  }, []);

  useEffect(() => {
    if (autoStartMusic && !hasStartedPhoneMusicRef.current) {
      hasStartedPhoneMusicRef.current = true;
      startPhoneMusic();
    }
  }, [autoStartMusic, startPhoneMusic]);

  const handleUnlockPhone = useCallback(() => {
    setScreen('home');
  }, []);

  const handleOpenNotification = useCallback((targetApp: string) => {
    setScreen('home');
    if (VALID_APP_IDS.has(targetApp)) {
      setActiveApp(targetApp as AppId);
    }
  }, []);

  const activeAppRef = useRef<AppId>(activeApp);
  activeAppRef.current = activeApp;

  const handleOpenApp = useCallback((appId: AppId) => {
    setActiveApp(appId);
  }, []);

  const handleCloseApp = useCallback(() => {
    if (activeAppRef.current === 'messenger') {
      openThread(null);
    }
    setActiveApp(null);
  }, [openThread]);

  const handleOpenUnlockedRootNote = useCallback(() => {
    setInitialNoteId('note-root');
    setActiveApp('notes');
  }, []);

  const handleClearInitialNote = useCallback(() => {
    setInitialNoteId(null);
  }, []);

  return (
    <PhoneShell activeApp={activeApp} onHomePress={handleCloseApp} showDynamicIsland={true}>
      <div className="relative w-full h-full overflow-hidden">
        {/* HomeScreen sits smoothly underneath while LockScreen slides up (no blank flash) */}
        {screen === 'home' && (
          <motion.div
            key="home-screen"
            initial={reducedMotion ? false : { opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={
              reducedMotion
                ? { duration: 0.1 }
                : { type: 'spring', stiffness: 360, damping: 30, mass: 0.85 }
            }
            className="absolute inset-0 w-full h-full z-10"
          >
            <HomeScreen onOpenApp={handleOpenApp} />
          </motion.div>
        )}

        <AnimatePresence>
          {screen === 'lock' && (
            <motion.div
              key="lock-screen"
              initial={reducedMotion ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -90, scale: 0.96 }}
              transition={
                reducedMotion
                  ? { duration: 0.12 }
                  : { type: 'spring', stiffness: 340, damping: 28 }
              }
              className="absolute inset-0 w-full h-full z-20"
            >
              <LockScreen
                onUnlock={handleUnlockPhone}
                onOpenNotification={handleOpenNotification}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {activeApp && (
            <AppWindow key={`app-window-${activeApp}`}>
              <Suspense fallback={<AppLoadingFallback />}>
                {activeApp === 'messenger' && (
                  <MessengerApp
                    onBack={handleCloseApp}
                    onOpenApp={handleOpenApp}
                    onNavigateApp={handleOpenApp}
                  />
                )}
                {activeApp === 'safe' && <SafeApp onBack={handleCloseApp} />}
                {activeApp === 'notes' && (
                  <NotesApp
                    onBack={handleCloseApp}
                    initialNoteId={initialNoteId}
                    onClearInitialNote={handleClearInitialNote}
                  />
                )}
                {activeApp === 'gallery' && <GalleryApp onBack={handleCloseApp} />}
                {activeApp === 'settings' && (
                  <SettingsApp onBack={handleCloseApp} onReplayIntro={onReplayIntro} />
                )}
                {activeApp === 'clock' && <ClockApp onBack={handleCloseApp} />}
                {activeApp === 'weather' && <WeatherApp onBack={handleCloseApp} />}
                {activeApp === 'minesweeper' && (
                  <MinesweeperApp onBack={handleCloseApp} onNavigateApp={handleOpenApp} />
                )}
                {activeApp === 'console' && (
                  <ConsoleApp
                    onBack={handleCloseApp}
                    onOpenRootNote={handleOpenUnlockedRootNote}
                  />
                )}
              </Suspense>
            </AppWindow>
          )}
        </AnimatePresence>
      </div>
    </PhoneShell>
  );
};

/**
 * Self-contained Stage 2 entry point ("Чужой телефон / iOS 18").
 * Drop-in replacement for PhonePlaceholder in gift-site2.
 */
export const PhoneExperience: React.FC<PhoneExperienceProps> = (props) => {
  return (
    <SettingsProvider>
      <AudioProvider>
        <MessengerProvider>
          <PhoneOSContent {...props} />
        </MessengerProvider>
      </AudioProvider>
    </SettingsProvider>
  );
};

export default PhoneExperience;

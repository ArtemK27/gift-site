import React, { Suspense, lazy, useCallback, useMemo, useState } from 'react';
import { IntroStub } from './intro/IntroStub';
import { AppPhase, parseAppRouteParams } from './routeParams';
import { PhoneScreen } from './phone/types';

const PhoneExperience = lazy(() => import('./phone/PhoneExperience'));

const PhoneLoadingScreen: React.FC = () => (
  <div className="fixed inset-0 bg-[#010103] flex items-center justify-center">
    <div className="w-7 h-7 rounded-full border-2 border-white/15 border-t-white/80 animate-spin" />
  </div>
);

export const App: React.FC = () => {
  const initialRoute = useMemo(
    () => parseAppRouteParams(typeof window !== 'undefined' ? window.location.search : ''),
    []
  );

  const [phase, setPhase] = useState<AppPhase>(initialRoute.initialPhase);
  const [phoneInitialScreen, setPhoneInitialScreen] = useState<PhoneScreen>(
    initialRoute.initialPhoneScreen
  );

  const handleIntroComplete = useCallback(() => {
    window.scrollTo(0, 0);
    setPhoneInitialScreen('lock');
    setPhase('phone');
  }, []);

  const handleQuickHome = useCallback(() => {
    window.scrollTo(0, 0);
    setPhoneInitialScreen('home');
    setPhase('phone');
  }, []);

  const handleReplayIntro = useCallback(() => {
    window.scrollTo(0, 0);
    setPhase('intro');
  }, []);

  if (phase === 'phone') {
    return (
      <Suspense fallback={<PhoneLoadingScreen />}>
        <PhoneExperience
          initialScreen={phoneInitialScreen}
          onReplayIntro={handleReplayIntro}
        />
      </Suspense>
    );
  }

  return <IntroStub onComplete={handleIntroComplete} onQuickHome={handleQuickHome} />;
};

export default App;

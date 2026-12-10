import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  motion,
  PanInfo,
  useMotionValue,
  animate,
  useReducedMotion,
  AnimationPlaybackControls,
} from 'framer-motion';
import { AppId } from '../../types';
import { vibrate, playTapSound } from '../../utils/haptics';
import { PAGE_0_APPS, PAGE_1_APPS } from '../home/homeAppsData';
import { AppIcon, USE_LEGACY_APP_ICONS } from '../home/AppIcon';
import { Page0Widgets, Page1Widgets } from '../home/HomeWidgets';
import { useMessenger } from '../../context/MessengerContext';

interface HomeScreenProps {
  onOpenApp: (app: AppId) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onOpenApp }) => {
  const [currentPage, setCurrentPage] = useState<number>(0);
  const viewportRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const panStartX = useRef(0);
  const lastPanEndTimeRef = useRef(0);
  const settleControlsRef = useRef<AnimationPlaybackControls | null>(null);
  const reducedMotion = useReducedMotion();
  const { unreadCount } = useMessenger();

  const settlePage = useCallback(
    (page: number) => {
      settleControlsRef.current?.stop();
      const width = viewportRef.current?.clientWidth ?? 0;
      settleControlsRef.current = animate(
        x,
        -page * width,
        reducedMotion
          ? { duration: 0 }
          : { type: 'spring', stiffness: 320, damping: 30, mass: 1 }
      );
    },
    [reducedMotion, x]
  );

  useEffect(() => {
    return () => {
      settleControlsRef.current?.stop();
    };
  }, []);

  const pageRef = useRef(currentPage);
  pageRef.current = currentPage;
  useEffect(() => {
    let previousWidth = viewportRef.current?.clientWidth ?? 0;
    const observer = new ResizeObserver(() => {
      const width = viewportRef.current?.clientWidth ?? 0;
      if (width === previousWidth) return;
      previousWidth = width;
      settleControlsRef.current?.stop();
      x.stop();
      x.set(-pageRef.current * width);
    });
    if (viewportRef.current) observer.observe(viewportRef.current);
    return () => observer.disconnect();
  }, [x]);

  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (Math.abs(info.offset.x) > 8) {
      lastPanEndTimeRef.current = Date.now();
    }
    const nextPage =
      currentPage === 0 && (info.offset.x < -45 || info.velocity.x < -250)
        ? 1
        : currentPage === 1 && (info.offset.x > 45 || info.velocity.x > 250)
        ? 0
        : currentPage;
    if (nextPage !== currentPage) {
      setCurrentPage(nextPage);
      vibrate(15);
      playTapSound(480, 0.03);
    }
    settlePage(nextPage);
  };

  const handleLaunch = (appId: AppId) => {
    if (Date.now() - lastPanEndTimeRef.current < 160) return;
    vibrate(25);
    playTapSound(520, 0.05);
    onOpenApp(appId);
  };

  const handleWidgetOpenApp = (appId: AppId) => {
    if (Date.now() - lastPanEndTimeRef.current < 160) return;
    onOpenApp(appId);
  };

  const handleDotClick = (pageIndex: number) => {
    if (currentPage !== pageIndex) {
      vibrate(15);
      playTapSound(450, 0.03);
      setCurrentPage(pageIndex);
      settlePage(pageIndex);
    }
  };

  const resolveBadge = (appId: AppId | 'console', legacyBadge?: string) => {
    if (USE_LEGACY_APP_ICONS) return legacyBadge;
    if (appId === 'messenger') {
      return unreadCount > 0 ? String(unreadCount) : undefined;
    }
    return undefined;
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between pt-3 pb-3 select-none z-10 overflow-hidden font-sans">
      <div
        ref={viewportRef}
        className="relative flex-1 min-h-0 w-full overflow-hidden flex flex-col"
      >
        <motion.div
          data-testid="home-pages"
          style={{ x }}
          onPanStart={(_, info) => {
            settleControlsRef.current?.stop();
            x.stop();
            panStartX.current = x.get() - info.offset.x;
          }}
          onPan={(_, info) => {
            const width = viewportRef.current?.clientWidth ?? 0;
            const nextX = panStartX.current + info.offset.x;
            x.set(
              nextX > 0
                ? nextX * 0.2
                : nextX < -width
                ? -width + (nextX + width) * 0.2
                : nextX
            );
          }}
          onPanEnd={handleDragEnd}
          className="flex w-full h-full touch-pan-y"
        >
          <div className="w-full h-full shrink-0 flex flex-col justify-start px-6">
            <Page0Widgets onOpenApp={handleWidgetOpenApp} />
            <div className="phone-home-grid grid grid-cols-4 gap-4 mt-20 pb-4 px-1">
              {PAGE_0_APPS.map((app, idx) => (
                <AppIcon
                  key={app.id}
                  id={app.id}
                  name={app.name}
                  icon={app.icon}
                  badge={resolveBadge(app.id, app.legacyBadge)}
                  bg={app.bg}
                  iconColor={app.iconColor}
                  delay={idx * 0.04}
                  onClick={() => handleLaunch(app.id)}
                />
              ))}
            </div>
          </div>

          <div className="w-full h-full shrink-0 flex flex-col justify-start px-6">
            <Page1Widgets onOpenApp={handleWidgetOpenApp} />
            <div className="phone-home-grid grid grid-cols-4 gap-4 mt-20 pb-4 px-1">
              {PAGE_1_APPS.map((app, idx) => (
                <AppIcon
                  key={app.id}
                  id={app.id}
                  name={app.name}
                  icon={app.icon}
                  badge={resolveBadge(app.id, app.legacyBadge)}
                  bg={app.bg}
                  iconColor={app.iconColor}
                  delay={idx * 0.04}
                  onClick={() => handleLaunch(app.id)}
                />
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      <div className="flex items-center justify-center gap-2 py-2">
        {[0, 1].map((idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleDotClick(idx)}
            aria-label={`Страница ${idx + 1}`}
            aria-current={currentPage === idx ? 'page' : undefined}
            className={`rounded-full transition-all duration-200 cursor-pointer ${
              currentPage === idx
                ? 'w-2 h-2 bg-white shadow-sm'
                : 'w-1.5 h-1.5 bg-white/35 hover:bg-white/60'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

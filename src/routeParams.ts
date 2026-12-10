import { PhoneScreen } from './phone/types';

export type AppPhase = 'intro' | 'phone';

export interface ParsedAppRoute {
  initialPhase: AppPhase;
  initialPhoneScreen: PhoneScreen;
}

/**
 * Pure URL query parser compatible with both legacy `?autostart=1`
 * and gift-site2's `?scene=phone` / `?scene=lock` / `?scene=home`.
 */
export function parseAppRouteParams(search: string): ParsedAppRoute {
  const params = new URLSearchParams(search);
  const rawScene = params.get('scene')?.trim().toLowerCase() ?? '';

  if (params.get('autostart') === '1' || rawScene === 'home') {
    return { initialPhase: 'phone', initialPhoneScreen: 'home' };
  }

  if (rawScene === 'phone' || rawScene === 'lock') {
    return { initialPhase: 'phone', initialPhoneScreen: 'lock' };
  }

  return { initialPhase: 'intro', initialPhoneScreen: 'lock' };
}

import { useEffect, useSyncExternalStore } from 'react';
import { oneOf } from '@/lib/storage';
import { usePersistentState } from './usePersistentState';

export const THEME_PREFERENCES = ['light', 'system', 'dark'] as const;
export type ThemePreference = (typeof THEME_PREFERENCES)[number];

const query = '(prefers-color-scheme: dark)';

function subscribeToSystemTheme(callback: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}

function getSystemPrefersDark() {
  return window.matchMedia(query).matches;
}

export function useTheme() {
  const [preference, setPreference] = usePersistentState<ThemePreference>(
    'theme',
    'system',
    oneOf(THEME_PREFERENCES),
  );
  const systemDark = useSyncExternalStore(
    subscribeToSystemTheme,
    getSystemPrefersDark,
    () => false,
  );
  const resolved = preference === 'system' ? (systemDark ? 'dark' : 'light') : preference;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolved === 'dark');
  }, [resolved]);

  return { preference, resolved, setPreference } as const;
}

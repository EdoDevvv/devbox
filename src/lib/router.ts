import { useSyncExternalStore } from 'react';

/**
 * A minimal client-side router based on the History API.
 * DevBox only needs flat routes ("/" and "/<tool-id>"), so a full routing
 * library would add weight without adding value.
 */
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('popstate', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('popstate', listener);
  };
}

function normalize(path: string): string {
  if (path.length > 1 && path.endsWith('/')) return path.slice(0, -1);
  return path || '/';
}

function getPath() {
  return normalize(window.location.pathname);
}

export function navigate(to: string): void {
  const target = normalize(to);
  if (target !== getPath()) {
    window.history.pushState(null, '', target);
    listeners.forEach((listener) => listener());
  }
  window.scrollTo({ top: 0 });
}

export function usePath(): string {
  return useSyncExternalStore(subscribe, getPath, () => '/');
}

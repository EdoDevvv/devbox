import { useCallback, useState } from 'react';
import { readStorage, writeStorage } from '@/lib/storage';

/**
 * useState that remembers its value in localStorage.
 * Use it for preferences only, never for user-provided content.
 */
export function usePersistentState<T>(
  key: string,
  fallback: T,
  isValid: (value: unknown) => value is T,
): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(() => readStorage(key, fallback, isValid));

  const update = useCallback(
    (next: T) => {
      setValue(next);
      writeStorage(key, next);
    },
    [key],
  );

  return [value, update];
}

/**
 * Small wrapper around localStorage.
 *
 * Privacy rule: only store preferences (theme, indentation, ...).
 * Never store text the user pasted or typed into a tool.
 */
const PREFIX = 'devbox:';

export function readStorage<T>(
  key: string,
  fallback: T,
  isValid: (value: unknown) => value is T,
): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return isValid(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Storage can be full or disabled; preferences are optional.
  }
}

/** Builds a type guard that accepts one of the given literal values. */
export function oneOf<const T extends readonly (string | number)[]>(values: T) {
  return (value: unknown): value is T[number] => values.includes(value as T[number]);
}

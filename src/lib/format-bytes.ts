const UNITS = ['B', 'KB', 'MB', 'GB'] as const;

/** Formats a byte count for display, e.g. 1536 -> "1.5 KB". */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const rounded = unit === 0 ? value : Math.round(value * 10) / 10;
  return `${rounded} ${UNITS[unit]}`;
}

const encoder = new TextEncoder();

/** Returns the UTF-8 encoded size of a string in bytes. */
export function byteLength(text: string): number {
  return encoder.encode(text).length;
}

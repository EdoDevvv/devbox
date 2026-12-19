import type { JsonMember, JsonNode } from './parser';

const NUMBER = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/;

/** Turns a value written as text into the matching JSON value. */
function toValue(text: string): JsonNode {
  const value = text.trim();
  if (value === 'true' || value === 'false' || value === 'null') {
    return { type: 'literal', raw: value };
  }
  if (NUMBER.test(value)) return { type: 'number', raw: value };
  const unquoted =
    value.length >= 2 &&
    ((value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'")))
      ? value.slice(1, -1)
      : value;
  return { type: 'string', raw: JSON.stringify(unquoted) };
}

/**
 * Converts plain text into a JSON object, one property per non-empty line.
 *
 * - `key: value` and `key = value` become `"key": value` (split at the first separator,
 *   so URLs and times in values stay intact).
 * - Numbers, `true`, `false` and `null` keep their JSON type; quotes around values are removed.
 * - A line without a separator becomes a key with an empty string value: `ciao` → `"ciao": ""`.
 */
export function textToJson(text: string): JsonNode {
  const members: JsonMember[] = [];

  for (const rawLine of text.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;

    const match = /^([^:=]*?)\s*[:=]\s*(.*)$/.exec(line);
    const key = match ? (match[1] ?? '').trim() : line;
    const value: JsonNode = match ? toValue(match[2] ?? '') : { type: 'string', raw: '""' };
    members.push({ key: JSON.stringify(key), value });
  }

  return { type: 'object', members };
}

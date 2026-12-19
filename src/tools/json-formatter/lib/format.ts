import { byteLength } from '@/lib/format-bytes';
import { type JsonSyntaxError, type JsonWarning, parseJson } from './parser';
import { printJson } from './printer';
import { textToJson } from './text-to-json';

export const INDENT_OPTIONS = ['2', '4', 'tab'] as const;
export type IndentOption = (typeof INDENT_OPTIONS)[number];

export const FORMAT_MODES = ['format', 'minify'] as const;
export type FormatMode = (typeof FORMAT_MODES)[number];

export interface FormatOptions {
  mode: FormatMode;
  indent: IndentOption;
}

export interface FormatStats {
  inputBytes: number;
  outputBytes: number;
}

export type FormatResult =
  | { status: 'empty' }
  | { status: 'valid'; output: string; warnings: JsonWarning[]; stats: FormatStats }
  /** The input was plain text, not JSON; `output` is the text converted to a JSON object. */
  | { status: 'text'; output: string; stats: FormatStats }
  | { status: 'invalid'; error: JsonSyntaxError };

const INDENT_STRINGS: Record<IndentOption, string> = {
  '2': '  ',
  '4': '    ',
  tab: '\t',
};

/**
 * Input starting with one of these characters is an attempt at writing JSON, so a
 * parse failure is reported as an error. Anything else is treated as plain text.
 */
const JSON_START = /^[{["'\-0-9]/;

/** Returns true when invalid input is plain text rather than malformed JSON. */
export function isPlainText(input: string): boolean {
  const trimmed = input.replace(/^\uFEFF/, '').trim();
  return trimmed !== '' && !JSON_START.test(trimmed);
}

/**
 * Validates JSON and returns it formatted or minified.
 * Input that is empty or only whitespace is reported as `empty`, not as an error.
 * Plain text (input that does not start like JSON) is converted to a JSON object.
 */
export function formatJson(input: string, options: FormatOptions): FormatResult {
  if (input.trim() === '' || input === '\uFEFF') return { status: 'empty' };

  const indent = options.mode === 'minify' ? null : INDENT_STRINGS[options.indent];
  const result = parseJson(input);
  if (!result.ok) {
    if (isPlainText(input)) {
      const output = printJson(textToJson(input), indent);
      return {
        status: 'text',
        output,
        stats: { inputBytes: byteLength(input), outputBytes: byteLength(output) },
      };
    }
    return { status: 'invalid', error: result.error };
  }

  const output = printJson(result.value, indent);
  return {
    status: 'valid',
    output,
    warnings: result.warnings,
    stats: { inputBytes: byteLength(input), outputBytes: byteLength(output) },
  };
}

export interface ErrorExcerpt {
  /** The (possibly truncated) source line containing the error. */
  text: string;
  /** Zero-based index in `text` where the caret should point. */
  caret: number;
}

/**
 * Returns the line containing an error, trimmed to `width` characters around
 * the error column so long or minified lines stay readable.
 */
export function getErrorExcerpt(
  input: string,
  line: number,
  column: number,
  width = 72,
): ErrorExcerpt {
  const raw = (input.split('\n')[line - 1] ?? '').replace(/\r$/, '').replace(/^\uFEFF/, '');
  const lineText = raw.replace(/\t/g, ' ');
  const index = Math.max(0, Math.min(column - 1, lineText.length));

  if (lineText.length <= width) return { text: lineText, caret: index };

  const half = Math.floor(width / 2);
  let start = Math.max(0, index - half);
  const end = Math.min(lineText.length, start + width);
  start = Math.max(0, end - width);

  const prefix = start > 0 ? '…' : '';
  const suffix = end < lineText.length ? '…' : '';
  return {
    text: prefix + lineText.slice(start, end) + suffix,
    caret: index - start + prefix.length,
  };
}

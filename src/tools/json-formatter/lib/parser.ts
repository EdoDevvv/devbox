/**
 * A strict JSON parser (RFC 8259) that produces a lossless syntax tree.
 *
 * Why not JSON.parse?
 * - JSON.parse converts numbers to doubles, so 12345678901234567890 becomes
 *   12345678901234567000 and 1.0 becomes 1. A formatter must never change data.
 * - JSON.parse silently drops duplicate keys.
 * - Its error messages differ between browsers and rarely explain the fix.
 *
 * This parser keeps every number and string exactly as written, reports
 * duplicate keys as warnings, and explains syntax errors in plain language.
 */

export type JsonNode =
  | { type: 'object'; members: JsonMember[] }
  | { type: 'array'; items: JsonNode[] }
  /** `raw` is the exact source text including the surrounding quotes. */
  | { type: 'string'; raw: string }
  /** `raw` is the exact source text, e.g. "1.50e+10". */
  | { type: 'number'; raw: string }
  | { type: 'literal'; raw: 'true' | 'false' | 'null' };

export interface JsonMember {
  /** Exact source text of the key including quotes. */
  key: string;
  value: JsonNode;
}

export interface SourcePosition {
  /** Zero-based character offset in the input. */
  offset: number;
  /** One-based line number. */
  line: number;
  /** One-based column number. */
  column: number;
}

export interface JsonSyntaxError extends SourcePosition {
  message: string;
}

export interface JsonWarning extends SourcePosition {
  message: string;
}

export type ParseResult =
  { ok: true; value: JsonNode; warnings: JsonWarning[] } | { ok: false; error: JsonSyntaxError };

/** Maximum nesting depth. Real-world JSON rarely exceeds a few dozen levels. */
export const MAX_DEPTH = 1000;

const BOM = 0xfeff;

class ParseFailure extends Error {
  readonly offset: number;

  constructor(message: string, offset: number) {
    super(message);
    this.offset = offset;
  }
}

const WORD_CHAR = /[A-Za-z0-9_$]/;

export function parseJson(text: string): ParseResult {
  const parser = new Parser(text);
  try {
    const value = parser.parseDocument();
    return {
      ok: true,
      value,
      warnings: parser.warnings.map((warning) => ({
        message: warning.message,
        ...locate(text, warning.offset),
      })),
    };
  } catch (error) {
    if (error instanceof ParseFailure) {
      return { ok: false, error: { message: error.message, ...locate(text, error.offset) } };
    }
    throw error;
  }
}

/** Converts a character offset into a one-based line and column. */
export function locate(text: string, offset: number): SourcePosition {
  let line = 1;
  let lineStart = 0;
  const end = Math.min(offset, text.length);
  for (let i = 0; i < end; i++) {
    if (text.charCodeAt(i) === 10) {
      line++;
      lineStart = i + 1;
    }
  }
  // Editors do not display a leading byte order mark, so do not count it.
  const bomShift = line === 1 && text.charCodeAt(0) === BOM && offset > 0 ? 1 : 0;
  return { offset, line, column: offset - lineStart + 1 - bomShift };
}

/** Describes a character for an error message, making invisible characters visible. */
export function describeChar(char: string | undefined): string {
  if (char === undefined) return 'the end of the input';
  const code = char.codePointAt(0) ?? 0;
  const named: Record<number, string> = {
    0x09: 'a tab',
    0x0a: 'a line break',
    0x0d: 'a carriage return',
    0xa0: 'a non-breaking space (U+00A0)',
    0x200b: 'a zero-width space (U+200B)',
    0xfeff: 'a byte order mark (U+FEFF)',
    0x2018: 'a curly quote (‘)',
    0x2019: 'a curly quote (’)',
    0x201c: 'a curly quote (“)',
    0x201d: 'a curly quote (”)',
  };
  if (named[code]) return named[code];
  if (code < 0x20 || (code >= 0x7f && code <= 0x9f)) {
    return `the control character U+${code.toString(16).toUpperCase().padStart(4, '0')}`;
  }
  return `'${char}'`;
}

class Parser {
  readonly warnings: { message: string; offset: number }[] = [];
  private pos = 0;
  private readonly text: string;

  constructor(text: string) {
    this.text = text;
    if (text.charCodeAt(0) === BOM) this.pos = 1;
  }

  parseDocument(): JsonNode {
    this.skipWhitespace();
    if (this.pos >= this.text.length) {
      throw new ParseFailure('The input is empty. Enter a JSON value.', this.pos);
    }
    const value = this.parseValue(0);
    this.skipWhitespace();
    if (this.pos < this.text.length) {
      throw new ParseFailure(
        `Unexpected ${describeChar(this.peekChar())} after the end of the JSON value. A JSON document must contain exactly one top-level value; wrap multiple values in an array.`,
        this.pos,
      );
    }
    return value;
  }

  private peekChar(): string | undefined {
    const code = this.text.codePointAt(this.pos);
    return code === undefined ? undefined : String.fromCodePoint(code);
  }

  private skipWhitespace(): void {
    const { text } = this;
    while (this.pos < text.length) {
      const code = text.charCodeAt(this.pos);
      if (code === 0x20 || code === 0x0a || code === 0x0d || code === 0x09) {
        this.pos++;
      } else if (code === 0x2f /* / */) {
        const next = text[this.pos + 1];
        if (next === '/' || next === '*') {
          throw new ParseFailure('Comments are not allowed in JSON.', this.pos);
        }
        return;
      } else {
        return;
      }
    }
  }

  private parseValue(depth: number): JsonNode {
    const char = this.text[this.pos];
    switch (char) {
      case '{':
        return this.parseObject(depth + 1);
      case '[':
        return this.parseArray(depth + 1);
      case '"':
        return { type: 'string', raw: this.parseString() };
      case undefined:
        throw new ParseFailure('Unexpected end of input: expected a value.', this.pos);
      case "'":
        throw new ParseFailure('Strings must use double quotes ("), not single quotes.', this.pos);
      case '+':
        throw new ParseFailure('Numbers cannot start with a plus sign.', this.pos);
      case '.':
        throw new ParseFailure(
          'Numbers must have a digit before the decimal point (use 0.5, not .5).',
          this.pos,
        );
      case ',':
        throw new ParseFailure("Unexpected ',': expected a value.", this.pos);
      case '}':
      case ']':
        throw new ParseFailure(`Unexpected '${char}': expected a value.`, this.pos);
    }
    if (char === '-' || (char >= '0' && char <= '9')) {
      return { type: 'number', raw: this.parseNumber() };
    }
    if (WORD_CHAR.test(char)) {
      return this.parseLiteral();
    }
    this.rejectCurlyQuote(char);
    throw new ParseFailure(
      `Unexpected ${describeChar(this.peekChar())}: expected a value.`,
      this.pos,
    );
  }

  /** Text copied from documents often contains typographic quotes. */
  private rejectCurlyQuote(char: string): void {
    if (char === '“' || char === '”' || char === '‘' || char === '’') {
      throw new ParseFailure(
        `Unexpected ${describeChar(char)}. JSON strings must use straight double quotes (").`,
        this.pos,
      );
    }
  }

  private readWord(): string {
    const start = this.pos;
    while (this.pos < this.text.length && WORD_CHAR.test(this.text[this.pos] ?? '')) {
      this.pos++;
    }
    return this.text.slice(start, this.pos);
  }

  private parseLiteral(): JsonNode {
    const start = this.pos;
    const word = this.readWord();
    if (word === 'true' || word === 'false' || word === 'null') {
      return { type: 'literal', raw: word };
    }
    const lower = word.toLowerCase();
    if (lower === 'true' || lower === 'false' || lower === 'null') {
      throw new ParseFailure(
        `"${word}" is not valid JSON. Literals are lowercase: ${lower}.`,
        start,
      );
    }
    if (word === 'None') {
      throw new ParseFailure('"None" is not valid JSON. Use null instead.', start);
    }
    if (word === 'NaN' || word === 'Infinity' || word === 'undefined') {
      throw new ParseFailure(`"${word}" is not valid JSON. Use null or a string instead.`, start);
    }
    throw new ParseFailure(
      `Unexpected word "${word}". Text values must be wrapped in double quotes.`,
      start,
    );
  }

  private parseObject(depth: number): JsonNode {
    this.checkDepth(depth);
    this.pos++; // {
    const members: JsonMember[] = [];
    const keys = new Set<string>();
    this.skipWhitespace();
    if (this.text[this.pos] === '}') {
      this.pos++;
      return { type: 'object', members };
    }

    for (;;) {
      this.skipWhitespace();
      const keyStart = this.pos;
      const key = this.parseKey();
      const decodedKey = JSON.parse(key) as string;
      if (keys.has(decodedKey)) {
        this.warnings.push({
          message: `Duplicate key ${key}. Most parsers keep only the last value.`,
          offset: keyStart,
        });
      }
      keys.add(decodedKey);

      this.skipWhitespace();
      const colon = this.text[this.pos];
      if (colon !== ':') {
        throw new ParseFailure(
          colon === undefined
            ? `Unexpected end of input: expected ':' after the key ${key}.`
            : `Expected ':' after the key ${key} but found ${describeChar(this.peekChar())}.`,
          this.pos,
        );
      }
      this.pos++;
      this.skipWhitespace();
      members.push({ key, value: this.parseValue(depth) });

      this.skipWhitespace();
      const next = this.text[this.pos];
      if (next === ',') {
        const commaPos = this.pos;
        this.pos++;
        this.skipWhitespace();
        if (this.text[this.pos] === '}') {
          throw new ParseFailure("Trailing comma before '}'. Remove the last comma.", commaPos);
        }
        continue;
      }
      if (next === '}') {
        this.pos++;
        return { type: 'object', members };
      }
      if (next === undefined) {
        throw new ParseFailure(
          "Unexpected end of input: expected ',' or '}'. The object is not closed.",
          this.pos,
        );
      }
      if (next === '"') {
        throw new ParseFailure("Missing ',' between object properties.", this.pos);
      }
      throw new ParseFailure(
        `Expected ',' or '}' after a property value but found ${describeChar(this.peekChar())}.`,
        this.pos,
      );
    }
  }

  private parseKey(): string {
    const char = this.text[this.pos];
    if (char === '"') return this.parseString();
    if (char === undefined) {
      throw new ParseFailure('Unexpected end of input: expected a property name.', this.pos);
    }
    if (char === "'") {
      throw new ParseFailure(
        'Property names must use double quotes ("), not single quotes.',
        this.pos,
      );
    }
    if (WORD_CHAR.test(char)) {
      const start = this.pos;
      const word = this.readWord();
      throw new ParseFailure(
        `Property names must be wrapped in double quotes: write "${word}" instead of ${word}.`,
        start,
      );
    }
    this.rejectCurlyQuote(char);
    throw new ParseFailure(
      `Expected a property name in double quotes but found ${describeChar(this.peekChar())}.`,
      this.pos,
    );
  }

  private parseArray(depth: number): JsonNode {
    this.checkDepth(depth);
    this.pos++; // [
    const items: JsonNode[] = [];
    this.skipWhitespace();
    if (this.text[this.pos] === ']') {
      this.pos++;
      return { type: 'array', items };
    }

    for (;;) {
      this.skipWhitespace();
      items.push(this.parseValue(depth));
      this.skipWhitespace();
      const next = this.text[this.pos];
      if (next === ',') {
        const commaPos = this.pos;
        this.pos++;
        this.skipWhitespace();
        const after = this.text[this.pos];
        if (after === ']') {
          throw new ParseFailure("Trailing comma before ']'. Remove the last comma.", commaPos);
        }
        if (after === ',') {
          throw new ParseFailure('Empty array item: two commas in a row.', this.pos);
        }
        continue;
      }
      if (next === ']') {
        this.pos++;
        return { type: 'array', items };
      }
      if (next === undefined) {
        throw new ParseFailure(
          "Unexpected end of input: expected ',' or ']'. The array is not closed.",
          this.pos,
        );
      }
      if (next === '"' || next === '{' || next === '[' || next === '-' || /[0-9a-z]/.test(next)) {
        throw new ParseFailure("Missing ',' between array items.", this.pos);
      }
      throw new ParseFailure(
        `Expected ',' or ']' after an array item but found ${describeChar(this.peekChar())}.`,
        this.pos,
      );
    }
  }

  /** Parses a string and returns its exact source text including quotes. */
  private parseString(): string {
    const { text } = this;
    const start = this.pos;
    this.pos++; // opening quote

    for (;;) {
      if (this.pos >= text.length) {
        throw new ParseFailure('Unterminated string: missing the closing double quote.', start);
      }
      const code = text.charCodeAt(this.pos);

      if (code === 0x22 /* " */) {
        this.pos++;
        return text.slice(start, this.pos);
      }

      if (code === 0x5c /* \ */) {
        const escape = text[this.pos + 1];
        if (escape === undefined) {
          throw new ParseFailure('Unterminated string: missing the closing double quote.', start);
        }
        if ('"\\/bfnrt'.includes(escape)) {
          this.pos += 2;
          continue;
        }
        if (escape === 'u') {
          const hex = text.slice(this.pos + 2, this.pos + 6);
          if (!/^[0-9a-fA-F]{4}$/.test(hex)) {
            throw new ParseFailure(
              'Invalid Unicode escape: \\u must be followed by exactly four hexadecimal digits.',
              this.pos,
            );
          }
          this.pos += 6;
          continue;
        }
        throw new ParseFailure(
          `Invalid escape sequence "\\${escape}". Valid escapes are \\" \\\\ \\/ \\b \\f \\n \\r \\t and \\uXXXX.`,
          this.pos,
        );
      }

      if (code < 0x20) {
        if (code === 0x0a || code === 0x0d) {
          throw new ParseFailure(
            'Unterminated string: a line break appeared before the closing double quote. Close the string, or write the line break as \\n.',
            this.pos,
          );
        }
        if (code === 0x09) {
          throw new ParseFailure('Tab characters inside strings must be written as \\t.', this.pos);
        }
        const hex = code.toString(16).toUpperCase().padStart(4, '0');
        throw new ParseFailure(
          `Control character U+${hex} must be escaped inside strings (write \\u${hex}).`,
          this.pos,
        );
      }

      this.pos++;
    }
  }

  /** Parses a number and returns its exact source text. */
  private parseNumber(): string {
    const { text } = this;
    const start = this.pos;
    const isDigit = (char: string | undefined) => char !== undefined && char >= '0' && char <= '9';

    if (text[this.pos] === '-') {
      this.pos++;
      if (!isDigit(text[this.pos])) {
        if (text.startsWith('Infinity', this.pos)) {
          throw new ParseFailure(
            '"-Infinity" is not valid JSON. Use null or a string instead.',
            start,
          );
        }
        throw new ParseFailure("Expected a digit after '-'.", this.pos);
      }
    }

    if (text[this.pos] === '0') {
      this.pos++;
      const next = text[this.pos];
      if (next === 'x' || next === 'X') {
        throw new ParseFailure(
          'Hexadecimal numbers are not allowed in JSON. Use a decimal number.',
          start,
        );
      }
      if (isDigit(next)) {
        throw new ParseFailure('Numbers cannot have leading zeros.', start);
      }
    } else {
      while (isDigit(text[this.pos])) this.pos++;
    }

    if (text[this.pos] === '.') {
      this.pos++;
      if (!isDigit(text[this.pos])) {
        throw new ParseFailure('Expected a digit after the decimal point.', this.pos);
      }
      while (isDigit(text[this.pos])) this.pos++;
    }

    if (text[this.pos] === 'e' || text[this.pos] === 'E') {
      this.pos++;
      if (text[this.pos] === '+' || text[this.pos] === '-') this.pos++;
      if (!isDigit(text[this.pos])) {
        throw new ParseFailure('Expected a digit in the exponent.', this.pos);
      }
      while (isDigit(text[this.pos])) this.pos++;
    }

    return text.slice(start, this.pos);
  }

  private checkDepth(depth: number): void {
    if (depth > MAX_DEPTH) {
      throw new ParseFailure(`Nesting is too deep: more than ${MAX_DEPTH} levels.`, this.pos);
    }
  }
}

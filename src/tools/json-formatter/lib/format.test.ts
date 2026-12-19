import { describe, expect, it } from 'vitest';
import { type FormatOptions, type FormatResult, formatJson, getErrorExcerpt } from './format';
import { MAX_DEPTH, parseJson } from './parser';

const pretty: FormatOptions = { mode: 'format', indent: '2' };
const minify: FormatOptions = { mode: 'minify', indent: '2' };

function output(input: string, options: FormatOptions = pretty): string {
  const result = formatJson(input, options);
  if (result.status !== 'valid') {
    throw new Error(`Expected valid JSON, got ${JSON.stringify(result)}`);
  }
  return result.output;
}

function error(input: string) {
  const result = parseJson(input);
  if (result.ok) throw new Error(`Expected a syntax error for ${JSON.stringify(input)}`);
  return result.error;
}

describe('formatJson: formatting', () => {
  it('matches JSON.stringify for typical documents', () => {
    const doc = {
      id: 42,
      name: 'DevBox',
      tags: ['json', 'tools'],
      nested: { enabled: true, ratio: 0.75, nothing: null, list: [{ a: 1 }, { b: [2, 3] }] },
      empty: { object: {}, array: [] },
    };
    const minified = JSON.stringify(doc);
    expect(output(minified)).toBe(JSON.stringify(doc, null, 2));
    expect(output(minified, { mode: 'format', indent: '4' })).toBe(JSON.stringify(doc, null, 4));
    expect(output(minified, { mode: 'format', indent: 'tab' })).toBe(
      JSON.stringify(doc, null, '\t'),
    );
    expect(output(JSON.stringify(doc, null, 2), minify)).toBe(minified);
  });

  it('formats a realistic API response', () => {
    const response =
      '{"data":[{"id":"usr_01","type":"user","attributes":{"email":"ada@example.com","createdAt":"2026-01-15T09:30:00Z","roles":["admin","editor"]}}],"meta":{"page":1,"total":1}}';
    expect(output(response)).toBe(JSON.stringify(JSON.parse(response), null, 2));
  });

  it('formats top-level scalars', () => {
    expect(output('  "hello"  ')).toBe('"hello"');
    expect(output('42')).toBe('42');
    expect(output('-0.5e-10')).toBe('-0.5e-10');
    expect(output('true')).toBe('true');
    expect(output('false')).toBe('false');
    expect(output('null')).toBe('null');
  });

  it('keeps empty containers compact', () => {
    expect(output('{ }')).toBe('{}');
    expect(output('[ \n ]')).toBe('[]');
    expect(output('{"a":{},"b":[]}')).toBe('{\n  "a": {},\n  "b": []\n}');
  });

  it('accepts every kind of JSON whitespace including CRLF line endings', () => {
    expect(output('{\r\n\t"a" :\r\n 1 }', minify)).toBe('{"a":1}');
  });

  it('preserves large and precise numbers exactly', () => {
    const input = '{"id":12345678901234567890,"price":1.10,"tiny":1e-400,"huge":1E+400,"zero":-0}';
    expect(output(input, minify)).toBe(input);
    expect(output(input)).toContain('"id": 12345678901234567890');
    expect(output(input)).toContain('"price": 1.10');
  });

  it('preserves string escapes and Unicode exactly as written', () => {
    const input =
      '["caf\\u00e9","café","line\\nbreak","quote \\" and \\\\ and \\/","emoji 😀","\\ud83d\\ude00"]';
    expect(output(input, minify)).toBe(input);
  });

  it('preserves property order and duplicate keys, and warns about duplicates', () => {
    const result = formatJson('{"b":1,"a":2,\n"b":3}', minify);
    expect(result.status).toBe('valid');
    const valid = result as Extract<FormatResult, { status: 'valid' }>;
    expect(valid.output).toBe('{"b":1,"a":2,"b":3}');
    expect(valid.warnings).toHaveLength(1);
    expect(valid.warnings[0]).toMatchObject({ line: 2, column: 1 });
    expect(valid.warnings[0]!.message).toContain('Duplicate key "b"');
  });

  it('detects duplicate keys that differ only in escaping', () => {
    const result = formatJson('{"é":1,"\\u00e9":2}', minify);
    expect(result.status === 'valid' && result.warnings).toHaveLength(1);
  });

  it('does not treat the same key in different objects as a duplicate', () => {
    const result = formatJson('[{"a":1},{"a":2}]', pretty);
    expect(result.status === 'valid' && result.warnings).toEqual([]);
  });

  it('ignores a leading byte order mark', () => {
    expect(output('\uFEFF{"a":1}', minify)).toBe('{"a":1}');
  });

  it('reports byte sizes', () => {
    const result = formatJson('{"a": "é"}', minify);
    expect(result.status === 'valid' && result.stats).toEqual({ inputBytes: 11, outputBytes: 10 });
  });

  it('handles deep nesting up to the limit', () => {
    const depth = MAX_DEPTH;
    const input = '['.repeat(depth) + ']'.repeat(depth);
    expect(output(input, minify)).toBe(input);
  });

  it('handles large documents', () => {
    const items = Array.from({ length: 20_000 }, (_, i) => ({
      id: i,
      label: `item ${i}`,
      ok: i % 2 === 0,
    }));
    const input = JSON.stringify(items);
    expect(output(input)).toBe(JSON.stringify(items, null, 2));
  });
});

describe('formatJson: empty input', () => {
  it.each(['', '   ', '\n\t\r\n', '\uFEFF'])('treats %j as empty, not as an error', (input) => {
    expect(formatJson(input, pretty)).toEqual({ status: 'empty' });
  });
});

describe('parseJson: syntax errors', () => {
  it.each([
    ['trailing comma in an object', '{"a": 1,}', "Trailing comma before '}'", 1, 8],
    ['trailing comma in an array', '[1, 2, ]', "Trailing comma before ']'", 1, 6],
    ['single-quoted string', '{"a": \'b\'}', 'double quotes', 1, 7],
    ['single-quoted key', "{'a': 1}", 'Property names must use double quotes', 1, 2],
    ['unquoted key', '{name: "x"}', 'write "name" instead of name', 1, 2],
    ['line comment', '{\n  // comment\n  "a": 1\n}', 'Comments are not allowed', 2, 3],
    ['block comment', '[1 /* two */]', 'Comments are not allowed', 1, 4],
    [
      'missing comma between properties',
      '{"a": 1\n "b": 2}',
      "Missing ',' between object properties",
      2,
      2,
    ],
    ['missing comma between items', '[1 2]', "Missing ',' between array items", 1, 4],
    ['missing colon', '{"a" 1}', 'Expected \':\' after the key "a"', 1, 6],
    ['unclosed object', '{"a": 1', 'The object is not closed', 1, 8],
    ['unclosed array', '[1, 2', 'The array is not closed', 1, 6],
    ['unterminated string', '{"a": "hello}', 'Unterminated string', 1, 7],
    [
      'line break inside a string',
      '["a\nb"]',
      'line break appeared before the closing double quote',
      1,
      4,
    ],
    ['tab inside a string', '["a\tb"]', 'written as \\t', 1, 4],
    ['control character inside a string', '["a\u0001"]', 'Control character U+0001', 1, 4],
    ['invalid escape', '["\\x41"]', 'Invalid escape sequence "\\x"', 1, 3],
    ['short unicode escape', '["\\u12"]', 'four hexadecimal digits', 1, 3],
    ['leading zero', '[01]', 'leading zeros', 1, 2],
    ['hexadecimal number', '[0x1F]', 'Hexadecimal numbers are not allowed', 1, 2],
    ['plus sign', '[+1]', 'plus sign', 1, 2],
    ['leading decimal point', '[.5]', 'digit before the decimal point', 1, 2],
    ['trailing decimal point', '[1.]', 'digit after the decimal point', 1, 4],
    ['incomplete exponent', '[1e]', 'digit in the exponent', 1, 4],
    ['lone minus', '[-]', "digit after '-'", 1, 3],
    ['NaN', '{"a": NaN}', '"NaN" is not valid JSON', 1, 7],
    ['Infinity', '[Infinity]', '"Infinity" is not valid JSON', 1, 2],
    ['negative Infinity', '[-Infinity]', '"-Infinity" is not valid JSON', 1, 2],
    ['undefined', '[undefined]', '"undefined" is not valid JSON', 1, 2],
    ['Python None', '{"a": None}', 'Use null instead', 1, 7],
    ['capitalised literal', '[True]', 'Literals are lowercase: true', 1, 2],
    ['bare word', '[hello]', 'must be wrapped in double quotes', 1, 2],
    ['double comma', '[1,,2]', 'two commas in a row', 1, 4],
    ['leading comma', '[,1]', "Unexpected ','", 1, 2],
    ['multiple top-level values', '{"a":1}\n{"b":2}', 'exactly one top-level value', 2, 1],
    ['curly quotes', '{“a”: 1}', 'straight double quotes', 1, 2],
    ['non-breaking space', '{"a":\u00a01}', 'non-breaking space (U+00A0)', 1, 6],
    ['unexpected closing bracket', '{"a": ]}', "Unexpected ']'", 1, 7],
    ['missing value at end', '{"a":', 'expected a value', 1, 6],
    ['whitespace only', '  ', 'The input is empty', 1, 3],
  ])('%s', (_name, input, message, line, column) => {
    const result = error(input);
    expect(result.message).toContain(message);
    expect({ line: result.line, column: result.column }).toEqual({ line, column });
  });

  it('agrees with JSON.parse on what is valid', () => {
    const samples = [
      '{"a":[1,2,{"b":null}]}',
      '"\\u0000"',
      '[1e5, -1.5E-3, 0, -0, 0.0]',
      '{"":""}',
      '[[[[[]]]]]',
      '{"a":1,}',
      '[1,]',
      '01',
      '1.',
      '"\t"',
      "'a'",
      '{a:1}',
      'nul',
      '[1 2]',
    ];
    for (const sample of samples) {
      let native = true;
      try {
        JSON.parse(sample);
      } catch {
        native = false;
      }
      expect(parseJson(sample).ok, sample).toBe(native);
    }
  });

  it('rejects nesting beyond the limit with a clear message', () => {
    const depth = MAX_DEPTH + 1;
    const result = error('['.repeat(depth) + ']'.repeat(depth));
    expect(result.message).toContain(`more than ${MAX_DEPTH} levels`);
  });

  it('does not count a byte order mark as a column', () => {
    expect(error('\uFEFF{,}')).toMatchObject({ line: 1, column: 2 });
  });

  it('reports positions on later lines of pretty-printed input', () => {
    const input = '{\n  "users": [\n    { "id": 1, },\n  ]\n}';
    expect(error(input)).toMatchObject({ line: 3, column: 14 });
  });
});

describe('getErrorExcerpt', () => {
  it('returns the full line when it is short', () => {
    expect(getErrorExcerpt('{\n  "a" 1\n}', 2, 7)).toEqual({ text: '  "a" 1', caret: 6 });
  });

  it('replaces tabs so the caret lines up', () => {
    expect(getErrorExcerpt('\t"a" 1', 1, 6)).toEqual({ text: ' "a" 1', caret: 5 });
  });

  it('trims long lines around the error column', () => {
    const line = 'a'.repeat(500) + 'X' + 'b'.repeat(500);
    const excerpt = getErrorExcerpt(line, 1, 501, 40);
    expect(excerpt.text.startsWith('…')).toBe(true);
    expect(excerpt.text.endsWith('…')).toBe(true);
    expect(excerpt.text[excerpt.caret]).toBe('X');
  });

  it('handles errors at the very end of a long line', () => {
    const line = 'a'.repeat(200);
    const excerpt = getErrorExcerpt(line, 1, 201, 40);
    expect(excerpt.text.startsWith('…')).toBe(true);
    expect(excerpt.caret).toBe(excerpt.text.length);
  });
});

describe('formatJson: plain text', () => {
  it('turns a single word into an object key', () => {
    expect(formatJson('ciao', pretty)).toEqual({
      status: 'text',
      output: '{\n  "ciao": ""\n}',
      stats: { inputBytes: 4, outputBytes: 16 },
    });
  });

  it('turns "key: value" and "key = value" lines into properties with typed values', () => {
    const input =
      'name: Mario Rossi\nage = 30\nactive: true\nmanager: null\nscore: -1.5e3\n\nzip: 00100';
    const result = formatJson(input, pretty);
    expect(result.status).toBe('text');
    expect(JSON.parse((result as { output: string }).output)).toEqual({
      name: 'Mario Rossi',
      age: 30,
      active: true,
      manager: null,
      score: -1500,
      zip: '00100',
    });
  });

  it('splits at the first separator so URLs and times stay intact', () => {
    expect(formatJson('site: https://example.com:8080/a=b\nat: 10:30', minify)).toMatchObject({
      output: '{"site":"https://example.com:8080/a=b","at":"10:30"}',
    });
  });

  it('removes quotes around values and escapes special characters', () => {
    expect(formatJson('title: "Hello"\npath: C:\\temp\nquote: say "hi"', minify)).toMatchObject({
      output: '{"title":"Hello","path":"C:\\\\temp","quote":"say \\"hi\\""}',
    });
  });

  it('respects the indentation and minify options', () => {
    expect(formatJson('a: 1\nb', { mode: 'format', indent: 'tab' })).toMatchObject({
      output: '{\n\t"a": 1,\n\t"b": ""\n}',
    });
    expect(formatJson('a: 1\nb', minify)).toMatchObject({ output: '{"a":1,"b":""}' });
  });

  it('ignores blank lines, CRLF, surrounding whitespace and a byte order mark', () => {
    expect(formatJson('\uFEFF  hello world \r\n\r\n  key :  value  ', minify)).toMatchObject({
      output: '{"hello world":"","key":"value"}',
    });
  });

  it('keeps Unicode as is', () => {
    expect(formatJson('caffè: ☕', minify)).toMatchObject({ output: '{"caffè":"☕"}' });
  });

  it('always produces valid JSON', () => {
    for (const input of ['ciao', ': value', 'key:', 'a=b=c', 'x: "', 'tab\tkey: v\tw']) {
      const result = formatJson(input, pretty);
      expect(result.status, input).toBe('text');
      expect(() => JSON.parse((result as { output: string }).output), input).not.toThrow();
    }
  });

  it('still treats valid JSON literals as JSON', () => {
    expect(formatJson('true', pretty)).toMatchObject({ status: 'valid', output: 'true' });
    expect(formatJson('null', pretty)).toMatchObject({ status: 'valid', output: 'null' });
  });

  it.each(['{"a": 1,}', '[1, 2', '"unterminated', "'single'", '-abc', '01'])(
    'reports malformed JSON %j as an error, not as text',
    (input) => {
      expect(formatJson(input, pretty).status).toBe('invalid');
    },
  );
});

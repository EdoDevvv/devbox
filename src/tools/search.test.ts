import { describe, expect, it } from 'vitest';
import { searchTools } from './search';
import type { ToolDefinition } from './types';

const load = () => Promise.resolve({ default: () => null });

const catalog: ToolDefinition[] = [
  {
    id: 'json-formatter',
    name: 'JSON Formatter',
    description: 'Format and validate JSON.',
    category: 'formatters',
    keywords: ['prettify'],
    load,
  },
  {
    id: 'yaml-validator',
    name: 'YAML Validator',
    description: 'Check YAML documents, which can also contain JSON.',
    category: 'formatters',
    load,
  },
  {
    id: 'word-counter',
    name: 'Word Counter',
    description: 'Count words and characters.',
    category: 'text',
    load,
  },
];

const ids = (query: string) => searchTools(catalog, query).map((tool) => tool.id);

describe('searchTools', () => {
  it('returns every tool for an empty query', () => {
    expect(ids('  ')).toHaveLength(3);
  });

  it('matches case-insensitively and ranks name matches first', () => {
    expect(ids('json')).toEqual(['json-formatter', 'yaml-validator']);
  });

  it('matches keywords and category labels', () => {
    expect(ids('prettify')).toEqual(['json-formatter']);
    expect(ids('text')).toEqual(['word-counter']);
  });

  it('requires every word to match', () => {
    expect(ids('count words')).toEqual(['word-counter']);
    expect(ids('json words')).toEqual([]);
  });

  it('returns nothing when no tool matches', () => {
    expect(ids('kubernetes')).toEqual([]);
  });
});

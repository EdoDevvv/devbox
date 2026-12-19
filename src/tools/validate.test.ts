import { describe, expect, it } from 'vitest';
import type { ToolDefinition } from './types';
import { buildRegistry } from './validate';

const Component = () => null;

function tool(overrides: Partial<ToolDefinition> = {}): ToolDefinition {
  return {
    id: 'example-tool',
    name: 'Example Tool',
    description: 'Does one useful thing.',
    category: 'text',
    load: () => Promise.resolve({ default: Component }),
    ...overrides,
  };
}

describe('buildRegistry', () => {
  it('accepts valid tools and sorts them by name', () => {
    const result = buildRegistry({
      './zeta/tool.ts': tool({ id: 'zeta', name: 'Zeta' }),
      './alpha/tool.ts': tool({ id: 'alpha', name: 'Alpha' }),
    });
    expect(result.map((t) => t.id)).toEqual(['alpha', 'zeta']);
  });

  it('rejects ids that are not kebab-case', () => {
    expect(() => buildRegistry({ './Bad_Id/tool.ts': tool({ id: 'Bad_Id' }) })).toThrow(
      /kebab-case/,
    );
  });

  it('requires the id to match the folder name', () => {
    expect(() => buildRegistry({ './folder/tool.ts': tool({ id: 'other' }) })).toThrow(
      /must match its folder name/,
    );
  });

  it('rejects duplicate ids', () => {
    expect(() =>
      buildRegistry({
        './same/tool.ts': tool({ id: 'same' }),
        './same/tool.tsx': tool({ id: 'same' }),
      }),
    ).toThrow(/Duplicate tool id "same"/);
  });

  it('reports every missing field at once', () => {
    const broken = { id: 'broken' } as unknown as ToolDefinition;
    expect(() => buildRegistry({ './broken/tool.ts': broken })).toThrow(
      /"name" is required[\s\S]*"description" is required[\s\S]*"category"[\s\S]*"load"/,
    );
  });

  it('rejects unknown categories and long descriptions', () => {
    expect(() =>
      buildRegistry({
        './x/tool.ts': tool({ id: 'x', category: 'nope' as ToolDefinition['category'] }),
      }),
    ).toThrow(/"category" must be one of/);
    expect(() =>
      buildRegistry({ './x/tool.ts': tool({ id: 'x', description: 'a'.repeat(141) }) }),
    ).toThrow(/at most 140 characters/);
  });

  it('rejects modules without a default export', () => {
    expect(() => buildRegistry({ './x/tool.ts': undefined })).toThrow(/defineTool/);
  });
});

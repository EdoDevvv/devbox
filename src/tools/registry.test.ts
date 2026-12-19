import { describe, expect, it } from 'vitest';
import { getTool, groupTools, tools } from './registry';

describe('tool registry', () => {
  it('discovers tools from their folders', () => {
    expect(tools.length).toBeGreaterThan(0);
    expect(getTool('json-formatter')?.name).toBe('JSON Formatter');
  });

  it('returns undefined for unknown tools', () => {
    expect(getTool('does-not-exist')).toBeUndefined();
  });

  it('loads a React component for every tool', async () => {
    for (const tool of tools) {
      const module = await tool.load();
      expect(typeof module.default, tool.id).toBe('function');
    }
  });

  it('groups tools by category without empty groups', () => {
    const groups = groupTools(tools);
    expect(groups.every((group) => group.tools.length > 0)).toBe(true);
    expect(groups.flatMap((group) => group.tools)).toHaveLength(tools.length);
  });
});

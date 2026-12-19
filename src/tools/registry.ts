import { type ComponentType, lazy, type LazyExoticComponent } from 'react';
import { TOOL_CATEGORIES, type ToolCategoryId } from './categories';
import type { ToolDefinition } from './types';
import { buildRegistry } from './validate';

/**
 * Every folder in src/tools that contains a `tool.ts` file is registered here
 * automatically at build time. Contributors never need to edit this file.
 */
const modules = import.meta.glob('./*/tool.ts', { eager: true, import: 'default' });

export const tools: readonly ToolDefinition[] = buildRegistry(modules);

export function getTool(id: string): ToolDefinition | undefined {
  return tools.find((tool) => tool.id === id);
}

export interface ToolGroup {
  id: ToolCategoryId;
  label: string;
  tools: ToolDefinition[];
}

/** Groups tools by category, in category order, omitting empty categories. */
export function groupTools(list: readonly ToolDefinition[]): ToolGroup[] {
  return TOOL_CATEGORIES.map((category) => ({
    id: category.id,
    label: category.label,
    tools: list.filter((tool) => tool.category === category.id),
  })).filter((group) => group.tools.length > 0);
}

/**
 * Lazy components for every tool, created once at startup. `lazy()` does not
 * download anything until the component is first rendered.
 */
export const toolComponents: Readonly<Record<string, LazyExoticComponent<ComponentType>>> =
  Object.fromEntries(tools.map((tool) => [tool.id, lazy(tool.load)]));

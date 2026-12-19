import type { ComponentType } from 'react';
import type { ToolCategoryId } from './categories';

/**
 * The contract every tool implements. Each tool exports one of these as the
 * default export of `src/tools/<tool-id>/tool.ts`; the registry discovers it
 * automatically, so no central file needs to change when a tool is added.
 */
export interface ToolDefinition {
  /** Unique kebab-case id. Must match the folder name. Used in the URL: /<id>. */
  id: string;
  /** Short, human-readable name shown in navigation, e.g. "JSON Formatter". */
  name: string;
  /** One sentence describing what the tool does (max 140 characters). */
  description: string;
  /** Category used to group the tool in navigation. */
  category: ToolCategoryId;
  /** Extra search terms that do not appear in the name or description. */
  keywords?: readonly string[];
  /**
   * Lazily loads the tool's UI. The module's default export must be a React
   * component. Lazy loading keeps the initial bundle small as the catalog grows.
   */
  load: () => Promise<{ default: ComponentType }>;
}

/** Identity helper that gives contributors type checking and autocompletion. */
export function defineTool(definition: ToolDefinition): ToolDefinition {
  return definition;
}

import { TOOL_CATEGORIES } from './categories';
import type { ToolDefinition } from './types';

export const TOOL_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const MAX_DESCRIPTION_LENGTH = 140;

const categoryIds = new Set<string>(TOOL_CATEGORIES.map((category) => category.id));

/**
 * Validates discovered tool modules and returns them sorted by name.
 * Throws a descriptive error so mistakes surface immediately in development,
 * in tests and in CI instead of producing a broken page.
 *
 * @param modules map of module path (e.g. "./json-formatter/tool.ts") to its default export
 */
export function buildRegistry(modules: Record<string, unknown>): ToolDefinition[] {
  const tools: ToolDefinition[] = [];
  const seen = new Map<string, string>();

  for (const [path, value] of Object.entries(modules)) {
    const problems: string[] = [];
    const tool = value as Partial<ToolDefinition> | undefined;
    const folder = /\.\/([^/]+)\/tool\.tsx?$/.exec(path)?.[1];

    if (!tool || typeof tool !== 'object') {
      throw new Error(`${path}: expected a default export created with defineTool().`);
    }
    if (typeof tool.id !== 'string' || !TOOL_ID_PATTERN.test(tool.id)) {
      problems.push(
        `"id" must be kebab-case (e.g. "json-formatter"), got ${JSON.stringify(tool.id)}`,
      );
    } else if (folder && folder !== tool.id) {
      problems.push(`"id" (${tool.id}) must match its folder name (${folder})`);
    }
    if (typeof tool.name !== 'string' || !tool.name.trim()) {
      problems.push('"name" is required');
    }
    if (typeof tool.description !== 'string' || !tool.description.trim()) {
      problems.push('"description" is required');
    } else if (tool.description.length > MAX_DESCRIPTION_LENGTH) {
      problems.push(`"description" must be at most ${MAX_DESCRIPTION_LENGTH} characters`);
    }
    if (typeof tool.category !== 'string' || !categoryIds.has(tool.category)) {
      problems.push(`"category" must be one of: ${[...categoryIds].join(', ')}`);
    }
    if (
      tool.keywords !== undefined &&
      !(Array.isArray(tool.keywords) && tool.keywords.every((k) => typeof k === 'string'))
    ) {
      problems.push('"keywords" must be an array of strings');
    }
    if (typeof tool.load !== 'function') {
      problems.push('"load" must be a function, e.g. () => import(\'./MyTool\')');
    }

    if (problems.length > 0) {
      throw new Error(`Invalid tool definition in ${path}:\n  - ${problems.join('\n  - ')}`);
    }

    const definition = tool as ToolDefinition;
    const duplicate = seen.get(definition.id);
    if (duplicate) {
      throw new Error(`Duplicate tool id "${definition.id}" in ${duplicate} and ${path}.`);
    }
    seen.set(definition.id, path);
    tools.push(definition);
  }

  return tools.sort((a, b) => a.name.localeCompare(b.name));
}

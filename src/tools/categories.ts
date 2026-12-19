/**
 * Categories group tools in the sidebar and on the home page.
 * Categories without tools are hidden automatically.
 * Prefer reusing an existing category; propose a new one in your pull request if none fits.
 */
export const TOOL_CATEGORIES = [
  { id: 'formatters', label: 'Formatters & Validators' },
  { id: 'encoders', label: 'Encoders & Decoders' },
  { id: 'converters', label: 'Converters' },
  { id: 'generators', label: 'Generators' },
  { id: 'text', label: 'Text' },
  { id: 'web', label: 'Web & Design' },
] as const;

export type ToolCategoryId = (typeof TOOL_CATEGORIES)[number]['id'];

export function getCategoryLabel(id: ToolCategoryId): string {
  return TOOL_CATEGORIES.find((category) => category.id === id)?.label ?? id;
}

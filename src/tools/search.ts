import { getCategoryLabel } from './categories';
import type { ToolDefinition } from './types';

/**
 * Filters tools by a free-text query. Every word in the query must match the
 * tool's name, description, keywords or category. Results are ranked so that
 * name matches come first.
 */
export function searchTools(tools: readonly ToolDefinition[], query: string): ToolDefinition[] {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [...tools];

  const scored: { tool: ToolDefinition; score: number }[] = [];

  for (const tool of tools) {
    const name = tool.name.toLowerCase();
    const keywords = (tool.keywords ?? []).join(' ').toLowerCase();
    const haystack = `${name} ${keywords} ${tool.description.toLowerCase()} ${getCategoryLabel(tool.category).toLowerCase()} ${tool.id}`;

    let score = 0;
    let matchesAll = true;
    for (const term of terms) {
      if (!haystack.includes(term)) {
        matchesAll = false;
        break;
      }
      if (name.startsWith(term)) score += 4;
      else if (name.includes(term)) score += 3;
      else if (keywords.includes(term)) score += 2;
      else score += 1;
    }
    if (matchesAll) scored.push({ tool, score });
  }

  return scored
    .sort((a, b) => b.score - a.score || a.tool.name.localeCompare(b.tool.name))
    .map((entry) => entry.tool);
}

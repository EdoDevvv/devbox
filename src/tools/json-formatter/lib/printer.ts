import type { JsonNode } from './parser';

/**
 * Serializes a syntax tree. `indent` is the string used for one level of
 * indentation; `null` produces minified output with no whitespace.
 * Numbers and strings are written exactly as they appeared in the input.
 */
export function printJson(node: JsonNode, indent: string | null): string {
  const out: string[] = [];
  const pretty = indent !== null && indent !== '';
  const indents: string[] = [''];
  const indentAt = (level: number) => {
    while (indents.length <= level) indents.push(indents[indents.length - 1] + (indent ?? ''));
    return indents[level] ?? '';
  };

  function write(value: JsonNode, level: number): void {
    switch (value.type) {
      case 'string':
      case 'number':
      case 'literal':
        out.push(value.raw);
        return;
      case 'array': {
        if (value.items.length === 0) {
          out.push('[]');
          return;
        }
        out.push('[');
        value.items.forEach((item, index) => {
          if (index > 0) out.push(',');
          if (pretty) out.push('\n', indentAt(level + 1));
          write(item, level + 1);
        });
        if (pretty) out.push('\n', indentAt(level));
        out.push(']');
        return;
      }
      case 'object': {
        if (value.members.length === 0) {
          out.push('{}');
          return;
        }
        out.push('{');
        value.members.forEach((member, index) => {
          if (index > 0) out.push(',');
          if (pretty) out.push('\n', indentAt(level + 1));
          out.push(member.key, pretty ? ': ' : ':');
          write(member.value, level + 1);
        });
        if (pretty) out.push('\n', indentAt(level));
        out.push('}');
        return;
      }
    }
  }

  write(node, 0);
  return out.join('');
}

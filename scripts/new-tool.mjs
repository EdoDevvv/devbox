#!/usr/bin/env node
/**
 * Creates the folder structure for a new tool.
 *
 * Usage:
 *   npm run new-tool -- <tool-id> [--name "Display Name"] [--category <category>]
 *
 * Example:
 *   npm run new-tool -- base64-encoder --name "Base64 Encoder" --category encoders
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const toolsDir = join(root, 'src', 'tools');

function fail(message) {
  console.error(`\n  Error: ${message}\n`);
  console.error(
    '  Usage: npm run new-tool -- <tool-id> [--name "Display Name"] [--category <category>]\n',
  );
  process.exit(1);
}

function readCategories() {
  const source = readFileSync(join(toolsDir, 'categories.ts'), 'utf8');
  return [...source.matchAll(/id:\s*'([a-z-]+)'/g)].map((match) => match[1]);
}

const options = {};
const positional = [];
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const arg = argv[i];
  if (arg === '--name' || arg === '--category') {
    options[arg] = argv[++i];
    if (!options[arg]) fail(`${arg} needs a value.`);
  } else if (arg.startsWith('--')) {
    fail(`Unknown option ${arg}.`);
  } else {
    positional.push(arg);
  }
}
const id = positional[0];
const option = (flag) => options[flag];

if (!id) fail('Missing tool id.');
if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
  fail(
    `"${id}" is not a valid id. Use lowercase words separated by hyphens, e.g. "base64-encoder".`,
  );
}

const categories = readCategories();
const category = option('--category') ?? 'text';
if (!categories.includes(category)) {
  fail(`Unknown category "${category}". Choose one of: ${categories.join(', ')}.`);
}

const words = id.split('-');
const name =
  option('--name') ?? words.map((word) => word[0].toUpperCase() + word.slice(1)).join(' ');
const component = words
  .map((word) => word[0].toUpperCase() + word.slice(1))
  .join('')
  .replace(/^(\d)/, 'Tool$1');
const camel = component[0].toLowerCase() + component.slice(1);
const dir = join(toolsDir, id);

if (existsSync(dir)) fail(`The folder ${relative(root, dir)} already exists.`);

const files = {
  'tool.ts': `import { defineTool } from '../types';

export default defineTool({
  id: '${id}',
  name: '${name.replace(/'/g, "\\'")}',
  // One sentence, at most 140 characters.
  description: 'TODO: Describe what this tool does in one sentence.',
  category: '${category}',
  keywords: [],
  load: () => import('./${component}'),
});
`,
  [`${component}.tsx`]: `import { useState } from 'react';
import { CodeTextArea, Panel, PanelHeader } from '@/components/ui';
import { ${camel} } from './lib/${id}';

export default function ${component}() {
  // Keep user input in memory only. Never send it to a server or store it.
  const [input, setInput] = useState('');
  const output = ${camel}(input);

  return (
    <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-2">
      <Panel>
        <PanelHeader title="Input" titleId="${id}-input" />
        <CodeTextArea
          aria-labelledby="${id}-input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          className="min-h-64 flex-1"
        />
      </Panel>
      <Panel>
        <PanelHeader title="Output" titleId="${id}-output" />
        <CodeTextArea aria-labelledby="${id}-output" readOnly value={output} className="min-h-64 flex-1" />
      </Panel>
    </div>
  );
}
`,
  [`lib/${id}.ts`]: `/**
 * Business logic for ${name}.
 * Keep this file free of React so it is easy to test and reuse.
 */
export function ${camel}(input: string): string {
  // TODO: Implement the tool's behavior.
  return input;
}
`,
  [`lib/${id}.test.ts`]: `import { describe, expect, it } from 'vitest';
import { ${camel} } from './${id}';

describe('${camel}', () => {
  // TODO: Replace with tests for real inputs and edge cases.
  it('handles empty input', () => {
    expect(${camel}('')).toBe('');
  });
});
`,
};

mkdirSync(join(dir, 'lib'), { recursive: true });
for (const [file, content] of Object.entries(files)) {
  writeFileSync(join(dir, file), content);
}

console.log(`\n  Created ${relative(root, dir)}/`);
for (const file of Object.keys(files)) console.log(`    ${file}`);
console.log(`
  Next steps:
    1. Fill in the description in tool.ts.
    2. Implement the logic in lib/${id}.ts and write tests for it.
    3. Build the interface in ${component}.tsx.
    4. Run "npm run dev" and open http://localhost:5173/${id}
    5. Run "npm run check" before opening a pull request.

  Guide: docs/creating-a-tool.md
`);

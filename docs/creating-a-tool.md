# Creating a new tool

This guide walks you through adding a tool to DevBox, from idea to pull request. The JSON Formatter in `src/tools/json-formatter/` is the reference implementation; keep it open as an example while you work.

If you are new to Git and pull requests, read [CONTRIBUTING.md](../CONTRIBUTING.md) first. It covers forking, branching and opening a pull request.

## 0. Check the idea

Before writing code:

1. Search the [issues](../../../issues) and the [roadmap](roadmap.md) to make sure nobody is already building it.
2. Make sure it can run **entirely in the browser** without a server, paid service or external API.
3. Open an issue (or comment on an existing one) to say you are working on it. Maintainers may suggest a name, category or scope.

A good tool does one job well. "Base64 Encoder & Decoder" is a good scope; "Encoding Swiss Army Knife" is too broad to review.

## 1. Generate the files

Pick an id: lowercase words separated by hyphens, describing what the tool does. Then run:

```bash
npm run new-tool -- base64-encoder --name "Base64 Encoder" --category encoders
```

Available categories are listed in `src/tools/categories.ts`: `formatters`, `encoders`, `converters`, `generators`, `text`, `web`.

This creates:

```text
src/tools/base64-encoder/
├── tool.ts                    Metadata (name, description, category)
├── Base64Encoder.tsx          The user interface
└── lib/
    ├── base64-encoder.ts      The logic
    └── base64-encoder.test.ts Tests for the logic
```

Start the dev server with `npm run dev` and open <http://localhost:5173/base64-encoder>. Your tool already appears in the sidebar and in search. There is no list to update: the registry finds every `tool.ts` automatically.

You can also create these files by hand; the script only saves typing.

## 2. Fill in the metadata

Open `tool.ts`:

```ts
import { defineTool } from '../types';

export default defineTool({
  id: 'base64-encoder', // must match the folder name
  name: 'Base64 Encoder',
  description: 'Encode text to Base64 and decode Base64 back to text.', // one sentence, ≤ 140 characters
  category: 'encoders',
  keywords: ['base64', 'decode', 'atob', 'btoa'], // words people might search for
  load: () => import('./Base64Encoder'),
});
```

If something is wrong (for example, the id does not match the folder or the category does not exist), the app shows an error explaining what to fix.

## 3. Write the logic and its tests

Put all logic in `lib/`, as plain TypeScript functions with **no React imports**. Functions should take input and return a result, including errors, rather than throwing or touching the page.

A useful pattern, used by the JSON Formatter, is to return a result object that describes every state the UI needs to show:

```ts
// lib/base64-encoder.ts
export type Base64Result =
  | { status: 'empty' }
  | { status: 'valid'; output: string }
  | { status: 'invalid'; message: string };

export function decodeBase64(input: string): Base64Result {
  const trimmed = input.trim();
  if (!trimmed) return { status: 'empty' };
  // ...
}
```

Write tests next to it in `lib/<tool-id>.test.ts`. Good tests cover:

- **Realistic input**: what a developer would actually paste.
- **Edge cases**: empty input, whitespace only, very long input, Unicode and emoji, Windows line endings (`\r\n`).
- **Invalid input**: each kind of error, with the message the user will see.
- **Round trips** where they apply: `decode(encode(x)) === x`.

Run them while you work:

```bash
npm run test:watch -- base64-encoder
```

See `src/tools/json-formatter/lib/format.test.ts` for a thorough example, including a table of error cases with `it.each`.

## 4. Build the interface

The component in `Base64Encoder.tsx` is the default export and takes no props. `ToolPage` already renders the tool's name, category and description above it, so do not repeat them.

Build it from the shared components so it matches the rest of DevBox:

```tsx
import { useMemo, useState } from 'react';
import { Button, CodeTextArea, Panel, PanelHeader, SegmentedControl } from '@/components/ui';
import { CopyIcon } from '@/components/icons';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import { decodeBase64, encodeBase64 } from './lib/base64-encoder';

export default function Base64Encoder() {
  // User input lives only in memory. Never send it anywhere or store it.
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const result = useMemo(
    () => (mode === 'encode' ? encodeBase64(input) : decodeBase64(input)),
    [input, mode],
  );
  const { status, copy } = useCopyToClipboard();
  // ...
}
```

Checklist for the interface (details in [design-guidelines.md](design-guidelines.md)):

- [ ] Uses `Panel`, `CodeTextArea`, `Button`, `SegmentedControl`, `Select` instead of custom-styled elements.
- [ ] Uses semantic color classes (`text-muted`, `bg-panel`, `text-danger`) rather than raw colors like `text-gray-500`.
- [ ] Every input has a label (`aria-labelledby` pointing at the panel title works well).
- [ ] Works with the keyboard alone; focus is always visible.
- [ ] Status and errors are announced with `role="status"`.
- [ ] Empty input shows guidance, not an error.
- [ ] Looks right in light and dark themes and on a phone-sized screen.
- [ ] Preferences (if any) are saved with `usePersistentState`; user input is **never** saved.

## 5. Add a component test

Test the main user flows with Testing Library in `<ComponentName>.test.tsx`. Query elements by role and accessible name, as users do:

```tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Base64Encoder from './Base64Encoder';

describe('Base64Encoder', () => {
  it('encodes text', () => {
    render(<Base64Encoder />);
    fireEvent.change(screen.getByRole('textbox', { name: 'Input' }), {
      target: { value: 'hello' },
    });
    expect(screen.getByRole('textbox', { name: 'Output' })).toHaveValue('aGVsbG8=');
  });
});
```

See `src/tools/json-formatter/JsonFormatter.test.tsx` for more examples, including clipboard and file input.

## 6. Run all checks

```bash
npm run check
```

This runs type checking, ESLint, Prettier, all tests and the production build, exactly like CI. Run `npm run format` to fix formatting automatically.

## 7. Update the docs and open a pull request

1. Add your tool to the table in [README.md](../README.md).
2. Add a line under **Unreleased** in [CHANGELOG.md](../CHANGELOG.md), e.g. `- Base64 Encoder: encode and decode Base64 text.`
3. If your tool was on the [roadmap](roadmap.md), mark it as available there.
4. Commit, push and open a pull request using the template. Include screenshots in light and dark themes.

## Rules for tools

- **Stay in your folder.** A new tool should only add files under `src/tools/<tool-id>/`, plus the documentation updates above. Changes to shared code belong in a separate pull request.
- **No imports from other tools.** Shared code goes in `src/lib` or `src/components`.
- **No network requests, analytics or external resources.** User data must stay in the browser.
- **No new dependencies** without agreeing on them in an issue first.
- **Handle large input gracefully.** If processing can be slow, use `useDeferredValue` as the JSON Formatter does, and consider a size limit with a clear message.
- **Never render input as HTML.** React escapes text by default; do not bypass it with `dangerouslySetInnerHTML`.

## Getting help

If you are stuck, open a draft pull request and describe the problem. Partial work is fine to share; maintainers and other contributors can help from there.

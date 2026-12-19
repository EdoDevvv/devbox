# Architecture

This document explains how DevBox is organized and why. Read it before making larger changes. To add a tool, the practical guide is [creating-a-tool.md](creating-a-tool.md).

## Goals

1. **Privacy.** Everything runs in the browser. There is no server code, and the production Content Security Policy blocks requests to other origins.
2. **Independent tools.** A contributor can add a tool by creating one folder. They should not need to edit, or even understand, any other tool.
3. **Consistency.** Every tool uses the same layout, components and design tokens, so the collection feels like one product.
4. **Small and fast.** React is the only runtime dependency. Each tool is loaded on demand, so adding tools does not slow down the first page load.

## Overview

```text
                 ┌───────────────────────────────────────────┐
  src/tools/*/   │ registry.ts                               │
  tool.ts  ──────▶  import.meta.glob → buildRegistry()       │
  (one per tool) │  validates metadata, sorts, creates lazy  │
                 │  components                               │
                 └──────────────┬────────────────────────────┘
                                │ tools, toolComponents
              ┌─────────────────┼──────────────────┐
              ▼                 ▼                  ▼
         Sidebar.tsx       HomePage.tsx       ToolPage.tsx
       (search + nav)     (tool index)    (header + <Suspense>
                                            + ErrorBoundary)
                                                   │
                                                   ▼ loads on first visit
                                         JsonFormatter.tsx (chunk)
```

`App.tsx` reads the current path. `/` renders the home page, `/<tool-id>` renders `ToolPage` for that tool, and anything else renders the "not found" page.

## Directory layout

| Path                       | Responsibility                                                                                                          |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `src/main.tsx`             | Entry point. Mounts `<App />`.                                                                                          |
| `src/App.tsx`              | Maps the URL to a page.                                                                                                 |
| `src/components/layout`    | Application shell (sidebar, mobile drawer, skip link), tool page frame, error boundary.                                 |
| `src/components/ui`        | Shared, tool-agnostic components: `Button`, `IconButton`, `Select`, `SegmentedControl`, `Panel`, `CodeTextArea`, `Kbd`. |
| `src/components/icons.tsx` | Shared icon set. Add icons here instead of inside tools.                                                                |
| `src/hooks`                | `useTheme`, `useCopyToClipboard`, `usePersistentState`, `useDocumentTitle`.                                             |
| `src/lib`                  | Framework-light utilities: router, `Link`, storage, byte formatting, `cn`.                                              |
| `src/config/site.ts`       | Project name and repository URL.                                                                                        |
| `src/pages`                | Pages that are not tools.                                                                                               |
| `src/tools`                | The tool contract, registry, search, categories and one folder per tool.                                                |
| `src/index.css`            | Tailwind import and design tokens for both themes.                                                                      |
| `scripts/new-tool.mjs`     | Generates the files for a new tool.                                                                                     |
| `public/`                  | Static files copied as-is (favicon, theme bootstrap script).                                                            |

## The tool contract

Every tool exports a `ToolDefinition` from `src/tools/<tool-id>/tool.ts`:

```ts
export interface ToolDefinition {
  id: string; // kebab-case, equal to the folder name, used as the URL
  name: string; // shown in navigation
  description: string; // one sentence, max 140 characters
  category: ToolCategoryId; // one of the ids in categories.ts
  keywords?: readonly string[]; // extra search terms
  load: () => Promise<{ default: ComponentType }>; // lazy import of the UI
}
```

The tool's UI is a React component with **no props**. It owns its own state and renders inside `ToolPage`, which provides the heading, description, loading state and error boundary.

### Automatic discovery

`src/tools/registry.ts` uses Vite's `import.meta.glob('./*/tool.ts', { eager: true })` to import every `tool.ts` at build time. This is why adding a tool requires no change to a central list, which also means pull requests that add different tools do not conflict with each other.

The metadata files are small and imported eagerly so navigation and search work immediately. The UI is imported lazily through `load()`, so Vite puts each tool in its own JavaScript chunk that is downloaded only when the tool is opened.

### Validation

`buildRegistry()` in `src/tools/validate.ts` checks every definition when the app starts, in tests and during CI:

- `id` is kebab-case, unique and matches the folder name;
- `name` and `description` are present, and the description is at most 140 characters;
- `category` is a known category;
- `keywords`, if present, is an array of strings;
- `load` is a function.

A mistake fails loudly with a message that names the file and the problem, instead of producing a half-broken page. `src/tools/registry.test.ts` also loads every tool's component to make sure it exists.

### Categories

`src/tools/categories.ts` holds the list of categories. Categories without tools are hidden. Adding a category is a deliberate, reviewed change to a shared file; prefer an existing one when possible.

## Inside a tool

The JSON Formatter is the reference implementation:

```text
src/tools/json-formatter/
├── tool.ts                 Metadata and lazy loader
├── JsonFormatter.tsx       React UI: state, layout, status messages
├── JsonFormatter.test.tsx  Behavior tests with Testing Library
├── sample.ts               Example input for the "Sample" button
└── lib/
    ├── parser.ts           Lossless JSON parser with readable errors
    ├── printer.ts          Serializer for formatted or minified output
    ├── format.ts           Public API used by the UI
    └── format.test.ts      Unit tests for valid input and edge cases
```

Two layers keep tools maintainable:

- **`lib/`** contains pure TypeScript functions with no React and no DOM access. They take input and return output, which makes them fast to test exhaustively.
- **The component** wires `lib/` functions to shared UI components. It contains as little logic as possible.

Tools may import from `@/components`, `@/hooks`, `@/lib` and `@/config`. They must **not** import from other tools. If two tools need the same code, move it to `src/lib` (or `src/components/ui` for UI) in a separate pull request.

## Shared building blocks

| Need                            | Use                                                      |
| ------------------------------- | -------------------------------------------------------- |
| Code input or output            | `CodeTextArea` inside a `Panel` with a `PanelHeader`     |
| Primary or secondary actions    | `Button` (`primary`, `secondary`, `ghost`; `sm` or `md`) |
| Icon-only actions               | `IconButton` (requires a `label`)                        |
| Choosing one of a few options   | `SegmentedControl` (keyboard accessible radio group)     |
| Choosing from a longer list     | `Select`                                                 |
| Copy to clipboard with feedback | `useCopyToClipboard`                                     |
| Remembering a preference        | `usePersistentState` with a validator from `oneOf()`     |
| Showing byte sizes              | `formatBytes`, `byteLength`                              |

## Routing

DevBox needs only flat routes, so `src/lib/router.ts` implements a minimal router with the History API and `useSyncExternalStore`, and `src/lib/Link.tsx` provides a `Link` component that keeps normal link behavior (open in new tab, copy address). Netlify serves `index.html` for every path, configured in `netlify.toml`.

## Theming

Design tokens are CSS custom properties defined in `src/index.css` for light (`:root`) and dark (`.dark`) themes, exposed to Tailwind with `@theme inline`. Components use semantic classes such as `bg-panel`, `text-muted` and `border-line`, never raw colors, so both themes work automatically.

The theme preference (light, dark or system) is stored in `localStorage`. `public/theme-init.js` applies it before React loads to avoid a flash of the wrong theme; it is a separate file so the Content Security Policy can forbid inline scripts.

## Privacy and data handling

- Tool input lives only in React state. It disappears when the tab is closed.
- `src/lib/storage.ts` is the only place that touches `localStorage`, and only for preferences. A component test checks that JSON input is never written to storage.
- The production CSP (`netlify.toml`) uses `connect-src 'self'`, so even a bug or a malicious dependency cannot send data to another server from the deployed site.
- No fonts, images or scripts come from third-party domains.

## Testing

- **Vitest** runs in a `jsdom` environment; configuration is in `vite.config.ts` and `src/test/setup.ts`.
- **Unit tests** live next to the code they test (`*.test.ts`).
- **Component tests** use Testing Library and query by role and label, the way users and assistive technologies find elements.
- CI runs type checking, ESLint, Prettier, all tests and the production build on every pull request (`.github/workflows/ci.yml`).

## Decisions worth knowing

- **Custom JSON parser instead of `JSON.parse`.** `JSON.parse` rounds large numbers, normalizes `1.0` to `1`, drops duplicate keys and produces different error messages in each browser. A formatter must not change data, so DevBox parses into a lossless syntax tree. Nesting is limited to 1,000 levels to avoid exhausting the call stack.
- **No router or UI library.** The app's needs are small. Fewer dependencies mean fewer updates, a smaller bundle and less for contributors to learn.
- **Native `<dialog>` for the mobile drawer.** It provides focus trapping, Escape to close and an inert background without extra code.

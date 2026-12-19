# Design guidelines

DevBox should feel like one calm, precise product, no matter how many people build it. These guidelines describe the visual language used by the JSON Formatter so new tools match it.

## Principles

1. **The content is the interface.** Developers come to transform text. Give input and output the most space; keep controls compact.
2. **Quiet by default.** Use color to communicate state (error, warning, success, focus), not to decorate. No gradients, illustrations, decorative badges or marketing copy inside tools.
3. **Say exactly what happened.** Messages are specific and actionable: "Trailing comma before '}'. Remove the last comma." rather than "Invalid input".
4. **Predictable.** Similar controls are in similar places in every tool: options on the left of the toolbar, secondary actions on the right, copy in the output panel header, status below the panels.

## Layout

The JSON Formatter layout is the default for text-transforming tools:

```text
┌ Toolbar ──────────────────────────────────────────────────────────┐
│ [Option ▾] [Segmented|Control]                 [Sample] [Reset]   │
├ Input panel ──────────────────┐ ┌ Output panel ───────── [Copy] ──┤
│                               │ │                                 │
│                               │ │                                 │
└───────────────────────────────┘ └─────────────────────────────────┘
┌ Status ───────────────────────────────────────────────────────────┐
│ ✓ Valid · details                                                 │
└───────────────────────────────────────────────────────────────────┘
```

- Panels sit side by side from the `lg` breakpoint and stack on smaller screens.
- Use a `gap-3` rhythm between toolbar, panels and status.
- Do not add a page title or description inside the tool: `ToolPage` renders them from `tool.ts`.
- Tools that are not text transformations (for example a color picker) may use a different arrangement, but should still use panels, the same spacing and the same components.

## Color

Use the semantic tokens from `src/index.css`. Never use Tailwind palette colors such as `text-gray-500` or `bg-blue-600`: they will not adapt to the dark theme.

| Token                               | Use                                                  |
| ----------------------------------- | ---------------------------------------------------- |
| `bg-canvas`                         | Page background                                      |
| `bg-panel`                          | Panels, sidebar, inputs                              |
| `bg-subtle`                         | Hover states, code excerpts, segmented control track |
| `border-line`, `border-line-strong` | Borders; strong for controls and focus-within        |
| `text-fg`                           | Primary text                                         |
| `text-muted`                        | Secondary text, labels, metadata                     |
| `text-accent`, `bg-accent`          | Links and the single most important action, if any   |
| `text-danger`                       | Errors                                               |
| `text-warning`                      | Warnings that do not block the result                |
| `text-success`                      | Successful validation                                |

Most tools need no `primary` button at all, because results update as the user types.

## Typography

- System font stack for the interface (`font-sans`), monospace stack for code (`font-mono`). No web fonts: they would require a network request.
- Sizes: `text-xl` for the tool title (handled by `ToolPage`), `text-sm` for interface text, `text-xs` for metadata, `text-[13px]` for code.
- Use `tabular-nums` for changing numbers such as sizes and counts so they do not jitter.
- Sentence case everywhere: "Open file", not "Open File".

## Components

Always prefer the shared components in `src/components/ui`:

- **Button**: `secondary` (default) for most actions, `ghost` for low-emphasis actions in toolbars and panel headers, `primary` sparingly. Pair text with an icon only when the icon adds recognition (copy, reset, file).
- **IconButton**: icon-only actions; the `label` prop is required and becomes the tooltip and accessible name.
- **SegmentedControl**: two to four mutually exclusive options, such as Format/Minify or Encode/Decode.
- **Select**: longer option lists or options that rarely change, such as indentation.
- **Panel / PanelHeader**: every input or output area. Put a short meta line (size, line count) in the header and panel-specific actions on the right.
- **CodeTextArea**: any code input or output. It disables spellcheck and autocorrect.

If you need a component that does not exist, propose it in a separate pull request so it can be designed for reuse.

## Icons

Icons live in `src/components/icons.tsx`: 24px grid, 1.75px stroke, round caps, `currentColor`. Add new icons there in the same style. Icons are decorative (`aria-hidden`) unless they are the only content of a control, in which case the control needs a label.

## Writing

- Labels are nouns or short verb phrases: "Indentation", "Open file", "Copy".
- Status messages start with the outcome: "Valid JSON", "Invalid JSON at line 3, column 14: ...".
- Error messages explain what is wrong and, when possible, how to fix it.
- Empty states tell the user what to do next: "Paste JSON above to validate it."
- No exclamation marks, jokes or filler.

## Interaction and accessibility

- Results update as the user types when processing is fast. Use `useDeferredValue` for potentially large input.
- Empty input is a neutral state, never an error.
- Every action is reachable with Tab and operable with Enter or Space; groups of options use arrow keys.
- Focus is always visible (a global `:focus-visible` outline is provided; do not remove it).
- Announce results with `role="status"` and errors with clear text, not color alone.
- Respect reduced motion (handled globally). Avoid animation beyond subtle color transitions.
- Check color contrast in both themes. Text must meet WCAG AA (4.5:1 for normal text).

## Before you submit

Check your tool:

- [ ] in light and dark themes;
- [ ] at 375px wide (phone) and on a wide desktop window;
- [ ] using only the keyboard;
- [ ] with empty, typical, invalid and very large input.

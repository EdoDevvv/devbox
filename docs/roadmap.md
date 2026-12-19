# Roadmap

These are ideas for future tools. They are **proposals, not commitments**: none of them is implemented yet, priorities may change, and contributors are encouraged to suggest alternatives that would be more useful.

## How to pick something up

1. Check the [issues](../../../issues) to see whether someone is already working on the tool.
2. If not, open an issue with the feature request form and say you would like to build it.
3. Follow [creating-a-tool.md](creating-a-tool.md).

When a tool is merged, move it to the "Available" section below.

## Available

| Tool           | Category                |
| -------------- | ----------------------- |
| JSON Formatter | Formatters & Validators |

## Proposed tools

Every proposed tool must run entirely in the browser. Notes describe things a good implementation should consider.

| #   | Tool                       | Category                | Notes                                                                                                      |
| --- | -------------------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------- |
| 1   | UUID Generator             | Generators              | v4 and v7 with `crypto.randomUUID()` / `crypto.getRandomValues()`; bulk generation; never `Math.random()`. |
| 2   | Base64 Encoder & Decoder   | Encoders & Decoders     | Correct UTF-8 handling (not plain `btoa`), URL-safe variant, clear errors for invalid input.               |
| 3   | Color Converter            | Web & Design            | HEX, RGB, HSL, OKLCH; alpha channel; live preview swatch.                                                  |
| 4   | QR Code Generator          | Generators              | Needs an encoder; discuss a small, MIT-compatible dependency or an in-repo implementation first.           |
| 5   | Regex Tester               | Text                    | Highlight matches and groups, flags, protect against catastrophic backtracking freezing the tab.           |
| 6   | CSV/JSON Converter         | Converters              | RFC 4180 quoting, delimiter detection, headers, large files.                                               |
| 7   | URL Encoder & Decoder      | Encoders & Decoders     | Component vs full URL encoding; query string breakdown.                                                    |
| 8   | Markdown Preview           | Text                    | Must sanitize rendered HTML; discuss the parser and sanitizer in an issue first.                           |
| 9   | Timestamp Converter        | Converters              | Unix seconds/milliseconds, ISO 8601, local and UTC, relative time.                                         |
| 10  | CSS Gradient Generator     | Web & Design            | Linear, radial and conic; copyable CSS; accessible color stop editing.                                     |
| 11  | Color Contrast Checker     | Web & Design            | WCAG 2.2 AA/AAA ratios; could share color parsing with the Color Converter via `src/lib`.                  |
| 12  | CSS Unit Converter         | Web & Design            | px, rem, em, %, vw/vh with configurable base font size and viewport.                                       |
| 13  | HTML Formatter             | Formatters & Validators | Preserve `<pre>` and inline content; never render the input.                                               |
| 14  | XML Formatter              | Formatters & Validators | `DOMParser` for validation, line/column errors like the JSON Formatter.                                    |
| 15  | Text Diff Checker          | Text                    | Line and word diff, side-by-side and unified views, large input performance.                               |
| 16  | Case Converter             | Text                    | camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, Title Case; Unicode aware.                   |
| 17  | Hash Generator             | Encoders & Decoders     | SHA-1/256/384/512 via Web Crypto; files as well as text; MD5 only with a clear "not secure" note.          |
| 18  | Number Base Converter      | Converters              | Binary, octal, decimal, hex; `BigInt` for large values; two's complement option.                           |
| 19  | Lorem Ipsum Generator      | Generators              | Words, sentences, paragraphs; deterministic option for tests.                                              |
| 20  | Text and Character Counter | Text                    | Characters vs grapheme clusters (`Intl.Segmenter`), words, lines, bytes.                                   |

## Ideas beyond the list

Suggestions are welcome. Good candidates are utilities developers use often, that fit in one screen and that do not need a server. Some examples to spark ideas: JWT decoder, cron expression explainer, SQL formatter, YAML validator, HTTP status code reference.

## Platform improvements

Improvements to the shared application are also welcome, each as its own pull request:

- Offline support through a service worker.
- Keyboard shortcut reference.
- Drag-and-drop of files onto input panels as a shared component.
- End-to-end browser tests.

# DevBox

[![CI](https://github.com/EdoDevvv/devbox/actions/workflows/ci.yml/badge.svg)](https://github.com/EdoDevvv/devbox/actions/workflows/ci.yml)
[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/EdoDevvv/devbox?quickstart=1)

DevBox is a free, open-source collection of developer utilities that run entirely in your browser. There is no backend, no account and no tracking: whatever you paste into a tool is processed on your device and never uploaded.

The project starts with one carefully built tool and is designed to grow through community contributions. Each tool is a self-contained module, so adding one does not require touching the rest of the application.

## Tools

| Tool               | What it does                                                                                                           |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| **JSON Formatter** | Formats, minifies and validates JSON. Reports the exact line and column of syntax errors and explains how to fix them. |

Ideas for future tools are listed in the [roadmap](docs/roadmap.md). They are suggestions, not promises: contributors are welcome to propose others.

### JSON Formatter highlights

- **Lossless.** Numbers and strings are written exactly as you typed them. `12345678901234567890` stays `12345678901234567890` and `"caf\u00e9"` keeps its escape, unlike tools that round-trip through `JSON.parse`.
- **Helpful errors.** Common mistakes get specific messages: trailing commas, single quotes, unquoted keys, comments, `NaN`, Python's `None` and `True`, curly quotes pasted from documents, invisible non-breaking spaces, and more. "Go to error" puts your cursor on the problem.
- **Plain text to JSON.** Text that is not JSON becomes a JSON object: each line is a key, and text after `:` or `=` is its value, with numbers, `true`, `false` and `null` keeping their type. `ciao` becomes `{ "ciao": "" }`; `name: Mario` becomes `{ "name": "Mario" }`. Input that starts like JSON (`{`, `[`, `"`, a number) but is malformed is reported as an error instead.
- **Duplicate key warnings.** Keys that appear twice in the same object are flagged, because most parsers silently keep only the last value.
- **Configurable output.** Indent with 2 spaces, 4 spaces or tabs, or minify. Your choice is remembered; your input is not.
- **Local files.** Open a `.json` file from your computer. It is read by the browser and never uploaded.

## Privacy

- All processing happens in your browser tab. The production site's Content Security Policy (`connect-src 'self'`) blocks requests to other servers.
- No analytics, cookies, fonts or scripts are loaded from third parties.
- Only preferences such as the theme or indentation are saved, in your browser's local storage. Tool input is never stored.

## Getting started

### In your browser

Click **Open in GitHub Codespaces** above. You get a cloud development environment with Node.js, GitHub CLI, all dependencies and GitHub Copilot already installed. Run `npm run dev` in the terminal and the app opens in a preview tab. See [Contribute from your browser](CONTRIBUTING.md#contribute-from-your-browser-no-installation) for the full workflow.

### On your computer

You need [Node.js](https://nodejs.org/) 22.12 or newer (the version in `.nvmrc` is used in CI) and npm.

```bash
git clone https://github.com/EdoDevvv/devbox.git
cd devbox
npm install
npm run dev
```

Open <http://localhost:5173>.

### Scripts

| Command                    | Description                                                                      |
| -------------------------- | -------------------------------------------------------------------------------- |
| `npm run dev`              | Start the development server with hot reloading.                                 |
| `npm run build`            | Type check and build the production site into `dist/`.                           |
| `npm run preview`          | Serve the production build locally.                                              |
| `npm test`                 | Run the unit tests once.                                                         |
| `npm run test:watch`       | Run tests in watch mode while you work.                                          |
| `npm run typecheck`        | Check TypeScript types.                                                          |
| `npm run lint`             | Run ESLint.                                                                      |
| `npm run format`           | Format all files with Prettier.                                                  |
| `npm run check`            | Run everything CI runs: types, lint, formatting, tests, build.                   |
| `npm run new-tool -- <id>` | Create the files for a new tool. See [Creating a tool](docs/creating-a-tool.md). |

## Tech stack

React 19, TypeScript, Vite, Tailwind CSS 4, Vitest with Testing Library, ESLint and Prettier. There are no runtime dependencies besides React.

## Project structure

```text
src/
├── components/
│   ├── layout/        App shell, sidebar, tool page frame
│   └── ui/            Shared buttons, inputs, panels, segmented controls
├── config/            Site settings (name, repository URL)
├── hooks/             Theme, clipboard, persisted preferences
├── lib/               Router, storage and formatting helpers
├── pages/             Home and "not found" pages
└── tools/
    ├── registry.ts    Discovers every tool automatically
    ├── types.ts       The ToolDefinition contract
    └── json-formatter/   Reference implementation
        ├── tool.ts            Metadata and lazy loader
        ├── JsonFormatter.tsx  User interface
        └── lib/               Framework-free logic and tests
```

Read [docs/architecture.md](docs/architecture.md) for how the pieces fit together.

## Contributing

Contributions are welcome, including your first one. Start with [CONTRIBUTING.md](CONTRIBUTING.md); it walks through the whole process step by step, even if you have not used GitHub much before.

- [Creating a new tool](docs/creating-a-tool.md)
- [Architecture](docs/architecture.md)
- [Design guidelines](docs/design-guidelines.md)
- [Roadmap](docs/roadmap.md)
- [Deployment](docs/deployment.md)

Please follow our [Code of Conduct](CODE_OF_CONDUCT.md). To report a security issue, see [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)

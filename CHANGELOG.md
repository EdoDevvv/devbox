# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

When you open a pull request, add a short line under **Unreleased** describing your change from a user's point of view.

## [Unreleased]

### Added

- Dev container configuration for GitHub Codespaces, with GitHub CLI, automatic dependency installation, Vite port forwarding and GitHub Copilot extensions.
- Instructions for contributing entirely from the browser.
- CI workflow that builds the dev container and runs all checks inside it.

## [0.1.0] - Not yet released

Initial version.

### Added

- JSON Formatter: format with 2 spaces, 4 spaces or tabs; minify; validate.
- Lossless JSON parser that preserves number precision, string escapes, key order and duplicate keys.
- Plain-language syntax errors with line, column, source excerpt and "Go to error".
- Warnings for duplicate object keys.
- Plain text input is converted to a JSON object (`key: value` or `key = value` lines become properties).
- Open local `.json` files without uploading them.
- Application shell with sidebar navigation, tool search (`/` or `Ctrl+K`), light and dark themes, and a responsive mobile layout.
- Modular tool architecture with automatic discovery, metadata validation and lazy loading.
- `npm run new-tool` scaffolding script for contributors.
- Documentation: contribution guide, architecture, tool creation guide, design guidelines, roadmap and deployment.
- GitHub Actions workflow for type checking, linting, formatting, tests and production builds.
- Netlify configuration with a strict Content Security Policy.

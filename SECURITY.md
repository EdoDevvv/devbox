# Security Policy

## Supported versions

DevBox is a static website. Only the latest version on the `main` branch, and the site deployed from it, receives security fixes.

## Reporting a vulnerability

**Please do not report security vulnerabilities in public issues, discussions or pull requests.**

Report them privately through GitHub:

1. Open the repository's **Security** tab.
2. Click **Report a vulnerability**.
3. Describe the issue, how to reproduce it, and its possible impact.

Maintainers will acknowledge your report within 7 days, keep you informed of progress, and credit you in the release notes if you wish once a fix is published.

## What counts as a vulnerability

Because DevBox processes untrusted input that users paste or open, the most relevant issues are:

- Cross-site scripting (XSS) or any way for tool input to execute code.
- Any path by which user input is sent to a server, stored persistently, or exposed to other sites.
- Bypasses of the Content Security Policy defined in `netlify.toml`.
- Malicious or compromised dependencies.
- Input that freezes or crashes the browser tab in a way that a reasonable limit could prevent.

## Security principles for contributors

- Never render user input as HTML (`dangerouslySetInnerHTML`, `innerHTML`). If a tool must render HTML or Markdown, sanitize it and discuss the approach in an issue first.
- Never send user input over the network, and never store it in `localStorage`, `sessionStorage`, cookies or IndexedDB. Only preferences may be stored.
- Do not load scripts, styles or fonts from third-party domains.
- Do not use `eval`, `new Function` or similar dynamic code execution.
- Keep dependencies minimal and justify every new one.

# Contributing to DevBox

Thank you for your interest in DevBox. This guide explains how to contribute, step by step. It assumes no prior experience with open source or GitHub pull requests. If you get stuck at any point, open an issue or ask in your pull request: questions are welcome.

## Contents

1. [What we are looking for](#what-we-are-looking-for)
2. [Contribution standards](#contribution-standards)
3. [Before you start](#before-you-start)
4. [Contribute from your browser (no installation)](#contribute-from-your-browser-no-installation)
5. [Step-by-step: your first pull request](#step-by-step-your-first-pull-request)
6. [What happens during review](#what-happens-during-review)
7. [Coding guidelines](#coding-guidelines)
8. [Reporting bugs and suggesting ideas](#reporting-bugs-and-suggesting-ideas)

## What we are looking for

- **New tools** that developers use regularly and that can run entirely in the browser. See the [roadmap](docs/roadmap.md) for ideas, or propose your own.
- **Improvements to existing tools**: better error messages, edge cases, accessibility, performance.
- **Bug fixes**, with a test that would have caught the bug.
- **Documentation** that makes the project easier to use or contribute to.

Small fixes such as typos and broken links are welcome too.

## Contribution standards

DevBox is maintained by people reviewing in their spare time. To keep the project healthy and useful, every contribution must meet these standards:

1. **Meaningful.** The change should help users or contributors. We do not accept changes made mainly to appear in the contributor list, such as reformatting files, renaming variables without a reason, or splitting one change into many pull requests.
2. **Your own work.** You must have written the change yourself and have the right to submit it under the MIT License. Do not copy code from other projects unless its license is compatible and you credit it in the pull request.
3. **Understood.** You can explain every line of your change. AI coding assistants are allowed, but you are responsible for reviewing, testing and understanding everything you submit, and you must say in the pull request which tools you used and for what. Pull requests that look generated and unreviewed will be closed.
4. **Tested.** Logic changes come with unit tests that cover realistic inputs and edge cases. Bug fixes include a test that fails without the fix.
5. **Private.** User input never leaves the browser. No network requests with user data, no analytics, no external scripts or fonts, and no storing of tool input.
6. **Focused.** One tool or one fix per pull request. A new tool must not change other tools.
7. **Reviewed by a human.** Every pull request is reviewed and approved by a maintainer before merging. Automated checks are necessary but not sufficient.

## Before you start

### For anything larger than a small fix, open an issue first

If you want to build a new tool or make a significant change, [open an issue](../../issues/new/choose) or comment on an existing one to say you are working on it. This avoids two people building the same thing and lets maintainers give early feedback, for example on scope or naming.

### Install the tools you need

You can skip this if you work in GitHub Codespaces: see [Contribute from your browser](#contribute-from-your-browser-no-installation).

- **Git**: <https://git-scm.com/downloads>
- **Node.js 22.12 or newer** (includes npm): <https://nodejs.org/>. If you use a version manager such as nvm, run `nvm use` in the project folder to pick the version from `.nvmrc`.
- **A GitHub account**: <https://github.com/signup>

Check your setup:

```bash
git --version
node --version   # should print v22.12.0 or higher
npm --version
```

## Contribute from your browser (no installation)

You can do everything, from editing to opening a pull request, in your browser with [GitHub Codespaces](https://docs.github.com/en/codespaces). A codespace is a ready-to-use development environment in the cloud with the right Node.js version, GitHub CLI, all dependencies and the project's editor extensions already installed, including GitHub Copilot.

Codespaces and Copilot Free are free for personal GitHub accounts within monthly usage limits. Check the current limits in [GitHub's billing documentation](https://docs.github.com/en/billing/managing-billing-for-your-products/managing-billing-for-github-codespaces/about-billing-for-github-codespaces), and stop your codespace when you finish working so it does not use your allowance.

### 1. Fork and open a codespace

1. On the DevBox repository page, click **Fork**, then **Create fork**.
2. On **your fork**, click the green **Code** button, open the **Codespaces** tab and click **Create codespace on main**.

You can also use the **Open in GitHub Codespaces** button in the README. If you start from the original repository, GitHub will offer to create a fork for you the first time you push.

The first start takes a few minutes while dependencies are installed. When the terminal at the bottom is ready, the environment is set up.

### 2. Create a branch and start the app

In the terminal (menu **Terminal → New Terminal** if it is not open):

```bash
git checkout -b feat/my-change
npm run dev
```

The app opens in a preview tab inside the editor. You can also open the **Ports** tab and click the globe icon next to port 5173 to view it in a separate browser tab. The preview updates automatically when you save a file.

### 3. Use GitHub Copilot (optional)

1. If you have not already, enable [Copilot Free](https://github.com/settings/copilot) on your GitHub account.
2. In the codespace, open the **Chat** view (`Ctrl+Alt+I` on Windows and Linux, `Cmd+Ctrl+I` on macOS, or the Copilot icon in the title bar).
3. Choose **Agent** in the mode picker at the bottom of the chat to let Copilot edit files and run commands, or **Ask** to only get answers.

Before accepting Copilot's suggestions, read and test them. The [contribution standards](#contribution-standards) apply: you must understand everything you submit and mention in the pull request that you used Copilot.

### 4. Check, commit and open a pull request

```bash
npm run check
git add .
git commit -m "Describe your change"
git push -u origin feat/my-change
gh pr create --web
```

`gh pr create --web` opens the pull request form with your branch selected; fill in the template and submit. You can also commit from the **Source Control** panel (the branch icon in the left sidebar).

### 5. Stop the codespace

When you are done, open <https://github.com/codespaces>, click **...** next to your codespace and choose **Stop codespace**. Inactive codespaces also stop automatically after a period of inactivity. Delete codespaces you no longer need to free their storage.

## Step-by-step: your first pull request

These steps describe working on your own computer. If you use Codespaces, follow the section above instead.

### 1. Fork the repository

A fork is your own copy of the project on GitHub. On the DevBox repository page, click **Fork** in the top-right corner and then **Create fork**.

### 2. Clone your fork

Cloning downloads your fork to your computer. Replace `<your-username>` with your GitHub username:

```bash
git clone https://github.com/<your-username>/devbox.git
cd devbox
```

Connect your copy to the original project so you can get the latest changes later:

```bash
git remote add upstream https://github.com/EdoDevvv/devbox.git
```

### 3. Install dependencies and start the app

```bash
npm install
npm run dev
```

Open <http://localhost:5173>. The page reloads automatically when you save a file.

### 4. Create a branch

Never work directly on `main`. Create a branch with a short, descriptive name:

```bash
git checkout -b feat/base64-encoder
```

Common prefixes: `feat/` for new features or tools, `fix/` for bug fixes, `docs/` for documentation.

### 5. Make your change

- To build a new tool, follow [docs/creating-a-tool.md](docs/creating-a-tool.md). You can generate the starting files with `npm run new-tool -- your-tool-id`.
- Read [docs/architecture.md](docs/architecture.md) to understand how the code is organized.
- Follow [docs/design-guidelines.md](docs/design-guidelines.md) for anything visible.
- Add a line under **Unreleased** in [CHANGELOG.md](CHANGELOG.md).

### 6. Run the checks

Before committing, run the same checks that run automatically on every pull request:

```bash
npm run check
```

This runs type checking, linting, formatting checks, tests and the production build. If formatting fails, run `npm run format` to fix it automatically. Fix any other errors before continuing.

Also try your change in the browser: in both light and dark themes, on a narrow window, and using only the keyboard (Tab, Shift+Tab, Enter, arrow keys).

### 7. Commit your change

A commit is a saved snapshot of your work. Write a message that says what the change does:

```bash
git add .
git commit -m "Add Base64 encoder and decoder"
```

Good messages are short and written in the imperative: "Fix error position for CRLF input", not "fixed stuff".

### 8. Push to your fork

```bash
git push -u origin feat/base64-encoder
```

### 9. Open a pull request

Go to your fork on GitHub. You will see a banner suggesting to open a pull request for your branch: click **Compare & pull request**. Fill in the template, including how you tested the change and whether you used AI tools, then click **Create pull request**.

GitHub Actions will run the checks automatically. A green check mark means they passed. If something fails, click **Details** to see the log, fix the problem locally, commit and push again: the pull request updates automatically.

### 10. Keep your branch up to date (if needed)

If `main` changes while your pull request is open, a maintainer may ask you to update your branch:

```bash
git fetch upstream
git rebase upstream/main
git push --force-with-lease
```

If this feels intimidating, ask in the pull request and someone will help.

## What happens during review

1. A maintainer reads your code, tries it locally and may leave comments or suggestions.
2. Reply to each comment, push follow-up commits, and say when you are ready for another look. It is fine to disagree politely and explain your reasoning.
3. Once the change is approved and the checks pass, a maintainer merges it. Thank you!

Reviews can take a few days. If you have not heard back after a week, leave a friendly comment on the pull request.

## Coding guidelines

- **TypeScript** in strict mode. Avoid `any`; describe data with types.
- **Separate logic from UI.** Put a tool's logic in plain TypeScript functions in its `lib/` folder, with no React imports. This makes it easy to test.
- **Use shared components** from `src/components/ui` for buttons, inputs and panels so every tool looks and behaves the same. If you need a new shared component, propose it in a separate pull request.
- **No new runtime dependencies** without discussing them in an issue first. Many tools can be built with browser APIs alone. If a dependency is needed, it must be well maintained, MIT-compatible and small.
- **Accessibility.** Every input needs a visible label or an accessible name, every action must work with the keyboard, and status changes should be announced (see how the JSON Formatter uses `role="status"`).
- **Formatting** is handled by Prettier. Run `npm run format` rather than formatting by hand.

## Reporting bugs and suggesting ideas

- **Bugs:** use the [bug report form](../../issues/new?template=bug_report.yml). Do not paste private data; reduce your input to a minimal example.
- **Ideas and new tools:** use the [feature request form](../../issues/new?template=feature_request.yml).
- **Security issues:** do not open a public issue. Follow [SECURITY.md](SECURITY.md).

By participating in this project you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

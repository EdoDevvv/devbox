# Deployment

DevBox builds to a folder of static files (`dist/`). It can be hosted by any static host; the repository includes configuration for Netlify.

## Build locally

```bash
npm ci
npm run build
npm run preview   # serves dist/ at http://localhost:4173
```

## Netlify

`netlify.toml` already defines:

- the build command (`npm run build`) and publish directory (`dist`);
- the Node.js version used for the build;
- a rewrite so routes such as `/json-formatter` serve `index.html`;
- security headers, including a Content Security Policy that blocks requests to other origins;
- long-term caching for hashed assets in `/assets/`.

### Deploy from GitHub (recommended)

1. Push the repository to GitHub.
2. Sign in to [Netlify](https://app.netlify.com/) and choose **Add new site → Import an existing project**.
3. Pick GitHub and select the repository.
4. Netlify reads `netlify.toml`, so the build settings are filled in. Click **Deploy**.

Netlify then rebuilds the site on every push to `main` and creates a preview deployment for each pull request.

### Deploy from your computer

```bash
npm install --global netlify-cli
netlify login
netlify deploy --build          # preview deployment
netlify deploy --build --prod   # production deployment
```

### After the first deployment

- Set `repositoryUrl` in `src/config/site.ts` so the app links to the source code and contribution guide.
- Optionally add a custom domain under **Domain management** in Netlify.

## Other static hosts

Any host works if it:

1. runs `npm run build` (or you upload `dist/`), and
2. serves `index.html` for unknown paths (single-page app fallback).

For the same privacy guarantees, configure the security headers from `netlify.toml` on your host as well.

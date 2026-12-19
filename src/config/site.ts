/**
 * Project-wide settings. Update `repositoryUrl` after publishing the repository
 * so the app can link to the source code and the contribution guide.
 */
export const site = {
  name: 'DevBox',
  tagline: 'Developer utilities that run entirely in your browser.',
  /** Example: 'https://github.com/your-org/devbox'. Leave empty to hide repository links. */
  repositoryUrl: 'https://github.com/EdoDevvv/devbox' as string,
} as const;

export function repositoryLink(path = ''): string | null {
  if (!site.repositoryUrl) return null;
  return `${site.repositoryUrl.replace(/\/$/, '')}${path}`;
}

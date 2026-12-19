import { type KeyboardEvent, type RefObject, useMemo, useState } from 'react';
import { GitHubIcon, SearchIcon, ShieldIcon } from '@/components/icons';
import { Kbd } from '@/components/ui';
import { repositoryLink } from '@/config/site';
import type { ThemePreference } from '@/hooks/useTheme';
import { cn } from '@/lib/cn';
import { Link } from '@/lib/Link';
import { navigate } from '@/lib/router';
import { groupTools, tools } from '@/tools/registry';
import { searchTools } from '@/tools/search';
import { Logo } from './Logo';
import { ThemeSwitcher } from './ThemeSwitcher';

interface SidebarProps {
  currentPath: string;
  theme: ThemePreference;
  onThemeChange: (value: ThemePreference) => void;
  searchRef?: RefObject<HTMLInputElement | null>;
  /** Called after navigating, e.g. to close the mobile drawer. */
  onNavigate?: () => void;
  /** Hides the logo when the container already shows it. */
  showLogo?: boolean;
}

export function Sidebar({
  currentPath,
  theme,
  onThemeChange,
  searchRef,
  onNavigate,
  showLogo = true,
}: SidebarProps) {
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchTools(tools, query), [query]);
  const groups = useMemo(() => groupTools(results), [results]);
  const searching = query.trim().length > 0;
  const repo = repositoryLink();

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter' && results[0]) {
      event.preventDefault();
      navigate(`/${results[0].id}`);
      setQuery('');
      onNavigate?.();
    } else if (event.key === 'Escape' && query) {
      event.preventDefault();
      event.stopPropagation();
      setQuery('');
    }
  }

  return (
    <div className="flex h-full flex-col">
      {showLogo && (
        <div className="flex h-14 shrink-0 items-center px-4">
          <Logo onNavigate={onNavigate} />
        </div>
      )}

      <div className="px-3 pb-2">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted" />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search tools"
            aria-label="Search tools"
            aria-controls="tool-nav"
            autoComplete="off"
            spellCheck={false}
            className="h-8 w-full rounded-md border border-line bg-canvas pr-9 pl-8 text-sm text-fg placeholder:text-muted focus-visible:border-line-strong [&::-webkit-search-cancel-button]:hidden"
          />
          <Kbd className="pointer-events-none absolute top-1/2 right-1.5 -translate-y-1/2">/</Kbd>
        </div>
      </div>

      <nav id="tool-nav" aria-label="Tools" className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        {groups.map((group) => (
          <div key={group.id} className="mt-3">
            <h2 className="px-2 pb-1 text-xs font-medium text-muted">{group.label}</h2>
            <ul>
              {group.tools.map((tool) => {
                const active = currentPath === `/${tool.id}`;
                return (
                  <li key={tool.id}>
                    <Link
                      to={`/${tool.id}`}
                      onClick={() => {
                        setQuery('');
                        onNavigate?.();
                      }}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex h-8 items-center rounded-md px-2 text-sm transition-colors',
                        active
                          ? 'bg-subtle font-medium text-fg'
                          : 'text-muted hover:bg-subtle hover:text-fg',
                      )}
                    >
                      {tool.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        {searching && results.length === 0 && (
          <p className="px-2 pt-3 text-sm text-muted" role="status">
            No tools match “{query.trim()}”.
          </p>
        )}
      </nav>

      <div className="flex shrink-0 flex-col gap-3 border-t border-line p-3">
        <p className="flex items-start gap-2 px-1 text-xs leading-relaxed text-muted">
          <ShieldIcon className="mt-px shrink-0" />
          Runs locally. Your data never leaves this device.
        </p>
        <div className="flex items-center justify-between">
          <ThemeSwitcher value={theme} onChange={onThemeChange} />
          {repo && (
            <a
              href={repo}
              target="_blank"
              rel="noreferrer"
              aria-label="Source code on GitHub"
              title="Source code on GitHub"
              className="inline-flex size-8 items-center justify-center rounded-md text-muted hover:bg-subtle hover:text-fg"
            >
              <GitHubIcon />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

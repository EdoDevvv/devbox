import { type ReactNode, useEffect, useRef, useState } from 'react';
import { CloseIcon, MenuIcon } from '@/components/icons';
import { IconButton } from '@/components/ui';
import { useTheme } from '@/hooks/useTheme';
import { Logo } from './Logo';
import { Sidebar } from './Sidebar';

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}

export function AppShell({ path, children }: { path: string; children: ReactNode }) {
  const { preference, setPreference } = useTheme();
  const desktopSearchRef = useRef<HTMLInputElement>(null);
  const mobileSearchRef = useRef<HTMLInputElement>(null);
  const drawerRef = useRef<HTMLDialogElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // "/" or Ctrl/Cmd+K focuses tool search from anywhere.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const shortcut =
        (event.key === 'k' && (event.metaKey || event.ctrlKey)) ||
        (event.key === '/' && !isTypingTarget(event.target));
      if (!shortcut) return;
      event.preventDefault();
      const desktopVisible = desktopSearchRef.current?.offsetParent !== null;
      if (desktopVisible) {
        desktopSearchRef.current?.focus();
      } else {
        setDrawerOpen(true);
        requestAnimationFrame(() => mobileSearchRef.current?.focus());
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;
    if (drawerOpen && !dialog.open) dialog.showModal?.();
    if (!drawerOpen && dialog.open) dialog.close?.();
  }, [drawerOpen]);

  const sidebarProps = { currentPath: path, theme: preference, onThemeChange: setPreference };

  return (
    <div className="flex min-h-dvh">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-panel px-3 py-2 text-sm font-medium focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:ring-2 focus:ring-ring"
      >
        Skip to content
      </a>

      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 border-r border-line bg-panel md:block">
        <Sidebar {...sidebarProps} searchRef={desktopSearchRef} />
      </aside>

      <dialog
        ref={drawerRef}
        aria-label="Navigation"
        onClose={() => setDrawerOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setDrawerOpen(false);
        }}
        className="m-0 h-dvh max-h-none w-[min(18rem,85vw)] max-w-none border-r border-line bg-panel p-0 text-fg backdrop:bg-black/40 md:hidden"
      >
        <div className="flex h-14 items-center justify-between px-4">
          <Logo onNavigate={() => setDrawerOpen(false)} />
          <IconButton label="Close navigation" onClick={() => setDrawerOpen(false)}>
            <CloseIcon />
          </IconButton>
        </div>
        <div className="h-[calc(100%-3.5rem)]">
          {drawerOpen && (
            <Sidebar
              {...sidebarProps}
              showLogo={false}
              searchRef={mobileSearchRef}
              onNavigate={() => setDrawerOpen(false)}
            />
          )}
        </div>
      </dialog>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-14 items-center gap-2 border-b border-line bg-panel/90 px-3 backdrop-blur md:hidden">
          <IconButton
            label="Open navigation"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen(true)}
          >
            <MenuIcon />
          </IconButton>
          <Logo />
        </header>
        <main id="main" tabIndex={-1} className="flex min-w-0 flex-1 flex-col focus:outline-none">
          {children}
        </main>
      </div>
    </div>
  );
}

import { ArrowRightIcon, ShieldIcon } from '@/components/icons';
import { repositoryLink, site } from '@/config/site';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Link } from '@/lib/Link';
import { groupTools, tools } from '@/tools/registry';

export function HomePage() {
  useDocumentTitle();
  const contributing = repositoryLink('/blob/main/CONTRIBUTING.md');

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:py-16">
      <h1 className="text-2xl font-semibold tracking-tight text-fg">{site.name}</h1>
      <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted">
        Free, open-source developer utilities. Every tool runs entirely in your browser: nothing you
        paste is uploaded, logged or stored.
      </p>

      <div className="mt-10 flex flex-col gap-8">
        {groupTools(tools).map((group) => (
          <section key={group.id} aria-labelledby={`category-${group.id}`}>
            <h2 id={`category-${group.id}`} className="text-xs font-medium text-muted">
              {group.label}
            </h2>
            <ul className="mt-2 divide-y divide-line overflow-hidden rounded-lg border border-line bg-panel">
              {group.tools.map((tool) => (
                <li key={tool.id}>
                  <Link
                    to={`/${tool.id}`}
                    className="group flex items-center gap-4 px-4 py-3 transition-colors hover:bg-subtle focus-visible:-outline-offset-2"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-fg">{tool.name}</span>
                      <span className="mt-0.5 block text-sm text-muted">{tool.description}</span>
                    </span>
                    <ArrowRightIcon className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-fg" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section className="mt-12 grid gap-6 border-t border-line pt-8 text-sm sm:grid-cols-2">
        <div>
          <h2 className="flex items-center gap-2 font-medium text-fg">
            <ShieldIcon className="text-muted" />
            Private by design
          </h2>
          <p className="mt-1.5 leading-relaxed text-muted">
            No accounts, cookies, analytics or server-side processing. Your input is processed in
            this tab and discarded when you close it.
          </p>
        </div>
        <div>
          <h2 className="font-medium text-fg">Built by contributors</h2>
          <p className="mt-1.5 leading-relaxed text-muted">
            Each tool is a self-contained module. Have an idea for a useful utility?{' '}
            {contributing ? (
              <a href={contributing} className="text-accent underline-offset-2 hover:underline">
                Read the contribution guide
              </a>
            ) : (
              'See CONTRIBUTING.md in the repository'
            )}
            .
          </p>
        </div>
      </section>
    </div>
  );
}

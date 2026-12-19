import { site } from '@/config/site';
import { Link } from '@/lib/Link';

export function Logo({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link
      to="/"
      onClick={onNavigate}
      className="inline-flex items-center gap-2 rounded-md text-[15px] font-semibold tracking-tight text-fg"
    >
      <svg viewBox="0 0 32 32" className="size-6" aria-hidden="true">
        <rect width="32" height="32" rx="7" className="fill-fg" />
        <path
          d="M12.5 9.5c-2 0-2.75 1-2.75 2.75v1.5c0 1.25-.75 2.25-2 2.25 1.25 0 2 1 2 2.25v1.5c0 1.75.75 2.75 2.75 2.75M19.5 9.5c2 0 2.75 1 2.75 2.75v1.5c0 1.25.75 2.25 2 2.25-1.25 0-2 1-2 2.25v1.5c0 1.75-.75 2.75-2.75 2.75"
          className="stroke-canvas"
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {site.name}
    </Link>
  );
}

import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Link } from '@/lib/Link';

export function NotFoundPage() {
  useDocumentTitle('Page not found');
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-xl font-semibold tracking-tight text-fg">Page not found</h1>
      <p className="mt-2 text-sm text-muted">
        This tool does not exist, or its address has changed.
      </p>
      <Link to="/" className="mt-6 inline-block text-sm font-medium text-accent hover:underline">
        Browse all tools
      </Link>
    </div>
  );
}

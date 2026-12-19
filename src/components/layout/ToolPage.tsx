import { Suspense } from 'react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { getCategoryLabel } from '@/tools/categories';
import { toolComponents } from '@/tools/registry';
import type { ToolDefinition } from '@/tools/types';
import { ErrorBoundary } from './ErrorBoundary';

/** Shared frame for every tool: heading, description and the tool's UI. */
export function ToolPage({ tool }: { tool: ToolDefinition }) {
  useDocumentTitle(tool.name);
  const Tool = toolComponents[tool.id];

  return (
    <div className="flex w-full flex-1 flex-col px-4 py-6 sm:px-6 lg:h-dvh lg:px-8">
      <header className="mb-5 shrink-0">
        <p className="text-xs font-medium text-muted">{getCategoryLabel(tool.category)}</p>
        <h1 className="mt-1 text-xl font-semibold tracking-tight text-fg">{tool.name}</h1>
        <p className="mt-1 text-sm text-muted">{tool.description}</p>
      </header>
      <ErrorBoundary key={tool.id}>
        <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
          {Tool && <Tool />}
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}

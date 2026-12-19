import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** A bordered surface used to group a tool's input or output. */
export function Panel({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return (
    <section
      className={cn(
        'flex min-w-0 flex-col overflow-hidden rounded-lg border border-line bg-panel',
        'focus-within:border-line-strong',
        className,
      )}
      {...props}
    />
  );
}

interface PanelHeaderProps {
  title: ReactNode;
  /** id applied to the title so inputs can reference it with aria-labelledby. */
  titleId?: string;
  meta?: ReactNode;
  actions?: ReactNode;
}

export function PanelHeader({ title, titleId, meta, actions }: PanelHeaderProps) {
  return (
    <header className="flex h-10 shrink-0 items-center gap-3 border-b border-line pr-1.5 pl-4">
      <h2 id={titleId} className="text-[13px] font-medium text-fg">
        {title}
      </h2>
      {meta && <span className="truncate text-xs text-muted tabular-nums">{meta}</span>}
      {actions && <div className="ml-auto flex items-center gap-1">{actions}</div>}
    </header>
  );
}

import type { Ref, TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type CodeTextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  ref?: Ref<HTMLTextAreaElement>;
  invalid?: boolean;
};

/**
 * Monospace text area for code input and output.
 * Spellcheck and autocorrect are disabled because they corrupt code.
 */
export function CodeTextArea({ className, invalid, ref, ...props }: CodeTextAreaProps) {
  return (
    <textarea
      ref={ref}
      spellCheck={false}
      autoCapitalize="off"
      autoComplete="off"
      autoCorrect="off"
      aria-invalid={invalid || undefined}
      className={cn(
        'block w-full resize-none bg-transparent p-4 font-mono text-[13px] leading-5 [tab-size:2] text-fg',
        'placeholder:text-muted/70 focus-visible:outline-none',
        className,
      )}
      {...props}
    />
  );
}

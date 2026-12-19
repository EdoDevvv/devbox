import { type ChangeEvent, useDeferredValue, useMemo, useRef, useState } from 'react';
import {
  AlertIcon,
  CheckIcon,
  CopyIcon,
  FileIcon,
  ResetIcon,
  WarningIcon,
} from '@/components/icons';
import {
  Button,
  CodeTextArea,
  Panel,
  PanelHeader,
  SegmentedControl,
  Select,
  type SelectOption,
} from '@/components/ui';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import { usePersistentState } from '@/hooks/usePersistentState';
import { byteLength, formatBytes } from '@/lib/format-bytes';
import { oneOf } from '@/lib/storage';
import {
  FORMAT_MODES,
  type FormatMode,
  type FormatResult,
  formatJson,
  getErrorExcerpt,
  INDENT_OPTIONS,
  type IndentOption,
} from './lib/format';
import { SAMPLE_JSON } from './sample';

const MODE_OPTIONS = [
  { value: 'format', label: 'Format' },
  { value: 'minify', label: 'Minify' },
] as const satisfies readonly { value: FormatMode; label: string }[];

const INDENT_SELECT_OPTIONS: readonly SelectOption<IndentOption>[] = [
  { value: '2', label: '2 spaces' },
  { value: '4', label: '4 spaces' },
  { value: 'tab', label: 'Tabs' },
];

function countLines(text: string): number {
  if (!text) return 0;
  let lines = 1;
  for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) === 10) lines++;
  return lines;
}

function plural(count: number, word: string): string {
  return `${count.toLocaleString('en-US')} ${word}${count === 1 ? '' : 's'}`;
}

export default function JsonFormatter() {
  // User input lives only in memory. It is never stored or sent anywhere.
  const [input, setInput] = useState('');
  const [mode, setMode] = usePersistentState<FormatMode>(
    'json-formatter:mode',
    'format',
    oneOf(FORMAT_MODES),
  );
  const [indent, setIndent] = usePersistentState<IndentOption>(
    'json-formatter:indent',
    '2',
    oneOf(INDENT_OPTIONS),
  );

  // Keeps typing responsive for large documents: formatting runs at lower priority.
  const deferredInput = useDeferredValue(input);
  const result = useMemo(
    () => formatJson(deferredInput, { mode, indent }),
    [deferredInput, mode, indent],
  );
  const output = result.status === 'valid' || result.status === 'text' ? result.output : '';

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { status: copyStatus, copy } = useCopyToClipboard();
  const [fileError, setFileError] = useState<string | null>(null);

  function updateInput(value: string) {
    setInput(value);
    setFileError(null);
  }

  function reset() {
    updateInput('');
    inputRef.current?.focus();
  }

  function selectInInput(offset: number, line: number) {
    const element = inputRef.current;
    if (!element) return;
    element.focus();
    element.setSelectionRange(offset, Math.min(offset + 1, element.value.length));
    const lineHeight = Number.parseFloat(getComputedStyle(element).lineHeight) || 20;
    element.scrollTop = Math.max(0, (line - 4) * lineHeight);
  }

  async function openFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      // The file is read locally by the browser; it is not uploaded.
      updateInput(await file.text());
    } catch {
      setFileError(`Could not read "${file.name}".`);
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <SegmentedControl
          label="Output style"
          value={mode}
          options={MODE_OPTIONS}
          onChange={setMode}
        />
        <Select
          label="Indentation"
          value={indent}
          options={INDENT_SELECT_OPTIONS}
          onChange={setIndent}
          disabled={mode === 'minify'}
        />
        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" onClick={() => updateInput(SAMPLE_JSON)}>
            Sample
          </Button>
          <Button variant="ghost" icon={<FileIcon />} onClick={() => fileRef.current?.click()}>
            Open file
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json,text/plain"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={openFile}
          />
          <Button icon={<ResetIcon />} onClick={reset} disabled={!input}>
            Reset
          </Button>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 grid-rows-[minmax(16rem,1fr)_minmax(16rem,1fr)] gap-3 lg:grid-cols-2 lg:grid-rows-1">
        <Panel>
          <PanelHeader
            title="Input"
            titleId="json-input-label"
            meta={
              deferredInput &&
              `${plural(countLines(deferredInput), 'line')} · ${formatBytes(byteLength(deferredInput))}`
            }
          />
          <CodeTextArea
            ref={inputRef}
            aria-labelledby="json-input-label"
            aria-describedby="json-status"
            invalid={result.status === 'invalid'}
            value={input}
            onChange={(event) => updateInput(event.target.value)}
            placeholder={'Paste or type JSON, e.g. {"name": "DevBox"}'}
            wrap="off"
            className="flex-1"
          />
        </Panel>

        <Panel>
          <PanelHeader
            title="Output"
            titleId="json-output-label"
            meta={
              (result.status === 'valid' || result.status === 'text') &&
              `${plural(countLines(output), 'line')} · ${formatBytes(result.stats.outputBytes)}`
            }
            actions={
              <Button
                size="sm"
                variant="ghost"
                disabled={!output}
                onClick={() => copy(output)}
                icon={copyStatus === 'copied' ? <CheckIcon /> : <CopyIcon />}
              >
                {copyStatus === 'copied'
                  ? 'Copied'
                  : copyStatus === 'error'
                    ? 'Copy failed'
                    : 'Copy'}
              </Button>
            }
          />
          <CodeTextArea
            aria-labelledby="json-output-label"
            readOnly
            value={output}
            placeholder={
              result.status === 'invalid'
                ? 'Fix the error to see the output.'
                : 'Formatted JSON appears here.'
            }
            wrap="off"
            className="flex-1"
          />
        </Panel>
      </div>

      <StatusBar
        result={result}
        input={deferredInput}
        mode={mode}
        fileError={fileError}
        onJump={selectInInput}
      />
    </div>
  );
}

interface StatusBarProps {
  result: FormatResult;
  input: string;
  mode: FormatMode;
  fileError: string | null;
  onJump: (offset: number, line: number) => void;
}

function StatusBar({ result, input, mode, fileError, onJump }: StatusBarProps) {
  let content;

  if (fileError) {
    content = (
      <p className="flex items-center gap-2 text-danger">
        <AlertIcon className="shrink-0" />
        {fileError}
      </p>
    );
  } else if (result.status === 'empty') {
    content = (
      <p className="text-muted">
        Paste JSON above to validate it. Everything stays in your browser.
      </p>
    );
  } else if (result.status === 'invalid') {
    const { error } = result;
    const excerpt = getErrorExcerpt(input, error.line, error.column);
    content = (
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-start gap-x-3 gap-y-1">
          <p className="flex min-w-0 flex-1 items-start gap-2 text-danger">
            <AlertIcon className="mt-0.5 shrink-0" />
            <span>
              <span className="font-medium">
                Invalid JSON at line {error.line}, column {error.column}:
              </span>{' '}
              {error.message}
            </span>
          </p>
          <Button size="sm" onClick={() => onJump(error.offset, error.line)}>
            Go to error
          </Button>
        </div>
        <pre
          aria-hidden="true"
          className="overflow-x-auto rounded-md bg-subtle px-3 py-2 font-mono text-xs leading-5 text-fg"
        >
          {excerpt.text || ' '}
          {'\n'}
          <span className="text-danger">{' '.repeat(excerpt.caret)}^</span>
        </pre>
      </div>
    );
  } else if (result.status === 'text') {
    content = (
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="flex items-center gap-1.5 font-medium text-success">
          <CheckIcon className="shrink-0" />
          Converted to JSON
        </span>
        <span className="text-muted">
          The input is plain text: each line became a key, and text after “:” or “=” its value.
        </span>
      </p>
    );
  } else {
    const { stats, warnings } = result;
    content = (
      <div className="flex flex-col gap-1.5">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="flex items-center gap-1.5 font-medium text-success">
            <CheckIcon className="shrink-0" />
            Valid JSON
          </span>
          <span className="text-muted tabular-nums">
            {mode === 'minify' ? 'Minified' : 'Formatted'} {formatBytes(stats.inputBytes)} →{' '}
            {formatBytes(stats.outputBytes)}
          </span>
        </p>
        {warnings.length > 0 && (
          <ul className="flex flex-col gap-1">
            {warnings.slice(0, 5).map((warning) => (
              <li key={warning.offset} className="flex flex-wrap items-center gap-x-2 text-warning">
                <WarningIcon className="shrink-0" />
                <span>
                  Line {warning.line}, column {warning.column}: {warning.message}
                </span>
                <button
                  type="button"
                  className="text-xs font-medium text-fg underline underline-offset-2 hover:text-accent"
                  onClick={() => onJump(warning.offset, warning.line)}
                >
                  Show
                </button>
              </li>
            ))}
            {warnings.length > 5 && (
              <li className="text-muted">and {plural(warnings.length - 5, 'more warning')}.</li>
            )}
          </ul>
        )}
      </div>
    );
  }

  return (
    <div
      id="json-status"
      role="status"
      aria-live="polite"
      className="rounded-lg border border-line bg-panel px-4 py-3 text-sm"
    >
      {content}
    </div>
  );
}

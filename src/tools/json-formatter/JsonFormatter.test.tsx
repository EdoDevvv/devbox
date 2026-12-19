import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import JsonFormatter from './JsonFormatter';

function setup() {
  const user = userEvent.setup();
  render(<JsonFormatter />);
  const input = screen.getByRole('textbox', { name: 'Input' });
  const output = screen.getByRole('textbox', { name: 'Output' });
  // fireEvent avoids userEvent's special handling of "{" and "[" characters.
  const type = (value: string) => fireEvent.change(input, { target: { value } });
  return { user, input, output, type };
}

describe('JsonFormatter', () => {
  it('starts empty with guidance instead of an error', () => {
    setup();
    expect(screen.getByRole('status')).toHaveTextContent('Paste JSON above to validate it');
  });

  it('formats valid JSON with the selected indentation', async () => {
    const { user, output, type } = setup();
    type('{"a":1,"b":[true,null]}');
    expect(output).toHaveValue('{\n  "a": 1,\n  "b": [\n    true,\n    null\n  ]\n}');
    expect(screen.getByRole('status')).toHaveTextContent('Valid JSON');

    await user.selectOptions(screen.getByLabelText('Indentation'), '4');
    expect(output).toHaveValue('{\n    "a": 1,\n    "b": [\n        true,\n        null\n    ]\n}');
  });

  it('minifies and disables indentation while minifying', async () => {
    const { user, output, type } = setup();
    type('{\n  "a": 1\n}');
    await user.click(screen.getByRole('radio', { name: 'Minify' }));
    expect(output).toHaveValue('{"a":1}');
    expect(screen.getByLabelText('Indentation')).toBeDisabled();
  });

  it('remembers formatting preferences but never the input', async () => {
    const { user, type } = setup();
    type('{"secret":"value"}');
    await user.click(screen.getByRole('radio', { name: 'Minify' }));
    expect(window.localStorage.getItem('devbox:json-formatter:mode')).toBe('"minify"');
    const stored = Object.values({ ...window.localStorage }).join(' ');
    expect(stored).not.toContain('secret');
  });

  it('shows the error location and moves the cursor to it', async () => {
    const { user, input, output, type } = setup();
    type('{\n  "a": 1,\n}');
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Invalid JSON at line 2, column 9');
    expect(status).toHaveTextContent("Trailing comma before '}'");
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(output).toHaveValue('');

    await user.click(screen.getByRole('button', { name: 'Go to error' }));
    expect(input).toHaveFocus();
    expect((input as HTMLTextAreaElement).selectionStart).toBe(10);
  });

  it('converts plain text to a JSON object', () => {
    const { input, output, type } = setup();
    type('ciao\nname: Mario');
    expect(output).toHaveValue('{\n  "ciao": "",\n  "name": "Mario"\n}');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(screen.getByRole('status')).toHaveTextContent('Converted to JSON');
  });

  it('warns about duplicate keys', () => {
    const { type } = setup();
    type('{"a":1,"a":2}');
    expect(screen.getByRole('status')).toHaveTextContent('Duplicate key "a"');
  });

  it('copies the output to the clipboard', async () => {
    const { user, type } = setup();
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    type('[1,2]');
    await user.click(screen.getByRole('button', { name: 'Copy' }));
    expect(writeText).toHaveBeenCalledWith('[\n  1,\n  2\n]');
    expect(await screen.findByRole('button', { name: 'Copied' })).toBeInTheDocument();
  });

  it('reports clipboard failures', async () => {
    const { user, type } = setup();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));
    type('[1]');
    await user.click(screen.getByRole('button', { name: 'Copy' }));
    expect(await screen.findByRole('button', { name: 'Copy failed' })).toBeInTheDocument();
  });

  it('resets the input', async () => {
    const { user, input, output, type } = setup();
    const reset = screen.getByRole('button', { name: 'Reset' });
    expect(reset).toBeDisabled();
    type('{"a":1}');
    await user.click(reset);
    expect(input).toHaveValue('');
    expect(output).toHaveValue('');
    expect(input).toHaveFocus();
  });

  it('loads the sample document', async () => {
    const { user, output } = setup();
    await user.click(screen.getByRole('button', { name: 'Sample' }));
    await waitFor(() => expect(output).not.toHaveValue(''));
    expect((output as HTMLTextAreaElement).value).toContain('"id": 12345678901234567890');
  });

  it('reads a local file without uploading it', async () => {
    const { user, input } = setup();
    const fileInput = document.querySelector<HTMLInputElement>('input[type="file"]')!;
    const file = new File(['{"from":"file"}'], 'data.json', { type: 'application/json' });
    await user.upload(fileInput, file);
    await waitFor(() => expect(input).toHaveValue('{"from":"file"}'));
  });
});

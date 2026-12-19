import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from './App';

afterEach(() => window.history.pushState(null, '', '/'));

describe('App', () => {
  it('lists tools on the home page', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'DevBox' })).toBeInTheDocument();
    const main = screen.getByRole('main');
    expect(within(main).getByRole('link', { name: /JSON Formatter/ })).toHaveAttribute(
      'href',
      '/json-formatter',
    );
  });

  it('navigates to a tool and updates the document title', async () => {
    const user = userEvent.setup();
    render(<App />);
    const nav = screen.getByRole('navigation', { name: 'Tools' });
    await user.click(within(nav).getByRole('link', { name: 'JSON Formatter' }));
    expect(window.location.pathname).toBe('/json-formatter');
    expect(await screen.findByRole('textbox', { name: 'Input' })).toBeInTheDocument();
    expect(document.title).toBe('JSON Formatter · DevBox');
    expect(within(nav).getByRole('link', { name: 'JSON Formatter' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('shows a not found page for unknown routes', () => {
    window.history.pushState(null, '', '/missing-tool');
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });

  it('filters tools from the search box and opens the first match with Enter', async () => {
    const user = userEvent.setup();
    render(<App />);
    const search = screen.getByRole('searchbox', { name: 'Search tools' });
    await user.type(search, 'zzzz');
    expect(screen.getByText(/No tools match/)).toBeInTheDocument();
    await user.clear(search);
    await user.type(search, 'json{Enter}');
    expect(window.location.pathname).toBe('/json-formatter');
  });

  it('focuses search with the "/" shortcut', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.keyboard('/');
    // jsdom has no layout, so this exercises the mobile drawer path.
    await waitFor(() => expect(document.activeElement).toHaveAccessibleName('Search tools'));
  });
});

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { SpaceActions, type SpaceActionsProps } from './SpaceActions';

const LOBBY_PATH = '/space/%23public%3Adaiwascarlet.com/lobby/';
const SEARCH_PATH = '/space/%23public%3Adaiwascarlet.com/search/';

function renderActions(props: Partial<SpaceActionsProps> = {}) {
  return render(
    <MemoryRouter>
      <SpaceActions hideText={false} lobbyPath={LOBBY_PATH} searchPath={SEARCH_PATH} {...props} />
    </MemoryRouter>
  );
}

describe('Space actions row (1.2.0-42)', () => {
  it('renders Lobby and Message Search as one horizontal row of glow buttons, in order', () => {
    const { container } = renderActions();
    const row = container.querySelector('[data-part="space-actions"]');
    expect(row).toBeTruthy();
    expect(row?.getAttribute('role')).toBe('group');
    expect(row?.getAttribute('aria-label')).toBe('Space actions');
    const actions = [...(row?.querySelectorAll('[data-part="space-action"]') ?? [])];
    expect(actions.map((a) => a.getAttribute('aria-label'))).toEqual(['Lobby', 'Message Search']);
    expect(actions.map((a) => a.tagName)).toEqual(['A', 'A']);
    expect(actions.map((a) => a.textContent)).toEqual(['Lobby', 'Search']);
  });

  it('links Lobby and Message Search to the space routes', () => {
    renderActions();
    expect(screen.getByRole('link', { name: 'Lobby' })).toHaveAttribute('href', LOBBY_PATH);
    expect(screen.getByRole('link', { name: 'Message Search' })).toHaveAttribute(
      'href',
      SEARCH_PATH
    );
  });

  it('marks the selected action with aria-current="page" (the scarlet selected state)', () => {
    renderActions({ lobbySelected: true, searchSelected: true });
    expect(screen.getByRole('link', { name: 'Lobby' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Message Search' })).toHaveAttribute(
      'aria-current',
      'page'
    );
  });

  it('drops the labels and keeps the two-up row when the sidebar is collapsed', () => {
    const { container } = renderActions({ hideText: true });
    const row = container.querySelector('[data-part="space-actions"]');
    expect(row?.getAttribute('data-hide-text')).toBe('true');
    const actions = [...(row?.querySelectorAll('[data-part="space-action"]') ?? [])];
    expect(actions).toHaveLength(2);
    expect(actions.map((a) => a.textContent)).toEqual(['', '']);
  });

  it('Space.tsx renders the action row instead of the old vertical NavItem list', () => {
    const source = readFileSync(
      resolve(process.cwd(), 'src/app/pages/client/space/Space.tsx'),
      'utf8'
    );
    expect(source).toContain('<SpaceActions');
    expect(source).not.toMatch(/<NavItem\b/);
    expect(source).not.toMatch(/<NavItemContent\b/);
    expect(source).not.toMatch(/aria-selected=\{lobbySelected\}/);
    expect(source).not.toMatch(/aria-selected=\{searchSelected\}/);
    expect(source).not.toMatch(/>\s*Message Search\s*</);
  });
});

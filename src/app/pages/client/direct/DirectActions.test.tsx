import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { DirectActions, type DirectActionsProps } from './DirectActions';

const CREATE_PATH = '/direct/create/';
const SEARCH_PATH = '/home/search/';

function renderActions(props: Partial<DirectActionsProps> = {}) {
  return render(
    <MemoryRouter>
      <DirectActions
        hideText={false}
        createPath={CREATE_PATH}
        searchPath={SEARCH_PATH}
        {...props}
      />
    </MemoryRouter>
  );
}

describe('Direct Messages actions row (1.2.0-45)', () => {
  it('renders New Chat and Message Search as one horizontal row of glow buttons, in order', () => {
    const { container } = renderActions();
    const row = container.querySelector('[data-part="direct-actions"]');
    expect(row).toBeTruthy();
    expect(row?.getAttribute('role')).toBe('group');
    expect(row?.getAttribute('aria-label')).toBe('Direct message actions');
    const actions = [...(row?.querySelectorAll('[data-part="direct-action"]') ?? [])];
    expect(actions.map((a) => a.getAttribute('aria-label'))).toEqual([
      'New Chat',
      'Message Search',
    ]);
    expect(actions.map((a) => a.tagName)).toEqual(['A', 'A']);
    expect(actions.map((a) => a.textContent)).toEqual(['New Chat', 'Search']);
  });

  it('links New Chat to the DM create route and Message Search to message search', () => {
    renderActions();
    expect(screen.getByRole('link', { name: 'New Chat' })).toHaveAttribute('href', CREATE_PATH);
    expect(screen.getByRole('link', { name: 'Message Search' })).toHaveAttribute(
      'href',
      SEARCH_PATH
    );
  });

  it('marks New Chat with aria-current="page" while the create route is open', () => {
    renderActions({ createSelected: true });
    expect(screen.getByRole('link', { name: 'New Chat' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Message Search' })).not.toHaveAttribute(
      'aria-current'
    );
  });

  it('drops the labels and keeps the two-up row when the sidebar is collapsed', () => {
    const { container } = renderActions({ hideText: true });
    const row = container.querySelector('[data-part="direct-actions"]');
    expect(row?.getAttribute('data-hide-text')).toBe('true');
    const actions = [...(row?.querySelectorAll('[data-part="direct-action"]') ?? [])];
    expect(actions).toHaveLength(2);
    expect(actions.map((a) => a.textContent)).toEqual(['', '']);
  });

  it('the Direct screen renders the DM-only layout, not the old redirect-and-fold', () => {
    const source = readFileSync(
      resolve(process.cwd(), 'src/app/pages/client/direct/Direct.tsx'),
      'utf8'
    );
    expect(source).toContain('<DirectActions');
    expect(source).toContain('data-part="room-section"');
    expect(source).toContain('getDirectRoomPath');
    expect(source).toContain('getDirectForumPath');
    expect(source).toContain('<RoomNavItem');
    expect(source).toMatch(/<span>Direct<\/span>/);
    expect(source).not.toMatch(/directToHomeTarget/);
    expect(source).not.toMatch(/<Navigate\b/);
    expect(source).not.toMatch(/<NavItem\b/);
    expect(source).not.toMatch(/<NavItemContent\b/);
    expect(source).not.toMatch(/>\s*Chats\s*</);
  });
});

import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { getHomeEntryLinkPath, HomeActions, type HomeActionsProps } from './Home';

function renderActions(props: Partial<HomeActionsProps> = {}) {
  const handlers = {
    onCreateRoom: vi.fn<() => void>(),
    onJoin: vi.fn<() => void>(),
    onExplore: vi.fn<() => void>(),
  };
  const view = render(
    <MemoryRouter>
      <HomeActions hideText={false} {...handlers} {...props} />
    </MemoryRouter>
  );
  return { ...view, ...handlers };
}

describe('Home actions row (1.2.0-34)', () => {
  it('renders the four home actions as one horizontal row of glow buttons, in order', () => {
    const { container } = renderActions();
    const row = container.querySelector('[data-part="home-actions"]');
    expect(row).toBeTruthy();
    expect(row?.getAttribute('role')).toBe('group');
    const actions = [...(row?.querySelectorAll('[data-part="home-action"]') ?? [])];
    expect(actions.map((a) => a.getAttribute('aria-label'))).toEqual([
      'Create Room',
      'Join with Address',
      'Explore Spaces',
      'Message Search',
    ]);
    expect(actions.map((a) => a.tagName)).toEqual(['BUTTON', 'BUTTON', 'BUTTON', 'A']);
    expect(actions.map((a) => a.textContent)).toEqual(['Create', 'Join', 'Explore', 'Search']);
  });

  it('wires the three buttons to their handlers and the search tile to the home search route', () => {
    const { onCreateRoom, onJoin, onExplore } = renderActions();
    fireEvent.click(screen.getByRole('button', { name: 'Create Room' }));
    fireEvent.click(screen.getByRole('button', { name: 'Join with Address' }));
    fireEvent.click(screen.getByRole('button', { name: 'Explore Spaces' }));
    expect(onCreateRoom).toHaveBeenCalledTimes(1);
    expect(onJoin).toHaveBeenCalledTimes(1);
    expect(onExplore).toHaveBeenCalledTimes(1);

    const search = screen.getByRole('link', { name: 'Message Search' });
    expect(search).toHaveAttribute('href', '/home/search/');
  });

  it('marks the selected action (shallow Create route, search page)', () => {
    renderActions({ createRoomSelected: true, searchSelected: true });
    expect(screen.getByRole('button', { name: 'Create Room' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByRole('link', { name: 'Message Search' })).toHaveAttribute(
      'aria-current',
      'page'
    );
  });

  it('drops the labels and folds to a 2-column grid when the sidebar is collapsed', () => {
    const expanded = renderActions();
    const expandedRow = expanded.container.querySelector('[data-part="home-actions"]');
    expect(expandedRow?.getAttribute('data-hide-text')).toBe('false');
    expanded.unmount();

    const collapsed = renderActions({ hideText: true });
    const collapsedRow = collapsed.container.querySelector('[data-part="home-actions"]');
    expect(collapsedRow?.getAttribute('data-hide-text')).toBe('true');
    const actions = [...(collapsedRow?.querySelectorAll('[data-part="home-action"]') ?? [])];
    expect(actions).toHaveLength(4);
    expect(actions.map((a) => a.textContent)).toEqual(['', '', '', '']);
    // the collapsed grid class is added on top of the row class
    expect(collapsedRow?.className).not.toBe(expandedRow?.className);
  });
});

describe('Home list links (1.2.0-36)', () => {
  it('links every entry — rooms and DMs alike — to the Home room route, never /direct/', () => {
    expect(getHomeEntryLinkPath(false, '!abc:example.org')).toBe('/home/!abc%3Aexample.org');
    expect(getHomeEntryLinkPath(true, '!forum:example.org')).toBe(
      '/home/!forum%3Aexample.org/forum'
    );
    expect(getHomeEntryLinkPath(false, '!dm:example.org')).not.toMatch(/\/direct\//);
  });
});

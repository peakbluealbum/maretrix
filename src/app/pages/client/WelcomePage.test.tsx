import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createStore, Provider } from 'jotai';
import { beforeEach, describe, expect, it } from 'vitest';
import { defaultSettings, getSettings, settingsAtom, type Settings } from '$state/settings';
import changelogSource from '../../../../CHANGELOG.md?raw';
import { parseLatestRelease, type ChangelogBlock, type ChangelogInline } from './changelog';
import { WelcomePage } from './WelcomePage';

function inlineText(runs: ChangelogInline[]): string {
  return runs
    .map((run) => {
      switch (run.type) {
        case 'text':
        case 'code':
          return run.text;
        case 'strong':
        case 'emphasis':
        case 'link':
          return inlineText(run.children);
        default:
          return '';
      }
    })
    .join('');
}

/** Plain text of the first list item in a release section, or null when it has no list. */
function firstItemText(blocks: ChangelogBlock[]): string | null {
  for (const block of blocks) {
    if (block.type === 'list') {
      const first = block.items[0];
      if (first) return inlineText(first);
    }
  }
  return null;
}

/** The settings blob as persisted in localStorage. */
function persistedSettings(): Partial<Settings> {
  return JSON.parse(localStorage.getItem('settings') ?? '{}') as Partial<Settings>;
}

/** Render with its own jotai store so one test's toggle cannot leak into the next. */
function renderWelcome(settings: Settings = { ...defaultSettings }) {
  const store = createStore();
  store.set(settingsAtom, settings);
  return {
    store,
    ...render(
      <Provider store={store}>
        <WelcomePage />
      </Provider>
    ),
  };
}

describe('WelcomePage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders the release-notes block open by default between the title and the links', () => {
    const release = parseLatestRelease(changelogSource);
    expect(release).not.toBeNull();
    if (!release) return;
    const firstItem = firstItemText(release.blocks);
    expect(firstItem).toBeTruthy();
    if (!firstItem) return;

    const { container } = renderWelcome();
    const details = container.querySelector('details');
    expect(details).not.toBeNull();
    expect(details?.open).toBe(true);

    const summary = details?.querySelector('summary');
    expect(summary?.textContent).toBe(`Release notes — v${release.version}`);
    expect(details?.textContent).toContain(firstItem);

    const title = screen.getByText('Welcome to Maretrix');
    const sourceLink = screen.getByText('Source Code');
    expect(
      title.compareDocumentPosition(details as Node) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(
      (details as Node).compareDocumentPosition(sourceLink) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it('closes when the summary is clicked, persists it, and stays closed on the next load', async () => {
    const { container, unmount } = renderWelcome();
    const details = container.querySelector('details') as HTMLDetailsElement;
    expect(details.open).toBe(true);

    fireEvent.click(details.querySelector('summary') as HTMLElement);
    expect(details.open).toBe(false);
    await waitFor(() => {
      expect(persistedSettings().welcomeChangelogOpen).toBe(false);
    });
    expect(getSettings().welcomeChangelogOpen).toBe(false);

    // Next load: a fresh store bootstrapped from what was persisted renders it closed.
    unmount();
    const reloaded = renderWelcome(getSettings());
    const reloadedDetails = reloaded.container.querySelector('details') as HTMLDetailsElement;
    expect(reloadedDetails.open).toBe(false);
  });

  it('reopens when the summary is clicked and persists the open state', async () => {
    const { container } = renderWelcome({ ...defaultSettings, welcomeChangelogOpen: false });
    const details = container.querySelector('details') as HTMLDetailsElement;
    expect(details.open).toBe(false);

    fireEvent.click(details.querySelector('summary') as HTMLElement);
    expect(details.open).toBe(true);
    await waitFor(() => {
      expect(persistedSettings().welcomeChangelogOpen).toBe(true);
    });
  });

  it('shows the owner-set subtitle', () => {
    renderWelcome();
    expect(screen.getByText('An uncucked Matrix client')).toBeTruthy();
  });
});

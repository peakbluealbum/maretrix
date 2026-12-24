import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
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

describe('WelcomePage', () => {
  it('renders a collapsed release-notes block between the title and the links', () => {
    const release = parseLatestRelease(changelogSource);
    expect(release).not.toBeNull();
    if (!release) return;
    const firstItem = firstItemText(release.blocks);
    expect(firstItem).toBeTruthy();
    if (!firstItem) return;

    const { container } = render(<WelcomePage />);
    const details = container.querySelector('details');
    expect(details).not.toBeNull();
    expect(details?.open).toBe(false);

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

  it('expands when the summary is clicked', () => {
    const { container } = render(<WelcomePage />);
    const details = container.querySelector('details') as HTMLDetailsElement;
    expect(details.open).toBe(false);
    fireEvent.click(details.querySelector('summary') as HTMLElement);
    expect(details.open).toBe(true);
  });

  it('shows the owner-set subtitle', () => {
    render(<WelcomePage />);
    expect(screen.getByText('An uncucked Matrix client')).toBeTruthy();
  });
});

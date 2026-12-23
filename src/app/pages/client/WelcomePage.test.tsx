import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WelcomePage } from './WelcomePage';

describe('WelcomePage', () => {
  it('renders a collapsed release-notes block between the title and the links', () => {
    const { container } = render(<WelcomePage />);
    const details = container.querySelector('details');
    expect(details).not.toBeNull();
    expect(details?.open).toBe(false);

    const summary = details?.querySelector('summary');
    expect(summary?.textContent).toContain('Release notes — v');
    expect(details?.textContent).toContain('iOS');
    expect(details?.textContent).toContain('A channel that is mostly threads opens full.');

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

import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { UserQuickTools } from './UserQuickTools';

vi.mock('./UserMenuTab', () => ({ UserMenuTab: () => <span>user-menu</span> }));
vi.mock('./InboxTab', () => ({ InboxTab: () => <span>inbox</span> }));
vi.mock('./NavigateTab', () => ({ NavigateTab: () => <span>navigate</span> }));
vi.mock('./SettingsTab', () => ({ SettingsTab: () => <span>settings</span> }));

describe('UserQuickTools', () => {
  it('renders nothing in compact mode — the mobile bottom bar is folded into the sidebar rail (task 29)', () => {
    const { container } = render(<UserQuickTools compact />);
    expect(container).toBeEmptyDOMElement();
  });

  it('keeps the desktop quick-tools strip under the room list', () => {
    render(<UserQuickTools compact={false} width={322} />);
    expect(screen.getByText('user-menu')).toBeInTheDocument();
    expect(screen.getByText('inbox')).toBeInTheDocument();
    expect(screen.getByText('navigate')).toBeInTheDocument();
    expect(screen.getByText('settings')).toBeInTheDocument();
  });
});

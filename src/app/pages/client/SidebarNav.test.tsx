import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SidebarNav } from './SidebarNav';

const state = vi.hoisted(() => ({ screenSize: 'Mobile' }));

vi.mock('$hooks/useScreenSize', () => ({
  ScreenSize: { Desktop: 'Desktop', Tablet: 'Tablet', Mobile: 'Mobile' },
  useScreenSizeContext: () => state.screenSize,
}));

vi.mock('$state/settings', () => ({ settingsAtom: {} }));

vi.mock('$state/hooks/settings', () => ({
  useSetting: (_atom: unknown, key: string) => [
    key === 'roomSidebarWidth' ? 256 : false,
    vi.fn<() => void>(),
  ],
}));

vi.mock('$components/ResponsiveMenu', () => ({ ResponsiveMenu: () => null }));

vi.mock('$components/sidebar', () => ({
  Sidebar: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  SidebarContent: ({ scrollable, sticky }: { scrollable?: ReactNode; sticky?: ReactNode }) => (
    <div>
      <div>{scrollable}</div>
      <div>{sticky}</div>
    </div>
  ),
  SidebarStack: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
}));

vi.mock('./sidebar', () => ({
  HomeTab: () => <span>home</span>,
  DirectTab: () => <span>direct</span>,
  SpaceTabs: () => <span>spaces</span>,
  InboxTab: ({ rail }: { rail?: boolean }) => (
    <span data-testid="inbox" data-rail={rail ? 'true' : 'false'} />
  ),
}));
vi.mock('./sidebar/CreateTab', () => ({ CreateTab: () => <span>create</span> }));
vi.mock('./sidebar/MessageTab', () => ({
  MessageTab: ({ rail }: { rail?: boolean }) => (
    <span data-testid="messages" data-rail={rail ? 'true' : 'false'} />
  ),
}));
vi.mock('./sidebar/NavigateTab', () => ({
  NavigateTab: ({ rail }: { rail?: boolean }) => (
    <span data-testid="navigate" data-rail={rail ? 'true' : 'false'} />
  ),
}));
vi.mock('./sidebar/SettingsTab', () => ({ SettingsTab: () => <span data-testid="settings" /> }));
vi.mock('./sidebar/UserMenuTab', () => ({
  UserMenuTab: ({ rail }: { rail?: boolean }) => (
    <span data-testid="account" data-rail={rail ? 'true' : 'false'} />
  ),
}));

describe('SidebarNav mobile rail (task 29)', () => {
  it('folds Messages / Inbox / Navigate / Account into the rail on mobile, no separate Settings tab', () => {
    state.screenSize = 'Mobile';
    render(<SidebarNav />);

    expect(screen.getByTestId('messages')).toHaveAttribute('data-rail', 'true');
    expect(screen.getByTestId('inbox')).toHaveAttribute('data-rail', 'true');
    expect(screen.getByTestId('navigate')).toHaveAttribute('data-rail', 'true');
    expect(screen.getByTestId('account')).toHaveAttribute('data-rail', 'true');
    expect(screen.queryByTestId('settings')).not.toBeInTheDocument();
  });

  it('leaves the desktop rail unchanged: no mobile tabs, plain account tile', () => {
    state.screenSize = 'Desktop';
    render(<SidebarNav />);

    expect(screen.queryByTestId('messages')).not.toBeInTheDocument();
    expect(screen.queryByTestId('navigate')).not.toBeInTheDocument();
    expect(screen.getByTestId('account')).toHaveAttribute('data-rail', 'false');
  });
});

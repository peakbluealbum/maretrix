import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SidebarNav } from './SidebarNav';

const state = vi.hoisted(() => ({ screenSize: 'Mobile', oldSidebar: false }));

vi.mock('$hooks/useScreenSize', () => ({
  ScreenSize: { Desktop: 'Desktop', Tablet: 'Tablet', Mobile: 'Mobile' },
  useScreenSizeContext: () => state.screenSize,
}));

vi.mock('$state/settings', () => ({ settingsAtom: {} }));

vi.mock('$state/hooks/settings', () => ({
  useSetting: (_atom: unknown, key: string) => [
    key === 'roomSidebarWidth' ? 256 : key === 'oldSidebar' ? state.oldSidebar : false,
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
vi.mock('./sidebar/SettingsTab', () => ({
  SettingsTab: ({ rail }: { rail?: boolean }) => (
    <span data-testid="settings" data-rail={rail ? 'true' : 'false'} />
  ),
}));
vi.mock('./sidebar/UserMenuTab', () => ({
  UserMenuTab: ({ rail }: { rail?: boolean }) => (
    <span data-testid="account" data-rail={rail ? 'true' : 'false'} />
  ),
}));

describe('SidebarNav mobile rail (task 29, task 40)', () => {
  it('mirrors the desktop rail: Search / Inbox / Settings above the account tile, no extra Messages tile', () => {
    state.screenSize = 'Mobile';
    render(<SidebarNav />);

    const navigate = screen.getByTestId('navigate');
    const inbox = screen.getByTestId('inbox');
    const settings = screen.getByTestId('settings');
    const account = screen.getByTestId('account');

    expect(navigate).toHaveAttribute('data-rail', 'true');
    expect(inbox).toHaveAttribute('data-rail', 'true');
    expect(settings).toHaveAttribute('data-rail', 'true');
    expect(account).toHaveAttribute('data-rail', 'true');
    expect(screen.queryByTestId('messages')).not.toBeInTheDocument();

    // Settings sits above the account tile, as on desktop (task 40).
    expect(settings.compareDocumentPosition(account)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(navigate.compareDocumentPosition(inbox)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(inbox.compareDocumentPosition(settings)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('leaves the desktop rail unchanged: no mobile tabs, plain account tile', () => {
    state.screenSize = 'Desktop';
    state.oldSidebar = false;
    render(<SidebarNav />);

    expect(screen.queryByTestId('messages')).not.toBeInTheDocument();
    expect(screen.queryByTestId('navigate')).not.toBeInTheDocument();
    expect(screen.getByTestId('account')).toHaveAttribute('data-rail', 'false');
  });
});

describe('SidebarNav desktop rail (task 33)', () => {
  it('keeps the settings gear above the account tile when oldSidebar is on', () => {
    state.screenSize = 'Desktop';
    state.oldSidebar = true;
    render(<SidebarNav />);

    const settings = screen.getByTestId('settings');
    const account = screen.getByTestId('account');
    expect(settings.compareDocumentPosition(account)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('renders no rail settings tab when the sidebar is expanded (oldSidebar off)', () => {
    state.screenSize = 'Desktop';
    state.oldSidebar = false;
    render(<SidebarNav />);

    expect(screen.queryByTestId('settings')).not.toBeInTheDocument();
  });
});

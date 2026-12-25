import type { ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MessageTab } from './MessageTab';
import { InboxTab } from './InboxTab';
import { NavigateTab } from './NavigateTab';

const navigateMock = vi.hoisted(() => vi.fn<(to: string) => void>());
const openShallowRouteMock = vi.hoisted(() => vi.fn<(path: string) => void>());
const screenSize = vi.hoisted(() => ({ value: 'Mobile' }));

vi.mock('react-router', () => ({
  matchPath: () => null,
  useNavigate: () => navigateMock,
}));

vi.mock('jotai', () => ({ useAtomValue: () => undefined }));

vi.mock('$hooks/useScreenSize', () => ({
  ScreenSize: { Desktop: 'Desktop', Tablet: 'Tablet', Mobile: 'Mobile' },
  useScreenSizeContext: () => screenSize.value,
}));

vi.mock('$hooks/router/useRouteSelected', () => ({
  useNavigateSelected: () => false,
  useProfileSelected: () => false,
  useInboxSelected: () => false,
  useInboxBookmarksSelected: () => false,
  useInboxInvitesSelected: () => false,
  useInboxNotificationsSelected: () => false,
}));

vi.mock('$state/hooks/settings', () => ({
  useSetting: () => [false, vi.fn<() => void>()],
}));
vi.mock('$state/settings', () => ({ settingsAtom: {} }));
vi.mock('$state/room-list/roomList', () => ({ allRoomsAtom: {} }));
vi.mock('$state/room/roomToUnread', () => ({ roomToUnreadAtom: {} }));
vi.mock('$state/room/lastSpace', () => ({ lastVisitedSpaceIdAtom: {} }));
vi.mock('$state/hooks/unread', () => ({ useRoomsUnread: () => undefined }));
vi.mock('$state/hooks/navToActivePath', () => ({ useNavToActivePathAtom: () => ({}) }));
vi.mock('$hooks/useInviteCount', () => ({ useInviteCount: () => 0 }));
vi.mock('$hooks/useInboxNotificationCount', () => ({ useInboxNotificationCount: () => 0 }));
vi.mock('$components/unread-badge', () => ({ resolveUnreadBadgeMode: () => 'dot' }));
vi.mock('$components/icons/phosphor', () => ({
  getPhosphorIconSize: () => '1.5rem',
  Tray: () => null,
  EnvelopeSimple: () => null,
}));
vi.mock('$pages/pathUtils', () => ({
  getSpacePath: (id: string) => `/space/${id}`,
  getInboxPath: () => '/inbox/',
  getInboxInvitesPath: () => '/inbox/invites/',
  getInboxNotificationsPath: () => '/inbox/notifications/',
  joinPathComponent: (p: string) => p,
  getNavigatePath: () => '/navigate',
}));
vi.mock('$pages/client/useShallowRoute', () => ({
  useOpenShallowRoute: () => openShallowRouteMock,
}));

vi.mock('$components/sidebar', () => ({
  SidebarItem: ({ children, active }: { children?: ReactNode; active?: boolean }) => (
    <div data-testid="item" data-active={active ? 'true' : 'false'}>
      {children}
    </div>
  ),
  SidebarItemLeft: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  SidebarItemTooltip: ({ children }: { children: (ref: unknown) => ReactNode }) => (
    <>{children(undefined)}</>
  ),
  SidebarAvatar: ({ children, ...props }: { children?: ReactNode }) => (
    <button type="button" {...props}>
      {children}
    </button>
  ),
  SidebarUnreadBadge: () => null,
}));

describe('mobile rail tabs (task 29: bottom-bar tabs folded into the sidebar drawer)', () => {
  it('MessageTab rail: a touch tap on the tile navigates home', () => {
    render(<MessageTab rail />);
    const button = screen.getByRole('button');
    fireEvent.pointerDown(button, { pointerType: 'touch', pointerId: 1, isPrimary: true, button: 0 });
    fireEvent.pointerUp(button, { pointerType: 'touch', pointerId: 1, isPrimary: true, button: 0 });
    expect(navigateMock).toHaveBeenCalledWith('/home/');
  });

  it('InboxTab rail: a touch tap opens the inbox', () => {
    render(<InboxTab rail />);
    const button = screen.getByRole('button');
    fireEvent.pointerDown(button, { pointerType: 'touch', pointerId: 1, isPrimary: true, button: 0 });
    fireEvent.pointerUp(button, { pointerType: 'touch', pointerId: 1, isPrimary: true, button: 0 });
    expect(navigateMock).toHaveBeenCalledWith('/inbox/');
  });

  it('NavigateTab rail: a touch tap opens the navigate route', () => {
    render(<NavigateTab rail />);
    const button = screen.getByRole('button');
    fireEvent.pointerDown(button, { pointerType: 'touch', pointerId: 1, isPrimary: true, button: 0 });
    fireEvent.pointerUp(button, { pointerType: 'touch', pointerId: 1, isPrimary: true, button: 0 });
    expect(openShallowRouteMock).toHaveBeenCalledWith('/navigate');
  });
});

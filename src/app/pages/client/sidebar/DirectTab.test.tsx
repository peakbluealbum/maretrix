import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { DirectTab } from './DirectTab';

vi.mock('jotai', () => ({ useAtomValue: () => undefined }));

vi.mock('$state/hooks/roomList', () => ({ useDirects: () => [] }));
vi.mock('$state/mDirectList', () => ({ mDirectAtom: {} }));
vi.mock('$state/room-list/roomList', () => ({ allRoomsAtom: {} }));
vi.mock('$state/room/roomToUnread', () => ({ roomToUnreadAtom: {} }));
vi.mock('$state/hooks/unread', () => ({ useRoomsUnread: () => undefined }));

vi.mock('$hooks/useScreenSize', () => ({
  ScreenSize: { Desktop: 'Desktop', Tablet: 'Tablet', Mobile: 'Mobile' },
  useScreenSizeContext: () => 'Desktop',
}));
vi.mock('$state/hooks/navToActivePath', () => ({ useNavToActivePathAtom: () => ({}) }));
vi.mock('$hooks/useMatrixClient', () => ({ useMatrixClient: () => ({}) }));
vi.mock('$components/icons/phosphor', () => ({
  getPhosphorIconSize: () => '1.5rem',
  User: () => null,
}));
vi.mock('$styles/accent', () => ({ accentIconStyle: {} }));
vi.mock('$pages/client/direct/useDirectRooms', () => ({ useDirectRooms: () => [] }));
vi.mock('./useSidebarDirectRoomIds', () => ({ useSidebarDirectRoomIds: () => [] }));
vi.mock('$hooks/useMenuAnchor', () => ({
  useMenuAnchor: () => ({
    anchor: undefined,
    isPressing: false,
    close: vi.fn<() => void>(),
    openAt: vi.fn<(element: HTMLElement) => void>(),
    open: vi.fn<(element: HTMLElement) => void>(),
    consumeLongPressFired: () => false,
    triggerProps: {},
  }),
}));
vi.mock('$components/nav/NavMenu', () => ({ NavMenu: () => null }));
vi.mock('$components/sidebar', () => ({
  SidebarTab: ({ selected, tooltip }: { selected: boolean; tooltip: string }) => (
    <div data-testid="tab" data-selected={selected ? 'true' : 'false'} data-tooltip={tooltip} />
  ),
}));

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <DirectTab />
    </MemoryRouter>
  );

describe('Direct Messages rail tab active highlight (1.2.0-45)', () => {
  it('is highlighted on the DM-only screen (/direct/)', () => {
    renderAt('/direct/');
    expect(screen.getByTestId('tab')).toHaveAttribute('data-selected', 'true');
  });

  it('stays highlighted inside a DM (/direct/<room>/)', () => {
    renderAt('/direct/!abc:example.org/');
    expect(screen.getByTestId('tab')).toHaveAttribute('data-selected', 'true');
  });

  it('stays highlighted on the create-chat route (/direct/create/)', () => {
    renderAt('/direct/create/');
    expect(screen.getByTestId('tab')).toHaveAttribute('data-selected', 'true');
  });

  it('is highlighted at /direct without a trailing slash', () => {
    renderAt('/direct');
    expect(screen.getByTestId('tab')).toHaveAttribute('data-selected', 'true');
  });

  it('is not highlighted on Home — the two tabs are different screens', () => {
    renderAt('/home/');
    expect(screen.getByTestId('tab')).toHaveAttribute('data-selected', 'false');
  });
});

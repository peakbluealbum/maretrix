import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type * as JotaiModule from 'jotai';
import type { Room } from '$types/matrix-sdk';
import { CallBlock, PanelTitleBlock, PinnedBlock, StatusBlock } from './MembersDrawer';

const {
  pinnedIdsMock,
  callMembersMock,
  roomEventMock,
  startCallMock,
  joinedMock,
  callEmbedRoomMock,
  capabilitiesMock,
  mxMock,
} = vi.hoisted(() => ({
  pinnedIdsMock: vi.fn<() => string[]>(),
  callMembersMock: vi.fn<() => unknown[]>(),
  roomEventMock: vi.fn<(room: unknown, eventId: string) => unknown>(),
  startCallMock: vi.fn<(...args: unknown[]) => void>(),
  joinedMock: vi.fn<() => boolean>(),
  callEmbedRoomMock: vi.fn<() => { roomId: string } | undefined>(),
  capabilitiesMock: vi.fn<() => { canRenderCallButton: boolean; canStart: boolean }>(),
  mxMock: vi.fn<() => { baseUrl: string; getSyncState: () => string | null }>(),
}));

vi.mock('$hooks/useRoomPinnedEvents', () => ({
  useRoomPinnedEvents: () => pinnedIdsMock(),
}));

vi.mock('$hooks/useRoomEvent', () => ({
  useRoomEvent: (room: unknown, eventId: string) => roomEventMock(room, eventId),
}));

vi.mock('$hooks/useSyncState', () => ({
  useSyncState: () => {},
}));

vi.mock('$hooks/useMatrixClient', () => ({
  useMatrixClient: () => mxMock(),
}));

vi.mock('$hooks/useCall', () => ({
  useCallSession: () => undefined,
  useCallMembers: () => callMembersMock(),
}));

vi.mock('$hooks/useCallEmbed', () => ({
  useCallStart: () => startCallMock,
  useCallJoined: () => joinedMock(),
}));

vi.mock('$state/hooks/callPreferences', () => ({
  useCallPreferences: () => ({ microphone: true, video: false, sound: true }),
}));

vi.mock('$state/callEmbed', () => ({
  callEmbedAtom: { __mockAtom: 'callEmbed' },
}));

vi.mock('$features/call/useCallStartCapabilities', () => ({
  useCallStartCapabilities: () => capabilitiesMock(),
}));

vi.mock('jotai', async (importOriginal: () => Promise<typeof JotaiModule>) => {
  const actual = await importOriginal();
  return {
    ...actual,
    useAtomValue: () => callEmbedRoomMock(),
  };
});

const makeEvent = (id: string, sender: string, body: string, ts: number) => ({
  getId: () => id,
  getSender: () => sender,
  getContent: () => ({ body }),
  getTs: () => ts,
});

const makeRoom = (events: Record<string, ReturnType<typeof makeEvent>>) =>
  ({
    roomId: '!room:example.org',
    findEventById: (id: string) => events[id],
    getMember: (userId: string) => ({
      rawDisplayName: userId === '@kestrel:example.org' ? 'Kestrel' : userId,
    }),
  }) as unknown as Room;

const countText = () => document.querySelector("[data-part='count']")?.textContent;

const stubFetch = (impl: () => Promise<{ ok: boolean }>) => {
  const fetchMock = vi.fn<() => Promise<{ ok: boolean }>>(impl);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

describe('MembersDrawer always-on CALL / PINNED sections (1.2.0-26)', () => {
  beforeEach(() => {
    pinnedIdsMock.mockReset().mockReturnValue([]);
    callMembersMock.mockReset().mockReturnValue([]);
    roomEventMock
      .mockReset()
      .mockImplementation((room, eventId) =>
        (room as { findEventById: (id: string) => unknown }).findEventById(eventId)
      );
    startCallMock.mockReset();
    joinedMock.mockReset().mockReturnValue(false);
    callEmbedRoomMock.mockReset().mockReturnValue(undefined);
    capabilitiesMock.mockReset().mockReturnValue({ canRenderCallButton: true, canStart: true });
    mxMock
      .mockReset()
      .mockReturnValue({ baseUrl: 'https://matrix.example.org', getSyncState: () => 'SYNCING' });
  });

  it('renders the PINNED strip, count 0 and the empty state when the room has no pins', () => {
    render(<PinnedBlock room={makeRoom({})} />);

    expect(screen.getByText('Pinned')).toBeTruthy();
    expect(screen.getByText('No pinned messages')).toBeTruthy();
    expect(countText()).toBe('0');
    expect(document.querySelector("[data-part='pins']")?.getAttribute('data-empty')).toBe('true');
  });

  it('renders the pin rows and count when the room has pins', () => {
    pinnedIdsMock.mockReturnValue(['$p1']);
    render(
      <PinnedBlock
        room={makeRoom({
          $p1: makeEvent('$p1', '@kestrel:example.org', 'Pin body', 1000),
        })}
      />
    );

    expect(screen.getByText('Pinned')).toBeTruthy();
    expect(screen.getByText('Pin body')).toBeTruthy();
    expect(screen.queryByText('No pinned messages')).toBeNull();
    expect(countText()).toBe('1');
    expect(document.querySelector("[data-part='pins']")?.getAttribute('data-empty')).toBeNull();
    expect(document.querySelector("[data-part='pin-meta']")?.textContent).toContain('Kestrel');
  });

  it('renders the CALL strip, count 0 and the empty state when no call is live', () => {
    render(<CallBlock room={makeRoom({})} />);

    expect(screen.getByText('Call')).toBeTruthy();
    expect(screen.getByText('No active call')).toBeTruthy();
    expect(countText()).toBe('0');
    expect(document.querySelector("[data-part='call']")?.getAttribute('data-empty')).toBe('true');
  });

  it('renders the call status and count when members are in the call', () => {
    callMembersMock.mockReturnValue([{ membershipID: 'a' }, { membershipID: 'b' }]);
    render(<CallBlock room={makeRoom({})} />);

    expect(screen.getByText('Call')).toBeTruthy();
    expect(screen.getByText('2 in call')).toBeTruthy();
    expect(screen.queryByText('No active call')).toBeNull();
    expect(countText()).toBe('2');
    expect(document.querySelector("[data-part='call']")?.getAttribute('data-empty')).toBeNull();
  });

  it('renders the footer title block with build version and theme name', () => {
    render(<PanelTitleBlock />);

    expect(screen.getByText('Build')).toBeTruthy();
    expect(screen.getByText('Theme')).toBeTruthy();
    expect(screen.getByText('vtest')).toBeTruthy();
    expect(document.querySelector("[data-part='titleblock']")).toBeTruthy();
    expect(document.querySelectorAll("[data-part='titleblock-cell']").length).toBe(2);
  });
});

describe('MembersDrawer PINNED resolution (1.2.0-28)', () => {
  beforeEach(() => {
    pinnedIdsMock.mockReset().mockReturnValue([]);
    roomEventMock
      .mockReset()
      .mockImplementation((room, eventId) =>
        (room as { findEventById: (id: string) => unknown }).findEventById(eventId)
      );
  });

  it('shows a pinned message that is not in the loaded timeline (resolved via useRoomEvent)', () => {
    pinnedIdsMock.mockReturnValue(['$p2']);
    // Not in room.findEventById (empty room events) — useRoomEvent fetches it instead.
    roomEventMock.mockImplementation((_room, eventId) =>
      eventId === '$p2' ? makeEvent('$p2', '@kestrel:example.org', 'Fetched pin', 1000) : undefined
    );
    render(<PinnedBlock room={makeRoom({})} />);

    expect(screen.getByText('Fetched pin')).toBeTruthy();
    expect(screen.queryByText('No pinned messages')).toBeNull();
    expect(countText()).toBe('1');
  });

  it('caps the pinned rows at 3 while the count shows the full pin list', () => {
    pinnedIdsMock.mockReturnValue(['$p1', '$p2', '$p3', '$p4', '$p5']);
    roomEventMock.mockImplementation((_room, eventId) =>
      makeEvent(eventId, '@kestrel:example.org', `Body ${eventId}`, 1000)
    );
    render(<PinnedBlock room={makeRoom({})} />);

    expect(document.querySelectorAll("[data-part='pin']").length).toBe(3);
    expect(countText()).toBe('5');
  });

  it('shows a loading placeholder while a pinned event is unresolved and no empty state', () => {
    pinnedIdsMock.mockReturnValue(['$p9']);
    roomEventMock.mockReturnValue(undefined);
    render(<PinnedBlock room={makeRoom({})} />);

    expect(screen.getByText(/loading pinned message/i)).toBeTruthy();
    expect(screen.queryByText('No pinned messages')).toBeNull();
  });
});

describe('MembersDrawer CALL join action (1.2.0-28)', () => {
  beforeEach(() => {
    callMembersMock.mockReset().mockReturnValue([]);
    startCallMock.mockReset();
    joinedMock.mockReset().mockReturnValue(false);
    callEmbedRoomMock.mockReset().mockReturnValue(undefined);
    capabilitiesMock.mockReset().mockReturnValue({ canRenderCallButton: true, canStart: true });
  });

  it('shows JOIN when a call has members and joins with the header call action', () => {
    callMembersMock.mockReturnValue([{ membershipID: 'a' }]);
    const room = makeRoom({});
    render(<CallBlock room={room} />);

    const join = screen.getByRole('button', { name: /join/i });
    expect(join.hasAttribute('disabled')).toBe(false);

    fireEvent.click(join);
    expect(startCallMock).toHaveBeenCalledTimes(1);
    expect(startCallMock).toHaveBeenCalledWith(room, {
      microphone: true,
      video: false,
      sound: true,
    });
  });

  it('hides JOIN when already joined in this room', () => {
    callMembersMock.mockReturnValue([{ membershipID: 'a' }]);
    joinedMock.mockReturnValue(true);
    callEmbedRoomMock.mockReturnValue({ roomId: '!room:example.org' });
    render(<CallBlock room={makeRoom({})} />);

    expect(screen.queryByRole('button', { name: /join/i })).toBeNull();
  });

  it('disables JOIN while in another call', () => {
    callMembersMock.mockReturnValue([{ membershipID: 'a' }]);
    callEmbedRoomMock.mockReturnValue({ roomId: '!other:example.org' });
    render(<CallBlock room={makeRoom({})} />);

    const join = screen.getByRole('button', { name: /join/i });
    expect(join.hasAttribute('disabled')).toBe(true);
  });

  it('does not render JOIN when the call button cannot render on this platform', () => {
    callMembersMock.mockReturnValue([{ membershipID: 'a' }]);
    capabilitiesMock.mockReturnValue({ canRenderCallButton: false, canStart: false });
    render(<CallBlock room={makeRoom({})} />);

    expect(screen.getByText('1 in call')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /join/i })).toBeNull();
  });
});

describe('MembersDrawer STATUS block (1.2.0-28)', () => {
  beforeEach(() => {
    mxMock
      .mockReset()
      .mockReturnValue({ baseUrl: 'https://matrix.example.org', getSyncState: () => 'SYNCING' });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders the live sync state and measured homeserver latency', async () => {
    const fetchMock = stubFetch(() => Promise.resolve({ ok: true }));

    render(<StatusBlock />);

    expect(screen.getByText('Status')).toBeTruthy();
    expect(screen.getByText('Live')).toBeTruthy();

    await waitFor(() => expect(screen.getByText(/\d+ ms/)).toBeTruthy());
    expect(fetchMock).toHaveBeenCalledWith(
      'https://matrix.example.org/_matrix/client/versions',
      expect.objectContaining({ cache: 'no-store' })
    );
  });

  it('shows Unreachable when the homeserver probe fails', async () => {
    stubFetch(() => Promise.reject(new Error('offline')));

    render(<StatusBlock />);

    await waitFor(() => expect(screen.getByText('Unreachable')).toBeTruthy());
  });

  it('shows ERROR sync state as Error', () => {
    mxMock.mockReturnValue({ baseUrl: 'https://matrix.example.org', getSyncState: () => 'ERROR' });
    stubFetch(() => Promise.reject(new Error('offline')));

    render(<StatusBlock />);

    expect(screen.getByText('Error')).toBeTruthy();
  });
});

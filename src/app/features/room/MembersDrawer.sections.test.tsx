import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Room } from '$types/matrix-sdk';
import { CallBlock, PanelTitleBlock, PinnedBlock } from './MembersDrawer';

const { pinnedIdsMock, callMembersMock } = vi.hoisted(() => ({
  pinnedIdsMock: vi.fn<() => string[]>(),
  callMembersMock: vi.fn<() => unknown[]>(),
}));

vi.mock('$hooks/useRoomPinnedEvents', () => ({
  useRoomPinnedEvents: () => pinnedIdsMock(),
}));

vi.mock('$hooks/useCall', () => ({
  useCallSession: () => undefined,
  useCallMembers: () => callMembersMock(),
}));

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

describe('MembersDrawer always-on CALL / PINNED sections (1.2.0-26)', () => {
  beforeEach(() => {
    pinnedIdsMock.mockReset().mockReturnValue([]);
    callMembersMock.mockReset().mockReturnValue([]);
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

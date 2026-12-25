import { describe, expect, it } from 'vitest';
import { buildHomeListEntries } from './useHomeRooms';

describe('Home room list — Direct section entries (1.2.0-26, proof 06)', () => {
  const rooms = ['!r1:example.org', '!r2:example.org'];
  const directs = ['!d1:example.org', '!d2:example.org'];

  it('puts the room rows first, then the Direct header, then the DM rows', () => {
    expect(buildHomeListEntries(rooms, directs, true)).toEqual([
      { kind: 'room', roomId: '!r1:example.org' },
      { kind: 'room', roomId: '!r2:example.org' },
      { kind: 'direct-header' },
      { kind: 'direct', roomId: '!d1:example.org' },
      { kind: 'direct', roomId: '!d2:example.org' },
    ]);
  });

  it('adds no Direct header when there are no DMs', () => {
    expect(buildHomeListEntries(rooms, [], true)).toEqual([
      { kind: 'room', roomId: '!r1:example.org' },
      { kind: 'room', roomId: '!r2:example.org' },
    ]);
  });

  it('keeps the DM rows but skips the header when the list has no text (collapsed sidebar)', () => {
    expect(buildHomeListEntries(rooms, directs, false)).toEqual([
      { kind: 'room', roomId: '!r1:example.org' },
      { kind: 'room', roomId: '!r2:example.org' },
      { kind: 'direct', roomId: '!d1:example.org' },
      { kind: 'direct', roomId: '!d2:example.org' },
    ]);
  });

  it('lists DMs when there are no rooms (Home is not empty with only DMs)', () => {
    expect(buildHomeListEntries([], directs, true)).toEqual([
      { kind: 'direct-header' },
      { kind: 'direct', roomId: '!d1:example.org' },
      { kind: 'direct', roomId: '!d2:example.org' },
    ]);
  });
});

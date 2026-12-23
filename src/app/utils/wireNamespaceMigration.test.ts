import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { MatrixClient, MatrixEvent, RoomState } from '$types/matrix-sdk';
import { CustomAccountDataEvent } from '$types/matrix/accountData';
import { CustomStateEvent } from '$types/matrix/room';
import * as prefix from '$unstable/prefixes';
import { getCallCapabilities } from '$plugins/call/utils';
import {
  LEGACY_WIRE_KEYS,
  LEGACY_WIRE_NAMESPACE,
  getLegacyStateEventType,
  getMessageForwardMeta,
  getWireStateEvents,
  hasRunWireNamespaceMigration,
  matchesWireStateEventType,
  migrateLegacyWireNamespace,
} from './wireNamespaceMigration';

const USER_ID = '@alice:example.org';

const mkEvent = (content: unknown): MatrixEvent =>
  ({ getContent: () => content }) as unknown as MatrixEvent;

type FakeRoom = {
  roomId: string;
  accountData: Map<string, MatrixEvent>;
  getAccountData: (type: string) => MatrixEvent | undefined;
};

function makeRoom(roomId: string): FakeRoom {
  const accountData = new Map<string, MatrixEvent>();
  return {
    roomId,
    accountData,
    getAccountData: (type: string) => accountData.get(type),
  };
}

function makeMx(options?: { rooms?: FakeRoom[]; profile?: Record<string, unknown> }) {
  const accountData = new Map<string, MatrixEvent>();
  const rooms = options?.rooms ?? [];
  const profile: Record<string, unknown> = { ...options?.profile };

  const setAccountData = vi.fn<(type: string, content: unknown) => Promise<void>>(
    async (type, content) => {
      accountData.set(type, mkEvent(content));
    }
  );
  const setRoomAccountData = vi.fn<
    (roomId: string, type: string, content: unknown) => Promise<void>
  >(async (roomId, type, content) => {
    rooms.find((room) => room.roomId === roomId)?.accountData.set(type, mkEvent(content));
  });
  const setExtendedProfileProperty = vi.fn<(key: string, value: unknown) => Promise<void>>(
    async (key, value) => {
      profile[key] = value;
    }
  );

  const mx = {
    getUserId: () => USER_ID,
    getAccountData: (type: string) => accountData.get(type),
    setAccountData,
    getRooms: () => rooms,
    setRoomAccountData,
    getProfileInfo: vi.fn<() => Promise<Record<string, unknown>>>(async () => ({ ...profile })),
    setExtendedProfileProperty,
  };

  return {
    mx: mx as unknown as MatrixClient,
    accountData,
    rooms,
    profile,
    setAccountData,
    setRoomAccountData,
    setExtendedProfileProperty,
  };
}

beforeEach(() => {
  localStorage.clear();
});

describe('wire namespace constants', () => {
  it('defines every renamed wire key in the new lol.maretrix.* namespace', () => {
    expect(CustomAccountDataEvent.MaretrixSettings).toBe('lol.maretrix.app.settings');
    expect(CustomAccountDataEvent.MaretrixNicknames).toBe('lol.maretrix.app.nicknames');
    expect(CustomAccountDataEvent.MaretrixPinStatus).toBe('lol.maretrix.app.pins_read_marker');
    expect(CustomAccountDataEvent.MaretrixDismissedInvites).toBe('lol.maretrix.dismissed_invites');
    expect(CustomAccountDataEvent.MaretrixAddedServers).toBe('lol.maretrix.added_servers');
    expect(prefix.MATRIX_MARETRIX_UNSTABLE_FAVORITE_GIFS).toBe('lol.maretrix.favorite_gifs');
    expect(prefix.MATRIX_MARETRIX_UNSTABLE_PROFILE_BIOGRAPHY_PROPERTY_NAME).toBe(
      'lol.maretrix.app.bio'
    );
    expect(prefix.MATRIX_MARETRIX_UNSTABLE_NAME_COLOR_PROPERTY_NAME).toBe(
      'lol.maretrix.app.name_color'
    );
    expect(prefix.MATRIX_MARETRIX_UNSTABLE_NAME_COLOR_DARK_PROPERTY_NAME).toBe(
      'lol.maretrix.app.name_color_dark_theme'
    );
    expect(prefix.MATRIX_MARETRIX_UNSTABLE_NAME_COLOR_LIGHT_PROPERTY_NAME).toBe(
      'lol.maretrix.app.name_color_light_theme'
    );
    expect(CustomStateEvent.RoomCosmeticsColor).toBe('lol.maretrix.room.cosmetics.color');
    expect(CustomStateEvent.RoomCosmeticsFont).toBe('lol.maretrix.room.cosmetics.font');
    expect(CustomStateEvent.RoomCosmeticsPronouns).toBe('lol.maretrix.room.cosmetics.pronouns');
    expect(CustomStateEvent.RoomAbbreviations).toBe('lol.maretrix.room.abbreviations');
    expect(prefix.MATRIX_MARETRIX_UNSTABLE_MESSAGE_FORWARD_META_PROPERTY_NAME).toBe(
      'lol.maretrix.message.forward'
    );
  });

  it('advertises the renamed call capabilities and no legacy names', () => {
    const capabilities = getCallCapabilities('!room:example.org', USER_ID, 'DEVICE');
    expect(capabilities.has('lol.maretrix.thumbnails' as never)).toBe(true);
    expect(capabilities.has('lol.maretrix.media_proxy' as never)).toBe(true);
    expect([...capabilities].some((cap) => cap.startsWith(LEGACY_WIRE_NAMESPACE))).toBe(false);
  });

  it('maps each current state event type to its legacy name', () => {
    expect(getLegacyStateEventType(CustomStateEvent.RoomCosmeticsColor)).toBe(
      `${LEGACY_WIRE_NAMESPACE}.room.cosmetics.color`
    );
    expect(getLegacyStateEventType(CustomStateEvent.RoomAbbreviations)).toBe(
      `${LEGACY_WIRE_NAMESPACE}.room.abbreviations`
    );
    expect(getLegacyStateEventType('m.room.name')).toBeUndefined();
    expect(matchesWireStateEventType(CustomStateEvent.RoomAbbreviations, CustomStateEvent.RoomAbbreviations)).toBe(true);
    expect(
      matchesWireStateEventType(
        `${LEGACY_WIRE_NAMESPACE}.room.abbreviations`,
        CustomStateEvent.RoomAbbreviations
      )
    ).toBe(true);
    expect(matchesWireStateEventType('m.room.name', CustomStateEvent.RoomAbbreviations)).toBe(
      false
    );
  });
});

describe('legacy read fallbacks', () => {
  it('prefers the current state event and falls back to the legacy one', () => {
    const current = mkEvent({ entries: [{ term: 'a', definition: 'new' }] });
    const legacy = mkEvent({ entries: [{ term: 'a', definition: 'old' }] });
    const stateWithBoth = {
      getStateEvents: (type: string) =>
        type === CustomStateEvent.RoomAbbreviations ? [current] : [legacy],
    } as unknown as RoomState;
    const stateWithLegacyOnly = {
      getStateEvents: (type: string) =>
        type === `${LEGACY_WIRE_NAMESPACE}.room.abbreviations` ? [legacy] : [],
    } as unknown as RoomState;
    const stateWithNeither = {
      getStateEvents: () => [],
    } as unknown as RoomState;

    expect(getWireStateEvents(stateWithBoth, CustomStateEvent.RoomAbbreviations)).toEqual([
      current,
    ]);
    expect(getWireStateEvents(stateWithLegacyOnly, CustomStateEvent.RoomAbbreviations)).toEqual([
      legacy,
    ]);
    expect(getWireStateEvents(stateWithNeither, CustomStateEvent.RoomAbbreviations)).toEqual([]);
    expect(getWireStateEvents(undefined, CustomStateEvent.RoomAbbreviations)).toEqual([]);
  });

  it('reads forward metadata from the current key first, then the legacy key', () => {
    const meta = { original_timestamp: 1, original_room_id: '!r:x' };
    expect(
      getMessageForwardMeta({
        [prefix.MATRIX_MARETRIX_UNSTABLE_MESSAGE_FORWARD_META_PROPERTY_NAME]: meta,
      })
    ).toEqual(meta);
    expect(getMessageForwardMeta({ [LEGACY_WIRE_KEYS.messageForward]: meta })).toEqual(meta);
    expect(
      getMessageForwardMeta({
        [prefix.MATRIX_MARETRIX_UNSTABLE_MESSAGE_FORWARD_META_PROPERTY_NAME]: { v: 2 },
        [LEGACY_WIRE_KEYS.messageForward]: { v: 1 },
      })
    ).toEqual({ v: 2 });
    expect(getMessageForwardMeta({})).toBeUndefined();
    expect(getMessageForwardMeta(undefined)).toBeUndefined();
  });
});

describe('migrateLegacyWireNamespace', () => {
  it('copies legacy account data to the new keys and preserves the values', async () => {
    const { mx, accountData, setAccountData } = makeMx();
    const settingsContent = { theme: 'dark', synctoken: 'abc' };
    const nicknamesContent = { '@bob:example.org': 'Bobby' };
    const dismissedInvitesContent = { roomIds: ['!a:example.org'] };
    const addedServersContent = { servers: ['example.org'] };
    const favoriteGifsContent = { gifs: [{ url: 'mxc://x/y' }] };
    const fixtures: Array<[string, unknown]> = [
      [LEGACY_WIRE_KEYS.accountData.settings, settingsContent],
      [LEGACY_WIRE_KEYS.accountData.nicknames, nicknamesContent],
      [LEGACY_WIRE_KEYS.accountData.dismissedInvites, dismissedInvitesContent],
      [LEGACY_WIRE_KEYS.accountData.addedServers, addedServersContent],
      [LEGACY_WIRE_KEYS.accountData.favoriteGifs, favoriteGifsContent],
    ];
    fixtures.forEach(([type, content]) => accountData.set(type, mkEvent(content)));

    const result = await migrateLegacyWireNamespace(mx);

    expect(result?.errors).toEqual([]);
    expect(result?.accountData).toEqual([
      CustomAccountDataEvent.MaretrixSettings,
      CustomAccountDataEvent.MaretrixNicknames,
      CustomAccountDataEvent.MaretrixDismissedInvites,
      CustomAccountDataEvent.MaretrixAddedServers,
      prefix.MATRIX_MARETRIX_UNSTABLE_FAVORITE_GIFS,
    ]);
    fixtures.forEach(([legacyType, content]) => {
      expect(accountData.get(legacyType)?.getContent()).toEqual(content);
    });
    expect(accountData.get(CustomAccountDataEvent.MaretrixSettings)?.getContent()).toEqual(
      settingsContent
    );
    expect(accountData.get(CustomAccountDataEvent.MaretrixNicknames)?.getContent()).toEqual(
      nicknamesContent
    );
    expect(accountData.get(CustomAccountDataEvent.MaretrixDismissedInvites)?.getContent()).toEqual(
      dismissedInvitesContent
    );
    expect(accountData.get(CustomAccountDataEvent.MaretrixAddedServers)?.getContent()).toEqual(
      addedServersContent
    );
    expect(accountData.get(prefix.MATRIX_MARETRIX_UNSTABLE_FAVORITE_GIFS)?.getContent()).toEqual(
      favoriteGifsContent
    );
    expect(setAccountData).toHaveBeenCalledTimes(5);
    expect(hasRunWireNamespaceMigration(USER_ID)).toBe(true);
  });

  it('never overwrites a key that already exists under the new name', async () => {
    const { mx, accountData, setAccountData } = makeMx();
    accountData.set(LEGACY_WIRE_KEYS.accountData.settings, mkEvent({ theme: 'legacy' }));
    accountData.set(CustomAccountDataEvent.MaretrixSettings, mkEvent({ theme: 'current' }));

    const result = await migrateLegacyWireNamespace(mx);

    expect(result?.accountData).toEqual([]);
    expect(setAccountData).not.toHaveBeenCalled();
    expect(accountData.get(CustomAccountDataEvent.MaretrixSettings)?.getContent()).toEqual({
      theme: 'current',
    });
  });

  it('copies the per-room pin read marker to the new room account data key', async () => {
    const room = makeRoom('!room:example.org');
    const marker = { hash: 'abc', count: 3, last_seen_id: '$event' };
    room.accountData.set(LEGACY_WIRE_KEYS.accountData.pinsReadMarker, mkEvent(marker));
    const alreadyMigratedRoom = makeRoom('!other:example.org');
    alreadyMigratedRoom.accountData.set(LEGACY_WIRE_KEYS.accountData.pinsReadMarker, mkEvent(marker));
    alreadyMigratedRoom.accountData.set(CustomAccountDataEvent.MaretrixPinStatus, mkEvent({ count: 1 }));
    const freshRoom = makeRoom('!fresh:example.org');

    const { mx, setRoomAccountData } = makeMx({
      rooms: [room, alreadyMigratedRoom, freshRoom],
    });

    const result = await migrateLegacyWireNamespace(mx);

    expect(result?.roomAccountData).toEqual([
      `!room:example.org:${CustomAccountDataEvent.MaretrixPinStatus}`,
    ]);
    expect(setRoomAccountData).toHaveBeenCalledTimes(1);
    expect(setRoomAccountData).toHaveBeenCalledWith(
      '!room:example.org',
      CustomAccountDataEvent.MaretrixPinStatus,
      marker
    );
    expect(room.accountData.get(CustomAccountDataEvent.MaretrixPinStatus)?.getContent()).toEqual(
      marker
    );
    expect(
      alreadyMigratedRoom.accountData.get(CustomAccountDataEvent.MaretrixPinStatus)?.getContent()
    ).toEqual({ count: 1 });
  });

  it('copies the own profile bio and name colours to the new keys', async () => {
    const legacyProfile = {
      [LEGACY_WIRE_KEYS.profile.bio]: '<b>hi</b>',
      [LEGACY_WIRE_KEYS.profile.nameColor]: '#ff0000',
      [LEGACY_WIRE_KEYS.profile.nameColorDark]: '#aa0000',
      [LEGACY_WIRE_KEYS.profile.nameColorLight]: '#00aa00',
      displayname: 'Alice',
    };
    const { mx, setExtendedProfileProperty, profile } = makeMx({ profile: legacyProfile });

    const result = await migrateLegacyWireNamespace(mx);

    expect(result?.profile).toEqual([
      prefix.MATRIX_MARETRIX_UNSTABLE_PROFILE_BIOGRAPHY_PROPERTY_NAME,
      prefix.MATRIX_MARETRIX_UNSTABLE_NAME_COLOR_PROPERTY_NAME,
      prefix.MATRIX_MARETRIX_UNSTABLE_NAME_COLOR_DARK_PROPERTY_NAME,
      prefix.MATRIX_MARETRIX_UNSTABLE_NAME_COLOR_LIGHT_PROPERTY_NAME,
    ]);
    expect(setExtendedProfileProperty).toHaveBeenCalledTimes(4);
    expect(profile[prefix.MATRIX_MARETRIX_UNSTABLE_PROFILE_BIOGRAPHY_PROPERTY_NAME]).toBe(
      '<b>hi</b>'
    );
    expect(profile[prefix.MATRIX_MARETRIX_UNSTABLE_NAME_COLOR_PROPERTY_NAME]).toBe('#ff0000');
    expect(profile[prefix.MATRIX_MARETRIX_UNSTABLE_NAME_COLOR_DARK_PROPERTY_NAME]).toBe('#aa0000');
    expect(profile[prefix.MATRIX_MARETRIX_UNSTABLE_NAME_COLOR_LIGHT_PROPERTY_NAME]).toBe('#00aa00');
    // The legacy profile keys stay untouched; 1.3.0 deletes the legacy reads.
    expect(profile[LEGACY_WIRE_KEYS.profile.bio]).toBe('<b>hi</b>');
  });

  it('does not overwrite a profile key that already exists under the new name', async () => {
    const { mx, setExtendedProfileProperty, profile } = makeMx({
      profile: {
        [LEGACY_WIRE_KEYS.profile.bio]: 'legacy bio',
        [prefix.MATRIX_MARETRIX_UNSTABLE_PROFILE_BIOGRAPHY_PROPERTY_NAME]: 'current bio',
      },
    });

    const result = await migrateLegacyWireNamespace(mx);

    expect(result?.profile).toEqual([]);
    expect(setExtendedProfileProperty).not.toHaveBeenCalled();
    expect(profile[prefix.MATRIX_MARETRIX_UNSTABLE_PROFILE_BIOGRAPHY_PROPERTY_NAME]).toBe(
      'current bio'
    );
  });

  it('writes nothing for a fresh account and still marks the migration as done', async () => {
    const { mx, setAccountData, setRoomAccountData, setExtendedProfileProperty } = makeMx();

    const result = await migrateLegacyWireNamespace(mx);

    expect(result).toEqual({ accountData: [], roomAccountData: [], profile: [], errors: [] });
    expect(setAccountData).not.toHaveBeenCalled();
    expect(setRoomAccountData).not.toHaveBeenCalled();
    expect(setExtendedProfileProperty).not.toHaveBeenCalled();
    expect(hasRunWireNamespaceMigration(USER_ID)).toBe(true);
  });

  it('runs only once per account on a device', async () => {
    const { mx, accountData, setAccountData } = makeMx();
    accountData.set(LEGACY_WIRE_KEYS.accountData.settings, mkEvent({ theme: 'dark' }));

    const first = await migrateLegacyWireNamespace(mx);
    expect(first?.accountData).toEqual([CustomAccountDataEvent.MaretrixSettings]);
    expect(setAccountData).toHaveBeenCalledTimes(1);

    accountData.set(LEGACY_WIRE_KEYS.accountData.nicknames, mkEvent({ '@bob:x': 'B' }));
    const second = await migrateLegacyWireNamespace(mx);
    expect(second).toBeUndefined();
    expect(setAccountData).toHaveBeenCalledTimes(1);
  });

  it('leaves the marker unset when a write fails so the next start retries', async () => {
    const { mx, accountData, setAccountData } = makeMx();
    accountData.set(LEGACY_WIRE_KEYS.accountData.settings, mkEvent({ theme: 'dark' }));
    accountData.set(LEGACY_WIRE_KEYS.accountData.nicknames, mkEvent({ '@bob:x': 'B' }));
    setAccountData.mockRejectedValueOnce(new Error('network down'));

    const first = await migrateLegacyWireNamespace(mx);
    expect(first?.errors).toHaveLength(1);
    expect(first?.accountData).toEqual([CustomAccountDataEvent.MaretrixNicknames]);
    expect(hasRunWireNamespaceMigration(USER_ID)).toBe(false);

    const second = await migrateLegacyWireNamespace(mx);
    expect(second?.errors).toEqual([]);
    expect(second?.accountData).toEqual([CustomAccountDataEvent.MaretrixSettings]);
    expect(hasRunWireNamespaceMigration(USER_ID)).toBe(true);
  });
});

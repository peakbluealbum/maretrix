import type {
  AccountDataEvents,
  MatrixClient,
  MatrixEvent,
  Room,
  RoomAccountDataEvents,
  RoomState,
  StateEvents,
  WritableAccountDataEvents,
} from '$types/matrix-sdk';
import { CustomStateEvent } from '$types/matrix/room';
import * as prefix from '$unstable/prefixes';
import { getStateEvent } from '$utils/room/hierarchy';
import { createLogger } from '$utils/debug';

const log = createLogger('wireNamespaceMigration');

/**
 * 1.2.0 de-Sable migration of the Matrix wire namespace.
 *
 * Sable wrote account data, per-user profile fields, room state events, event
 * content and push/call capabilities under the legacy namespace. 1.2.0 writes
 * `lol.maretrix.*` only. This module is the only place the legacy key strings
 * exist:
 *  - on the first start after upgrading, legacy account data (global keys and
 *    per-room pin markers) and the user's own legacy profile fields are copied
 *    to the new keys; the legacy keys are left untouched;
 *  - room state events and event content cannot be rewritten cheaply, so the
 *    read helpers below prefer the new key and fall back to the legacy one.
 *
 * 1.3.0 deletes the legacy reads.
 */
export const LEGACY_WIRE_NAMESPACE = 'moe.sable';
export const WIRE_NAMESPACE = 'lol.maretrix';

export const legacyWireKey = (suffix: string): string => `${LEGACY_WIRE_NAMESPACE}.${suffix}`;

export const LEGACY_WIRE_KEYS = {
  accountData: {
    settings: legacyWireKey('app.settings'),
    nicknames: legacyWireKey('app.nicknames'),
    pinsReadMarker: legacyWireKey('app.pins_read_marker'),
    dismissedInvites: legacyWireKey('dismissed_invites'),
    addedServers: legacyWireKey('added_servers'),
    favoriteGifs: legacyWireKey('favorite_gifs'),
  },
  profile: {
    bio: legacyWireKey('app.bio'),
    nameColor: legacyWireKey('app.name_color'),
    nameColorDark: legacyWireKey('app.name_color_dark_theme'),
    nameColorLight: legacyWireKey('app.name_color_light_theme'),
  },
  state: {
    cosmeticsColor: legacyWireKey('room.cosmetics.color'),
    cosmeticsFont: legacyWireKey('room.cosmetics.font'),
    cosmeticsPronouns: legacyWireKey('room.cosmetics.pronouns'),
    abbreviations: legacyWireKey('room.abbreviations'),
  },
  messageForward: legacyWireKey('message.forward'),
  settingsLinkAction: legacyWireKey('client.action'),
} as const;

const ACCOUNT_DATA_MIGRATIONS: ReadonlyArray<readonly [legacy: string, current: string]> = [
  [
    LEGACY_WIRE_KEYS.accountData.settings,
    prefix.MATRIX_MARETRIX_UNSTABLE_ACCOUNT_SETTINGS_PROPERTY_NAME,
  ],
  [
    LEGACY_WIRE_KEYS.accountData.nicknames,
    prefix.MATRIX_MARETRIX_UNSTABLE_ACCOUNT_NICKNAMES_PROPERTY_NAME,
  ],
  [LEGACY_WIRE_KEYS.accountData.dismissedInvites, prefix.MATRIX_MARETRIX_UNSTABLE_DISMISSED_INVITES],
  [
    LEGACY_WIRE_KEYS.accountData.addedServers,
    prefix.MATRIX_MARETRIX_UNSTABLE_ACCOUNT_ADDED_SERVERS_PROPERTY_NAME,
  ],
  [LEGACY_WIRE_KEYS.accountData.favoriteGifs, prefix.MATRIX_MARETRIX_UNSTABLE_FAVORITE_GIFS],
];

const ROOM_ACCOUNT_DATA_MIGRATIONS: ReadonlyArray<readonly [legacy: string, current: string]> = [
  [
    LEGACY_WIRE_KEYS.accountData.pinsReadMarker,
    prefix.MATRIX_MARETRIX_UNSTABLE_ACCOUNT_PIN_STATUS_PROPERTY_NAME,
  ],
];

const PROFILE_MIGRATIONS: ReadonlyArray<readonly [legacy: string, current: string]> = [
  [LEGACY_WIRE_KEYS.profile.bio, prefix.MATRIX_MARETRIX_UNSTABLE_PROFILE_BIOGRAPHY_PROPERTY_NAME],
  [LEGACY_WIRE_KEYS.profile.nameColor, prefix.MATRIX_MARETRIX_UNSTABLE_NAME_COLOR_PROPERTY_NAME],
  [
    LEGACY_WIRE_KEYS.profile.nameColorDark,
    prefix.MATRIX_MARETRIX_UNSTABLE_NAME_COLOR_DARK_PROPERTY_NAME,
  ],
  [
    LEGACY_WIRE_KEYS.profile.nameColorLight,
    prefix.MATRIX_MARETRIX_UNSTABLE_NAME_COLOR_LIGHT_PROPERTY_NAME,
  ],
];

const LEGACY_STATE_EVENT_TYPES: Readonly<Record<string, string>> = {
  [CustomStateEvent.RoomCosmeticsColor]: LEGACY_WIRE_KEYS.state.cosmeticsColor,
  [CustomStateEvent.RoomCosmeticsFont]: LEGACY_WIRE_KEYS.state.cosmeticsFont,
  [CustomStateEvent.RoomCosmeticsPronouns]: LEGACY_WIRE_KEYS.state.cosmeticsPronouns,
  [CustomStateEvent.RoomAbbreviations]: LEGACY_WIRE_KEYS.state.abbreviations,
};

export const getLegacyStateEventType = (eventType: string): string | undefined =>
  LEGACY_STATE_EVENT_TYPES[eventType];

/** True when `eventType` is the current or the legacy name of `currentType`. */
export const matchesWireStateEventType = (eventType: string, currentType: string): boolean =>
  eventType === currentType || eventType === LEGACY_STATE_EVENT_TYPES[currentType];

/**
 * Read a room state event list, preferring the current event type and falling
 * back to the legacy event type when the current one does not exist.
 */
export const getWireStateEvents = (
  state: RoomState | undefined | null,
  eventType: string,
  stateKey?: string
): MatrixEvent[] => {
  if (!state) return [];
  const read = (type: string): MatrixEvent[] => {
    if (stateKey === undefined) return state.getStateEvents(type) ?? [];
    const event = state.getStateEvents(type, stateKey);
    return event ? [event] : [];
  };
  const current = read(eventType);
  if (current.length > 0) return current;
  const legacyType = LEGACY_STATE_EVENT_TYPES[eventType];
  return legacyType ? read(legacyType) : [];
};

/** Read a room state event, preferring the current type and falling back to the legacy one. */
export const getWireStateEvent = (
  room: Room,
  eventType: keyof StateEvents,
  stateKey = ''
): MatrixEvent | undefined => {
  const current = getStateEvent(room, eventType, stateKey);
  if (current) return current;
  const legacyType = LEGACY_STATE_EVENT_TYPES[eventType as string];
  return legacyType ? getStateEvent(room, legacyType as keyof StateEvents, stateKey) : undefined;
};

/** Forward metadata from event content, preferring the current key. */
export const getMessageForwardMeta = (
  content: Record<string, unknown> | undefined | null
): unknown => {
  if (!content) return undefined;
  return (
    content[prefix.MATRIX_MARETRIX_UNSTABLE_MESSAGE_FORWARD_META_PROPERTY_NAME] ??
    content[LEGACY_WIRE_KEYS.messageForward]
  );
};

// ── one-time migration ───────────────────────────────────────────────────────

const MIGRATION_MARKER_PREFIX = 'maretrix.wire-namespace-migration.v1';

export type WireNamespaceMigrationResult = {
  /** Current global account-data event types copied from the legacy keys. */
  accountData: string[];
  /** `roomId:eventType` entries copied from the legacy per-room keys. */
  roomAccountData: string[];
  /** Current own-profile keys copied from the legacy keys. */
  profile: string[];
  errors: string[];
};

const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

const getMigrationMarker = (userId: string): string => `${MIGRATION_MARKER_PREFIX}:${userId}`;

export const hasRunWireNamespaceMigration = (userId: string): boolean => {
  try {
    return globalThis.localStorage?.getItem(getMigrationMarker(userId)) !== null;
  } catch {
    return false;
  }
};

const markWireNamespaceMigrationDone = (userId: string): void => {
  try {
    globalThis.localStorage?.setItem(getMigrationMarker(userId), new Date().toISOString());
  } catch {
    // Storage unavailable: the migration is idempotent and runs again next start.
  }
};

export async function migrateLegacyAccountData(
  mx: MatrixClient,
  result: WireNamespaceMigrationResult
): Promise<void> {
  for (const [legacyType, currentType] of ACCOUNT_DATA_MIGRATIONS) {
    try {
      const legacyEvent = mx.getAccountData(legacyType as keyof AccountDataEvents);
      if (!legacyEvent) continue;
      if (mx.getAccountData(currentType as keyof AccountDataEvents)) continue;
      await mx.setAccountData(
        currentType as keyof WritableAccountDataEvents,
        legacyEvent.getContent()
      );
      result.accountData.push(currentType);
    } catch (error) {
      result.errors.push(`${legacyType}: ${errorMessage(error)}`);
    }
  }
}

export async function migrateLegacyRoomAccountData(
  mx: MatrixClient,
  result: WireNamespaceMigrationResult
): Promise<void> {
  for (const room of mx.getRooms()) {
    for (const [legacyType, currentType] of ROOM_ACCOUNT_DATA_MIGRATIONS) {
      try {
        const legacyEvent = room.getAccountData(legacyType);
        if (!legacyEvent) continue;
        if (room.getAccountData(currentType)) continue;
        await mx.setRoomAccountData(
          room.roomId,
          currentType as keyof RoomAccountDataEvents,
          legacyEvent.getContent()
        );
        result.roomAccountData.push(`${room.roomId}:${currentType}`);
      } catch (error) {
        result.errors.push(`${room.roomId} ${legacyType}: ${errorMessage(error)}`);
      }
    }
  }
}

export async function migrateLegacyOwnProfile(
  mx: MatrixClient,
  userId: string,
  result: WireNamespaceMigrationResult
): Promise<void> {
  if (typeof mx.setExtendedProfileProperty !== 'function') return;
  let info: Record<string, unknown>;
  try {
    info = (await mx.getProfileInfo(userId)) as Record<string, unknown>;
  } catch (error) {
    result.errors.push(`profile: ${errorMessage(error)}`);
    return;
  }
  if (!info) return;
  for (const [legacyKey, currentKey] of PROFILE_MIGRATIONS) {
    if (!(legacyKey in info) || info[legacyKey] === undefined || info[legacyKey] === null) continue;
    if (info[currentKey] !== undefined && info[currentKey] !== null) continue;
    try {
      await mx.setExtendedProfileProperty(currentKey, info[legacyKey]);
      result.profile.push(currentKey);
    } catch (error) {
      result.errors.push(`${legacyKey}: ${errorMessage(error)}`);
    }
  }
}

/**
 * Copy legacy wire-namespace data to the current keys once per account on
 * this device. Idempotent: existing current keys are never overwritten and a
 * run that had errors is retried on the next start.
 */
export async function migrateLegacyWireNamespace(
  mx: MatrixClient
): Promise<WireNamespaceMigrationResult | undefined> {
  const userId = mx.getUserId();
  if (!userId) return undefined;
  if (hasRunWireNamespaceMigration(userId)) return undefined;

  const result: WireNamespaceMigrationResult = {
    accountData: [],
    roomAccountData: [],
    profile: [],
    errors: [],
  };

  await migrateLegacyAccountData(mx, result);
  await migrateLegacyRoomAccountData(mx, result);
  await migrateLegacyOwnProfile(mx, userId, result);

  if (result.errors.length > 0) {
    log.warn('legacy wire namespace migration incomplete; will retry next start', result.errors);
  } else {
    markWireNamespaceMigrationDone(userId);
  }
  if (
    result.accountData.length > 0 ||
    result.roomAccountData.length > 0 ||
    result.profile.length > 0
  ) {
    log.log('migrated legacy wire namespace keys', result);
  }
  return result;
}

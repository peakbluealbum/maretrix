import * as prefix from '$unstable/prefixes';

export const CustomAccountDataEvent = {
  CinnySpaces: prefix.MATRIX_CINNY_UNSTABLE_ACCOUNT_SPACES_PROPERTY_NAME,
  LegacyElementRecentEmoji:
    prefix.MATRIX_LEGACY_ELEMENT_UNSTABLE_ACCOUNT_RECENT_EMOJIS_PROPERTY_NAME,
  RecentEmoji: prefix.MATRIX_ACCOUNT_RECENT_EMOJIS_PROPERTY_NAME,
  ImagePackRooms: prefix.MATRIX_ACCOUNT_EMOTE_ROOMS_PROPERTY_NAME,
  PoniesUserEmotes: prefix.MATRIX_UNSTABLE_ACCOUNT_USER_EMOTES_PROPERTY_NAME,
  PoniesEmoteRooms: prefix.MATRIX_UNSTABLE_ACCOUNT_EMOTE_ROOMS_PROPERTY_NAME,
  MaretrixNicknames: prefix.MATRIX_MARETRIX_UNSTABLE_ACCOUNT_NICKNAMES_PROPERTY_NAME,
  MaretrixPinStatus: prefix.MATRIX_MARETRIX_UNSTABLE_ACCOUNT_PIN_STATUS_PROPERTY_NAME,
  MaretrixPerProfileMessageProfiles:
    prefix.MATRIX_MARETRIX_UNSTABLE_ACCOUNT_PER_MESSAGE_PROFILES_PROPERTY_NAME,
  MaretrixSettings: prefix.MATRIX_MARETRIX_UNSTABLE_ACCOUNT_SETTINGS_PROPERTY_NAME,
  MaretrixDismissedInvites: prefix.MATRIX_MARETRIX_UNSTABLE_DISMISSED_INVITES,
  MaretrixAddedServers: prefix.MATRIX_MARETRIX_UNSTABLE_ACCOUNT_ADDED_SERVERS_PROPERTY_NAME,
} as const;
export type CustomAccountDataEvent =
  (typeof CustomAccountDataEvent)[keyof typeof CustomAccountDataEvent];

export type AddedServersContent = {
  servers: string[];
};

export type SecretStorageDefaultKeyContent = {
  key: string;
};

export type SecretStoragePassphraseContent = {
  algorithm: string;
  salt: string;
  iterations: number;
  bits?: number;
};

export type SecretStorageKeyContent = {
  name?: string;
  algorithm: string;
  iv?: string;
  mac?: string;
  passphrase?: SecretStoragePassphraseContent;
};

export type SecretContent = {
  iv: string;
  ciphertext: string;
  mac: string;
};

/**
 * type to save compatibility information
 */
export type AccountDataCompatVersion = {
  /**
   * a simple version number, for example 1
   */
  version: number;
  /**
   * the date where it was added
   */
  compatDate: string;
  /**
   * version number which is the oldest compatible, this attribute is optional
   */
  incompatBefore?: number;
};

export type SecretAccountData = {
  encrypted: Record<string, SecretContent>;
};

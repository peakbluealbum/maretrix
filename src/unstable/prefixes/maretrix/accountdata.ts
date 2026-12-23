// account data related unstable prefixes
// don't import this file directly, import '$unstable/prefixes'
// partly migrated from src/types/matrix/accountData.ts
//
// 1.2.0: wire namespace is `lol.maretrix.*` (de-Sable). Legacy keys are read
// once by the migration in src/app/utils/wireNamespaceMigration.ts.

export const MATRIX_MARETRIX_UNSTABLE_ACCOUNT_NICKNAMES_PROPERTY_NAME = 'lol.maretrix.app.nicknames';
export const MATRIX_MARETRIX_UNSTABLE_ACCOUNT_PIN_STATUS_PROPERTY_NAME =
  'lol.maretrix.app.pins_read_marker';
export const MATRIX_MARETRIX_UNSTABLE_ACCOUNT_SETTINGS_PROPERTY_NAME = 'lol.maretrix.app.settings';
/**
 * the prefix which is used to save used per message profiles to the account data
 */
export const MATRIX_MARETRIX_UNSTABLE_ACCOUNT_PER_MESSAGE_PROFILES_PROPERTY_NAME =
  'fyi.cisnt.permessageprofile';
export const MATRIX_UNSTABLE_MSC4461_ACCOUNT_PER_MESSAGE_PROFILES_PROPERTY_NAME_V2 =
  'fi.mau.msc4461.per_message_profiles.v2';
export const MATRIX_UNSTABLE_MSC4461_ACCOUNT_PER_MESSAGE_PROFILES_PROPERTY_NAME =
  'fi.mau.msc4461.per_message_profiles.v3';

export const MATRIX_MARETRIX_UNSTABLE_DISMISSED_INVITES = 'lol.maretrix.dismissed_invites';
export const MATRIX_MARETRIX_UNSTABLE_ACCOUNT_ADDED_SERVERS_PROPERTY_NAME = 'lol.maretrix.added_servers';
export const MATRIX_MARETRIX_UNSTABLE_BOOKMARKS_INDEX_EVENT = 'pl.chrome.bookmarks.index';
export const MATRIX_MARETRIX_UNSTABLE_BOOKMARK_ITEM_EVENT_PREFIX = 'pl.chrome.bookmark.';
export const MATRIX_MARETRIX_UNSTABLE_FAVORITE_GIFS = 'lol.maretrix.favorite_gifs';

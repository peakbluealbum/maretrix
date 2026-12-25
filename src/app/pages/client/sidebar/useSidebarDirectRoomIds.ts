/**
 * Returns the room IDs of DMs currently displayed as individual avatars in the sidebar rail
 * (`DirectDMsList`). Used by `DirectTab` to exclude those rooms from its own badge count
 * (prevents double-badging).
 *
 * The rail no longer renders per-DM avatar tiles: proof 06 folds DMs into the Home room
 * list's `Direct` section (Scarlet Register pass 4b, task 26), so nothing is shown in the
 * rail and the set is empty — `DirectTab` counts every DM in its badge.
 *
 * The empty array is a module constant so its identity is stable across calls: `DirectTab`
 * feeds it through a `useMemo` into `useRoomsUnread`/`selectAtom`, and a fresh array literal
 * per call made the selector and atom new on every render (React #185, task 27).
 */
const EMPTY_DIRECT_IDS: string[] = [];

export const useSidebarDirectRoomIds = (): string[] => EMPTY_DIRECT_IDS;

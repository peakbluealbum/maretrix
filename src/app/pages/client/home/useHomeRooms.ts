import { useMemo } from 'react';
import { useAtomValue } from 'jotai';
import { useMatrixClient } from '$hooks/useMatrixClient';
import { mDirectAtom } from '$state/mDirectList';
import { roomToParentsAtom } from '$state/room/roomToParents';
import { allRoomsAtom } from '$state/room-list/roomList';
import { useDirects, useOrphanRooms } from '$state/hooks/roomList';

export const useHomeRooms = (isShowingAllRoomsInHome?: boolean) => {
  const mx = useMatrixClient();
  const mDirects = useAtomValue(mDirectAtom);
  const roomToParents = useAtomValue(roomToParentsAtom);
  const rooms = useOrphanRooms(mx, allRoomsAtom, mDirects, roomToParents, isShowingAllRoomsInHome);
  return rooms;
};

/**
 * DMs for the Home room list's `Direct` section (Scarlet Register proof 06, `.ng-rhead`).
 * `useOrphanRooms` excludes DMs, so the Direct section reads them straight from `useDirects`.
 * Mirrors `useOrphanRooms`: DMs that live inside a space only join the Home list when
 * "Show All Rooms" is on; otherwise only orphan DMs are listed.
 */
export const useHomeDirects = (isShowingAllRoomsInHome?: boolean) => {
  const mx = useMatrixClient();
  const mDirects = useAtomValue(mDirectAtom);
  const roomToParents = useAtomValue(roomToParentsAtom);
  const directs = useDirects(mx, allRoomsAtom, mDirects);

  return useMemo(
    () =>
      isShowingAllRoomsInHome ? directs : directs.filter((roomId) => !roomToParents.has(roomId)),
    [directs, isShowingAllRoomsInHome, roomToParents]
  );
};

export type HomeListEntry =
  | { kind: 'room'; roomId: string }
  | { kind: 'direct-header' }
  | { kind: 'direct'; roomId: string };

/**
 * Home list order per proof 06: the room rows, then the `Direct` section header followed by
 * the DM rows — one flat list, so the CSS row counter (`sr-room`) keeps numbering across
 * both sections (… 06, then Direct, 07, 08, 09 …). The header is skipped when there are no
 * DMs, and when the list has no text (`hideText`, collapsed sidebar).
 */
export const buildHomeListEntries = (
  rooms: readonly string[],
  directs: readonly string[],
  showDirectHeader: boolean
): HomeListEntry[] => {
  const entries: HomeListEntry[] = rooms.map((roomId) => ({ kind: 'room', roomId }));
  if (directs.length === 0) return entries;
  if (showDirectHeader) entries.push({ kind: 'direct-header' });
  for (const roomId of directs) entries.push({ kind: 'direct', roomId });
  return entries;
};

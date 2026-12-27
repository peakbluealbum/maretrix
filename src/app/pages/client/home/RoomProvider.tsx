import type { ReactNode } from 'react';
import { Spinner } from 'folds';
import { useParams } from 'react-router';
import { useAtomValue } from 'jotai';
import { useResolvedRoomIdOrAlias } from '$hooks/router/useResolvedRoomId';
import { IsDirectRoomProvider, DisplayedEventIdProvider, RoomProvider } from '$hooks/useRoom';
import { useMatrixClient } from '$hooks/useMatrixClient';
import { JoinBeforeNavigate } from '$features/join-before-navigate';
import { useSearchParamsViaServers } from '$hooks/router/useSearchParamsViaServers';
import { mDirectAtom } from '$state/mDirectList';
import { useHomeDirects, useHomeRooms } from './useHomeRooms';
import { useSetting } from '$state/hooks/settings';
import { settingsAtom } from '$state/settings';

export function HomeRouteRoomProvider({
  roomIdOrAlias: roomIdOrAliasProp,
  eventId: eventIdProp,
  children,
}: {
  roomIdOrAlias?: string;
  eventId?: string;
  children: ReactNode;
}) {
  const mx = useMatrixClient();
  const [isShowingAllRoomsInHome] = useSetting(settingsAtom, 'isShowingAllRoomsInHome');
  const rooms = useHomeRooms(isShowingAllRoomsInHome);
  // 1.2.0-36: DMs are folded into Home, so a DM opened on the Home route must resolve
  // here too — Home's list includes them (`useHomeDirects`), and they stay direct rooms.
  const directs = useHomeDirects(isShowingAllRoomsInHome);
  const mDirects = useAtomValue(mDirectAtom);

  const { roomIdOrAlias: encodedRoomIdOrAlias, eventId: encodedEventId } = useParams();
  const roomIdOrAlias =
    roomIdOrAliasProp ?? (encodedRoomIdOrAlias && decodeURIComponent(encodedRoomIdOrAlias));
  const eventId = eventIdProp ?? (encodedEventId && decodeURIComponent(encodedEventId));
  const viaServers = useSearchParamsViaServers();
  const { roomId, resolving } = useResolvedRoomIdOrAlias(roomIdOrAlias);
  const room = mx.getRoom(roomId);

  if (resolving) return <Spinner variant="Secondary" size="600" />;

  if (
    !room ||
    (!isShowingAllRoomsInHome && !rooms.includes(room.roomId) && !directs.includes(room.roomId))
  ) {
    return (
      <JoinBeforeNavigate
        roomIdOrAlias={roomIdOrAlias!}
        eventId={eventId}
        viaServers={viaServers}
      />
    );
  }

  return (
    <RoomProvider key={room.roomId} value={room}>
      <IsDirectRoomProvider value={mDirects.has(room.roomId)}>
        <DisplayedEventIdProvider value={eventId}>{children}</DisplayedEventIdProvider>
      </IsDirectRoomProvider>
    </RoomProvider>
  );
}

import type { Room, StateEvents } from '$types/matrix-sdk';
import { useCallback, useMemo } from 'react';

import { getWireStateEvent, matchesWireStateEventType } from '$utils/wireNamespaceMigration';
import { useStateEventCallback } from './useStateEventCallback';
import { useForceUpdate } from './useForceUpdate';

/**
 * Like `useStateEvent`, but reads the current wire state event type and falls
 * back to the legacy (Maretrix) type when the current one does not exist.
 */
export const useWireStateEvent = (room: Room, eventType: keyof StateEvents, stateKey = '') => {
  const [updateCount, forceUpdate] = useForceUpdate();

  useStateEventCallback(
    room.client,
    useCallback(
      (event) => {
        if (
          event.getRoomId() === room.roomId &&
          matchesWireStateEventType(event.getType(), eventType as string) &&
          event.getStateKey() === stateKey
        ) {
          forceUpdate();
        }
      },
      [room, eventType, stateKey, forceUpdate]
    )
  );

  return useMemo(() => {
    void updateCount;
    return getWireStateEvent(room, eventType, stateKey);
  }, [room, eventType, stateKey, updateCount]);
};

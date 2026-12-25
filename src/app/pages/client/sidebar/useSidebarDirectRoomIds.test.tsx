import { useMemo } from 'react';
import { Provider, createStore } from 'jotai';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { roomToUnreadAtom } from '$state/room/roomToUnread';
import { useRoomsUnread } from '$state/hooks/unread';
import { useSidebarDirectRoomIds } from './useSidebarDirectRoomIds';

describe('useSidebarDirectRoomIds (1.2.0-27)', () => {
  it('returns the same reference on every call', () => {
    expect(useSidebarDirectRoomIds()).toBe(useSidebarDirectRoomIds());
  });

  it('keeps the DirectTab unread chain stable (no React #185 render loop)', () => {
    const store = createStore();
    store.set(roomToUnreadAtom, {
      type: 'RESET',
      unreadInfos: [{ roomId: '!dm:example.org', total: 2, highlight: 1 }],
    });

    let renders = 0;

    // Mirrors DirectTab: hook output -> useMemo filter -> useRoomsUnread -> selectAtom.
    // On 46e4004 the hook returned a fresh [] each call, so the memo, selector and
    // selectAtom atom were new every render and React looped (#185). The render cap turns
    // that unbounded loop into a fast, readable failure instead of a worker OOM.
    function DirectBadgeProbe() {
      renders += 1;
      if (renders > 50) {
        throw new Error(`DirectBadgeProbe render loop: ${renders} renders (React #185)`);
      }
      const sidebarRoomIds = useSidebarDirectRoomIds();
      const overflowDirects = useMemo(() => {
        const sidebarSet = new Set(sidebarRoomIds);
        return ['!dm:example.org'].filter((id) => !sidebarSet.has(id));
      }, [sidebarRoomIds]);
      const unread = useRoomsUnread(overflowDirects, roomToUnreadAtom);
      return <span data-testid="direct-unread">{unread ? unread.total : 0}</span>;
    }

    render(
      <Provider store={store}>
        <DirectBadgeProbe />
      </Provider>
    );

    expect(screen.getByTestId('direct-unread').textContent).toBe('2');
    expect(renders).toBeLessThanOrEqual(2);
  });
});

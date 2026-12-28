import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { Box, Button, Text, toRem } from 'folds';
import { At, dropzoneIcon, getPhosphorSize, User } from '$components/icons/phosphor';
import { useVirtualizer } from '@tanstack/react-virtual';
import { RoomEvent } from '$types/matrix-sdk';
import { useMatrixClient } from '$hooks/useMatrixClient';
import { factoryRoomIdByActivity } from '$utils/sort';
import { NavEmptyCenter, NavEmptyLayout } from '$components/nav';
import {
  getDirectCreatePath,
  getDirectForumPath,
  getDirectRoomPath,
  getHomeSearchPath,
} from '$pages/pathUtils';
import { getCanonicalAliasOrRoomId } from '$utils/matrix';
import { useSelectedOrLastRoom } from '$hooks/router/useSelectedRoom';
import { VirtualTile } from '$components/virtualizer';
import { RoomNavItem } from '$features/room-nav';
import { useNavToActivePathMapper } from '$hooks/useNavToActivePathMapper';
import { PageNavContent, PageNavHeaderWithMenu } from '$components/page';
import { PageNavShell } from '$components/page/PageNavShell';
import { useSetting } from '$state/hooks/settings';
import { settingsAtom } from '$state/settings';
import {
  getRoomNotificationMode,
  useRoomsNotificationPreferencesContext,
} from '$hooks/useRoomsNotificationPreferences';
import { useDirectCreateSelected } from '$hooks/router/useRouteSelected';
import { useDirectRooms } from './useDirectRooms';
import { useSidebarWidth } from '$hooks/useSidebarWidth';
import { useMenuAnchor } from '$hooks/useMenuAnchor';
import { NavMenu } from '$components/nav/NavMenu';
import { CustomRoomType } from '$types/matrix/room';
import { DirectActions } from './DirectActions';

type DirectMenuProps = {
  requestClose: () => void;
};
const DirectMenu = forwardRef<HTMLDivElement, DirectMenuProps>(({ requestClose }, ref) => {
  const orphanRooms = useDirectRooms();

  return <NavMenu ref={ref} rooms={orphanRooms} requestClose={requestClose} />;
});
DirectMenu.displayName = 'DirectMenu';

function DirectHeader({ hideText }: { hideText?: boolean }) {
  const menu = useMenuAnchor<HTMLButtonElement>();

  return (
    <PageNavHeaderWithMenu
      hideText={hideText}
      title="Direct Messages"
      collapsedIcon={
        <User size={getPhosphorSize().toolbar} weight={menu.anchor ? 'fill' : 'regular'} />
      }
      menu={<DirectMenu requestClose={menu.close} />}
      anchor={menu.anchor}
      requestClose={menu.close}
      triggerProps={menu.triggerProps}
    />
  );
}

function DirectEmpty() {
  const navigate = useNavigate();

  return (
    <NavEmptyCenter>
      <NavEmptyLayout
        icon={dropzoneIcon(At)}
        title={
          <Text size="H5" align="Center">
            No Direct Messages
          </Text>
        }
        content={
          <Text size="T300" align="Center">
            You do not have any direct messages yet.
          </Text>
        }
        options={
          <Button variant="Secondary" size="300" onClick={() => navigate(getDirectCreatePath())}>
            <Text size="B300" truncate>
              Direct Message
            </Text>
          </Button>
        }
      />
    </NavEmptyCenter>
  );
}

/**
 * 1.2.0-45 — the Direct Messages tab is its own DM-only screen again (task 36 had folded it
 * into Home). It shows the same DM rows as Home's `Direct` section under the same themed
 * `room-section` heading, with the Home-style action row (New Chat / Message Search) above
 * the list. No rooms section, no changelog: `/direct/` is DMs only. DM rows link to the
 * `/direct/<room>` routes so the tab keeps its active highlight inside a DM.
 */
export function Direct() {
  const mx = useMatrixClient();
  useNavToActivePathMapper('direct');
  const scrollRef = useRef<HTMLDivElement>(null);
  const directs = useDirectRooms();
  const notificationPreferences = useRoomsNotificationPreferencesContext();
  const [customDMCards] = useSetting(settingsAtom, 'customDMCards');
  const {
    curWidth,
    setCurWidth,
    roomSidebarWidth,
    setRoomSidebarWidth,
    setIsResizingSidebar,
    isMobile,
    hideText,
    oldSidebar,
  } = useSidebarWidth();

  const [joinCallOnSingleClick] = useSetting(settingsAtom, 'joinCallOnSingleClick');

  const createDirectSelected = useDirectCreateSelected();

  const selectedRoomId = useSelectedOrLastRoom();
  const noRoomToDisplay = directs.length === 0;

  // Track timeline activity to trigger re-sorting when messages arrive.
  // Without this, DMs only re-sort when you switch rooms because getLastActiveTimestamp()
  // is internal SDK state not tracked by React dependencies.
  const [activityCounter, setActivityCounter] = useState(0);
  const directsSetRef = useRef(directs);
  directsSetRef.current = directs;

  useEffect(() => {
    const handleTimeline = () => {
      // Increment counter to trigger re-sort when any timeline event happens
      setActivityCounter((prev) => prev + 1);
    };

    // Listen to timeline events only for direct message rooms
    directsSetRef.current.forEach((roomId) => {
      const room = mx.getRoom(roomId);
      room?.on(RoomEvent.Timeline, handleTimeline);
    });

    return () => {
      directsSetRef.current.forEach((roomId) => {
        const room = mx.getRoom(roomId);
        room?.off(RoomEvent.Timeline, handleTimeline);
      });
    };
  }, [mx, directs]);

  const sortedDirects = useMemo(() => {
    void activityCounter;
    return Array.from(directs).toSorted(factoryRoomIdByActivity(mx));
  }, [mx, directs, activityCounter]);

  const getItemKey = useCallback((index: number) => sortedDirects[index] ?? index, [sortedDirects]);

  const virtualizer = useVirtualizer({
    count: sortedDirects.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 38,
    overscan: 10,
    getItemKey,
  });

  return (
    <PageNavShell
      header={<DirectHeader hideText={hideText} />}
      curWidth={curWidth}
      setCurWidth={setCurWidth}
      roomSidebarWidth={roomSidebarWidth}
      setRoomSidebarWidth={setRoomSidebarWidth}
      setIsResizingSidebar={setIsResizingSidebar}
      isMobile={isMobile}
      oldSidebar={oldSidebar}
    >
      <div data-part="home" style={{ display: 'contents' }}>
        {noRoomToDisplay ? (
          <DirectEmpty />
        ) : (
          <PageNavContent scrollRef={scrollRef}>
            <Box direction="Column" gap="300">
              <DirectActions
                hideText={hideText}
                createPath={getDirectCreatePath()}
                searchPath={getHomeSearchPath()}
                createSelected={createDirectSelected}
              />
              {!hideText && (
                <div data-part="room-section">
                  <span>Direct</span>
                  <i />
                </div>
              )}
              <div
                style={{
                  position: 'relative',
                  height: virtualizer.getTotalSize(),
                  overflow: 'clip',
                }}
              >
                {virtualizer.getVirtualItems().map((vItem) => {
                  const roomId = sortedDirects[vItem.index];
                  if (!roomId) return null;
                  const room = mx.getRoom(roomId);
                  if (!room) return null;
                  const selected = selectedRoomId === roomId;

                  return (
                    <VirtualTile
                      virtualItem={vItem}
                      key={vItem.key}
                      ref={virtualizer.measureElement}
                    >
                      <div
                        style={
                          hideText
                            ? {
                                padding: '0',
                                width: '100%',
                                aspectRatio: 1,
                                display: 'flex',
                                flexDirection: 'column',
                              }
                            : {}
                        }
                      >
                        <RoomNavItem
                          room={room}
                          selected={selected}
                          showAvatar
                          direct
                          customDMCards={customDMCards}
                          hideText={hideText}
                          linkPath={
                            room.getType() === CustomRoomType.Forum
                              ? getDirectForumPath(getCanonicalAliasOrRoomId(mx, roomId))
                              : getDirectRoomPath(getCanonicalAliasOrRoomId(mx, roomId))
                          }
                          notificationMode={getRoomNotificationMode(
                            notificationPreferences,
                            room.roomId
                          )}
                          joinCallOnSingleClick={joinCallOnSingleClick}
                        />
                      </div>
                    </VirtualTile>
                  );
                })}
              </div>
              <div style={{ height: toRem(40) }} />
            </Box>
          </PageNavContent>
        )}
      </div>
    </PageNavShell>
  );
}

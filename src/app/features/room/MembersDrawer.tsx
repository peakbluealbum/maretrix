import type { ChangeEventHandler, MouseEventHandler } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Avatar,
  Badge,
  Box,
  Chip,
  Header,
  IconButton,
  Input,
  MenuItem,
  Scroll,
  Spinner,
  Text,
  Tooltip,
  config,
  toRem,
} from 'folds';
import { TooltipProvider } from '$components/overlay-stack';
import type { MatrixClient, Room, RoomMember } from '$types/matrix-sdk';
import { useVirtualizer } from '@tanstack/react-virtual';
import classNames from 'classnames';

import { AvatarPresence, PresenceBadge } from '$components/presence';
import { useUserPresence } from '$hooks/useUserPresence';
import { useMatrixClient } from '$hooks/useMatrixClient';
import type { SearchItemStrGetter, UseAsyncSearchOptions } from '$hooks/useAsyncSearch';
import { useAsyncSearch } from '$hooks/useAsyncSearch';
import { useDebounce } from '$hooks/useDebounce';
import { TypingIndicator } from '$components/typing-indicator';
import { getAvatarUrl, getMemberDisplayName, getMemberSearchStr } from '$utils/room/display';
import { getMxIdLocalPart } from '$utils/matrix';
import { useSetSetting, useSetting } from '$state/hooks/settings';
import { settingsAtom } from '$state/settings';
import { useAtomValue } from 'jotai';
import { nicknamesAtom } from '$state/nicknames';
import { ScrollTopContainer } from '$components/scroll-top-container';
import { UserAvatar } from '$components/user-avatar';
import {
  ArrowsDownUp,
  CaretUp,
  chipIcon,
  composerIcon,
  Funnel,
  Lock,
  MagnifyingGlass,
  Phone,
  PushPin,
  userFallbackIcon,
  X,
} from '$components/icons/phosphor';
import { useRoomTypingMember } from '$hooks/useRoomTypingMembers';
import { useRoomName, useRoomTopic } from '$hooks/useRoomMeta';
import { useRoomPinnedEvents } from '$hooks/useRoomPinnedEvents';
import { useRoomEvent } from '$hooks/useRoomEvent';
import { useSyncState } from '$hooks/useSyncState';
import { useCallMembers, useCallSession } from '$hooks/useCall';
import { useCallJoined, useCallStart } from '$hooks/useCallEmbed';
import { useCallStartCapabilities } from '$features/call/useCallStartCapabilities';
import { useCallPreferences } from '$state/hooks/callPreferences';
import { callEmbedAtom } from '$state/callEmbed';
import { useIsDirectRoom } from '$hooks/useRoom';
import { useMediaAuthentication } from '$hooks/useMediaAuthentication';
import { useMembershipFilter, useMembershipFilterMenu } from '$hooks/useMemberFilter';
import { useMemberPowerSort, useMemberSort, useMemberSortMenu } from '$hooks/useMemberSort';
import { useGetMemberPowerLevel, usePowerLevelsContext } from '$hooks/usePowerLevels';
import { MemberMenuList } from '$components/MemberSortMenu';
import { ResponsiveMenu } from '$components/ResponsiveMenu';
import { useMenuAnchor } from '$hooks/useMenuAnchor';
import { RoomPinMenu } from './room-pin-menu';
import { CustomAccountDataEvent } from '$types/matrix/accountData';
import { getClientSyncDiagnostics } from '$client/initMatrix';
import { createLogger } from '$utils/debug';
import { useOpenUserRoomProfile, useUserRoomProfileState } from '$state/hooks/userRoomProfile';
import { useSpaceOptionally } from '$hooks/useSpace';
import { ContainerColor } from '$styles/ContainerColor.css';
import { useFlattenPowerTagMembers, useGetMemberPowerTag } from '$hooks/useMemberPowerTag';
import { useRoomCreators } from '$hooks/useRoomCreators';
import { useMaretrixCosmetics } from '$hooks/useMaretrixCosmetics';
import { useActiveTheme, useThemeNames } from '$hooks/useTheme';
import { formatCompactNumber } from '$utils/formatCompactNumber';
import * as css from './MembersDrawer.css';
import { SidebarResizer } from '$pages/client/sidebar/SidebarResizer';
import { useScreenSizeContext, ScreenSize } from '$hooks/useScreenSize';

type MemberDrawerHeaderProps = {
  room: Room;
  hideText?: boolean;
};

const log = createLogger('MembersDrawer');

function ChannelDrawerHeader() {
  return (
    <Header data-part="strip" className={css.MembersDrawerHeader} variant="Background" size="600">
      <Box grow="Yes" alignItems="Center" gap="200">
        <span data-part="panel-glyph">{chipIcon(Lock)}</span>
        <Text size="H5" truncate>
          Channel
        </Text>
      </Box>
    </Header>
  );
}

/** Proof .ng-topicpanel: room name, topic and the encryption line at the top of the channel panel. */
function ChannelInfoBlock({ room }: { room: Room }) {
  const name = useRoomName(room);
  const topic = useRoomTopic(room);
  const encrypted = room.hasEncryptionStateEvent();

  return (
    <Box data-part="channel-info" direction="Column" gap="100" className={css.ChannelInfoBlock}>
      <Text data-part="channel-name" size="H5" truncate>
        {name}
      </Text>
      {topic && (
        <Text data-part="channel-topic" className={css.ChannelTopic} size="T200" priority="300">
          {topic}
        </Text>
      )}
      <span data-part="channel-encryption" className={css.ChannelEncryption}>
        {encrypted ? 'End-to-end encrypted' : 'Unencrypted'}
      </span>
    </Box>
  );
}

/** Proof .ng-pins: the room's pinned messages, newest last, capped at three snippets.
 *  Task 26: the PINNED section is always present — strip + count + an empty state when the room
 *  has no pins (proof order: CHANNEL, MEMBERS, CALL, PINNED).
 *  Task 28: pinned events are resolved the same way the pin menu does — `useRoomEvent` checks the
 *  room state first and fetches via `fetchRoomEvent` when the event is not in the loaded timeline.
 *  The old `room.findEventById` lookup dropped pins outside the timeline, so rooms with pins
 *  showed "No pinned messages". */
const MAX_PINNED = 3;

/** Task 32: same hash the header pin button uses for its read marker (`RoomViewHeader.getPinsHash`). */
async function getPinsHash(pinnedIds: string[]): Promise<string> {
  const sorted = [...pinnedIds].toSorted().join(',');
  const data = new TextEncoder().encode(sorted);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  return hashHex.slice(0, 10);
}

function PinnedEventRow({
  room,
  eventId,
  onOpen,
}: {
  room: Room;
  eventId: string;
  onOpen: (row: HTMLElement) => void;
}) {
  const evt = useRoomEvent(room, eventId);

  if (evt === undefined) {
    return (
      <p data-part="pin-loading" className={css.PinLoading}>
        Loading pinned message…
      </p>
    );
  }
  if (evt === null) return null;

  const body = evt.getContent().body;
  const senderId = evt.getSender();
  if (typeof body !== 'string' || body.length === 0) return null;

  return (
    <Box
      data-part="pin"
      className={css.Pin}
      as="button"
      type="button"
      direction="Column"
      gap="100"
      onClick={(e) => onOpen(e.currentTarget)}
    >
      <b data-part="pin-meta" className={css.PinMeta}>
        {senderId ? (getMemberDisplayName(room, senderId) ?? senderId) : ''} ·{' '}
        {new Date(evt.getTs()).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        })}
      </b>
      <p data-part="pin-body" className={css.PinBody}>
        {body}
      </p>
    </Box>
  );
}

export function PinnedBlock({ room }: { room: Room }) {
  const mx = useMatrixClient();
  const pinnedIds = useRoomPinnedEvents(room);
  const shownIds = pinnedIds.slice(0, MAX_PINNED);
  const hasPins = pinnedIds.length > 0;
  const pinMenu = useMenuAnchor<HTMLElement>();
  const [currentHash, setCurrentHash] = useState('');

  useEffect(() => {
    getPinsHash(pinnedIds)
      .then(setCurrentHash)
      .catch((err) => {
        log.warn('Failed to compute pins hash:', err);
      });
  }, [pinnedIds]);

  // Task 32: clicking a pinned row opens the pinned-messages panel (the same RoomPinMenu the
  // header pin button opens) anchored to that row, and updates the pin read marker like the
  // header does so the unread-pin badge clears.
  const handleOpenPinMenu = (row: HTMLElement) => {
    pinMenu.openAt(row);

    const updateMarker = async () => {
      if (pinnedIds.length === 0) return;
      const hash = await getPinsHash(pinnedIds);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await mx.setRoomAccountData(room.roomId, CustomAccountDataEvent.MaretrixPinStatus as any, {
        hash,
        count: pinnedIds.length,
        last_seen_id: pinnedIds.at(-1),
      });
    };

    updateMarker().catch((err) => {
      log.warn('Failed to update pin marker:', err);
    });
  };

  return (
    <>
      <Box data-part="strip" className={css.SideBlockStrip} direction="Column">
        <Box alignItems="Center" gap="200">
          <span data-part="panel-glyph">{chipIcon(PushPin)}</span>
          <Text size="T200">Pinned</Text>
          <span data-part="count" className={css.Count}>
            {pinnedIds.length}
          </span>
        </Box>
      </Box>
      <ResponsiveMenu
        anchor={pinMenu.anchor}
        requestClose={pinMenu.close}
        position="Left"
        align="Start"
        offset={4}
        menu={<RoomPinMenu room={room} requestClose={pinMenu.close} currentHash={currentHash} />}
      >
        <Box
          data-part="pins"
          data-empty={!hasPins ? 'true' : undefined}
          direction="Column"
          gap="100"
          className={css.SideBlock}
        >
          {!hasPins ? (
            <p data-part="pin-empty" className={css.SideEmpty}>
              No pinned messages
            </p>
          ) : (
            shownIds.map((eventId) => (
              <PinnedEventRow
                key={eventId}
                room={room}
                eventId={eventId}
                onOpen={handleOpenPinMenu}
              />
            ))
          )}
        </Box>
      </ResponsiveMenu>
    </>
  );
}

/** Proof .ng-call: the CALL section is always present (task 26) — strip + count + empty state
 *  when no call is live, the count row when members are in the call.
 *  Task 28: when a call has members, show the proof's JOIN button wired to the same call-join
 *  action as the header call button (`useCallStart` → `CallEmbed.getIntent` picks JoinExisting*
 *  while a call is ongoing). JOIN only — mute lives in the call embed itself. */
export function CallBlock({ room }: { room: Room }) {
  const callSession = useCallSession(room);
  const callMembers = useCallMembers(room, callSession);
  const direct = useIsDirectRoom();
  const callPref = useCallPreferences();
  const startCall = useCallStart(direct);
  const callEmbed = useAtomValue(callEmbedAtom);
  const joined = useCallJoined(callEmbed);
  const callStartCapabilities = useCallStartCapabilities(room);

  const hasCall = callMembers.length > 0;
  const isJoinedInThisRoom = joined && callEmbed?.roomId === room.roomId;
  const callStartingInThisRoom = !!callEmbed && callEmbed.roomId === room.roomId && !joined;
  const inAnotherCall = !!callEmbed && callEmbed.roomId !== room.roomId;
  const showJoin = hasCall && callStartCapabilities.canRenderCallButton && !isJoinedInThisRoom;
  const joinDisabled = !callStartCapabilities.canStart || inAnotherCall || callStartingInThisRoom;
  const joinHint = inAnotherCall
    ? 'Already in another call'
    : callStartingInThisRoom
      ? 'Call is starting'
      : undefined;

  const handleJoin = () => {
    startCall(room, {
      microphone: callPref.microphone,
      video: false,
      sound: callPref.sound,
    });
  };

  return (
    <>
      <Box data-part="strip" className={css.SideBlockStrip} direction="Column">
        <Box alignItems="Center" gap="200">
          <span data-part="panel-glyph">{chipIcon(Phone)}</span>
          <Text size="T200">Call</Text>
          <span data-part="count" className={css.Count}>
            {callMembers.length}
          </span>
        </Box>
      </Box>
      <Box
        data-part="call"
        data-empty={!hasCall ? 'true' : undefined}
        direction="Column"
        gap="100"
        className={css.SideBlock}
      >
        {!hasCall ? (
          <p data-part="call-empty" className={css.SideEmpty}>
            No active call
          </p>
        ) : (
          <>
            <p
              data-part="call-status"
              className={css.CallStatus}
            >{`${callMembers.length} in call`}</p>
            {showJoin && (
              <button
                type="button"
                data-part="call-join"
                className={css.CallJoinButton}
                onClick={handleJoin}
                disabled={joinDisabled}
                title={joinHint}
              >
                Join
              </button>
            )}
          </>
        )}
      </Box>
    </>
  );
}

/** Task 28: proof-style STATUS block with values that are actually measured — the client sync
 *  state (from `useSyncState`, the existing sync-state hook) and a homeserver reachability /
 *  latency probe: a `GET <baseUrl>/_matrix/client/versions` timed with `performance.now()`,
 *  refreshed every 30 s, 5 s timeout. Nothing here is sampled or invented. */
const STATUS_PROBE_INTERVAL_MS = 30_000;
const STATUS_PROBE_TIMEOUT_MS = 5_000;

type StatusTone = 'live' | 'warn' | 'off';

const SYNC_STATE_COPY: Record<string, { label: string; tone: StatusTone }> = {
  SYNCING: { label: 'Live', tone: 'live' },
  PREPARED: { label: 'Ready', tone: 'live' },
  CATCHUP: { label: 'Catching up', tone: 'warn' },
  RECONNECTING: { label: 'Reconnecting', tone: 'warn' },
  ERROR: { label: 'Error', tone: 'off' },
  STOPPED: { label: 'Stopped', tone: 'off' },
};

export function StatusBlock() {
  const mx = useMatrixClient();
  const [syncState, setSyncState] = useState<string | null>(() => mx.getSyncState());
  useSyncState(mx, (state) => setSyncState(state));
  // Task 32: the transport actually running (sliding vs classic) — `getSlidingSyncManager` is
  // only registered when sliding sync started, so a server without support reports classic.
  const syncKind =
    getClientSyncDiagnostics(mx).transport === 'sliding' ? 'Sliding sync' : 'Classic sync';

  const [probe, setProbe] = useState<{ reachable: boolean | null; latencyMs: number | null }>({
    reachable: null,
    latencyMs: null,
  });

  useEffect(() => {
    let cancelled = false;

    const runProbe = async () => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), STATUS_PROBE_TIMEOUT_MS);
      const startedAt = performance.now();
      try {
        const res = await fetch(`${mx.baseUrl.replace(/\/+$/, '')}/_matrix/client/versions`, {
          signal: controller.signal,
          cache: 'no-store',
        });
        const elapsed = Math.round(performance.now() - startedAt);
        if (cancelled) return;
        setProbe(
          res.ok ? { reachable: true, latencyMs: elapsed } : { reachable: false, latencyMs: null }
        );
      } catch {
        if (!cancelled) setProbe({ reachable: false, latencyMs: null });
      } finally {
        clearTimeout(timer);
      }
    };

    void runProbe();
    const interval = setInterval(() => void runProbe(), STATUS_PROBE_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [mx]);

  const syncCopy = syncState
    ? (SYNC_STATE_COPY[syncState] ?? { label: syncState, tone: 'warn' as StatusTone })
    : { label: 'Connecting', tone: 'warn' as StatusTone };
  const serverTone: StatusTone =
    probe.reachable === null ? 'warn' : probe.reachable ? 'live' : 'off';
  const serverLabel =
    probe.reachable === null
      ? 'Checking'
      : probe.reachable
        ? `${probe.latencyMs ?? 0} ms`
        : 'Unreachable';

  return (
    <>
      <Box data-part="strip" className={css.SideBlockStrip} direction="Column">
        <Box alignItems="Center" gap="200">
          <span data-part="status-dot" data-tone={syncCopy.tone} className={css.StatusDot} />
          <Text size="T200">Status</Text>
        </Box>
      </Box>
      <Box data-part="status" direction="Column" gap="100" className={css.SideBlock}>
        <div
          data-part="status-row"
          data-sync-kind={syncKind === 'Sliding sync' ? 'sliding' : 'classic'}
          className={css.StatusRow}
          title={`Client sync state — ${syncKind}`}
        >
          <span data-part="status-label" className={css.StatusLabel}>
            {syncKind}
          </span>
          <span data-part="status-value" data-tone={syncCopy.tone} className={css.StatusValue}>
            <span data-part="status-dot" data-tone={syncCopy.tone} className={css.StatusDot} />
            {syncCopy.label}
          </span>
        </div>
        <div
          data-part="status-row"
          className={css.StatusRow}
          title="Time to GET /_matrix/client/versions on the homeserver, every 30 s"
        >
          <span data-part="status-label" className={css.StatusLabel}>
            Server
          </span>
          <span data-part="status-value" data-tone={serverTone} className={css.StatusValue}>
            <span data-part="status-dot" data-tone={serverTone} className={css.StatusDot} />
            {serverLabel}
          </span>
        </div>
      </Box>
    </>
  );
}

/** Proof .ng-titleblock: the panel footer spec block. Build = app version, Theme = active theme
 *  name. (The proof's SDK cell has no public version export in matrix-js-sdk, so it is not filled.) */
export function PanelTitleBlock() {
  const theme = useActiveTheme();
  const themeNames = useThemeNames();
  const themeName = theme.remoteFullUrl ? 'Custom' : (themeNames[theme.id] ?? theme.id);

  return (
    <Box data-part="titleblock" className={css.TitleBlock}>
      <div data-part="titleblock-cell" className={css.TitleBlockCell}>
        <span className={css.TitleBlockLabel}>Build</span>
        <b className={css.TitleBlockValue}>{`v${APP_VERSION}`}</b>
      </div>
      <div data-part="titleblock-cell" className={css.TitleBlockCell}>
        <span className={css.TitleBlockLabel}>Theme</span>
        <b className={css.TitleBlockValue}>{themeName}</b>
      </div>
    </Box>
  );
}
function MemberDrawerHeader({ room, hideText }: MemberDrawerHeaderProps) {
  const setPeopleDrawer = useSetSetting(settingsAtom, 'isPeopleDrawer');

  return (
    <Header data-part="strip" className={css.MembersDrawerHeader} variant="Background" size="600">
      <Box grow="Yes" alignItems="Center" gap="200">
        {!hideText && (
          <Box grow="Yes" alignItems="Center" gap="200">
            <Text title={`${room.getJoinedMemberCount()} Members`} size="H5" truncate>
              <span data-part="count" className={css.Count}>
                {formatCompactNumber(room.getJoinedMemberCount())}
              </span>
              {' Members'}
            </Text>
          </Box>
        )}
        <Box shrink="No" alignItems="Center">
          <TooltipProvider
            position="Bottom"
            align="End"
            offset={4}
            tooltip={
              <Tooltip>
                <Text>Close</Text>
              </Tooltip>
            }
          >
            {(triggerRef) => (
              <IconButton
                ref={triggerRef}
                data-part="panel-close"
                variant="Background"
                onClick={() => setPeopleDrawer(false)}
              >
                {composerIcon(X)}
              </IconButton>
            )}
          </TooltipProvider>
        </Box>
      </Box>
    </Header>
  );
}

type MemberItemProps = {
  mx: MatrixClient;
  useAuthentication: boolean;
  room: Room;
  member: RoomMember;
  onClick: MouseEventHandler<HTMLButtonElement>;
  pressed?: boolean;
  typing?: boolean;
  hideText?: boolean;
};
function MemberItem({
  mx,
  useAuthentication,
  room,
  member,
  onClick,
  pressed,
  typing,
  hideText,
}: MemberItemProps) {
  const nicknames = useAtomValue(nicknamesAtom);
  const name =
    getMemberDisplayName(room, member.userId, nicknames) ??
    getMxIdLocalPart(member.userId) ??
    member.userId;

  // Increased the request size to 128x128 to maintain quality for the larger avatar
  const avatarMxcUrl = member.getMxcAvatarUrl();
  const avatarUrl = getAvatarUrl(mx, avatarMxcUrl, 128, useAuthentication);

  const presence = useUserPresence(member.userId);
  const { color, font } = useMaretrixCosmetics(member.userId, room);
  const MemberAvatar = (
    <div
      style={{
        position: 'relative',
        width: toRem(40),
        height: toRem(40),
        transform: 'scale(0.85)',
        transformOrigin: 'center',
      }}
    >
      <AvatarPresence
        badge={
          presence && presence.lastActiveTs !== 0 ? (
            <PresenceBadge presence={presence.presence} size="200" />
          ) : undefined
        }
      >
        <Avatar size="300" radii="400">
          <UserAvatar
            userId={member.userId}
            src={avatarUrl ?? undefined}
            alt={name}
            renderFallback={() => userFallbackIcon('md')}
          />
        </Avatar>
      </AvatarPresence>
    </div>
  );

  if (hideText)
    return (
      <IconButton
        onClick={onClick}
        size="300"
        aria-pressed={pressed}
        data-user-id={member.userId}
        style={{ padding: '0' }}
      >
        {MemberAvatar}
      </IconButton>
    );
  return (
    <MenuItem
      data-part="member"
      style={{ padding: `0 ${config.space.S200}` }}
      aria-pressed={pressed}
      data-user-id={member.userId}
      variant="Background"
      radii="400"
      onClick={onClick}
      before={MemberAvatar}
      after={
        typing && (
          <Badge size="300" variant="Secondary" fill="Soft" radii="Pill" outlined>
            <TypingIndicator size="300" />
          </Badge>
        )
      }
    >
      <Box direction="Column" grow="Yes" gap="0">
        <Text size="T300" truncate style={{ color, fontFamily: font, lineHeight: '1.2' }}>
          {name}
        </Text>
        {presence?.status && (
          <Text
            size="T200"
            truncate
            style={{
              opacity: config.opacity.P300,
              fontFamily: font,
              marginTop: '-2px',
            }}
          >
            {presence.status}
          </Text>
        )}
      </Box>
    </MenuItem>
  );
}

const SEARCH_OPTIONS: UseAsyncSearchOptions = {
  limit: 1000,
  matchOptions: {
    contain: true,
  },
};

const mxIdToName = (mxId: string) => getMxIdLocalPart(mxId) ?? mxId;

type MembersDrawerProps = {
  room: Room;
  members: RoomMember[];
};
export function MembersDrawer({ room, members }: MembersDrawerProps) {
  const mx = useMatrixClient();
  const nicknames = useAtomValue(nicknamesAtom);
  const useAuthentication = useMediaAuthentication();
  const scrollRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const scrollTopAnchorRef = useRef<HTMLDivElement>(null);
  const powerLevels = usePowerLevelsContext();
  const creators = useRoomCreators(room);
  const getPowerTag = useGetMemberPowerTag(room, creators, powerLevels);
  const getPowerLevel = useGetMemberPowerLevel(powerLevels);

  const fetchingMembers = members.length < room.getJoinedMemberCount();
  const openUserRoomProfile = useOpenUserRoomProfile();
  const space = useSpaceOptionally();
  const openProfileUserId = useUserRoomProfileState()?.userId;

  const membershipFilterMenu = useMembershipFilterMenu();
  const sortFilterMenu = useMemberSortMenu();
  const [sortFilterIndex, setSortFilterIndex] = useSetting(settingsAtom, 'memberSortFilterIndex');
  const [membershipFilterIndex, setMembershipFilterIndex] = useState(0);

  const membershipFilter = useMembershipFilter(membershipFilterIndex, membershipFilterMenu);
  const memberSort = useMemberSort(sortFilterIndex, sortFilterMenu);
  const memberPowerSort = useMemberPowerSort(creators, getPowerLevel);

  const typingMembers = useRoomTypingMember(room.roomId);

  const filteredMembers = useMemo(
    () =>
      members.filter(membershipFilter.filterFn).toSorted(memberSort.sortFn).sort(memberPowerSort),
    [members, membershipFilter, memberSort, memberPowerSort]
  );

  const getRoomMemberStr = useCallback<SearchItemStrGetter<RoomMember>>(
    (m, query) => getMemberSearchStr(m, query, mxIdToName, nicknames),
    [nicknames]
  );

  const [result, search, resetSearch] = useAsyncSearch(
    filteredMembers,
    getRoomMemberStr,
    SEARCH_OPTIONS
  );
  if (!result && searchInputRef.current?.value) search(searchInputRef.current.value);

  const processMembers = result ? result.items : filteredMembers;

  const PLTagOrRoomMember = useFlattenPowerTagMembers(processMembers, getPowerTag);

  const virtualizer = useVirtualizer({
    count: PLTagOrRoomMember.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 40,
    overscan: 10,
  });

  const handleSearchChange: ChangeEventHandler<HTMLInputElement> = useDebounce(
    useCallback(
      (evt) => {
        if (evt.target.value) search(evt.target.value);
        else resetSearch();
      },
      [search, resetSearch]
    ),
    { wait: 200 }
  );

  const handleMemberClick: MouseEventHandler<HTMLButtonElement> = (evt) => {
    const btn = evt.currentTarget as HTMLButtonElement;
    const userId = btn.getAttribute('data-user-id');
    if (!userId) return;

    const cords = btn.getBoundingClientRect();
    // BODGE, dependent on menuItem height staying at toRem(40)
    cords.y = Math.min(cords.y, window.innerHeight - 42);

    openUserRoomProfile(room.roomId, space?.roomId, userId, undefined, cords, 'Left');
  };

  const [memberSidebarWidth, setMemberSidebarWidth] = useSetting(
    settingsAtom,
    'memberSidebarWidth'
  );
  const [curWidth, setCurWidth] = useState(memberSidebarWidth);
  useEffect(() => {
    setCurWidth(memberSidebarWidth);
  }, [memberSidebarWidth]);

  const screenSize = useScreenSizeContext();
  const isMobile = screenSize === ScreenSize.Mobile;
  const hideText = curWidth <= 80 && !isMobile;
  const filterMenu = useMenuAnchor<HTMLButtonElement>();
  const sortMenu = useMenuAnchor<HTMLButtonElement>();
  return (
    <Box
      data-part="panel"
      className={classNames(css.MembersDrawer, ContainerColor({ variant: 'Background' }))}
      shrink="No"
      direction="Column"
      style={{
        position: 'relative',
        width: isMobile ? '100%' : toRem(curWidth),
      }}
    >
      {!hideText && <ChannelDrawerHeader />}
      {!hideText && <ChannelInfoBlock room={room} />}
      <MemberDrawerHeader room={room} hideText={hideText} />
      <Box className={css.MemberDrawerContentBase} grow="Yes">
        {!isMobile && (
          <SidebarResizer
            setCurWidth={setCurWidth}
            sidebarWidth={memberSidebarWidth}
            setSidebarWidth={setMemberSidebarWidth}
            instep={50}
            outstep={176}
            minValue={50}
            maxValue={350}
            isReversed
          />
        )}
        <Scroll ref={scrollRef} variant="Background" size="300" visibility="Hover" hideTrack>
          <Box className={css.MemberDrawerContent} direction="Column" gap="200">
            {!hideText && (
              <>
                <Box
                  ref={scrollTopAnchorRef}
                  className={css.DrawerGroup}
                  direction="Column"
                  gap="200"
                >
                  <Box alignItems="Center" justifyContent="SpaceBetween" gap="200">
                    <ResponsiveMenu
                      anchor={filterMenu.anchor}
                      requestClose={filterMenu.close}
                      position="Bottom"
                      align="Start"
                      offset={4}
                      menu={
                        <MemberMenuList
                          items={membershipFilterMenu}
                          selected={membershipFilterIndex}
                          onSelect={setMembershipFilterIndex}
                          requestClose={filterMenu.close}
                        />
                      }
                    >
                      <Chip
                        data-part="panel-chip"
                        onClick={filterMenu.triggerProps.onClick}
                        variant="Background"
                        size="400"
                        radii="300"
                        before={chipIcon(Funnel)}
                      >
                        <Text size="T200">{membershipFilter.name}</Text>
                      </Chip>
                    </ResponsiveMenu>
                    <ResponsiveMenu
                      anchor={sortMenu.anchor}
                      requestClose={sortMenu.close}
                      position="Bottom"
                      align="End"
                      offset={4}
                      menu={
                        <MemberMenuList
                          items={sortFilterMenu}
                          selected={sortFilterIndex}
                          onSelect={setSortFilterIndex}
                          requestClose={sortMenu.close}
                        />
                      }
                    >
                      <Chip
                        data-part="panel-chip"
                        onClick={sortMenu.triggerProps.onClick}
                        variant="Background"
                        size="400"
                        radii="300"
                        after={chipIcon(ArrowsDownUp)}
                      >
                        <Text size="T200">{memberSort.name}</Text>
                      </Chip>
                    </ResponsiveMenu>
                  </Box>
                  <Box data-part="member-search" direction="Column" gap="100">
                    <Input
                      ref={searchInputRef}
                      onChange={handleSearchChange}
                      style={{ paddingRight: config.space.S200 }}
                      placeholder="Type name..."
                      variant="Surface"
                      size="400"
                      radii="400"
                      before={<span data-part="panel-glyph">{chipIcon(MagnifyingGlass)}</span>}
                      after={
                        result && (
                          <Chip
                            variant={result.items.length > 0 ? 'Success' : 'Critical'}
                            size="400"
                            radii="Pill"
                            aria-pressed
                            onClick={() => {
                              if (searchInputRef.current) {
                                searchInputRef.current.value = '';
                                searchInputRef.current.focus();
                              }
                              resetSearch();
                            }}
                            after={chipIcon(X)}
                          >
                            <Text size="B300">{`${result.items.length || 'No'} ${
                              result.items.length === 1 ? 'Result' : 'Results'
                            }`}</Text>
                          </Chip>
                        )
                      }
                    />
                  </Box>
                </Box>

                <ScrollTopContainer scrollRef={scrollRef} anchorRef={scrollTopAnchorRef}>
                  <IconButton
                    onClick={() => virtualizer.scrollToOffset(0)}
                    variant="Surface"
                    radii="Pill"
                    outlined
                    size="300"
                    aria-label="Scroll to Top"
                  >
                    {composerIcon(CaretUp)}
                  </IconButton>
                </ScrollTopContainer>

                {!fetchingMembers && !result && processMembers.length === 0 && (
                  <Text style={{ padding: config.space.S300 }} align="Center">
                    {`No "${membershipFilter.name}" Members`}
                  </Text>
                )}
              </>
            )}
            <Box className={css.MembersGroup} direction="Column" gap="100">
              <div
                style={{
                  position: 'relative',
                  height: virtualizer.getTotalSize(),
                }}
              >
                {virtualizer.getVirtualItems().map((vItem) => {
                  const tagOrMember = PLTagOrRoomMember[vItem.index];
                  if (!tagOrMember) return null;
                  if (!('userId' in tagOrMember)) {
                    return (
                      <Text
                        data-part="section-label"
                        style={{
                          transform: `translateY(${vItem.start}px)`,
                        }}
                        data-index={vItem.index}
                        ref={virtualizer.measureElement}
                        key={`${room.roomId}-${vItem.index}`}
                        className={classNames(css.MembersGroupLabel, css.DrawerVirtualItem)}
                        size="L400"
                        truncate={hideText}
                      >
                        {tagOrMember.name}
                      </Text>
                    );
                  }

                  return (
                    <div
                      style={{
                        transform: `translateY(${vItem.start}px)`,
                      }}
                      className={css.DrawerVirtualItem}
                      data-index={vItem.index}
                      key={`${room.roomId}-${tagOrMember.userId}`}
                      ref={virtualizer.measureElement}
                    >
                      <MemberItem
                        mx={mx}
                        useAuthentication={useAuthentication}
                        room={room}
                        member={tagOrMember}
                        onClick={handleMemberClick}
                        pressed={openProfileUserId === tagOrMember.userId}
                        typing={typingMembers.some(
                          (receipt) => receipt.userId === tagOrMember.userId
                        )}
                        hideText={hideText}
                      />
                    </div>
                  );
                })}
              </div>
            </Box>

            {fetchingMembers && (
              <Box justifyContent="Center">
                <Spinner />
              </Box>
            )}

            {!hideText && (
              <>
                <CallBlock room={room} />
                <PinnedBlock room={room} />
                <StatusBlock />
              </>
            )}
          </Box>
        </Scroll>
      </Box>
      {!hideText && !isMobile && <PanelTitleBlock />}
    </Box>
  );
}

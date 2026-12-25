import { useNavigate } from 'react-router';
import { useAtomValue } from 'jotai';
import {
  SidebarAvatar,
  SidebarUnreadBadge,
  SidebarItemTooltip,
  SidebarItem,
} from '$components/sidebar';
import {
  getInboxInvitesPath,
  getInboxNotificationsPath,
  getInboxPath,
  joinPathComponent,
} from '$pages/pathUtils';
import {
  useInboxBookmarksSelected,
  useInboxInvitesSelected,
  useInboxNotificationsSelected,
  useInboxSelected,
} from '$hooks/router/useRouteSelected';
import { ScreenSize, useScreenSizeContext } from '$hooks/useScreenSize';
import { useNavToActivePathAtom } from '$state/hooks/navToActivePath';
import { useInviteCount } from '$hooks/useInviteCount';
import { useInboxNotificationCount } from '$hooks/useInboxNotificationCount';
import { Text, Box, color } from 'folds';
import { EnvelopeSimple, getPhosphorIconSize, Tray } from '$components/icons/phosphor';
import { accentGlowStyle } from '$styles/accent';
import { BookmarkIcon, ChatCircleDotsIcon } from '@phosphor-icons/react';
import { useMobileTapActivation } from '$hooks/useMobileTapActivation';

export function InboxTab({
  isBottom,
  isMobile,
  rail,
}: {
  isBottom?: boolean;
  isMobile?: boolean;
  rail?: boolean;
}) {
  const screenSize = useScreenSizeContext();
  const navigate = useNavigate();
  const navToActivePath = useAtomValue(useNavToActivePathAtom());
  const inboxSelected = useInboxSelected();
  const inviteCount = useInviteCount();
  const notificationCount = useInboxNotificationCount();
  const totalBadge = inviteCount + notificationCount;
  const opened = inboxSelected;
  const InboxIconSize = getPhosphorIconSize(isBottom ? 'inline' : 'toolbar');

  const notificationsSelected = useInboxNotificationsSelected();
  const bookmarksSelected = useInboxBookmarksSelected();
  const invitesSelected = useInboxInvitesSelected();

  const handleInboxClick = () => {
    if (screenSize === ScreenSize.Mobile) {
      navigate(getInboxPath());
      return;
    }
    const activePath = navToActivePath.get('inbox');
    if (activePath) {
      navigate(joinPathComponent(activePath));
      return;
    }

    const path = inviteCount > 0 ? getInboxInvitesPath() : getInboxNotificationsPath();
    navigate(path);
  };
  // `rail` (task 29): mobile rail tile in the sidebar drawer — tap activation on, no label.
  const mobileTapActivation = useMobileTapActivation(
    isMobile ?? rail ?? false,
    handleInboxClick,
    handleInboxClick
  );

  return (
    <SidebarItem active={opened && !isMobile} isBottom={isBottom}>
      <SidebarItemTooltip tooltip="Inbox" position={isBottom ? 'Top' : 'Right'}>
        {(triggerRef) => (
          <Box direction="Column" alignItems="Center">
            <SidebarAvatar
              as="button"
              ref={triggerRef}
              outlined={!isMobile}
              {...mobileTapActivation}
              size={'400'}
            >
              {(notificationsSelected && (
                <ChatCircleDotsIcon
                  size={InboxIconSize}
                  weight="fill"
                  color={color.Primary.Main}
                  style={accentGlowStyle}
                />
              )) ||
                (bookmarksSelected && (
                  <BookmarkIcon
                    size={InboxIconSize}
                    weight="fill"
                    color={color.Primary.Main}
                  style={accentGlowStyle}
                  />
                )) ||
                (invitesSelected && (
                  <EnvelopeSimple
                    size={InboxIconSize}
                    weight="fill"
                    color={color.Primary.Main}
                  style={accentGlowStyle}
                  />
                )) || (
                  <Tray
                    size={InboxIconSize}
                    weight={inboxSelected ? 'fill' : 'regular'}
                    color={color.Primary.Main}
                  style={accentGlowStyle}
                  />
                )}
            </SidebarAvatar>
            {isMobile && (
              <Text size="B300" priority="300">
                Inbox
              </Text>
            )}
          </Box>
        )}
      </SidebarItemTooltip>
      {totalBadge > 0 && <SidebarUnreadBadge highlight count={totalBadge} />}
    </SidebarItem>
  );
}

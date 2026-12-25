import { SidebarAvatar, SidebarItem, SidebarItemTooltip } from '$components/sidebar';
import { ListMagnifyingGlassIcon } from '@phosphor-icons/react';
import { getPhosphorIconSize } from '$components/icons/phosphor';
import { accentGlowStyle } from '$styles/accent';
import { Text, Box, color } from 'folds';
import { getNavigatePath } from '$pages/pathUtils';
import { useOpenShallowRoute } from '$pages/client/useShallowRoute';
import { useNavigateSelected } from '$hooks/router/useRouteSelected';
import { useMobileTapActivation } from '$hooks/useMobileTapActivation';

export function NavigateTab({
  isBottom,
  isMobile,
  rail,
}: {
  isBottom?: boolean;
  isMobile?: boolean;
  rail?: boolean;
}) {
  const isNavigate = useNavigateSelected();
  const openShallowRoute = useOpenShallowRoute();
  const open = () => openShallowRoute(getNavigatePath());
  // `rail` (task 29): mobile rail tile in the sidebar drawer — tap activation on, no label.
  const mobileTapActivation = useMobileTapActivation(isMobile ?? rail ?? false, open);

  return (
    <SidebarItem active={isNavigate && !isMobile} isBottom={isBottom}>
      <SidebarItemTooltip tooltip="Search" position={isBottom ? 'Top' : 'Right'}>
        {(triggerRef) => (
          <Box direction="Column" alignItems="Center">
            <SidebarAvatar
              as="button"
              ref={triggerRef}
              outlined={!isMobile}
              {...mobileTapActivation}
              size={'400'}
            >
              <ListMagnifyingGlassIcon
                size={getPhosphorIconSize(isBottom ? 'inline' : 'toolbar')}
                weight={isNavigate ? 'fill' : 'regular'}
                color={color.Primary.Main}
                style={accentGlowStyle}
              />
            </SidebarAvatar>
            {isMobile && (
              <Text size="B300" priority="300">
                Navigate
              </Text>
            )}
          </Box>
        )}
      </SidebarItemTooltip>
    </SidebarItem>
  );
}

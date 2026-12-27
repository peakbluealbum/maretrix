import { SidebarAvatar, SidebarItem, SidebarItemTooltip } from '$components/sidebar';
import { GearSix, getPhosphorIconSize } from '$components/icons/phosphor';
import { accentGlowStyle } from '$styles/accent';
import { useOpenSettings } from '$features/settings';
import { useMobileTapActivation } from '$hooks/useMobileTapActivation';
import { matchPath } from 'react-router';
import { SETTINGS_PATH } from '$pages/paths';
import { color } from 'folds';

export function SettingsTab({
  isBottom,
  isMobile,
  rail,
}: {
  isBottom?: boolean;
  isMobile?: boolean;
  rail?: boolean;
}) {
  const opened = !!matchPath(SETTINGS_PATH, location.pathname);
  const openSettings = useOpenSettings();
  // `rail` (task 40): mobile rail tile — tap activation on, same as the other rail tabs, so
  // the first tap after swiping the drawer open is not swallowed by Android WebView.
  const mobileTapActivation = useMobileTapActivation(isMobile ?? rail ?? false, () =>
    openSettings()
  );

  return (
    <SidebarItem active={opened} isBottom={isBottom}>
      <SidebarItemTooltip tooltip="Settings" position={isBottom ? 'Top' : 'Right'}>
        {(triggerRef) => (
          <SidebarAvatar
            as="button"
            ref={triggerRef}
            outlined
            {...mobileTapActivation}
            size={'400'}
          >
            <GearSix
              size={getPhosphorIconSize(isBottom ? 'inline' : 'toolbar')}
              weight={opened ? 'fill' : 'regular'}
              color={color.Primary.Main}
              style={accentGlowStyle}
            />
          </SidebarAvatar>
        )}
      </SidebarItemTooltip>
    </SidebarItem>
  );
}

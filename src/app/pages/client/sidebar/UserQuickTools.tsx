import { Box, config, toRem } from 'folds';
import { InboxTab } from './InboxTab';
import { NavigateTab } from './NavigateTab';
import { SettingsTab } from './SettingsTab';
import * as css from './UserQuickTools.css';
import { UserMenuTab } from './UserMenuTab';

export function UserQuickTools({
  width,
  compact,
}: {
  isCollapsed?: boolean;
  underOutstep?: boolean;
  width?: number;
  compact: boolean;
}) {
  // The mobile bottom bar is folded into the sidebar drawer rail (task 29): SidebarNav renders
  // the four tabs (Messages, Inbox, Navigate, Account) on mobile, so the compact strip renders
  // nothing. The desktop strip under the room list is unchanged.
  if (compact) return null;

  const isCollapsed = (width ?? 0) < 190 + 66;

  return (
    <>
      {/* Doing it properly and nicely would require a major rewrite that would cause more trouble*/}
      {!isCollapsed && (
        <div style={{ position: 'relative' }}>
          <Box
            direction="Row"
            justifyContent="SpaceBetween"
            alignItems="Center"
            className={css.UserQuickTools}
            style={{
              width: toRem(width ?? 100),
              position: 'absolute',
              right: '0',
              padding: `0 ${config.space.S300}`,
            }}
          >
            <UserMenuTab isBottom />
            <Box
              shrink="No"
              grow="No"
              style={{
                gap: config.space.S300,
              }}
            >
              {!isCollapsed && (
                <>
                  <InboxTab isBottom />
                  <NavigateTab isBottom />
                  <SettingsTab isBottom />
                </>
              )}
            </Box>
          </Box>
        </div>
      )}
    </>
  );
}

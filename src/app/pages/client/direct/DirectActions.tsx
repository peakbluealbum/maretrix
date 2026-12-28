import { Link as RouterLink } from 'react-router';
import { MagnifyingGlass, menuIcon, Plus } from '$components/icons/phosphor';
import * as css from './DirectActions.css';

export type DirectActionsProps = {
  hideText: boolean;
  createPath: string;
  searchPath: string;
  createSelected?: boolean;
};

/**
 * The Direct Messages view's top actions — New Chat and Message Search — as one horizontal
 * row of glow buttons (1.2.0-45), the same shape as the Home actions row (1.2.0-34/36) and the
 * Space actions row (1.2.0-42). Presentational: Direct wires the paths and the selected flag.
 */
export function DirectActions({
  hideText,
  createPath,
  searchPath,
  createSelected = false,
}: DirectActionsProps) {
  return (
    <div
      className={css.DirectActions}
      data-part="direct-actions"
      data-hide-text={hideText ? 'true' : 'false'}
      role="group"
      aria-label="Direct message actions"
    >
      <RouterLink
        to={createPath}
        className={css.DirectAction}
        data-part="direct-action"
        aria-label="New Chat"
        aria-current={createSelected ? 'page' : undefined}
        title="New Chat"
      >
        {menuIcon(Plus)}
        {!hideText && <span className={css.DirectActionLabel}>New Chat</span>}
      </RouterLink>
      <RouterLink
        to={searchPath}
        className={css.DirectAction}
        data-part="direct-action"
        aria-label="Message Search"
        title="Message Search"
      >
        {menuIcon(MagnifyingGlass)}
        {!hideText && <span className={css.DirectActionLabel}>Search</span>}
      </RouterLink>
    </div>
  );
}

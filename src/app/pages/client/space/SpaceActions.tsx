import { Link as RouterLink } from 'react-router';
import { Flag, MagnifyingGlass, menuIcon } from '$components/icons/phosphor';
import * as css from './SpaceActions.css';

export type SpaceActionsProps = {
  hideText: boolean;
  lobbyPath: string;
  searchPath: string;
  lobbySelected?: boolean;
  searchSelected?: boolean;
};

/**
 * The space view's top actions — Lobby and Message Search — as one horizontal row of glow
 * buttons (1.2.0-42), the same shape as the Home actions row (1.2.0-34/36), replacing the old
 * vertical NavItem list. Presentational: Space wires the paths and the selected flags.
 */
export function SpaceActions({
  hideText,
  lobbyPath,
  searchPath,
  lobbySelected = false,
  searchSelected = false,
}: SpaceActionsProps) {
  return (
    <div
      className={css.SpaceActions}
      data-part="space-actions"
      data-hide-text={hideText ? 'true' : 'false'}
      role="group"
      aria-label="Space actions"
    >
      <RouterLink
        to={lobbyPath}
        className={css.SpaceAction}
        data-part="space-action"
        aria-label="Lobby"
        aria-current={lobbySelected ? 'page' : undefined}
        title="Lobby"
      >
        {menuIcon(Flag, { weight: lobbySelected ? 'fill' : 'regular' })}
        {!hideText && <span className={css.SpaceActionLabel}>Lobby</span>}
      </RouterLink>
      <RouterLink
        to={searchPath}
        className={css.SpaceAction}
        data-part="space-action"
        aria-label="Message Search"
        aria-current={searchSelected ? 'page' : undefined}
        title="Message Search"
      >
        {menuIcon(MagnifyingGlass, { weight: searchSelected ? 'fill' : 'regular' })}
        {!hideText && <span className={css.SpaceActionLabel}>Search</span>}
      </RouterLink>
    </div>
  );
}

import { style } from '@vanilla-extract/css';
import { color, config, toRem } from 'folds';

/**
 * Home actions row (1.2.0-34; restyled 1.2.0-36). The four home actions sit in one horizontal
 * row of four equal tiles above the room list, in the list column. The Scarlet Register skin
 * (hairline border, field fill, scarlet glyph accent, 2px chip radius) is layered on top by
 * scarlet-register.css ([data-part='home-actions'] / [data-part='home-action']); these rules
 * are the layout and the neutral, token-driven baseline every other theme uses.
 */
export const HomeActions = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  gap: toRem(6),
  paddingLeft: toRem(10),
  paddingRight: toRem(10),
});

/** Collapsed (icon-only) sidebar: two columns of square tiles, like the icon room list. */
export const HomeActionsCollapsed = style({
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
});

export const HomeAction = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: toRem(5),
  minWidth: 0,
  minHeight: toRem(52),
  padding: `${toRem(7)} ${toRem(4)}`,
  boxSizing: 'border-box',
  border: `1px solid ${color.Primary.MainLine}`,
  borderRadius: config.radii.R300,
  backgroundColor: color.Primary.Main,
  color: color.Primary.OnMain,
  cursor: 'pointer',
  textAlign: 'center',
  textDecoration: 'none',
  lineHeight: 1.15,
  selectors: {
    '&:hover': {
      backgroundColor: color.Primary.MainHover,
    },
    '&:active': {
      backgroundColor: color.Primary.MainActive,
    },
    '&:focus-visible': {
      outline: `1px solid ${color.Primary.Main}`,
      outlineOffset: toRem(2),
    },
  },
});

export const HomeActionLabel = style({
  display: 'block',
  maxWidth: '100%',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

import { style } from '@vanilla-extract/css';
import { color, config, toRem } from 'folds';

/**
 * Direct Messages actions row (1.2.0-45). The DM view's two top actions (New Chat, Message
 * Search) sit in one horizontal row of two equal tiles above the DM list, the same shape as
 * the Home actions row (1.2.0-34/36) and the Space actions row (1.2.0-42). The Scarlet
 * Register skin (hairline border, field fill, scarlet glyph accent, 2px chip radius) is
 * layered on top by scarlet-register.css ([data-part='direct-actions'] /
 * [data-part='direct-action']); these rules are the layout and the neutral, token-driven
 * baseline every other theme uses.
 */
export const DirectActions = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: toRem(6),
  paddingLeft: toRem(10),
  paddingRight: toRem(10),
});

export const DirectAction = style({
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

export const DirectActionLabel = style({
  display: 'block',
  maxWidth: '100%',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

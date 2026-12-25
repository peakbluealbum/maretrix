import { style } from '@vanilla-extract/css';
import { config, toRem } from 'folds';

export const MembersDrawer = style({
  width: toRem(266),
});

export const MembersDrawerHeader = style({
  flexShrink: 0,
  padding: `0 ${config.space.S200} 0 ${config.space.S200}`,
  borderBottomWidth: config.borderWidth.B300,
});

export const MemberDrawerContentBase = style({
  position: 'relative',
  overflow: 'hidden',
});

export const MemberDrawerContent = style({
  padding: `${config.space.S200} 0`,
});

export const DrawerGroup = style({
  paddingLeft: config.space.S200,
});

export const MembersGroup = style({
  paddingLeft: config.space.S200,
});
export const MembersGroupLabel = style({
  padding: config.space.S200,
  selectors: {
    '&:not(:first-child)': {
      paddingTop: config.space.S500,
    },
  },
});

export const DrawerVirtualItem = style({
  position: 'absolute',
  top: 0,
  left: 0,
  width: '100%',
});

/** Channel info block at the top of the panel (task 22 §4, proof .ng-topicpanel). */
export const ChannelInfoBlock = style({
  flexShrink: 0,
  padding: `${config.space.S300} ${config.space.S300} ${config.space.S300}`,
  borderBottom: '1px solid var(--mrx-bg-container-line)',
});

/** Section strips inside the panel (Call / Pinned), matching the members header strip. */
export const SideBlockStrip = style({
  flexShrink: 0,
  padding: `0 ${config.space.S300}`,
  minHeight: '34px',
  justifyContent: 'center',
  borderBottom: '1px solid var(--mrx-bg-container-line)',
});

/** Pins / call block body inside the scroll area. */
export const SideBlock = style({
  padding: `${config.space.S200} ${config.space.S300} ${config.space.S300}`,
});

/** JOIN button in the CALL block (task 28, proof .ng-btn): primary fill, hairline, uppercase
 *  mono microtype. Scarlet Register overrides the tokens in scarlet-register.css. */
export const CallJoinButton = style({
  alignSelf: 'flex-start',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: '28px',
  marginTop: '4px',
  padding: '0 14px',
  borderRadius: '2px',
  border: '1px solid var(--mrx-primary-main-line)',
  background: 'var(--mrx-primary-main)',
  color: 'var(--mrx-primary-on-main)',
  fontFamily: 'inherit',
  fontWeight: 500,
  fontSize: '0.62rem',
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  cursor: 'pointer',
  selectors: {
    '&:hover:not(:disabled)': { background: 'var(--mrx-primary-main-hover)' },
    '&:active:not(:disabled)': { background: 'var(--mrx-primary-main-active)' },
    '&:disabled': { opacity: 0.36, cursor: 'not-allowed' },
  },
});

/** STATUS block (task 28): label + live value rows with a status dot (proof C9 dot + word). */
export const StatusRow = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '8px',
  padding: '5px 9px',
  borderLeft: '1px solid var(--mrx-bg-container-line)',
  background: 'var(--mrx-surface-container)',
});

export const StatusLabel = style({
  fontSize: '0.5rem',
  letterSpacing: '0.18em',
  textTransform: 'uppercase',
  color: 'var(--mrx-surface-var-on-container)',
});

export const StatusValue = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  fontSize: '0.62rem',
  letterSpacing: '0.04em',
  color: 'var(--mrx-sec-main)',
  fontVariantNumeric: 'tabular-nums',
});

export const StatusDot = style({
  display: 'inline-block',
  flexShrink: 0,
  width: '5px',
  height: '5px',
  borderRadius: '50%',
  background: 'var(--mrx-surface-var-on-container)',
  selectors: {
    "&[data-tone='live']": { background: 'var(--mrx-success-main)' },
    "&[data-tone='warn']": { background: 'var(--mrx-warn-main)' },
    "&[data-tone='off']": { background: 'var(--mrx-crit-main)' },
  },
});

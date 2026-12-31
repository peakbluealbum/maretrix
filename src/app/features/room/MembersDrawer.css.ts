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

/** Task 53: the channel info lines use the theme's own type scale and tokens. Classic themes get
 *  the folds scale (T200/T300, muted secondary); Scarlet Register overrides them with its mono
 *  microtype in scarlet-register.css (the rules keyed on [data-part='channel-topic'] /
 *  [data-part='channel-encryption']). */
export const ChannelTopic = style({
  color: 'var(--mrx-surface-var-on-container)',
});

export const ChannelEncryption = style({
  fontSize: config.fontSize.T200,
  color: 'var(--mrx-surface-var-on-container)',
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

/** Task 53: stanza counts use the theme type scale (T200, muted). Scarlet Register turns them
 *  into the proof's hairline chip in scarlet-register.css ([data-part='count']). */
export const Count = style({
  fontSize: config.fontSize.T200,
  fontWeight: 500,
  color: 'var(--mrx-surface-var-on-container)',
  fontVariantNumeric: 'tabular-nums',
});

/** JOIN button in the CALL block (task 28, proof .ng-btn). Classic themes: folds-shaped primary
 *  button (theme radii/type scale); Scarlet Register overrides height/padding/radius/mono
 *  microtype in scarlet-register.css. */
export const CallJoinButton = style({
  alignSelf: 'flex-start',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: '32px',
  marginTop: '4px',
  padding: '0 16px',
  borderRadius: config.radii.R400,
  border: '1px solid var(--mrx-primary-main-line)',
  background: 'var(--mrx-primary-main)',
  color: 'var(--mrx-primary-on-main)',
  fontFamily: 'inherit',
  fontWeight: 500,
  fontSize: config.fontSize.T300,
  cursor: 'pointer',
  selectors: {
    '&:hover:not(:disabled)': { background: 'var(--mrx-primary-main-hover)' },
    '&:active:not(:disabled)': { background: 'var(--mrx-primary-main-active)' },
    '&:disabled': { opacity: 0.36, cursor: 'not-allowed' },
  },
});

/** STATUS block (task 28): label + live value rows with a status dot (proof C9 dot + word).
 *  Task 53: classic base uses the theme type scale (T200); the mono microtype lives in
 *  scarlet-register.css. */
export const StatusRow = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '8px',
  padding: '5px 9px',
  borderRadius: config.radii.R400,
  borderLeft: '1px solid var(--mrx-bg-container-line)',
  background: 'var(--mrx-surface-container)',
});

export const StatusLabel = style({
  fontSize: config.fontSize.T200,
  color: 'var(--mrx-surface-var-on-container)',
});

export const StatusValue = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  fontSize: config.fontSize.T200,
  color: 'var(--mrx-surface-on-container)',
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

/** Pinned row (task 28/32). Task 53: classic themes get a folds-like surface card; Scarlet
 *  Register overrides it with the proof's flat hairline card in scarlet-register.css. */
export const Pin = style({
  width: '100%',
  padding: `${config.space.S200} ${config.space.S300}`,
  borderRadius: config.radii.R400,
  background: 'var(--mrx-surface-container)',
  color: 'inherit',
  font: 'inherit',
  textAlign: 'left',
  cursor: 'pointer',
});

export const PinMeta = style({
  display: 'block',
  fontSize: config.fontSize.T200,
  fontWeight: 500,
  color: 'var(--mrx-surface-var-on-container)',
});

export const PinBody = style({
  margin: 0,
  fontSize: config.fontSize.T300,
  lineHeight: 1.45,
  color: 'inherit',
  display: '-webkit-box',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
});

/** CALL block live line (task 28). */
export const CallStatus = style({
  margin: 0,
  fontSize: config.fontSize.T300,
  color: 'inherit',
});

/** Call / Pinned empty states (task 26). */
export const SideEmpty = style({
  margin: 0,
  fontSize: config.fontSize.T200,
  color: 'var(--mrx-surface-var-on-container)',
});

/** Pinned event loading placeholder. */
export const PinLoading = style({
  margin: 0,
  fontSize: config.fontSize.T200,
  color: 'var(--mrx-surface-var-on-container)',
});

/** Panel footer title block (task 26): Build | Theme, two cells. Task 53: classic base uses
 *  theme tokens/type scale; Scarlet Register overrides with the mono proof cells in
 *  scarlet-register.css ([data-part='titleblock'] / [data-part='titleblock-cell']). */
export const TitleBlock = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  borderTop: '1px solid var(--mrx-bg-container-line)',
  backgroundColor: 'transparent',
});

export const TitleBlockCell = style({
  minWidth: 0,
  padding: '8px 10px 9px',
  borderLeft: '1px solid var(--mrx-bg-container-line)',
  selectors: {
    '&:first-child': { borderLeft: 0 },
  },
});

export const TitleBlockLabel = style({
  display: 'block',
  marginBottom: '3px',
  fontSize: config.fontSize.T200,
  color: 'var(--mrx-surface-var-on-container)',
});

export const TitleBlockValue = style({
  display: 'block',
  fontWeight: 500,
  fontSize: config.fontSize.T300,
  color: 'inherit',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
});

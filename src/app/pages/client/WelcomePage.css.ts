import { globalStyle, style } from '@vanilla-extract/css';
import { color, config, toRem } from 'folds';

/**
 * Welcome column (1.2.0-35). The hero used to sit in `PageHeroSection`, which caps the column at
 * 466px; the release-notes block now reads at ~2x that (840px, about the reading column of a room
 * timeline), so the welcome screen owns its column and the logo / title / link buttons keep
 * centring on the same axis.
 */
export const WelcomeSection = style({
  width: '100%',
  maxWidth: toRem(840),
  margin: 'auto',
  padding: `${toRem(40)} 0`,
  boxSizing: 'border-box',
});

export const ReleaseNotesDetails = style({
  width: '100%',
  border: `${config.borderWidth.B300} solid ${color.SurfaceVariant.ContainerLine}`,
  borderRadius: config.radii.R400,
  backgroundColor: color.SurfaceVariant.Container,
  textAlign: 'left',
  boxSizing: 'border-box',
  overflow: 'hidden',
});

export const ReleaseNotesSummary = style({
  display: 'flex',
  alignItems: 'center',
  gap: config.space.S200,
  padding: `${config.space.S300} ${config.space.S400}`,
  cursor: 'pointer',
  color: color.SurfaceVariant.OnContainer,
  listStyle: 'none',
  selectors: {
    '&::-webkit-details-marker': {
      display: 'none',
    },
    '&:hover': {
      backgroundColor: color.SurfaceVariant.ContainerHover,
    },
    '&:focus-visible': {
      outline: `${config.borderWidth.B400} solid ${color.Primary.Main}`,
      outlineOffset: toRem(-2),
    },
  },
});

/** Summary text. In Scarlet Register this is the ledger label (mono, uppercase, tracked). */
export const ReleaseNotesSummaryLabel = style({
  display: 'inline-flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: toRem(8),
});

/** The `v1.2.0` chip inside the summary — accent in every theme, a mono chip in Scarlet Register. */
export const ReleaseNotesVersion = style({
  color: color.Primary.Main,
  fontWeight: config.fontWeight.W600,
});

export const ReleaseNotesChevron = style({
  flexShrink: 0,
  transition: 'transform 120ms ease',
  selectors: {
    [`${ReleaseNotesDetails}[open] &`]: {
      transform: 'rotate(90deg)',
    },
  },
});

export const ReleaseNotesBody = style({
  padding: `${config.space.S100} ${config.space.S400} ${config.space.S400}`,
  maxHeight: '40vh',
  overflowY: 'auto',
  overflowX: 'hidden',
  overflowWrap: 'anywhere',
  wordBreak: 'break-word',
  overscrollBehavior: 'contain',
  color: color.SurfaceVariant.OnContainer,
});

export const ReleaseNotesHeading = style({
  margin: `${config.space.S300} 0 0`,
  padding: 0,
  fontWeight: config.fontWeight.W600,
  color: color.SurfaceVariant.OnContainer,
});

export const ReleaseNotesParagraph = style({
  margin: 0,
  padding: 0,
});

export const ReleaseNotesList = style({
  margin: 0,
  padding: 0,
  paddingLeft: config.space.S400,
  display: 'flex',
  flexDirection: 'column',
  gap: config.space.S200,
});

export const ReleaseNotesCode = style({
  fontFamily: 'var(--font-monospace)',
  fontSize: '0.92em',
  padding: '0.1em 0.3em',
  borderRadius: toRem(4),
  backgroundColor: color.Surface.Container,
  overflowWrap: 'anywhere',
  wordBreak: 'break-word',
});

globalStyle(`${ReleaseNotesDetails} strong`, {
  fontWeight: config.fontWeight.W600,
});

globalStyle(`${ReleaseNotesDetails} a`, {
  color: color.Primary.Main,
  overflowWrap: 'anywhere',
  wordBreak: 'break-word',
});

/* --------------------------------------------------------------------------
   Scarlet Register skin (1.2.0-35). Same vocabulary as the proof's panels
   (scarlet-register.css §11–§12): smoked-glass plate, squared corners, a
   blue filament hairline along the top, a mono uppercase ledger label, the
   version as a scarlet chip, headings as mono section strips and list items
   as ruled ledger rows with a scarlet tick. Scoped to body.scarlet-register-*,
   so the classic pair, Midnight, White and imported themes keep the neutral
   token baseline above. (Kept in this file because 1.2.0-35's touches do not
   include scarlet-register.css.)
   -------------------------------------------------------------------------- */
const SR_DARK = 'body.scarlet-register-dark';
const SR_LIGHT = 'body.scarlet-register-light';

globalStyle(`${SR_DARK} ${ReleaseNotesDetails}, ${SR_LIGHT} ${ReleaseNotesDetails}`, {
  position: 'relative',
  backgroundColor: 'var(--sr-glass-side)',
  border: '1px solid var(--sr-rule-soft)',
  borderRadius: 0,
  boxShadow: 'var(--sr-inset-top)',
});

globalStyle(`${SR_DARK} ${ReleaseNotesDetails}::before, ${SR_LIGHT} ${ReleaseNotesDetails}::before`, {
  content: "''",
  position: 'absolute',
  left: 0,
  right: 0,
  top: 0,
  height: '1px',
  pointerEvents: 'none',
  background:
    'linear-gradient(90deg, rgba(107, 155, 255, 0.5), rgba(92, 140, 255, 0.12) 32%, transparent 70%)',
});

globalStyle(`${SR_LIGHT} ${ReleaseNotesDetails}::before`, {
  background:
    'linear-gradient(90deg, rgba(47, 75, 134, 0.45), rgba(47, 75, 134, 0.1) 32%, transparent 70%)',
});

globalStyle(`${SR_DARK} ${ReleaseNotesSummary}, ${SR_LIGHT} ${ReleaseNotesSummary}`, {
  padding: '10px 14px',
  gap: '10px',
  color: 'var(--sr-mid)',
});

globalStyle(`${SR_DARK} ${ReleaseNotesSummary}:hover, ${SR_LIGHT} ${ReleaseNotesSummary}:hover`, {
  backgroundColor: 'transparent',
  backgroundImage: 'linear-gradient(90deg, var(--sr-rule), transparent 72%)',
});

globalStyle(
  `${SR_DARK} ${ReleaseNotesSummary}:focus-visible, ${SR_LIGHT} ${ReleaseNotesSummary}:focus-visible`,
  {
    outline: '1px solid var(--sr-hi)',
    outlineOffset: '-1px',
  }
);

globalStyle(
  `${SR_DARK} ${ReleaseNotesDetails}[open] ${ReleaseNotesSummary}, ${SR_LIGHT} ${ReleaseNotesDetails}[open] ${ReleaseNotesSummary}`,
  {
    borderBottom: '1px solid var(--sr-rule-soft)',
  }
);

globalStyle(`${SR_DARK} ${ReleaseNotesSummaryLabel}, ${SR_LIGHT} ${ReleaseNotesSummaryLabel}`, {
  fontFamily: 'var(--sr-f-mono)',
  fontWeight: 500,
  fontSize: '0.66rem',
  letterSpacing: '0.18em',
  textTransform: 'uppercase',
  color: 'var(--sr-mid)',
});

globalStyle(`${SR_DARK} ${ReleaseNotesVersion}, ${SR_LIGHT} ${ReleaseNotesVersion}`, {
  display: 'inline-block',
  padding: '3px 6px 2px',
  borderRadius: 'var(--sr-r-chip)',
  border: '1px solid var(--sr-rule-soft)',
  backgroundColor: 'rgba(3, 7, 15, 0.72)',
  color: 'var(--sr-hi)',
  fontFamily: 'var(--sr-f-mono)',
  fontWeight: 500,
  fontSize: '0.5625rem',
  letterSpacing: '0.16em',
  lineHeight: 1,
  textTransform: 'none',
  fontVariantNumeric: 'tabular-nums',
});

globalStyle(`${SR_LIGHT} ${ReleaseNotesVersion}`, {
  backgroundColor: 'rgba(223, 233, 247, 0.9)',
});

globalStyle(`${SR_DARK} ${ReleaseNotesChevron}, ${SR_LIGHT} ${ReleaseNotesChevron}`, {
  color: 'var(--sr-dim)',
});

globalStyle(
  `${SR_DARK} ${ReleaseNotesDetails}[open] ${ReleaseNotesChevron}, ${SR_LIGHT} ${ReleaseNotesDetails}[open] ${ReleaseNotesChevron}`,
  {
    color: 'var(--sr-hi)',
  }
);

globalStyle(`${SR_DARK} ${ReleaseNotesBody}, ${SR_LIGHT} ${ReleaseNotesBody}`, {
  padding: '2px 14px 14px',
  color: 'var(--sr-bone)',
  fontFamily: 'var(--sr-f-body)',
});

globalStyle(`${SR_DARK} ${ReleaseNotesHeading}, ${SR_LIGHT} ${ReleaseNotesHeading}`, {
  margin: '16px 0 6px',
  paddingBottom: '4px',
  borderBottom: '1px solid var(--sr-rule-soft)',
  fontFamily: 'var(--sr-f-mono)',
  fontWeight: 500,
  fontSize: '0.62rem',
  letterSpacing: '0.2em',
  textTransform: 'uppercase',
  color: 'var(--sr-blue)',
});

globalStyle(`${SR_DARK} ${ReleaseNotesParagraph}, ${SR_LIGHT} ${ReleaseNotesParagraph}`, {
  fontFamily: 'var(--sr-f-body)',
  fontSize: '0.84rem',
  lineHeight: 1.62,
  color: 'var(--sr-bone)',
});

globalStyle(`${SR_DARK} ${ReleaseNotesList}, ${SR_LIGHT} ${ReleaseNotesList}`, {
  listStyle: 'none',
  paddingLeft: 0,
  gap: 0,
});

globalStyle(`${SR_DARK} ${ReleaseNotesList} > li, ${SR_LIGHT} ${ReleaseNotesList} > li`, {
  position: 'relative',
  padding: '7px 0 7px 14px',
  borderBottom: '1px solid var(--sr-rule-soft)',
});

globalStyle(
  `${SR_DARK} ${ReleaseNotesList} > li:last-child, ${SR_LIGHT} ${ReleaseNotesList} > li:last-child`,
  {
    borderBottom: 0,
  }
);

globalStyle(
  `${SR_DARK} ${ReleaseNotesList} > li::before, ${SR_LIGHT} ${ReleaseNotesList} > li::before`,
  {
    content: "''",
    position: 'absolute',
    left: 0,
    top: '0.95em',
    width: '6px',
    height: '2px',
    backgroundColor: 'var(--sr-hi)',
    boxShadow: 'var(--sr-glow-hi-sm)',
  }
);

globalStyle(
  `${SR_DARK} ${ReleaseNotesList} > li > span, ${SR_LIGHT} ${ReleaseNotesList} > li > span`,
  {
    fontFamily: 'var(--sr-f-body)',
    fontSize: '0.84rem',
    lineHeight: 1.6,
    color: 'var(--sr-bone)',
  }
);

globalStyle(`${SR_DARK} ${ReleaseNotesDetails} strong, ${SR_LIGHT} ${ReleaseNotesDetails} strong`, {
  color: 'var(--sr-bone)',
});

globalStyle(`${SR_DARK} ${ReleaseNotesDetails} a, ${SR_LIGHT} ${ReleaseNotesDetails} a`, {
  color: 'var(--sr-blue)',
});

globalStyle(`${SR_DARK} ${ReleaseNotesCode}, ${SR_LIGHT} ${ReleaseNotesCode}`, {
  fontFamily: 'var(--sr-f-mono)',
  padding: '1px 5px',
  borderRadius: 'var(--sr-r-chip)',
  border: '1px solid var(--sr-rule-soft)',
  backgroundColor: 'var(--sr-recess)',
  color: 'var(--sr-bone)',
});

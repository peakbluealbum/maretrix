import { globalStyle, style } from '@vanilla-extract/css';
import { color, config, toRem } from 'folds';

export const ReleaseNotesDetails = style({
  width: '100%',
  maxWidth: toRem(420),
  marginInline: 'auto',
  border: `${config.borderWidth.B300} solid ${color.SurfaceVariant.ContainerLine}`,
  borderRadius: config.radii.R400,
  backgroundColor: color.SurfaceVariant.Container,
  textAlign: 'left',
  boxSizing: 'border-box',
});

export const ReleaseNotesSummary = style({
  display: 'flex',
  alignItems: 'center',
  gap: config.space.S200,
  padding: `${config.space.S200} ${config.space.S300}`,
  cursor: 'pointer',
  color: color.SurfaceVariant.OnContainer,
  listStyle: 'none',
  selectors: {
    '&::-webkit-details-marker': {
      display: 'none',
    },
    '&:hover': {
      backgroundColor: color.SurfaceVariant.ContainerHover,
      borderRadius: config.radii.R400,
    },
    '&:focus-visible': {
      outline: `${config.borderWidth.B400} solid ${color.Primary.Main}`,
      outlineOffset: toRem(-2),
      borderRadius: config.radii.R400,
    },
  },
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
  padding: `${config.space.S100} ${config.space.S300} ${config.space.S300}`,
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

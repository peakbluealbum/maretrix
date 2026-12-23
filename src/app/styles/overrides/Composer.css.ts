import { style, globalStyle } from '@vanilla-extract/css';

export const floatingEditor = style({
  minWidth: '100%',
});

export const floatingToolbar = style({
  minWidth: '100%',
});

globalStyle(
  `
    ${floatingEditor} > div, 
    ${floatingEditor} [class*="Editor"], 
    ${floatingEditor} [class*="EditorTextarea"],
    ${floatingEditor} [role="textbox"]`,
  {
    backgroundColor: 'transparent',
    boxShadow: 'none',
    padding: '0 !important',
    color: 'var(--mrx-primary-on-container)',
  }
);

globalStyle(`${floatingEditor} ${floatingToolbar} button`, {
  borderRadius: '20px',
  backgroundColor: 'transparent',
  border: 'none',
  color: 'var(--mrx-sec-on-container)',
  padding: '8px',
  cursor: 'pointer',
});

globalStyle(`${floatingEditor} ${floatingToolbar} button *`, {
  color: 'inherit',
});

globalStyle(`${floatingEditor} ${floatingToolbar} button:hover`, {
  backgroundColor: 'var(--mrx-surface-container-hover)',
  color: 'var(--mrx-primary-main)',
});

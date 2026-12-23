import { style, globalStyle } from '@vanilla-extract/css';
import { config } from 'folds';

export const DescriptionEditorContainer = style({
  backgroundColor: 'var(--mrx-bg-container)',
  borderRadius: config.radii.R400,
  overflow: 'hidden',
});

globalStyle(`${DescriptionEditorContainer} div[class*="EditorTextarea"]`, {
  backgroundColor: 'var(--mrx-bg-container) !important',
  border: 'none !important',
});

globalStyle(`${DescriptionEditorContainer} [class*="Toolbar"]`, {
  backgroundColor: 'var(--mrx-bg-container) !important',
  padding: 'var(--space-S100) !important',
  borderTop: '1px solid var(--mrx-outline-variant) !important',
});

globalStyle(`${DescriptionEditorContainer} [class*="Toolbar"] button`, {
  backgroundColor: 'transparent !important',
  boxShadow: 'none !important',
});

globalStyle(`${DescriptionEditorContainer} [class*="Toolbar"] button:hover`, {
  backgroundColor: 'var(--mrx-surface-variant) !important',
});

import { describe, expect, it } from 'vitest';

import {
  buildPreviewStyleBlock,
  extractSafePreviewCustomProperties,
  PREVIEW_CARD_SAFE_CUSTOM_PROPERTIES,
} from './previewCss';

describe('extractSafePreviewCustomProperties', () => {
  it('keeps only allowlisted custom properties', () => {
    const css = `
      --mrx-primary-main: #abc;
      --mrx-bg-container: #111;
      --mrx-extra-unused: red;
    `;
    const vars = extractSafePreviewCustomProperties(css);
    expect(vars['--mrx-primary-main']).toBe('#abc');
    expect(vars['--mrx-bg-container']).toBe('#111');
    expect(vars['--mrx-extra-unused']).toBeUndefined();
  });

  it('exports a fixed set of preview keys', () => {
    expect(PREVIEW_CARD_SAFE_CUSTOM_PROPERTIES.has('--mrx-primary-main')).toBe(true);
    expect(PREVIEW_CARD_SAFE_CUSTOM_PROPERTIES.size).toBeGreaterThan(0);
  });

  it('renders legacy saved theme CSS under the --mrx-* namespace', () => {
    const legacyCss = `
      /* @sable-theme */
      --sable-primary-main: #c8102e;
      --sable-bg-container: #0d1526;
    `;
    const vars = extractSafePreviewCustomProperties(legacyCss);
    expect(vars['--mrx-primary-main']).toBe('#c8102e');
    expect(vars['--mrx-bg-container']).toBe('#0d1526');
    expect(vars['--sable-primary-main']).toBeUndefined();

    const block = buildPreviewStyleBlock(vars, 'theme-preview');
    expect(block).toContain('--mrx-primary-main: #c8102e;');
    expect(block).toContain('--mrx-bg-container: #0d1526;');
    expect(block).not.toContain('--sable-');
  });
});

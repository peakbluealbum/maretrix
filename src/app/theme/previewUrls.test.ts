import { describe, expect, it } from 'vitest';

import {
  fullUrlFromPreviewUrl,
  isHttpsFullMaretrixCssUrl,
  previewUrlFromFullThemeUrl,
} from './previewUrls';

describe('previewUrls', () => {
  it('isHttpsFullMaretrixCssUrl matches full tweak/theme CSS links only', () => {
    expect(isHttpsFullMaretrixCssUrl('https://x/tweaks/rounded.mrx.css')).toBe(true);
    expect(isHttpsFullMaretrixCssUrl('http://x/y.mrx.css')).toBe(false);
    expect(isHttpsFullMaretrixCssUrl('https://x/y.preview.mrx.css')).toBe(false);
  });

  it('previewUrlFromFullThemeUrl derives preview asset URL', () => {
    expect(
      previewUrlFromFullThemeUrl(
        'https://raw.githubusercontent.com/example/themes/main/foo.mrx.css'
      )
    ).toBe('https://raw.githubusercontent.com/example/themes/main/foo.preview.mrx.css');
    expect(previewUrlFromFullThemeUrl('https://x/y')).toBeUndefined();
  });

  it('fullUrlFromPreviewUrl prefers metadata URL when https', () => {
    expect(fullUrlFromPreviewUrl('https://a/p.preview.mrx.css', 'https://b/full.mrx.css')).toBe(
      'https://b/full.mrx.css'
    );
  });

  it('fullUrlFromPreviewUrl derives full URL from preview path', () => {
    expect(
      fullUrlFromPreviewUrl(
        'https://raw.githubusercontent.com/example/themes/main/foo.preview.mrx.css'
      )
    ).toBe('https://raw.githubusercontent.com/example/themes/main/foo.mrx.css');
  });
});

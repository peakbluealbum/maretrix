import { describe, expect, it } from 'vitest';

import { themeCatalogListingBaseUrl } from './catalogDefaults';

describe('catalogDefaults', () => {
  it('returns empty when no catalog base is configured', () => {
    expect(themeCatalogListingBaseUrl()).toBe('');
    expect(themeCatalogListingBaseUrl(null)).toBe('');
    expect(themeCatalogListingBaseUrl('')).toBe('');
    expect(themeCatalogListingBaseUrl('   ')).toBe('');
  });

  it('themeCatalogListingBaseUrl normalizes configured base', () => {
    expect(themeCatalogListingBaseUrl('https://example.com/themes')).toBe(
      'https://example.com/themes/'
    );
    expect(themeCatalogListingBaseUrl('https://example.com/themes/')).toBe(
      'https://example.com/themes/'
    );
    expect(themeCatalogListingBaseUrl('  https://example.com/themes  ')).toBe(
      'https://example.com/themes/'
    );
  });

  it('treats the upstream Sable catalog as no catalog', () => {
    expect(
      themeCatalogListingBaseUrl('https://raw.githubusercontent.com/SableClient/themes/main/')
    ).toBe('');
    expect(themeCatalogListingBaseUrl('https://raw.githubusercontent.com/SableClient/themes')).toBe(
      ''
    );
    expect(
      themeCatalogListingBaseUrl('  https://raw.githubusercontent.com/sableclient/themes/main  ')
    ).toBe('');
    expect(themeCatalogListingBaseUrl('https://github.com/SableClient/themes')).toBe('');
    expect(themeCatalogListingBaseUrl('https://github.com/SableClient/themes/')).toBe('');
    expect(themeCatalogListingBaseUrl('https://www.github.com/SableClient/themes')).toBe('');
  });

  it('keeps other configured catalog bases', () => {
    expect(themeCatalogListingBaseUrl('https://raw.githubusercontent.com/other/themes/main')).toBe(
      'https://raw.githubusercontent.com/other/themes/main/'
    );
    expect(themeCatalogListingBaseUrl('https://github.com/example/themes')).toBe(
      'https://github.com/example/themes/'
    );
  });
});

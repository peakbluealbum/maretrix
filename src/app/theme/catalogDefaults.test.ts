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
});

import { trimTrailingSlash } from '$utils/common';

/**
 * Listing base URL for the configured theme catalog, or `''` when none is
 * configured. 1.2.0 ships no remote catalog default: a base comes only from
 * `themeCatalogBaseUrl` in config.json.
 */
export function themeCatalogListingBaseUrl(configBaseTrimmed?: string | null): string {
  const base = trimTrailingSlash(configBaseTrimmed?.trim() ?? '');
  return base.length > 0 ? `${base}/` : '';
}

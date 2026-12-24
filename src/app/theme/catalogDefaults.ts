import { trimTrailingSlash } from '$utils/common';

const UPSTREAM_CATALOG_HOSTS = new Set(['raw.githubusercontent.com', 'github.com']);
const UPSTREAM_CATALOG_PATH = '/sableclient/themes';

/**
 * True when the base points at the upstream Sable community catalog
 * (`raw.githubusercontent.com/SableClient/themes…`, `github.com/SableClient/themes…`).
 * 1.2.0 ships no remote catalog; stale Sable-era config must not bring the catalog UI back.
 */
function isUpstreamSableCatalog(base: string): boolean {
  try {
    const url = new URL(base);
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    return (
      UPSTREAM_CATALOG_HOSTS.has(host) &&
      url.pathname.toLowerCase().startsWith(UPSTREAM_CATALOG_PATH)
    );
  } catch {
    return false;
  }
}

/**
 * Listing base URL for the configured theme catalog, or `''` when none is
 * configured. 1.2.0 ships no remote catalog default: a base comes only from
 * `themeCatalogBaseUrl` in config.json, and an upstream Sable catalog base
 * counts as none.
 */
export function themeCatalogListingBaseUrl(configBaseTrimmed?: string | null): string {
  const base = trimTrailingSlash(configBaseTrimmed?.trim() ?? '');
  if (base.length === 0 || isUpstreamSableCatalog(base)) return '';
  return `${base}/`;
}

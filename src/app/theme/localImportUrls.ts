const MARETRIX_LOCAL_THEME_PREFIX = 'maretrix-import://theme/';
const MARETRIX_LOCAL_TWEAK_PREFIX = 'maretrix-import://tweak/';

export function isLocalImportThemeUrl(url: string): boolean {
  return url.startsWith(MARETRIX_LOCAL_THEME_PREFIX);
}

export function isLocalImportTweakUrl(url: string): boolean {
  return url.startsWith(MARETRIX_LOCAL_TWEAK_PREFIX);
}

export function isLocalImportBundledUrl(url: string): boolean {
  return isLocalImportThemeUrl(url) || isLocalImportTweakUrl(url);
}

export function makeLocalImportThemeId(): string {
  return crypto.randomUUID();
}

export function makeLocalImportTweakId(): string {
  return crypto.randomUUID();
}

export function localImportFullUrl(id: string): string {
  return `${MARETRIX_LOCAL_THEME_PREFIX}${id}/full.mrx.css`;
}

export function localImportPreviewUrl(id: string): string {
  return `${MARETRIX_LOCAL_THEME_PREFIX}${id}/preview.mrx.css`;
}

export function localImportTweakFullUrl(id: string): string {
  return `${MARETRIX_LOCAL_TWEAK_PREFIX}${id}/full.mrx.css`;
}

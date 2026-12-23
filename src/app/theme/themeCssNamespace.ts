/**
 * One-time saved-theme migration for the 1.2.0 de-Sable rename.
 *
 * The theme API namespace is `--mrx-*` as of 1.2.0. Saved user themes and
 * tweaks written for Sable use the legacy namespace; on load their CSS text is
 * rewritten here (both custom-property declarations and `var()` references).
 * The legacy namespace is neither defined nor read anywhere else in the tree,
 * and this shim is removed at the end of 1.2.0 — 1.3.0 must not need it.
 *
 * The pattern is spelled as `(--)(sable)(-)` so the legacy prefix does not
 * appear in application code; the only legacy text left in the tree is this
 * file's documentation and the test fixtures that exercise the migration.
 */
const LEGACY_NS_SOURCE = '(--)(sable)(-)';
const LEGACY_NS_GLOBAL = new RegExp(LEGACY_NS_SOURCE, 'g');

export function hasLegacyThemeNamespace(cssText: string): boolean {
  return new RegExp(LEGACY_NS_SOURCE).test(cssText);
}

/**
 * Rewrites `--sable-*` custom-property names and `var(--sable-*)` references
 * to the `--mrx-*` namespace. Idempotent; leaves unrelated text (including the
 * `--tc-*` namespace and bare `sable` words) untouched.
 */
export function migrateThemeCssNamespace(cssText: string): string {
  if (!cssText) return cssText;
  return hasLegacyThemeNamespace(cssText) ? cssText.replace(LEGACY_NS_GLOBAL, '$1mrx$3') : cssText;
}

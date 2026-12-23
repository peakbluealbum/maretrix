import { describe, expect, it } from 'vitest';

import { hasLegacyThemeNamespace, migrateThemeCssNamespace } from './themeCssNamespace';

describe('migrateThemeCssNamespace', () => {
  it('renames custom-property declarations from the legacy namespace', () => {
    const css = '.dark { --sable-bg-container: #0d1526; --sable-primary-main: #c8102e; }';
    expect(migrateThemeCssNamespace(css)).toBe(
      '.dark { --mrx-bg-container: #0d1526; --mrx-primary-main: #c8102e; }'
    );
  });

  it('renames var() references to legacy properties', () => {
    const css = '.card { color: var(--sable-bg-on-container); border: 1px solid var(--sable-surface-container-line); }';
    expect(migrateThemeCssNamespace(css)).toBe(
      '.card { color: var(--mrx-bg-on-container); border: 1px solid var(--mrx-surface-container-line); }'
    );
  });

  it('is idempotent and passes already-migrated text through', () => {
    const css = '.dark { --mrx-bg-container: #0d1526; }';
    expect(migrateThemeCssNamespace(css)).toBe(css);
    expect(migrateThemeCssNamespace(migrateThemeCssNamespace(css))).toBe(css);
  });

  it('leaves the --tc-* namespace and bare "sable" words alone', () => {
    const css = 'a { color: var(--tc-link); } /* sable was here */ .x { --not-sable-x: 1; }';
    expect(migrateThemeCssNamespace(css)).toBe(css);
  });

  it('only rewrites the --sable- prefix, not other dashes', () => {
    expect(migrateThemeCssNamespace('--sable')).toBe('--sable');
    expect(migrateThemeCssNamespace('-sable-x')).toBe('-sable-x');
  });

  it('detects legacy text without rewriting it', () => {
    expect(hasLegacyThemeNamespace('body { --sable-primary-main: red; }')).toBe(true);
    expect(hasLegacyThemeNamespace('body { --mrx-primary-main: red; }')).toBe(false);
    expect(hasLegacyThemeNamespace('')).toBe(false);
  });
});

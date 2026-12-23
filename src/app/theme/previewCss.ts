import { migrateThemeCssNamespace } from './themeCssNamespace';

const PROP_RE = /^\s*(--(?:mrx|tc)-[a-zA-Z0-9-]+)\s*:\s*([^;]+?)\s*;?\s*$/;

const DANGEROUS_VALUE = /url\s*\(|@import|expression\s*\(|javascript:|\\0|<!--|--!?>|<script/i;

export const PREVIEW_CARD_SAFE_CUSTOM_PROPERTIES: ReadonlySet<string> = new Set([
  '--mrx-bg-container',
  '--mrx-bg-on-container',
  '--mrx-primary-main',
  '--mrx-primary-on-main',
  '--mrx-surface-container',
  '--mrx-surface-container-line',
  '--mrx-surface-on-container',
]);

export function extractSafePreviewCustomProperties(cssText: string): Record<string, string> {
  // Saved/uploaded CSS may still use the legacy namespace; previews render it
  // under `--mrx-*` (see themeCssNamespace.ts).
  const noComments = migrateThemeCssNamespace(cssText).replace(/\/\*[\s\S]*?\*\//g, '');
  const vars: Record<string, string> = {};
  noComments.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('@')) {
      const m = trimmed.match(PROP_RE);
      if (m && m[1] && m[2]) {
        const name = m[1];
        if (!PREVIEW_CARD_SAFE_CUSTOM_PROPERTIES.has(name)) return;
        const val = m[2].trim();
        if (!DANGEROUS_VALUE.test(val) && val.length <= 2000) {
          vars[name] = val;
        }
      }
    }
  });
  return vars;
}

export function buildPreviewStyleBlock(
  vars: Record<string, string>,
  scopeClass = 'maretrix-theme-preview'
): string {
  const body = Object.entries(vars)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n');
  if (!body) return '';
  return `.${scopeClass} {\n${body}\n}`;
}

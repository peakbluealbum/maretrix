import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const css = readFileSync(resolve(process.cwd(), 'src/app/styles/scarlet-register.css'), 'utf8');
const cssNoComments = css.replace(/\/\*[\s\S]*?\*\//g, '');

type TokenMap = Record<string, string>;

function srTokens(mode: 'dark' | 'light'): TokenMap {
  const match = css.match(new RegExp(`body\\.scarlet-register-${mode}\\s*\\{([^}]*)\\}`));
  if (!match || !match[1]) throw new Error(`no body.scarlet-register-${mode} block`);
  const body = match[1];
  const tokens: TokenMap = {};
  for (const decl of body.matchAll(/(--sr-[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
    const name = decl[1];
    const value = decl[2];
    if (name && value) tokens[name] = value.trim();
  }
  return tokens;
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function channelToLinear(value: number): number {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return (
    0.2126 * channelToLinear(r) + 0.7152 * channelToLinear(g) + 0.0722 * channelToLinear(b)
  );
}

function contrast(foreground: string, background: string): number {
  const a = luminance(foreground);
  const b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

const MODES = ['dark', 'light'] as const;

describe('Scarlet Register structural half (scarlet-register.css)', () => {
  it('carries no legacy --sable-* name and no classic-only selector', () => {
    expect(cssNoComments).not.toMatch(/--sable-/);
    expect(cssNoComments).not.toMatch(/\.dark-theme\b/);
    expect(cssNoComments).not.toMatch(/\.light-theme\b/);
  });

  it('defines the register token blocks for both modes', () => {
    for (const mode of MODES) {
      const tokens = srTokens(mode);
      for (const key of ['--sr-field', '--sr-panel', '--sr-recess', '--sr-hi', '--sr-line-strong']) {
        expect(tokens[key], `${mode} ${key}`).toBeTruthy();
      }
      expect(tokens['--sr-line-strong']).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it('keeps the boundary line at 3:1 or better and the solid focus ring at 4.5:1 or better', () => {
    const failures: string[] = [];
    for (const mode of MODES) {
      const t = srTokens(mode);
      for (const surface of ['--sr-field', '--sr-panel', '--sr-recess']) {
        const boundary = contrast(t['--sr-line-strong']!, t[surface]!);
        if (boundary < 3) failures.push(`${mode} line-strong on ${surface}: ${boundary.toFixed(2)}`);
        const ring = contrast(t['--sr-hi']!, t[surface]!);
        if (ring < 4.5) failures.push(`${mode} focus ring on ${surface}: ${ring.toFixed(2)}`);
      }
    }
    expect(failures).toEqual([]);
  });

  it('holds the owner-approved boundary floors (dark 4.30, light 3.89 — report rounds to 2dp)', () => {
    expect(contrast(srTokens('dark')['--sr-line-strong']!, srTokens('dark')['--sr-panel']!))
      .toBeGreaterThanOrEqual(4.29);
    expect(contrast(srTokens('light')['--sr-line-strong']!, srTokens('light')['--sr-field']!))
      .toBeGreaterThanOrEqual(3.88);
  });

  it('bundles Syne and IBM Plex Mono locally with no hotlinks', () => {
    const faceSrcs = [...css.matchAll(/@font-face\s*\{[^}]*src:\s*url\(([^)]+)\)/g)].map(
      (m) => (m[1] ?? '').replace(/['"]/g, '')
    );
    expect(faceSrcs).toEqual([
      './fonts/syne-var.woff2',
      './fonts/ibm-plex-mono-400.woff2',
      './fonts/ibm-plex-mono-500.woff2',
    ]);
    for (const src of faceSrcs) {
      expect(existsSync(resolve(process.cwd(), 'src/app/styles', src))).toBe(true);
    }
    expect(cssNoComments).not.toMatch(/url\(\s*['"]?https?:/);
  });

  it('meets the paint budget: zero backdrop-filter, one fixed field per mode', () => {
    expect(cssNoComments).not.toMatch(/backdrop-filter/);
    const fixed = [...cssNoComments.matchAll(/background-attachment:\s*fixed/g)];
    expect(fixed).toHaveLength(MODES.length);
  });
});

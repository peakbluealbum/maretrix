import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

type TokenMap = Record<string, string>;

const css = readFileSync(resolve(process.cwd(), 'src/app/styles/themes.css'), 'utf8');

function parseThemeBlocks(source: string): Record<string, TokenMap> {
  const blocks: Record<string, TokenMap> = {};
  for (const match of source.matchAll(/\.([a-z0-9-]+)\s*\{([^}]*)\}/g)) {
    const name = match[1];
    const body = match[2];
    if (!name || !body) continue;
    const tokens: TokenMap = {};
    for (const decl of body.matchAll(/(--mrx-[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
      const prop = decl[1];
      const value = decl[2];
      if (prop && value) tokens[prop] = value.trim();
    }
    if (Object.keys(tokens).length > 0) blocks[name] = tokens;
  }
  return blocks;
}

const blocks = parseThemeBlocks(css);

function block(name: string): TokenMap {
  const tokens = blocks[name];
  if (!tokens) throw new Error(`themes.css has no .${name} block`);
  return tokens;
}

function token(tokens: TokenMap, name: string): string {
  const value = tokens[name];
  if (!value) throw new Error(`missing token ${name}`);
  return value;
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

function composite(rgba: string, bgHex: string): string {
  const match = rgba.match(/rgba?\(([^)]+)\)/);
  if (!match) throw new Error(`not a colour function: ${rgba}`);
  const parts = match[1]?.split(',').map((p) => Number.parseFloat(p)) ?? [];
  const r = parts[0] ?? 0;
  const g = parts[1] ?? 0;
  const b = parts[2] ?? 0;
  const alpha = parts[3] ?? 1;
  const [br, bg, bb] = hexToRgb(bgHex);
  const out = [
    Math.round(alpha * r + (1 - alpha) * br),
    Math.round(alpha * g + (1 - alpha) * bg),
    Math.round(alpha * b + (1 - alpha) * bb),
  ];
  return `#${out.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

const TEXT_PAIRS: Array<[string, string]> = [
  ['--mrx-bg-on-container', '--mrx-bg-container'],
  ['--mrx-surface-on-container', '--mrx-surface-container'],
  ['--mrx-surface-var-on-container', '--mrx-surface-var-container'],
  ['--mrx-primary-on-main', '--mrx-primary-main'],
  ['--mrx-primary-on-container', '--mrx-primary-container'],
  ['--mrx-sec-on-main', '--mrx-sec-main'],
  ['--mrx-sec-on-container', '--mrx-sec-container'],
  ['--mrx-success-on-main', '--mrx-success-main'],
  ['--mrx-success-on-container', '--mrx-success-container'],
  ['--mrx-warn-on-main', '--mrx-warn-main'],
  ['--mrx-warn-on-container', '--mrx-warn-container'],
  ['--mrx-crit-on-main', '--mrx-crit-main'],
  ['--mrx-crit-on-container', '--mrx-crit-container'],
];

const ACCENT_TEXT_PAIRS: Array<[string, string]> = [
  ['--mrx-primary-main', '--mrx-bg-container'],
  ['--mrx-sec-main', '--mrx-bg-container'],
];

const RAMP_BASES = ['bg-container', 'surface-container', 'surface-var-container'];
const RAMP_STATES = ['', '-hover', '-active'];

const NEUTRALS = [
  { name: 'midnight-theme', classic: 'dark-theme' },
  { name: 'white-theme', classic: 'light-theme' },
] as const;

describe('neutral built-in themes (themes.css)', () => {
  it('defines the same 69 tokens as their classic blocks', () => {
    for (const { name, classic } of NEUTRALS) {
      const neutral = block(name);
      const classicBlock = block(classic);
      expect(Object.keys(neutral)).toHaveLength(69);
      expect(new Set(Object.keys(neutral))).toEqual(new Set(Object.keys(classicBlock)));
    }
  });

  it('keeps every text pair at 4.5:1 or better', () => {
    const failures: string[] = [];
    for (const { name } of NEUTRALS) {
      const neutral = block(name);
      for (const [fg, bg] of [...TEXT_PAIRS, ...ACCENT_TEXT_PAIRS]) {
        const ratio = contrast(token(neutral, fg), token(neutral, bg));
        if (ratio < 4.5) failures.push(`${name} ${fg} on ${bg}: ${ratio.toFixed(2)}:1`);
      }
    }
    expect(failures).toEqual([]);
  });

  it('keeps every container boundary at 3:1 or better in all states', () => {
    const failures: string[] = [];
    for (const { name } of NEUTRALS) {
      const neutral = block(name);
      for (const base of RAMP_BASES) {
        for (const state of RAMP_STATES) {
          const fg = token(neutral, `--mrx-${base}-line`);
          const bg = token(neutral, `--mrx-${base}${state}`);
          const ratio = contrast(fg, bg);
          if (ratio < 3) failures.push(`${name} ${base}-line on ${base}${state}: ${ratio.toFixed(2)}:1`);
        }
      }
    }
    expect(failures).toEqual([]);
  });

  it('keeps the focus ring at 3:1 or better composited over bg and surface', () => {
    const failures: string[] = [];
    for (const { name } of NEUTRALS) {
      const neutral = block(name);
      for (const surface of ['--mrx-bg-container', '--mrx-surface-container']) {
        const bg = token(neutral, surface);
        const ring = composite(token(neutral, '--mrx-focus-ring'), bg);
        const ratio = contrast(ring, bg);
        if (ratio < 3) failures.push(`${name} focus ring over ${surface}: ${ratio.toFixed(2)}:1`);
      }
    }
    expect(failures).toEqual([]);
  });

  it('neutralises the background/surface ramp (no blue tint)', () => {
    const failures: string[] = [];
    for (const { name } of NEUTRALS) {
      const neutral = block(name);
      for (const base of RAMP_BASES) {
        for (const state of RAMP_STATES) {
          const hex = token(neutral, `--mrx-${base}${state}`);
          const [r, g, b] = hexToRgb(hex);
          if (Math.max(r, g, b) - Math.min(r, g, b) > 4) failures.push(`${name} ${base}${state} ${hex}`);
        }
      }
    }
    expect(failures).toEqual([]);
  });

  it('keeps Midnight pitch black for OLED (bg #000, near-black neutral ramp)', () => {
    const midnight = block('midnight-theme');
    expect(token(midnight, '--mrx-bg-container')).toBe('#000000');
    for (const base of RAMP_BASES) {
      for (const state of RAMP_STATES) {
        const hex = token(midnight, `--mrx-${base}${state}`);
        const [r, g, b] = hexToRgb(hex);
        expect(Math.max(r, g, b), `${base}${state} ${hex}`).toBeLessThanOrEqual(0x1c);
      }
    }
  });

  it('keeps the classic scarlet accent glow', () => {
    for (const { name, classic } of NEUTRALS) {
      expect(token(block(name), '--mrx-accent-glow')).toBe(
        token(block(classic), '--mrx-accent-glow')
      );
    }
  });
});

const REGISTER = [
  { name: 'scarlet-register-dark', classic: 'dark-theme' },
  { name: 'scarlet-register-light', classic: 'light-theme' },
] as const;

describe('Scarlet Register default themes (themes.css)', () => {
  it('defines the same 69 tokens as their classic blocks (none missing, none invented)', () => {
    for (const { name, classic } of REGISTER) {
      const register = block(name);
      const classicBlock = block(classic);
      expect(Object.keys(register)).toHaveLength(69);
      expect(new Set(Object.keys(register))).toEqual(new Set(Object.keys(classicBlock)));
    }
  });

  it('keeps every text pair at 4.5:1 or better', () => {
    const failures: string[] = [];
    for (const { name } of REGISTER) {
      const register = block(name);
      const pairs: Array<[string, string]> = [
        ...TEXT_PAIRS,
        ...ACCENT_TEXT_PAIRS,
        ['--mrx-primary-main', '--mrx-surface-container'],
        ['--mrx-success-main', '--mrx-bg-container'],
        ['--mrx-warn-main', '--mrx-bg-container'],
        ['--mrx-crit-main', '--mrx-bg-container'],
      ];
      for (const [fg, bg] of pairs) {
        const ratio = contrast(token(register, fg), token(register, bg));
        if (ratio < 4.5) failures.push(`${name} ${fg} on ${bg}: ${ratio.toFixed(2)}:1`);
      }
    }
    expect(failures).toEqual([]);
  });

  it('holds the owner-approved contrast floors (dark text 5.12, light text 4.58 — report rounds to 2dp)', () => {
    const dark = block('scarlet-register-dark');
    const light = block('scarlet-register-light');
    expect(contrast(token(dark, '--mrx-primary-main'), token(dark, '--mrx-surface-container')))
      .toBeGreaterThanOrEqual(5.11);
    expect(contrast(token(light, '--mrx-success-main'), token(light, '--mrx-bg-container')))
      .toBeGreaterThanOrEqual(4.57);
  });

  it('leaves the classic blocks byte-identical to the 1.1.1 tokens', () => {
    // The classic pair is what Scarlet (classic) renders; these are the 1.1.1 values.
    expect(token(block('dark-theme'), '--mrx-bg-container')).toBe('#0d1526');
    expect(token(block('dark-theme'), '--mrx-primary-main')).toBe('#ef4056');
    expect(token(block('dark-theme'), '--mrx-primary-on-main')).toBe('#ffffff');
    expect(token(block('light-theme'), '--mrx-bg-container')).toBe('#eef1f6');
    expect(token(block('light-theme'), '--mrx-primary-main')).toBe('#c8102e');
    expect(token(block('light-theme'), '--mrx-primary-on-main')).toBe('#ffffff');
  });

  it('points the icon accent glow at the new scarlet, not classic red or proof blue (1.2.0-38)', () => {
    const dark = token(block('scarlet-register-dark'), '--mrx-accent-glow');
    const light = token(block('scarlet-register-light'), '--mrx-accent-glow');
    // new scarlet: dark #ff3a58, light #c8102e — the same hue as --sr-hi / --mrx-primary-main.
    expect(dark).toContain('rgba(255, 58, 88');
    expect(light).toContain('rgba(200, 16, 46');
    // not the classic dark red (#ef4056) and not the proof's blue ambient (107, 155, 255).
    expect(dark).not.toContain('239, 64, 86');
    expect(dark).not.toContain('107, 155, 255');
    expect(light).not.toContain('47, 75, 134');
    // the classic blocks keep their own glow (Scarlet (classic) is unchanged).
    expect(token(block('dark-theme'), '--mrx-accent-glow')).toContain('239, 64, 86');
    // the glow is kept: two drop-shadow stops in both themes.
    for (const value of [dark, light]) {
      expect(value.match(/drop-shadow\(/g) ?? []).toHaveLength(2);
    }
  });
});

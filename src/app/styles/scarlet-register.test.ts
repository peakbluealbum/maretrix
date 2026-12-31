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

describe('Scarlet Register pass 4a (task 25)', () => {
  it('paints the bubble filament scarlet at rest, received and own', () => {
    const before = cssNoComments.match(/\[data-part='bubble'\]::before[^{]*\{([^}]*)\}/);
    expect(before?.[1]).toMatch(/background:\s*var\(--sr-hi\)/);
    const ownBefore = cssNoComments.match(
      /\[data-own='true'\] \[data-part='bubble'\]::before[^{]*\{([^}]*)\}/
    );
    expect(ownBefore?.[1]).toMatch(/background:\s*var\(--sr-hi\)/);
  });

  it('puts the edge glow on the unclipped hold (the bubble clip-path would clip it)', () => {
    const glow = cssNoComments.match(
      /\[data-part='hold'\]:has\(> \[data-part='bubble-wrap'\]\)::before[^{]*\{([^}]*)\}/
    );
    expect(glow?.[1]).toMatch(/box-shadow:\s*var\(--sr-glow-hi-sm\)/);
    expect(glow?.[1]).toMatch(/z-index:\s*2/);
    // no filter/box-shadow halo left on the clipped bubble itself
    expect(cssNoComments).not.toMatch(/\[data-part='bubble'\][^{]*\{[^}]*filter:\s*drop-shadow/);
  });

  it('keeps the hovered row transparent (app row wash and pressed fill overridden)', () => {
    expect(cssNoComments).toMatch(
      /\[data-part='message'\]\[data-message-id\]:hover[\s\S]*?background-color:\s*transparent !important/
    );
    expect(cssNoComments).toMatch(
      /\[data-part='message'\]\[data-hover='true'\]\s*\{[^}]*background-color:\s*transparent !important/
    );
  });

  it('anchors the message tools to the message row for the non-default layouts', () => {
    const hold = cssNoComments.match(
      /\[data-part='hold'\]:has\(> \[data-part='bubble-wrap'\]\)\s*\{([^}]*)\}/
    );
    expect(hold?.[1]).toMatch(/flex-grow:\s*0/);
    expect(hold?.[1]).toMatch(/width:\s*fit-content/);
    const tools = cssNoComments.match(
      /\[data-part='message'\] \[data-part='message-tools'\],\s*body\.scarlet-register-light[^{]*\{([^}]*)\}/
    );
    expect(tools?.[1]).toMatch(/position:\s*absolute/);
    expect(tools?.[1]).toMatch(/top:\s*4px/);
    expect(tools?.[1]).toMatch(/right:\s*0/);
    const own = cssNoComments.match(
      /\[data-part='message'\]\[data-own='true'\] \[data-part='message-tools'\],\s*body\.scarlet-register-light[^{]*\{([^}]*)\}/
    );
    expect(own?.[1]).toMatch(/right:\s*44px/);
  });

  it('measures the own rail on the clipped bubble, centred 10px top/bottom like received (task 51 §1; flat side task 54)', () => {
    // the unclipped hold filament is gone for own messages
    const ownHold = cssNoComments.match(
      /\[data-own='true'\] \[data-part='hold'\]:has\(> \[data-part='bubble-wrap'\]\)::before[^{]*\{([^}]*)\}/
    );
    expect(ownHold?.[1]).toMatch(/display:\s*none/);
    // the own rail is the clipped bubble filament: 9px padding-box inset = 10px from the outer
    // box, symmetric top/bottom on the flat user side (task 54 moved the chamfer to bottom-left,
    // so the bar runs the full height)
    const ownBubble = cssNoComments.match(
      /\[data-own='true'\] \[data-part='bubble'\]::before[^{]*\{([^}]*)\}/
    );
    expect(ownBubble?.[1]).toMatch(/right:\s*0/);
    expect(ownBubble?.[1]).toMatch(/top:\s*9px/);
    expect(ownBubble?.[1]).toMatch(/bottom:\s*9px/);
    expect(ownBubble?.[1]).toMatch(/box-shadow:\s*var\(--sr-glow-hi-sm\)/);
    expect(ownBubble?.[1]).not.toMatch(/--sr-cut/);
    // received keeps the 10px inset on its left edge (its chamfer is top-right, clear of the rail)
    const baseBubble = cssNoComments.match(
      /body\.scarlet-register-dark \[data-part='bubble'\]::before[^{]*\{([^}]*)\}/
    );
    expect(baseBubble?.[1]).toMatch(/top:\s*10px/);
    expect(baseBubble?.[1]).toMatch(/bottom:\s*10px/);
  });

  it('floats the message tools beside the bubble top corner, outside the text (task 41 §2)', () => {
    const received = cssNoComments.match(
      /\[data-part='message'\] \[data-part='hold'\]:has\(> \[data-part='bubble-wrap'\]\) \[data-part='message-tools'\],\s*body\.scarlet-register-light[^{]*\{([^}]*)\}/
    );
    expect(received?.[1]).toMatch(/position:\s*absolute/);
    expect(received?.[1]).toMatch(/top:\s*0/);
    expect(received?.[1]).toMatch(/left:\s*calc\(100% \+ 4px\)/);
    expect(received?.[1]).toMatch(/right:\s*auto/);
    const own = cssNoComments.match(
      /\[data-part='message'\]\[data-own='true'\] \[data-part='hold'\]:has\(> \[data-part='bubble-wrap'\]\) \[data-part='message-tools'\],\s*body\.scarlet-register-light[^{]*\{([^}]*)\}/
    );
    expect(own?.[1]).toMatch(/left:\s*auto/);
    expect(own?.[1]).toMatch(/right:\s*calc\(100% \+ 4px\)/);
  });

  it('gives the composer a resting scarlet edge + glow and no contenteditable ring', () => {
    const plate = cssNoComments.match(/\[class\*="Editor_Editor__"\][^{]*\{([^}]*)\}/);
    expect(plate?.[1]).toMatch(/border-left:\s*2px solid var\(--sr-hi\)/);
    expect(plate?.[1]).toMatch(/box-shadow:\s*var\(--sr-glow-hi-md\)/);
    expect(cssNoComments).toMatch(
      /\[class\*='Editor_Editor__'\] \[contenteditable='true'\]:focus-visible[\s\S]*?outline:\s*none/
    );
  });

  it('rings the message avatar with a 1px scarlet hairline on the flat square (task 37: no radius)', () => {
    const avatar = cssNoComments.match(/\[class\*='MessageAvatar__'\][^{]*\{([^}]*)\}/);
    expect(avatar?.[1]).toMatch(/border:\s*1px solid rgba\(255, 58, 88, 0\.75\)/);
    expect(avatar?.[1]).toMatch(/border-radius:\s*0\s*;/);
  });

  it('drops the avatar gutter only for collapsed mobile rows', () => {
    expect(cssNoComments).toMatch(
      /@media \(max-width: 750px\) \{\s*body\.scarlet-register-dark \[data-part='message'\]\[data-collapsed='true'\] \[data-part='before'\][^{]*\{[^}]*display:\s*none/
    );
  });
});

describe('Scarlet Register sidebar sizes (1.2.0-26, proof 06)', () => {
  it('sets the rail to 56px with 38px tiles and the room list to 300px', () => {
    expect(cssNoComments).toMatch(
      /\[class\*='Sidebar_Sidebar__'\][^{]*\{[^}]*width:\s*56px/
    );
    expect(cssNoComments).toMatch(
      /\[class\*='Sidebar_Sidebar__'\] \[class\*='Sidebar_SidebarAvatar_size_'\]/
    );
    expect(cssNoComments).toMatch(
      /\[class\*='Sidebar_SidebarAvatar_size_'\][^{]*\{[^}]*width:\s*38px[^}]*height:\s*38px/
    );
    expect(cssNoComments).toMatch(
      /div:has\(> \[class\*='style_PageNav_size_'\]\)[^{]*\{[^}]*width:\s*300px !important/
    );
    expect(cssNoComments).toMatch(
      /\[class\*='UserQuickTools_UserQuickTools__'\][^{]*\{[^}]*width:\s*calc\(100% \+ 56px\) !important/
    );
  });

  it('sets the room row to the proof 58px / 0 10px 0 12px and the 1.65rem index cell', () => {
    expect(cssNoComments).toMatch(/\[data-part='room'\][^{]*\{[^}]*height:\s*58px/);
    expect(cssNoComments).toMatch(/\[data-part='room'\][^{]*\{[^}]*padding:\s*0 10px 0 12px/);
    expect(cssNoComments).toMatch(
      /\[data-part='room-name'\]::before[^{]*\{[^}]*width:\s*1\.65rem[^}]*font-size:\s*0\.62rem/
    );
    expect(cssNoComments).toMatch(
      /\[data-part='room'\] \[class\*='styles_NavItemContent__'\][^{]*\{[^}]*padding-left:\s*0/
    );
  });

  it('matches the proof strip and section-header typography', () => {
    expect(cssNoComments).toMatch(
      /\[class\*='style_PageNavHeader__'\][^{]*\{[^}]*min-height:\s*34px[^}]*padding:\s*0 12px/
    );
    expect(cssNoComments).toMatch(
      /\[class\*='style_PageNavHeader__'\] p[^{]*\{[^}]*font-weight:\s*800[^}]*font-size:\s*0\.82rem[^}]*letter-spacing:\s*0\.05em/
    );
    expect(cssNoComments).toMatch(
      /\[class\*='styles_NavCategoryHeader'\][^{]*\{[^}]*padding:\s*12px 13px 4px/
    );
  });

  it('styles the always-on CALL / PINNED empty states and the panel title block', () => {
    expect(cssNoComments).toMatch(/\[data-part='pin-empty'\]/);
    expect(cssNoComments).toMatch(/\[data-part='call-empty'\]/);
    expect(cssNoComments).toMatch(
      /\[data-part='titleblock'\][^{]*\{[^}]*grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\)/
    );
    expect(cssNoComments).toMatch(/\[data-part='titleblock-cell'\][^{]*\{[^}]*padding:\s*8px 10px 9px/);
  });

  it('styles the Direct section header inside the room list (proof .ng-rhead)', () => {
    expect(cssNoComments).toMatch(
      /\[data-part='room-section'\][^{]*\{[^}]*padding:\s*12px 13px 4px/
    );
    expect(cssNoComments).toMatch(
      /\[data-part='room-section'\][^{]*\{[^}]*font-size:\s*0\.56rem[^}]*letter-spacing:\s*0\.22em/
    );
    expect(cssNoComments).toMatch(
      /\[data-part='room-section'\] i[^{]*\{[^}]*flex:\s*1;[^}]*height:\s*1px/
    );
  });
});

describe('Scarlet Register rail account badge (1.2.0-33)', () => {
  it('pins the unverified-devices badge inside the rail at the account tile top-right', () => {
    expect(cssNoComments).toMatch(
      /\[class\*='Sidebar_Sidebar__'\] \[data-part='rail-badge'\][^{]*\{[^}]*top:\s*2px[^}]*left:\s*auto[^}]*right:\s*3px/
    );
  });

  it('styles the count chip as a mono hairline scarlet chip', () => {
    expect(cssNoComments).toMatch(
      /\[class\*='Sidebar_Sidebar__'\] \[data-part='rail-badge'\] > span[^{]*\{[^}]*border:\s*1px solid var\(--sr-hi\)[^}]*border-radius:\s*var\(--sr-r-chip\)[^}]*color:\s*var\(--sr-hi\)[^}]*font-family:\s*var\(--sr-f-mono\)[^}]*font-size:\s*0\.5625rem/
    );
  });

  it('fills critical (this device) with --sr-hi and the theme ink', () => {
    expect(cssNoComments).toMatch(
      /body\.scarlet-register-dark \[class\*='Sidebar_Sidebar__'\] \[data-part='rail-badge'\]\[data-critical='true'\] > span[^{]*\{[^}]*background-color:\s*var\(--sr-hi\)[^}]*color:\s*var\(--sr-field\)/
    );
    expect(cssNoComments).toMatch(
      /body\.scarlet-register-light \[class\*='Sidebar_Sidebar__'\] \[data-part='rail-badge'\]\[data-critical='true'\] > span[^{]*\{[^}]*background-color:\s*var\(--sr-hi\)[^}]*color:\s*var\(--sr-raise\)/
    );
  });
});

describe('Scarlet Register rail tiles (1.2.0-29, proof .ng-rail + 07 hover glow)', () => {
  it('gives rail tiles the proof 38px chip: transparent hairline, chip radius, idle --sr-mid', () => {
    expect(cssNoComments).toMatch(
      /\[class\*='Sidebar_Sidebar__'\] \[class\*='Sidebar_SidebarAvatar_size_'\][^{]*\{[^}]*width:\s*38px[^}]*height:\s*38px[^}]*border:\s*1px solid transparent[^}]*border-radius:\s*var\(--sr-r-chip\)/
    );
  });

  it('sets rail glyphs to the proof 17px, idle --sr-mid, inline accent halo dropped', () => {
    expect(cssNoComments).toMatch(
      /\[class\*='Sidebar_SidebarAvatar_size_'\] svg[^{]*\{[^}]*width:\s*17px[^}]*height:\s*17px[^}]*color:\s*var\(--sr-mid\) !important[^}]*filter:\s*none !important/
    );
  });

  it('marks the active tile blue (tint, border, halo) and moves the indicator to the rail edge', () => {
    expect(cssNoComments).toMatch(
      /\[class\*='Sidebar_SidebarItem_active_true__'\] \[class\*='Sidebar_SidebarAvatar_size_'\][^{]*\{[^}]*border-color:\s*rgba\(107, 155, 255, 0\.42\)[^}]*background-color:\s*rgba\(107, 155, 255, 0\.12\)/
    );
    expect(cssNoComments).toMatch(
      /\[class\*='Sidebar_SidebarItem__'\]::before[^{]*\{[^}]*left:\s*-9px[^}]*top:\s*9px[^}]*bottom:\s*9px[^}]*width:\s*2px/
    );
  });

  it('paints the dark hover per proof 07 (scarlet tint + halo) and the light hover per 06', () => {
    expect(cssNoComments).toMatch(
      /body\.scarlet-register-dark \[class\*='Sidebar_Sidebar__'\] \[class\*='Sidebar_SidebarAvatar_size_'\]:hover[^{]*\{[^}]*background-color:\s*rgba\(255, 58, 88, 0\.1\)[^}]*border-color:\s*rgba\(255, 58, 88, 0\.45\)[^}]*box-shadow:\s*inset 0 0 0 1px rgba\(255, 58, 88, 0\.2\)/
    );
    expect(cssNoComments).toMatch(
      /body\.scarlet-register-light \[class\*='Sidebar_Sidebar__'\] \[class\*='Sidebar_SidebarAvatar_size_'\]:hover[^{]*\{[^}]*background-color:\s*rgba\(47, 75, 134, 0\.1\)/
    );
  });

  it('styles the account tile as proof .ng-me (30x30, hairline blue outline, blue tint)', () => {
    expect(cssNoComments).toMatch(
      /\[class\*='Sidebar_SidebarAvatar_size_'\]\[data-part='rail-account'\][^{]*\{[^}]*width:\s*30px[^}]*height:\s*30px[^}]*border-color:\s*rgba\(107, 155, 255, 0\.4\)[^}]*background-color:\s*rgba\(92, 140, 255, 0\.18\)/
    );
  });

  it('draws the rail rule as the proof 24x1 blue gradient hairline', () => {
    expect(cssNoComments).toMatch(
      /\[class\*='Sidebar_Sidebar__'\] \[role='separator'\][^{]*\{[^}]*height:\s*1px[^}]*linear-gradient\(90deg, transparent, rgba\(92, 140, 255, 0\.6\), transparent\)/
    );
  });
});

describe('Scarlet Register sidebar polish (1.2.0-32)', () => {
  it('drops the section-header block and restyles the category dropdown as the Direct motif', () => {
    expect(cssNoComments).toMatch(
      /\[class\*='styles_NavCategoryHeader'\][^{]*\{[^}]*padding:\s*12px 13px 4px[^}]*background-color:\s*transparent/
    );
    expect(cssNoComments).toMatch(
      /\[data-part='category-button'\][^{]*\{[^}]*background-color:\s*transparent[^}]*font-family:\s*var\(--sr-f-mono\)[^}]*font-size:\s*0\.56rem[^}]*letter-spacing:\s*0\.22em[^}]*text-transform:\s*uppercase/
    );
    expect(cssNoComments).toMatch(
      /\[data-part='category-button'\] \[data-part='category-rule'\][^{]*\{[^}]*flex:\s*1[^}]*height:\s*1px[^}]*background:\s*var\(--sr-rule\)/
    );
    expect(cssNoComments).toMatch(
      /\[data-part='category-button'\]:hover[\s\S]*?\{[^}]*background-color:\s*transparent/
    );
  });

  it('clears the member-list container blocks (chips, close button, search plate) to hairlines', () => {
    expect(cssNoComments).toMatch(
      /\[data-part='panel'\] \[data-part='panel-chip'\][^{]*\{[^}]*background-color:\s*transparent[^}]*border:\s*1px solid var\(--sr-rule-soft\)[^}]*border-radius:\s*var\(--sr-r-chip\)/
    );
    expect(cssNoComments).toMatch(
      /\[data-part='panel'\] \[data-part='panel-close'\][^{]*\{[^}]*background-color:\s*transparent/
    );
    expect(cssNoComments).toMatch(
      /\[data-part='panel'\] \[data-part='member-search'\] > div[^{]*\{[^}]*background-color:\s*transparent[^}]*box-shadow:\s*inset 0 0 0 1px var\(--sr-rule-soft\)/
    );
  });

  it('puts a 2px scarlet bar on the STATUS rows and scarlet on the lock/search/pin/call glyphs', () => {
    expect(cssNoComments).toMatch(
      /\[data-part='panel'\] \[data-part='status-row'\][^{]*\{[^}]*border-left:\s*2px solid var\(--sr-hi\)/
    );
    expect(cssNoComments).toMatch(
      /\[data-part='panel-glyph'\] svg[^{]*\{[^}]*color:\s*var\(--sr-hi\)/
    );
  });

  it('makes pinned rows clickable buttons with a scarlet hover filament', () => {
    expect(cssNoComments).toMatch(/\[data-part='pin'\][^{]*\{[^}]*cursor:\s*pointer/);
    expect(cssNoComments).toMatch(
      /\[data-part='pin'\]:hover[\s\S]*?\{[^}]*border-left-color:\s*var\(--sr-hi\)/
    );
  });
});

describe('Scarlet Register grid boost + home actions (1.2.0-34)', () => {
  it('raises both grid scales 25% over the baseline in both modes', () => {
    const alpha = (mode: 'dark' | 'light', key: '--sr-grid-minor' | '--sr-grid-major') => {
      const value = srTokens(mode)[key] ?? '';
      const match = value.match(/^rgba\(\d+, \d+, \d+, ([0-9.]+)\)$/);
      if (!match?.[1]) throw new Error(`${mode} ${key}: ${value}`);
      return Number(match[1]);
    };
    const baseline = {
      dark: { minor: 0.085, major: 0.16 },
      light: { minor: 0.065, major: 0.12 },
    };
    for (const mode of MODES) {
      expect(alpha(mode, '--sr-grid-minor') / baseline[mode].minor).toBeCloseTo(1.25, 6);
      expect(alpha(mode, '--sr-grid-major') / baseline[mode].major).toBeCloseTo(1.25, 6);
    }
  });

  it('clears the home PageRoot and its WelcomePage surface so the field grid shows on home', () => {
    const rule = cssNoComments.match(
      /div\[class\*='ContainerColor_ContainerColor_variant_Background__'\]:has\(\[data-part='home'\]\)[\s\S]*?\{([^}]*)\}/
    );
    expect(rule?.[1]).toMatch(/background-color:\s*transparent/);
    expect(cssNoComments).toMatch(
      /div\[class\*='ContainerColor_ContainerColor_variant_Background__'\]:has\(\[data-part='home'\]\) > div\[class\*='ContainerColor_ContainerColor_variant_Surface__'\]/
    );
  });

  it('skins the home action row as hairline + field fill with scarlet accents (task 36)', () => {
    const base = cssNoComments.match(
      /body\.scarlet-register-dark \[data-part='home-actions'\] \[data-part='home-action'\],\s*body\.scarlet-register-light[^{]*\{([^}]*)\}/
    );
    expect(base?.[1]).toMatch(/border:\s*1px solid var\(--sr-line-strong\)/);
    expect(base?.[1]).toMatch(/border-radius:\s*var\(--sr-r-chip\)/);
    expect(base?.[1]).toMatch(/background-color:\s*var\(--sr-field\)/);
    expect(base?.[1]).toMatch(/background-image:\s*none/);
    expect(base?.[1]).not.toMatch(/--mrx-primary-main/);
    expect(cssNoComments).toMatch(
      /\[data-part='home-actions'\] \[data-part='home-action'\] svg[^{]*\{[^}]*color:\s*var\(--sr-hi\)/
    );
    expect(cssNoComments).toMatch(
      /body\.scarlet-register-light \[data-part='home-actions'\] \[data-part='home-action'\] svg\s*\{[^}]*rgba\(200, 16, 46, 0\.32\)/
    );
    const hover = cssNoComments.match(
      /\[data-part='home-actions'\] \[data-part='home-action'\]:hover,\s*body\.scarlet-register-light[^{]*\{([^}]*)\}/
    );
    expect(hover?.[1]).toMatch(/border-color:\s*var\(--sr-hi\)/);
    expect(hover?.[1]).toMatch(/background-color:\s*var\(--sr-raise\)/);
    const selected = cssNoComments.match(
      /\[data-part='home-action'\]\[aria-current='page'\]\s*\{([^}]*)\}/
    );
    expect(selected?.[1]).toMatch(/border-color:\s*var\(--sr-hi\)/);
  });
});

describe('Scarlet Register message chrome (1.2.0-37)', () => {
  it('runs the own-message right pillar the full flat user side (task 51 §1, cut side task 54)', () => {
    const own = cssNoComments.match(
      /\[data-own='true'\] \[data-part='bubble'\]::before[^{]*\{([^}]*)\}/
    );
    expect(own?.[1]).toMatch(/right:\s*0/);
    expect(own?.[1]).toMatch(/top:\s*9px/);
    expect(own?.[1]).toMatch(/bottom:\s*9px/);
    // received keeps the 10px insets on the left edge
    const shared = cssNoComments.match(
      /\[data-part='message'\] \[data-part='hold'\]:has\(> \[data-part='bubble-wrap'\]\)::before[^{]*\{([^}]*)\}/
    );
    expect(shared?.[1]).toMatch(/top:\s*10px/);
    expect(shared?.[1]).toMatch(/bottom:\s*10px/);
  });

  it('sets the message body 5% above the proof size and keeps Nunito', () => {
    const body = cssNoComments.match(/\[class\*='MessageTextBody__'\][^{]*\{([^}]*)\}/);
    expect(body?.[1]).toMatch(/font-family:\s*var\(--sr-f-body\)/);
    expect(body?.[1]).toMatch(/font-size:\s*0\.882rem !important/);
  });

  it('keeps the focus ring inside the plate: no overflowing input outline', () => {
    const ring = cssNoComments.match(/body\.scarlet-register-dark input:focus-visible[\s\S]*?\{([^}]*)\}/);
    expect(ring?.[1]).toMatch(/outline:\s*none/);
    expect(ring?.[1]).toMatch(/box-shadow:\s*inset 0 0 0 1px var\(--sr-hi\)/);
    expect(cssNoComments).not.toMatch(/outline-offset:\s*1px/);
    expect(cssNoComments).toMatch(
      /div:has\(> input:not\(\[type='checkbox'\][\s\S]*?:focus-visible\),\s*body\.scarlet-register-light div:has[\s\S]*?\{[^}]*box-shadow:\s*inset 0 0 0 1px var\(--sr-hi\)/
    );
  });
});

describe('Scarlet Register grid cohesion (1.2.0-39)', () => {
  it('defines one shared grid layer (32/160) and paints the field from it', () => {
    for (const mode of MODES) {
      const layer = srTokens(mode)['--sr-grid-layer'] ?? '';
      expect(layer).toMatch(
        /repeating-linear-gradient\(90deg, var\(--sr-grid-major\) 0 1px, transparent 1px 160px\)/
      );
      expect(layer).toMatch(
        /repeating-linear-gradient\(0deg, var\(--sr-grid-major\) 0 1px, transparent 1px 160px\)/
      );
      expect(layer).toMatch(
        /repeating-linear-gradient\(90deg, var\(--sr-grid-minor\) 0 1px, transparent 1px 32px\)/
      );
      expect(layer).toMatch(
        /repeating-linear-gradient\(0deg, var\(--sr-grid-minor\) 0 1px, transparent 1px 32px\)/
      );
    }
    const fieldImages = [...cssNoComments.matchAll(/--sr-field-image:([^;]+);/g)].map((m) => m[1] ?? '');
    expect(fieldImages).toHaveLength(2);
    for (const img of fieldImages) {
      expect(img).toMatch(/var\(--sr-grid-layer\)/);
      expect(img).not.toMatch(/repeating-linear-gradient\((?:90|0)deg, var\(--sr-grid-(?:minor|major)\)/);
    }
  });

  it('keeps every glass surface on one alpha baseline and gives the timeline +10% then +5%', () => {
    const alpha = (mode: (typeof MODES)[number], key: string) => {
      const value = srTokens(mode)[key] ?? '';
      const match = value.match(/^rgba\([^)]*,\s*([0-9.]+)\)$/);
      if (!match?.[1]) throw new Error(`${mode} ${key}: ${value}`);
      return Number(match[1]);
    };
    for (const mode of MODES) {
      expect(alpha(mode, '--sr-glass-rail')).toBeCloseTo(0.88, 6);
      expect(alpha(mode, '--sr-glass-list')).toBeCloseTo(0.88, 6);
      expect(alpha(mode, '--sr-glass-side')).toBeCloseTo(0.88, 6);
      // timeline: (1 - 0.8614) / (1 - 0.88) = 1.155 → 13.86% of the field grid vs the 12% baseline
      // (task 39: +10% → 13.2%; task 47: +5% on top → 13.86%)
      expect((1 - alpha(mode, '--sr-glass-room')) / (1 - alpha(mode, '--sr-glass-side'))).toBeCloseTo(
        1.155,
        6
      );
    }
  });

  it('paints the room Surface plate once with the room glass and keeps the timeline wrapper transparent', () => {
    const plate = cssNoComments.match(
      /div\[class\*='ContainerColor_ContainerColor_variant_Surface__'\]:has\(\[data-part='timeline'\]\)[^{]*\{([^}]*)\}/
    );
    expect(plate?.[1]).toMatch(/background-color:\s*var\(--sr-glass-room\)/);
    const timeline = cssNoComments.match(
      /body\.scarlet-register-dark \[data-part='timeline'\],\s*body\.scarlet-register-light \[data-part='timeline'\]\s*\{([^}]*)\}/
    );
    expect(timeline?.[1]).toMatch(/background:\s*transparent !important/);
    expect(cssNoComments).toMatch(
      /\[class\*='ThreadDrawer_ThreadDrawer__'\][^{]*\{[^}]*background-color:\s*var\(--sr-glass-side\)/
    );
    expect(cssNoComments).toMatch(
      /\[class\*='WidgetsDrawer_WidgetsDrawer__'\][^{]*\{[^}]*background-color:\s*var\(--sr-glass-side\)/
    );
  });
});

describe('Scarlet Register grid under messages (1.2.0-47)', () => {
  const alpha = (mode: (typeof MODES)[number], key: string) => {
    const value = srTokens(mode)[key] ?? '';
    const match = value.match(/^rgba\([^)]*,\s*([0-9.]+)\)$/);
    if (!match?.[1]) throw new Error(`${mode} ${key}: ${value}`);
    return Number(match[1]);
  };

  it('keeps message cards opaque so the grid stays behind the bubbles, never through the text', () => {
    for (const mode of MODES) {
      const t = srTokens(mode);
      expect(t['--sr-bubble'], `${mode} --sr-bubble`).toMatch(/^#[0-9a-f]{6}$/);
      expect(t['--sr-bubble-hover'], `${mode} --sr-bubble-hover`).toMatch(/^#[0-9a-f]{6}$/);
      expect(t['--sr-bubble-own'], `${mode} --sr-bubble-own`).toMatch(
        /^linear-gradient\(135deg, #[0-9a-f]{6}, #[0-9a-f]{6} 62%\)$/
      );
    }
    for (const mode of MODES) {
      const base = [
        ...cssNoComments.matchAll(
          new RegExp(`body\\.scarlet-register-${mode} \\[data-part='bubble'\\]\\s*\\{([^}]*)\\}`, 'g')
        ),
      ];
      expect(
        base.some((m) => /background:\s*var\(--sr-bubble\);/.test(m[1] ?? '')),
        `${mode} base bubble rule`
      ).toBe(true);
      const hover = cssNoComments.match(
        new RegExp(
          `\\[data-part='message'\\]:hover \\[data-part='bubble'\\],\\s*body\\.scarlet-register-${mode} \\[data-part='message'\\]\\[data-hover='true'\\] \\[data-part='bubble'\\]\\s*\\{([^}]*)\\}`
        )
      );
      expect(hover?.[1]).toMatch(/background:\s*var\(--sr-bubble-hover\);/);
      const own = cssNoComments.match(
        new RegExp(
          `body\\.scarlet-register-${mode} \\[data-part='message'\\]\\[data-own='true'\\] \\[data-part='bubble'\\]\\s*\\{([^}]*)\\}`
        )
      );
      expect(own?.[1]).toMatch(/background:\s*var\(--sr-bubble-own\);/);
    }
    // no translucent white wash survives as a bubble fill
    expect(cssNoComments).not.toMatch(
      /\[data-part='bubble'\][^{]*\{[^}]*background:\s*rgba\(255, 255, 255/
    );
  });

  it('boosts the timeline grid another 5% over task 39 (13.2% → 13.86% of the field)', () => {
    for (const mode of MODES) {
      expect(alpha(mode, '--sr-glass-room')).toBeCloseTo(0.8614, 6);
      // 13.86 / 12 = 1.155 over the shared 0.88 glass baseline
      expect((1 - alpha(mode, '--sr-glass-room')) / (1 - 0.88)).toBeCloseTo(1.155, 6);
    }
  });
});

describe('Scarlet Register space actions (1.2.0-42)', () => {
  it('skins the space top row with the same hairline + field glow buttons as Home', () => {
    const base = cssNoComments.match(
      /body\.scarlet-register-dark \[data-part='home-actions'\] \[data-part='home-action'\],\s*body\.scarlet-register-light \[data-part='home-actions'\] \[data-part='home-action'\],\s*body\.scarlet-register-dark \[data-part='space-actions'\] \[data-part='space-action'\],\s*body\.scarlet-register-light \[data-part='space-actions'\] \[data-part='space-action'\]\s*\{([^}]*)\}/
    );
    expect(base?.[1]).toMatch(/border:\s*1px solid var\(--sr-line-strong\)/);
    expect(base?.[1]).toMatch(/border-radius:\s*var\(--sr-r-chip\)/);
    expect(base?.[1]).toMatch(/background-color:\s*var\(--sr-field\)/);
    expect(base?.[1]).toMatch(/background-image:\s*none/);
    expect(base?.[1]).not.toMatch(/--mrx-primary-main/);
    // hover + selected come through the same shared rules
    expect(cssNoComments).toMatch(
      /\[data-part='space-actions'\] \[data-part='space-action'\]:hover,\s*body\.scarlet-register-light[^{]*\{[^}]*border-color:\s*var\(--sr-hi\)/
    );
    const selected = cssNoComments.match(
      /body\.scarlet-register-dark \[data-part='space-actions'\] \[data-part='space-action'\]\[aria-current='page'\],[^{]*\{([^}]*)\}/
    );
    expect(selected?.[1]).toMatch(/border-color:\s*var\(--sr-hi\)/);
    expect(selected?.[1]).toMatch(/background-color:\s*var\(--sr-raise\)/);
    expect(selected?.[1]).toMatch(/color:\s*var\(--sr-bone\)/);
  });

  it('gives the space action glyphs the scarlet accent in dark and the reduced halo in light', () => {
    expect(cssNoComments).toMatch(
      /\[data-part='space-actions'\] \[data-part='space-action'\] svg[^{]*\{[^}]*color:\s*var\(--sr-hi\)/
    );
    expect(cssNoComments).toMatch(
      /body\.scarlet-register-light \[data-part='space-actions'\] \[data-part='space-action'\] svg,\s*body\.scarlet-register-light \[data-part='home-actions'\] \[data-part='home-action'\] svg\s*\{[^}]*rgba\(200, 16, 46, 0\.32\)/
    );
    expect(cssNoComments).toMatch(
      /body\.scarlet-register-light \[data-part='space-actions'\] \[data-part='space-action'\]:hover,\s*body\.scarlet-register-light \[data-part='home-actions'\] \[data-part='home-action'\]:hover\s*\{[^}]*rgba\(200, 16, 46, 0\.4\)/
    );
  });
});

describe('Scarlet Register direct actions (1.2.0-45)', () => {
  it('skins the Direct view action row with the same hairline + field glow buttons as Home and Space', () => {
    const base = cssNoComments.match(
      /body\.scarlet-register-dark \[data-part='direct-actions'\] \[data-part='direct-action'\],\s*body\.scarlet-register-light \[data-part='direct-actions'\] \[data-part='direct-action'\],[^{]*\{([^}]*)\}/
    );
    expect(base?.[1]).toMatch(/border:\s*1px solid var\(--sr-line-strong\)/);
    expect(base?.[1]).toMatch(/border-radius:\s*var\(--sr-r-chip\)/);
    expect(base?.[1]).toMatch(/background-color:\s*var\(--sr-field\)/);
    expect(base?.[1]).toMatch(/background-image:\s*none/);
    expect(base?.[1]).not.toMatch(/--mrx-primary-main/);
    // hover + selected come through the same shared rules
    expect(cssNoComments).toMatch(
      /\[data-part='direct-actions'\] \[data-part='direct-action'\]:hover,\s*body\.scarlet-register-light[^{]*\{[^}]*border-color:\s*var\(--sr-hi\)/
    );
    const selected = cssNoComments.match(
      /body\.scarlet-register-dark \[data-part='direct-actions'\] \[data-part='direct-action'\]\[aria-current='page'\],[^{]*\{([^}]*)\}/
    );
    expect(selected?.[1]).toMatch(/border-color:\s*var\(--sr-hi\)/);
    expect(selected?.[1]).toMatch(/background-color:\s*var\(--sr-raise\)/);
    expect(selected?.[1]).toMatch(/color:\s*var\(--sr-bone\)/);
  });

  it('gives the Direct action glyphs the scarlet accent in dark and the reduced halo in light', () => {
    expect(cssNoComments).toMatch(
      /\[data-part='direct-actions'\] \[data-part='direct-action'\] svg[^{]*\{[^}]*color:\s*var\(--sr-hi\)/
    );
    expect(cssNoComments).toMatch(
      /body\.scarlet-register-light \[data-part='direct-actions'\] \[data-part='direct-action'\] svg,\s*body\.scarlet-register-light \[data-part='space-actions'\]/
    );
    expect(cssNoComments).toMatch(
      /body\.scarlet-register-light \[data-part='direct-actions'\] \[data-part='direct-action'\]:hover,\s*body\.scarlet-register-light \[data-part='space-actions'\]/
    );
  });
});

describe('Scarlet Register round 8 hover regressions (1.2.0-46)', () => {
  it('drops the folds Background plate on the PageNav kebab so rest and hover match', () => {
    const rule = cssNoComments.match(
      /body\.scarlet-register-dark \[class\*='style_PageNavHeader__'\] button,\s*body\.scarlet-register-light \[class\*='style_PageNavHeader__'\] button,\s*body\.scarlet-register-dark \[class\*='style_PageNavHeader__'\] button:hover,\s*body\.scarlet-register-light \[class\*='style_PageNavHeader__'\] button:hover\s*\{([^}]*)\}/
    );
    expect(rule?.[1]).toMatch(/background-color:\s*transparent/);
    // one declaration only: no plate, no hover tint — rest and hover are the same state
    expect(rule?.[1]).not.toMatch(/rgba\(/);
  });

  it('paints the 07-proof hover halo as a drop-shadow on the bubble wrapper (task 51 §2)', () => {
    const dark = cssNoComments.match(
      /body\.scarlet-register-dark \[data-part='message'\]:hover \[data-part='bubble-wrap'\],\s*body\.scarlet-register-dark \[data-part='message'\]\[data-hover='true'\] \[data-part='bubble-wrap'\]\s*\{([^}]*)\}/
    );
    expect(dark?.[1]).toMatch(/filter:\s*drop-shadow\(0 0 7px rgba\(255, 58, 88, 0\.5\)\)/);
    const light = cssNoComments.match(
      /body\.scarlet-register-light \[data-part='message'\]:hover \[data-part='bubble-wrap'\],\s*body\.scarlet-register-light \[data-part='message'\]\[data-hover='true'\] \[data-part='bubble-wrap'\]\s*\{([^}]*)\}/
    );
    expect(light?.[1]).toMatch(/filter:\s*drop-shadow\(0 0 7px rgba\(200, 16, 46, 0\.35\)\)/);
    // the bubble wrapper fades the halo in
    expect(cssNoComments).toMatch(
      /\[data-part='message'\] \[data-part='bubble-wrap'\],\s*body\.scarlet-register-light \[data-part='message'\] \[data-part='bubble-wrap'\]\s*\{[^}]*transition:\s*filter 0\.14s var\(--sr-ease\)/
    );
  });

  it('styles the inline hover MXID as a mono caption and drops the absolute overlay (task 55)', () => {
    const base = cssNoComments.match(
      /body\.scarlet-register-dark \[data-part='message'\] \[data-part='hover-mxid'\],\s*body\.scarlet-register-light \[data-part='message'\] \[data-part='hover-mxid'\]\s*\{([^}]*)\}/
    );
    expect(base?.[1]).toMatch(/font-family:\s*var\(--sr-f-mono\)/);
    expect(base?.[1]).toMatch(/font-size:\s*0\.56rem/);
    expect(base?.[1]).toMatch(/letter-spacing:\s*0\.04em/);
    expect(base?.[1]).toMatch(/color:\s*var\(--sr-dim\)/);
    // inline in the header now: no absolute float above the bubble and no own-side anchor
    expect(base?.[1]).not.toMatch(/position:\s*absolute/);
    expect(base?.[1]).not.toMatch(/bottom:\s*100%/);
    expect(cssNoComments).not.toMatch(
      /\[data-part='message'\]\[data-own='true'\] \[data-part='hover-mxid'\]/
    );
  });
});

describe('Scarlet Register round 8 light whites (1.2.0-48)', () => {
  it('defines the light-only reaction chip blues and leaves dark without them', () => {
    const light = srTokens('light');
    expect(light['--sr-chip-blue']).toBe('#cad8f4');
    expect(light['--sr-chip-blue-hover']).toBe('#b7c9f0');
    expect(srTokens('dark')['--sr-chip-blue']).toBeUndefined();
    // light blue: blue is the dominant channel and the tint stays light (luminance > 0.5)
    for (const key of ['--sr-chip-blue', '--sr-chip-blue-hover']) {
      const [r, g, b] = hexToRgb(light[key]!);
      expect(b).toBeGreaterThan(r);
      expect(b).toBeGreaterThan(g);
      expect(luminance(light[key]!)).toBeGreaterThan(0.5);
    }
  });

  it('re-points the audio attachment card inside the light bubble at the bubble colour', () => {
    const base = cssNoComments.match(
      /body\.scarlet-register-light \[data-part='bubble'\] \[class\*='Attachment_Attachment__'\]:has\(audio\)\s*\{([^}]*)\}/
    );
    expect(base?.[1]).toMatch(/background-color:\s*var\(--sr-bubble\)/);
    const own = cssNoComments.match(
      /body\.scarlet-register-light \[data-part='message'\]\[data-own='true'\] \[data-part='bubble'\] \[class\*='Attachment_Attachment__'\]:has\(audio\)\s*\{([^}]*)\}/
    );
    expect(own?.[1]).toMatch(/background:\s*var\(--sr-bubble-own\)/);
    // hover tracks the bubble hover token (received only: own keeps its gradient)
    expect(cssNoComments).toMatch(
      /body\.scarlet-register-light \[data-part='message'\]:not\(\[data-own='true'\]\):hover \[data-part='bubble'\] \[class\*='Attachment_Attachment__'\]:has\(audio\),\s*body\.scarlet-register-light \[data-part='message'\]:not\(\[data-own='true'\]\)\[data-hover='true'\] \[data-part='bubble'\] \[class\*='Attachment_Attachment__'\]:has\(audio\)\s*\{[^}]*background-color:\s*var\(--sr-bubble-hover\)/
    );
    // dark untouched: no dark selector for the audio card
    expect(cssNoComments).not.toMatch(/scarlet-register-dark[^{]*Attachment_Attachment__/);
  });

  it('paints the light MessageQuickReaction chips light blue with a deeper hover', () => {
    const base = cssNoComments.match(
      /body\.scarlet-register-light \[class\*='MessageQuickReaction__'\]\s*\{([^}]*)\}/
    );
    expect(base?.[1]).toMatch(/background-color:\s*var\(--sr-chip-blue\)/);
    const hover = cssNoComments.match(
      /body\.scarlet-register-light \[class\*='MessageQuickReaction__'\]:hover,\s*body\.scarlet-register-light \[class\*='MessageQuickReaction__'\]:focus-visible\s*\{([^}]*)\}/
    );
    expect(hover?.[1]).toMatch(/background-color:\s*var\(--sr-chip-blue-hover\)/);
  });
});

describe('Scarlet Register own rail geometry + hover chamfer (1.2.0-51)', () => {
  it('drops the corner diamond fill and moves its hairline onto the clip diagonal', () => {
    const after = cssNoComments.match(
      /body\.scarlet-register-dark \[data-part='bubble'\]::after,\s*body\.scarlet-register-light \[data-part='bubble'\]::after\s*\{([^}]*)\}/
    );
    expect(after?.[1]).toMatch(/background:\s*transparent/);
    expect(after?.[1]).not.toMatch(/--sr-field/);
    expect(after?.[1]).toMatch(/transform:\s*translate\(9\.5px, -9\.5px\) rotate\(45deg\)/);
  });

  it('anchors the hover halo to the bubble wrapper, not the hold that carries the tools', () => {
    // the drop-shadow lives on [data-part='bubble-wrap'], never on the hold
    expect(cssNoComments).not.toMatch(
      /\[data-part='message'\]:hover \[data-part='hold'\]:has\(> \[data-part='bubble-wrap'\]\)\s*\{[^}]*box-shadow/
    );
    expect(cssNoComments).toMatch(
      /\[data-part='message'\]:hover \[data-part='bubble-wrap'\]/
    );
    // every hold-scoped rule now keys on the wrapper child (Message.tsx puts the bubble in it)
    expect(cssNoComments).not.toMatch(/\[data-part='hold'\]:has\(> \[data-part='bubble'\]\)/);
    expect(cssNoComments).toMatch(/\[data-part='bubble-wrap'\]/);
  });
});

describe('Scarlet Register own-message cut side (1.2.0-54)', () => {
  it('clips own bubbles at the bottom-left chamfer (flat user side), received keeps top-right', () => {
    for (const mode of MODES) {
      const own = cssNoComments.match(
        new RegExp(
          `body\\.scarlet-register-${mode} \\[data-part='message'\\]\\[data-own='true'\\] \\[data-part='bubble'\\]\\s*\\{([^}]*)\\}`
        )
      );
      const clip = own?.[1]?.match(/clip-path:\s*polygon\(([\s\S]*?)\)\s*;/);
      expect(clip?.[1], `${mode} own clip-path`).toBeTruthy();
      const pts = (clip?.[1] ?? '').split(',').map((p) => p.trim().replace(/\s+/g, ' '));
      expect(pts, `${mode} own clip polygon`).toEqual([
        '0 0',
        '100% 0',
        '100% 100%',
        'var(--sr-cut) 100%',
        '0 calc(100% - var(--sr-cut))',
      ]);
    }
    const base = cssNoComments.match(
      /body\.scarlet-register-dark \[data-part='bubble'\],\s*body\.scarlet-register-light \[data-part='bubble'\]\s*\{([^}]*)\}/
    );
    expect(base?.[1]).toMatch(
      /clip-path:\s*polygon\(\s*0 0,\s*calc\(100% - var\(--sr-cut\)\) 0,\s*100% var\(--sr-cut\),\s*100% 100%,\s*0 100%\s*\)/
    );
  });

  it('puts the own chamfer hairline at the bottom-left and keeps the rail on the flat right edge', () => {
    const ownAfter = cssNoComments.match(
      /body\.scarlet-register-dark \[data-part='message'\]\[data-own='true'\] \[data-part='bubble'\]::after,\s*body\.scarlet-register-light \[data-part='message'\]\[data-own='true'\] \[data-part='bubble'\]::after\s*\{([^}]*)\}/
    );
    expect(ownAfter?.[1]).toMatch(/left:\s*0/);
    expect(ownAfter?.[1]).toMatch(/bottom:\s*0/);
    expect(ownAfter?.[1]).toMatch(/right:\s*auto/);
    expect(ownAfter?.[1]).toMatch(/top:\s*auto/);
    expect(ownAfter?.[1]).toMatch(/transform:\s*translate\(-9\.5px, 9\.5px\) rotate\(45deg\)/);
    expect(ownAfter?.[1]).toMatch(/border-bottom:\s*0/);
    expect(ownAfter?.[1]).toMatch(/border-top:\s*1px solid rgba\(107, 155, 255, 0\.45\)/);
    const ownLightAfter = [
      ...cssNoComments.matchAll(
        /body\.scarlet-register-light \[data-part='message'\]\[data-own='true'\] \[data-part='bubble'\]::after\s*\{([^}]*)\}/g
      ),
    ].find((m) => /border-top-color/.test(m[1] ?? ''));
    expect(ownLightAfter?.[1]).toMatch(/border-top-color:\s*rgba\(47, 75, 134, 0\.45\)/);

    // rail on the right (user) side stays centred 10px top/bottom and is never cut by --sr-cut
    const ownBefore = cssNoComments.match(
      /\[data-own='true'\] \[data-part='bubble'\]::before[^{]*\{([^}]*)\}/
    );
    expect(ownBefore?.[1]).toMatch(/right:\s*0/);
    expect(ownBefore?.[1]).toMatch(/top:\s*9px/);
    expect(ownBefore?.[1]).toMatch(/bottom:\s*9px/);
    expect(ownBefore?.[1]).not.toMatch(/--sr-cut/);
  });
});

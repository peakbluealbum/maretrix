import { describe, expect, it } from 'vitest';
import { ThemeKind } from '$hooks/useTheme';

import {
  getMaretrixCssPackageKind,
  parseMaretrixThemeMetadata,
  parseMaretrixTweakMetadata,
} from './metadata';

describe('parseMaretrixThemeMetadata', () => {
  it('reads @sable-theme from a block after an earlier license comment', () => {
    const css = `/* MIT license
 * blah
 */
/*
@sable-theme
---
id: foo
name: Bar Theme
kind: light
*/
:root {}
`;
    const meta = parseMaretrixThemeMetadata(css);
    expect(meta.id).toBe('foo');
    expect(meta.name).toBe('Bar Theme');
    expect(meta.kind).toBe(ThemeKind.Light);
  });

  it('returns empty when only a non-metadata comment exists', () => {
    const css = `/* just a license */`;
    expect(parseMaretrixThemeMetadata(css)).toEqual({});
  });
});

describe('getMaretrixCssPackageKind', () => {
  it('detects tweak before theme when tweak block appears first', () => {
    expect(
      getMaretrixCssPackageKind(`/*
@sable-tweak
id: x
*/
`)
    ).toBe('tweak');
  });

  it('detects theme when only @sable-theme is present', () => {
    expect(
      getMaretrixCssPackageKind(`/*
@sable-theme
id: dark
*/
`)
    ).toBe('theme');
  });

  it('returns unknown when no markers', () => {
    expect(getMaretrixCssPackageKind('/* license only */')).toBe('unknown');
  });
});

describe('parseMaretrixTweakMetadata', () => {
  it('reads description from @sable-tweak block', () => {
    const css = `/*
@sable-tweak
id: rounded
name: Softer corners
description: Adjusts shadow depth.
author: Maretrix
tags: demo, layout
*/
body.maretrix-remote-theme {}
`;
    const meta = parseMaretrixTweakMetadata(css);
    expect(meta.id).toBe('rounded');
    expect(meta.name).toBe('Softer corners');
    expect(meta.description).toBe('Adjusts shadow depth.');
    expect(meta.tags).toEqual(['demo', 'layout']);
  });
});

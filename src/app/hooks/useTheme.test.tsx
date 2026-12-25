import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import {
  DarkTheme,
  LightTheme,
  MidnightTheme,
  ScarletClassicDarkTheme,
  ScarletClassicLightTheme,
  ThemeKind,
  WhiteTheme,
  useThemeNames,
  useThemes,
} from './useTheme';

describe('neutral built-in themes', () => {
  it('adds White as a light theme layered over the classic light block', () => {
    expect(WhiteTheme.id).toBe('white-theme');
    expect(WhiteTheme.kind).toBe(ThemeKind.Light);
    expect(WhiteTheme.classNames).toEqual(
      expect.arrayContaining(['light-theme', 'white-theme'])
    );
  });

  it('adds Midnight as a dark theme layered over the classic dark block', () => {
    expect(MidnightTheme.id).toBe('midnight-theme');
    expect(MidnightTheme.kind).toBe(ThemeKind.Dark);
    expect(MidnightTheme.classNames).toEqual(
      expect.arrayContaining(['dark-theme', 'midnight-theme'])
    );
  });

  it('lists the six built-ins in useThemes', () => {
    const { result } = renderHook(() => useThemes());
    expect(result.current).toEqual([
      LightTheme,
      WhiteTheme,
      ScarletClassicLightTheme,
      DarkTheme,
      MidnightTheme,
      ScarletClassicDarkTheme,
    ]);
  });

  it('labels the six built-ins in useThemeNames', () => {
    const { result } = renderHook(() => useThemeNames());
    expect(result.current[LightTheme.id]).toBe('Scarletpunk');
    expect(result.current[WhiteTheme.id]).toBe('Basic White');
    expect(result.current[ScarletClassicLightTheme.id]).toBe('Scarlet (classic)');
    expect(result.current[DarkTheme.id]).toBe('Deep Scarletpunk');
    expect(result.current[MidnightTheme.id]).toBe('Basic Midnight (OLED)');
    expect(result.current[ScarletClassicDarkTheme.id]).toBe('Scarlet Dark (classic)');
  });
});

describe('Scarlet Register default pair (1.2.0-05)', () => {
  it('keeps the default ids and adds the register class to both defaults', () => {
    expect(LightTheme.id).toBe('light-theme');
    expect(LightTheme.classNames).toEqual(expect.arrayContaining(['scarlet-register-light']));
    expect(DarkTheme.id).toBe('dark-theme');
    expect(DarkTheme.classNames).toEqual(expect.arrayContaining(['scarlet-register-dark']));
  });

  it('keeps the classic pair selectable with exactly the 1.1.1 class lists', () => {
    expect(ScarletClassicLightTheme.id).toBe('scarlet-classic-light-theme');
    expect(ScarletClassicLightTheme.kind).toBe(ThemeKind.Light);
    expect(ScarletClassicLightTheme.classNames).toEqual([
      'maretrix-remote-theme',
      'light-theme',
      LightTheme.classNames[4],
      LightTheme.classNames[5],
    ]);
    expect(ScarletClassicDarkTheme.id).toBe('scarlet-classic-dark-theme');
    expect(ScarletClassicDarkTheme.kind).toBe(ThemeKind.Dark);
    expect(ScarletClassicDarkTheme.classNames).toEqual([
      'maretrix-remote-theme',
      'dark-theme',
      DarkTheme.classNames[4],
      DarkTheme.classNames[5],
    ]);
    for (const classic of [ScarletClassicLightTheme, ScarletClassicDarkTheme]) {
      expect(classic.classNames.some((name) => name.startsWith('scarlet-register-'))).toBe(false);
    }
  });

  it('gives the register defaults the squared-radii folds config class, classic not', () => {
    const registerConfig = LightTheme.classNames[3];
    expect(DarkTheme.classNames[3]).toBe(registerConfig);
    expect(ScarletClassicLightTheme.classNames).not.toContain(registerConfig);
    expect(ScarletClassicDarkTheme.classNames).not.toContain(registerConfig);
  });
});

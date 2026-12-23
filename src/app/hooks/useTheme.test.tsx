import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import {
  DarkTheme,
  LightTheme,
  MidnightTheme,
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

  it('lists the classic pair and the neutral pair in useThemes', () => {
    const { result } = renderHook(() => useThemes());
    expect(result.current).toEqual([LightTheme, WhiteTheme, DarkTheme, MidnightTheme]);
  });

  it('labels White and Midnight in useThemeNames', () => {
    const { result } = renderHook(() => useThemeNames());
    expect(result.current[WhiteTheme.id]).toBe('White');
    expect(result.current[MidnightTheme.id]).toBe('Midnight');
    expect(result.current[LightTheme.id]).toBe('Light');
    expect(result.current[DarkTheme.id]).toBe('Dark');
  });
});

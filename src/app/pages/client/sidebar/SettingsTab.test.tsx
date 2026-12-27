import type { ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SettingsTab } from './SettingsTab';

const openSettingsMock = vi.hoisted(() => vi.fn<() => void>());

vi.mock('react-router', () => ({ matchPath: () => null }));
vi.mock('$pages/paths', () => ({ SETTINGS_PATH: '/settings' }));
vi.mock('$features/settings', () => ({ useOpenSettings: () => openSettingsMock }));
vi.mock('$components/icons/phosphor', () => ({
  GearSix: () => null,
  getPhosphorIconSize: () => '1.5rem',
}));
vi.mock('$styles/accent', () => ({ accentGlowStyle: {} }));
vi.mock('$components/sidebar', () => ({
  SidebarItem: ({ children, active }: { children?: ReactNode; active?: boolean }) => (
    <div data-testid="item" data-active={active ? 'true' : 'false'}>
      {children}
    </div>
  ),
  SidebarItemTooltip: ({ children }: { children: (ref: unknown) => ReactNode }) => (
    <>{children(undefined)}</>
  ),
  SidebarAvatar: ({ children, ...props }: { children?: ReactNode }) => (
    <button type="button" {...props}>
      {children}
    </button>
  ),
}));

describe('SettingsTab rail tile (task 40)', () => {
  beforeEach(() => {
    openSettingsMock.mockClear();
  });

  it('desktop click opens settings', () => {
    render(<SettingsTab isBottom />);
    fireEvent.click(screen.getByRole('button'));
    expect(openSettingsMock).toHaveBeenCalledTimes(1);
  });

  it('rail touch tap opens settings exactly once (mobile drawer first-tap fix)', () => {
    render(<SettingsTab rail />);
    const button = screen.getByRole('button');
    fireEvent.pointerDown(button, { pointerType: 'touch', pointerId: 1, isPrimary: true, button: 0 });
    fireEvent.pointerUp(button, { pointerType: 'touch', pointerId: 1, isPrimary: true, button: 0 });
    // The synthetic click that follows a touch tap is swallowed, not double-fired.
    fireEvent.click(button);
    expect(openSettingsMock).toHaveBeenCalledTimes(1);
  });

  it('desktop pointer clicks on a rail tile (mouse) still open settings', () => {
    render(<SettingsTab rail />);
    const button = screen.getByRole('button');
    fireEvent.pointerDown(button, { pointerType: 'mouse', pointerId: 1, isPrimary: true, button: 0 });
    fireEvent.pointerUp(button, { pointerType: 'mouse', pointerId: 1, isPrimary: true, button: 0 });
    fireEvent.click(button);
    expect(openSettingsMock).toHaveBeenCalledTimes(1);
  });
});

import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ClientConfigProvider } from '$hooks/useClientConfig';

import { ThemeAppearanceSection } from './ThemeAppearanceSection';

type SettingsShape = {
  themeId?: string;
  useSystemTheme: boolean;
  themeCatalogOnboardingDone: boolean;
  themeRemoteCatalogEnabled: boolean;
  themeRemoteFavorites: unknown[];
  themeRemoteTweakFavorites: unknown[];
  themeRemoteEnabledTweakFullUrls: string[];
  themeRemoteManualFullUrl?: string;
  themeRemoteLightFullUrl?: string;
  themeRemoteDarkFullUrl?: string;
  lightThemeId?: string;
  darkThemeId?: string;
};

let currentSettings: SettingsShape;

vi.mock('$state/hooks/settings', () => ({
  useSetting: (_atom: unknown, key: keyof SettingsShape) => [
    currentSettings[key],
    vi.fn<() => void>(),
  ],
}));

beforeEach(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi
      .fn<
        () => { matches: boolean; addEventListener: () => void; removeEventListener: () => void }
      >()
      .mockImplementation(() => ({
        matches: false,
        addEventListener: vi.fn<() => void>(),
        removeEventListener: vi.fn<() => void>(),
      })),
  });
  currentSettings = {
    themeId: 'light-theme',
    useSystemTheme: false,
    themeCatalogOnboardingDone: false,
    themeRemoteCatalogEnabled: true,
    themeRemoteFavorites: [],
    themeRemoteTweakFavorites: [],
    themeRemoteEnabledTweakFullUrls: [],
    lightThemeId: 'light-theme',
    darkThemeId: 'dark-theme',
  };
});

afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

describe('ThemeAppearanceSection', () => {
  it('treats the upstream Sable catalog base as no catalog: no onboarding, no "Enable catalog", no fetch', () => {
    const fetchSpy = vi.fn<typeof fetch>();
    vi.stubGlobal('fetch', fetchSpy);

    render(
      <ClientConfigProvider
        value={{
          themeCatalogBaseUrl: 'https://raw.githubusercontent.com/SableClient/themes/main/',
          themeCatalogApprovedHostPrefixes: [
            'https://raw.githubusercontent.com/SableClient/themes/',
          ],
        }}
      >
        <ThemeAppearanceSection />
      </ClientConfigProvider>
    );

    expect(screen.queryByText('Remote themes')).not.toBeInTheDocument();
    expect(screen.queryByText('Enable catalog')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Enable catalog' })).not.toBeInTheDocument();
    expect(screen.queryByText('Browse catalog')).not.toBeInTheDocument();
    expect(screen.getByText('System Theme')).toBeInTheDocument();
    expect(screen.getByText('Manual Theme')).toBeInTheDocument();
    expect(screen.getByText('Import a theme or tweak')).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('still shows the catalog controls when a non-Sable catalog base is configured', () => {
    currentSettings = { ...currentSettings, themeRemoteCatalogEnabled: false };

    render(
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <ClientConfigProvider value={{ themeCatalogBaseUrl: 'https://catalog.example/themes' }}>
          <ThemeAppearanceSection />
        </ClientConfigProvider>
      </QueryClientProvider>
    );

    expect(screen.getByRole('button', { name: 'Enable catalog' })).toBeInTheDocument();
  });
});

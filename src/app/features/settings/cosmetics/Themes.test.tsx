import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ClientConfigProvider } from '$hooks/useClientConfig';
import type * as ThemeModule from '$hooks/useTheme';

import { Appearance } from './Themes';

type SettingsShape = {
  themeId?: string;
  useSystemTheme: boolean;
  themeCatalogOnboardingDone: boolean;
  themeMigrationDismissed: boolean;
  themeRemoteCatalogEnabled: boolean;
  themeRemoteFavorites: unknown[];
  themeRemoteTweakFavorites: unknown[];
  themeRemoteEnabledTweakFullUrls: string[];
  lightThemeId?: string;
  darkThemeId?: string;
  useSystemArboriumTheme: boolean;
  arboriumThemeId?: string;
  arboriumLightTheme?: string;
  arboriumDarkTheme?: string;
  saturationLevel: number;
  underlineLinks: boolean;
  reducedMotion: boolean;
  autoplayGifs: boolean;
  autoplayStickers: boolean;
  autoplayEmojis: boolean;
  incomingInlineImagesDefaultHeight: number;
  incomingInlineImagesMaxHeight: number;
  linkPreviewImageMaxHeight: number;
  twitterEmoji: boolean;
  showEasterEggs: boolean;
  subspaceHierarchyLimit: number;
  pageZoom: number;
  legacyUsernameColor: boolean;
  uniformIcons: boolean;
  renderUserCards: string;
  oldSidebar: boolean;
};

let currentSettings: SettingsShape;
const setters = new Map<string, () => void>();

const getSetter = (key: string) => {
  if (!setters.has(key)) {
    setters.set(key, vi.fn<() => void>());
  }

  return setters.get(key)!;
};

vi.mock('$state/hooks/settings', () => ({
  useSetting: (_atom: unknown, key: keyof SettingsShape) => [currentSettings[key], getSetter(key)],
}));

vi.mock('$hooks/useTheme', async () => {
  const actual = await vi.importActual<typeof ThemeModule>('$hooks/useTheme');

  return {
    ...actual,
    useSystemThemeKind: () => actual.ThemeKind.Light,
  };
});

beforeEach(() => {
  setters.clear();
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
    themeId: 'silver-theme',
    useSystemTheme: true,
    themeCatalogOnboardingDone: true,
    themeMigrationDismissed: true,
    themeRemoteCatalogEnabled: false,
    themeRemoteFavorites: [],
    themeRemoteTweakFavorites: [],
    themeRemoteEnabledTweakFullUrls: [],
    lightThemeId: 'cinny-light-theme',
    darkThemeId: 'black-theme',
    useSystemArboriumTheme: true,
    arboriumThemeId: 'dracula',
    arboriumLightTheme: 'github-light',
    arboriumDarkTheme: 'dracula',
    saturationLevel: 100,
    underlineLinks: false,
    reducedMotion: false,
    autoplayGifs: true,
    autoplayStickers: true,
    autoplayEmojis: true,
    incomingInlineImagesDefaultHeight: 32,
    incomingInlineImagesMaxHeight: 64,
    linkPreviewImageMaxHeight: 320,
    twitterEmoji: false,
    showEasterEggs: true,
    subspaceHierarchyLimit: 3,
    pageZoom: 100,
    legacyUsernameColor: true,
    uniformIcons: false,
    renderUserCards: 'both',
    oldSidebar: true,
  };
});

afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

const clickLatestButton = (name: string) => {
  const nodes = screen.getAllByText(name);
  fireEvent.click(nodes.at(-1)!);
};

const getFirstEnabledButton = (name: string) =>
  screen.getAllByRole('button', { name }).find((node) => !node.hasAttribute('disabled'));

describe('Appearance settings', () => {
  it('renders Theme, Display, Code Block Theme, and Visual Tweaks as separate sections', () => {
    render(<Appearance />);

    const themeHeading = screen.getByText('Theme');
    const displayHeading = screen.getByText('Display');
    const codeBlockThemeHeading = screen.getByText('Code Block Theme');
    const visualTweaksHeading = screen.getByText('Visual Tweaks');

    expect(themeHeading.compareDocumentPosition(displayHeading)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    );
    expect(displayHeading.compareDocumentPosition(codeBlockThemeHeading)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    );
    expect(codeBlockThemeHeading.compareDocumentPosition(visualTweaksHeading)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    );
    expect(screen.getAllByRole('button', { name: 'Light' }).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'GitHub Light' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Dracula' })).toHaveLength(2);
    expect(screen.getAllByRole('button', { name: 'Dracula' }).at(-1)).toBeDisabled();
  });

  it('updates the manual app and code block theme settings when system theme is disabled', () => {
    currentSettings = {
      ...currentSettings,
      useSystemTheme: false,
      useSystemArboriumTheme: false,
    };

    render(<Appearance />);

    fireEvent.click(screen.getAllByRole('button', { name: 'Light' }).at(-1)!);
    clickLatestButton('Dark');

    fireEvent.click(screen.getByRole('button', { name: 'Dracula' }));
    clickLatestButton('Ayu Light');

    expect(getSetter('themeId')).toHaveBeenCalledWith('dark-theme');
    expect(getSetter('arboriumThemeId')).toHaveBeenCalledWith('ayu-light');
  });

  it('updates the system code block theme settings when the chip selectors change', () => {
    render(<Appearance />);

    fireEvent.click(screen.getByRole('button', { name: 'GitHub Light' }));
    clickLatestButton('Ayu Light');

    fireEvent.click(getFirstEnabledButton('Dracula')!);
    clickLatestButton('One Dark');

    expect(getSetter('arboriumLightTheme')).toHaveBeenCalledWith('ayu-light');
    expect(getSetter('arboriumDarkTheme')).toHaveBeenCalledWith('one-dark');
  });

  it('falls back to light theme ids when the stored app theme ids are invalid', () => {
    currentSettings = {
      ...currentSettings,
      useSystemTheme: false,
      themeId: 'not-a-theme',
    };

    render(<Appearance />);

    expect(screen.getAllByRole('button', { name: 'Scarletpunk' }).length).toBeGreaterThan(0);
  });

  it('falls back to the active code block system theme when the stored manual theme id is invalid', () => {
    currentSettings = {
      ...currentSettings,
      useSystemArboriumTheme: false,
      arboriumThemeId: 'not-a-theme',
    };

    render(<Appearance />);

    expect(screen.getByRole('button', { name: 'GitHub Light' })).toBeInTheDocument();
  });

  it('falls back to the default light and dark theme ids for invalid system theme values', () => {
    currentSettings = {
      ...currentSettings,
      themeId: 'silver-theme',
      lightThemeId: 'not-a-light-theme',
      darkThemeId: 'not-a-dark-theme',
    };

    render(<Appearance />);

    expect(screen.getAllByRole('button', { name: 'Scarletpunk' }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('button', { name: 'Deep Scarletpunk' }).length).toBeGreaterThan(0);
  });

  it('shows no catalog onboarding, "Enable catalog" or catalog settings when no catalog base is configured', () => {
    currentSettings = {
      ...currentSettings,
      themeCatalogOnboardingDone: false,
      themeRemoteCatalogEnabled: true,
    };

    render(<Appearance />);

    expect(screen.queryByText('Remote themes')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Enable catalog' })).not.toBeInTheDocument();
    expect(screen.queryAllByText('Enable catalog')).toHaveLength(0);
    expect(screen.queryByText('Browse catalog')).not.toBeInTheDocument();
    expect(screen.queryByText('Saved')).not.toBeInTheDocument();
    expect(screen.getAllByText('System Theme').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Manual Theme').length).toBeGreaterThan(0);
    expect(screen.getByText('Import a theme or tweak')).toBeInTheDocument();
  });

  it('shows the catalog controls when a catalog base is configured', () => {
    render(
      <ClientConfigProvider value={{ themeCatalogBaseUrl: 'https://catalog.example/themes' }}>
        <Appearance />
      </ClientConfigProvider>
    );

    expect(screen.getByRole('button', { name: 'Enable catalog' })).toBeInTheDocument();
  });

  it('folds the identity options into Visual Tweaks without an Identity heading', () => {
    render(<Appearance />);

    expect(screen.queryByText('Identity')).not.toBeInTheDocument();
    const visualTweaksHeading = screen.getByText('Visual Tweaks');
    const colorfulNames = screen.getByText('Colorful Names');
    expect(visualTweaksHeading.compareDocumentPosition(colorfulNames)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    );
    expect(screen.getByText('Render Custom Profile Cards')).toBeInTheDocument();
    expect(screen.getByText('Consistent Icon Style')).toBeInTheDocument();
  });

  it('labels the sidebar toggle as Keep User Settings in the left Sidebar (task 33)', () => {
    render(<Appearance />);

    expect(screen.getByText('Keep User Settings in the left Sidebar')).toBeInTheDocument();
    expect(
      screen.getByText('Disabling this may break some themes, including Scarletpunk.')
    ).toBeInTheDocument();
    expect(screen.queryByText('Go back to old sidebar')).not.toBeInTheDocument();
  });
});

import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('$utils/fetch', () => ({ fetch: vi.fn<typeof fetch>() }));
vi.mock('./cache', () => ({
  putCachedThemeCss: vi.fn<() => Promise<void>>(async () => undefined),
}));

import { fetch } from '$utils/fetch';
import type { Settings } from '$state/settings';
import { runLegacyThemeMigration } from './migrateLegacyThemes';

const fetchMock = vi.mocked(fetch);

function settingsWith(overrides: Partial<Settings>): Settings {
  return {
    themeId: 'light-theme',
    lightThemeId: 'light-theme',
    darkThemeId: 'dark-theme',
    useSystemTheme: false,
    themeMigrationDismissed: false,
    themeRemoteFavorites: [],
    themeRemoteTweakFavorites: [],
    ...overrides,
  } as Settings;
}

describe('runLegacyThemeMigration', () => {
  afterEach(() => {
    fetchMock.mockReset();
  });

  it('refuses to fetch without a configured catalog base', async () => {
    const result = await runLegacyThemeMigration(settingsWith({ themeId: 'silver-theme' }), '');

    expect(result).toEqual({ ok: false, error: 'No theme catalog is configured.' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('migrates a legacy theme from the configured catalog base', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      text: async () => '/*\n@sable-theme\nname: Silver\nkind: dark\n*/\nbody {}',
    } as Response);

    const result = await runLegacyThemeMigration(
      settingsWith({ themeId: 'silver-theme' }),
      'https://catalog.example'
    );

    expect(fetchMock).toHaveBeenCalledWith(
      'https://catalog.example/themes/silver.sable.css',
      expect.objectContaining({ mode: 'cors' })
    );
    expect(result).toMatchObject({
      ok: true,
      partial: {
        themeRemoteManualFullUrl: 'https://catalog.example/themes/silver.sable.css',
        themeRemoteManualKind: 'dark',
        themeId: 'dark-theme',
      },
    });
  });

  it('is a no-op when there are no legacy theme ids', async () => {
    const result = await runLegacyThemeMigration(settingsWith({}), '');

    expect(result).toMatchObject({ ok: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

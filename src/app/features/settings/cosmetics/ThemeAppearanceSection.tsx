import { useCallback, useEffect } from 'react';
import { Box, Button, Switch, Text } from 'folds';

import { SettingMenuSelector } from '$components/setting-menu-selector';
import { SequenceCard, SequenceCardStyle } from '$components/sequence-card';
import { SettingTile } from '$components/setting-tile';
import type { Theme } from '$hooks/useTheme';
import { DarkTheme, LightTheme, ThemeKind, useThemeNames, useThemes } from '$hooks/useTheme';
import { useOptionalClientConfig } from '$hooks/useClientConfig';
import { useSetting } from '$state/hooks/settings';
import { settingsAtom } from '$state/settings';
import { useStore } from 'jotai/react';

import { themeCatalogListingBaseUrl } from '../../../theme/catalogDefaults';
import { useThemeCatalogOnboardingGate } from './ThemeCatalogOnboarding';
import { ThemeCatalogSettings, ThemeImportSetting } from './ThemeCatalogSettings';

function makeThemeOptions(themes: Theme[], themeNames: Record<string, string>) {
  return themes.map((theme) => ({
    value: theme.id,
    label: themeNames[theme.id] ?? theme.id,
  }));
}

function SelectTheme({ disabled }: Readonly<{ disabled?: boolean }>) {
  const themes = useThemes();
  const themeNames = useThemeNames();
  const [themeId, setThemeId] = useSetting(settingsAtom, 'themeId');

  const themeOptions = makeThemeOptions(themes, themeNames);
  const selectedThemeId =
    themeOptions.find((theme) => theme.value === themeId)?.value ?? LightTheme.id;

  return (
    <SettingMenuSelector
      value={selectedThemeId}
      options={themeOptions}
      onSelect={setThemeId}
      disabled={disabled}
    />
  );
}

function SystemThemePreferences() {
  const themeNames = useThemeNames();
  const themes = useThemes();
  const [lightThemeId, setLightThemeId] = useSetting(settingsAtom, 'lightThemeId');
  const [darkThemeId, setDarkThemeId] = useSetting(settingsAtom, 'darkThemeId');

  const lightThemes = themes.filter((theme) => theme.kind === ThemeKind.Light);
  const darkThemes = themes.filter((theme) => theme.kind === ThemeKind.Dark);
  const lightThemeOptions = makeThemeOptions(lightThemes, themeNames);
  const darkThemeOptions = makeThemeOptions(darkThemes, themeNames);

  const selectedLightThemeId =
    lightThemeOptions.find((theme) => theme.value === lightThemeId)?.value ?? LightTheme.id;
  const selectedDarkThemeId =
    darkThemeOptions.find((theme) => theme.value === darkThemeId)?.value ?? DarkTheme.id;

  return (
    <Box wrap="Wrap" gap="400">
      <SettingTile
        title="Light Theme:"
        focusId="light-theme"
        after={
          <SettingMenuSelector
            value={selectedLightThemeId}
            options={lightThemeOptions}
            onSelect={setLightThemeId}
          />
        }
      />
      <SettingTile
        title="Dark Theme:"
        focusId="dark-theme"
        after={
          <SettingMenuSelector
            value={selectedDarkThemeId}
            options={darkThemeOptions}
            onSelect={setDarkThemeId}
          />
        }
      />
    </Box>
  );
}

function ClassicThemeSection({ onRequestCatalogEnable }: { onRequestCatalogEnable?: () => void }) {
  const [systemTheme, setSystemTheme] = useSetting(settingsAtom, 'useSystemTheme');

  return (
    <Box direction="Column" gap="100">
      <SequenceCard
        className={SequenceCardStyle}
        variant="SurfaceVariant"
        direction="Column"
        gap="400"
      >
        <SettingTile
          title="System Theme"
          focusId="system-theme"
          description="Sync with your device's light/dark mode."
          after={<Switch variant="Primary" value={systemTheme} onChange={setSystemTheme} />}
        />
        {systemTheme && <SystemThemePreferences />}
      </SequenceCard>

      <SequenceCard className={SequenceCardStyle} variant="SurfaceVariant" direction="Column">
        <SettingTile
          title="Manual Theme"
          focusId="manual-theme"
          description="Active when System Theme is disabled."
          after={<SelectTheme disabled={systemTheme} />}
        />
      </SequenceCard>

      {onRequestCatalogEnable && (
        <SequenceCard className={SequenceCardStyle} variant="SurfaceVariant" direction="Column">
          <SettingTile
            title="Enable catalog"
            focusId="browse-remote-catalog"
            description="Load remote themes and tweaks from the community catalog. You will be asked to confirm before any catalog content is fetched."
            after={
              <Button
                variant="Secondary"
                fill="Soft"
                outlined
                size="300"
                radii="300"
                onClick={onRequestCatalogEnable}
              >
                <Text size="B300">Enable catalog</Text>
              </Button>
            }
          />
        </SequenceCard>
      )}
    </Box>
  );
}

function RemoteCatalogThemeSection({
  onBrowseOpenChange,
}: {
  onBrowseOpenChange?: (open: boolean) => void;
}) {
  return <ThemeCatalogSettings mode="appearance" onBrowseOpenChange={onBrowseOpenChange} />;
}

function CatalogThemeAppearanceSection({
  onBrowseOpenChange,
}: {
  onBrowseOpenChange?: (open: boolean) => void;
}) {
  const store = useStore();
  const [onboardingDone] = useSetting(settingsAtom, 'themeCatalogOnboardingDone');
  const [catalogEnabled] = useSetting(settingsAtom, 'themeRemoteCatalogEnabled');

  useEffect(() => {
    if (!catalogEnabled) onBrowseOpenChange?.(false);
  }, [catalogEnabled, onBrowseOpenChange]);

  const completeOnboarding = useCallback(
    (enabled: boolean) => {
      const next = { ...store.get(settingsAtom), themeCatalogOnboardingDone: true };
      next.themeRemoteCatalogEnabled = enabled;
      store.set(settingsAtom, next);
    },
    [store]
  );

  const { dialog, openOnboarding } = useThemeCatalogOnboardingGate(
    onboardingDone,
    completeOnboarding
  );

  return (
    <Box direction="Column" gap="100">
      <Text size="L400">Theme</Text>
      {dialog}
      {catalogEnabled ? (
        <RemoteCatalogThemeSection onBrowseOpenChange={onBrowseOpenChange} />
      ) : (
        <ClassicThemeSection onRequestCatalogEnable={openOnboarding} />
      )}
    </Box>
  );
}

export function ThemeAppearanceSection({
  onBrowseOpenChange,
}: {
  onBrowseOpenChange?: (open: boolean) => void;
} = {}) {
  const clientConfig = useOptionalClientConfig();
  const catalogBase = themeCatalogListingBaseUrl(clientConfig.themeCatalogBaseUrl?.trim());
  const hasCatalog = catalogBase.length > 0;

  if (!hasCatalog) {
    // 1.2.0 ships no remote catalog: no onboarding, no "Enable catalog", no catalog settings.
    // Local theme/tweak import stays available.
    return (
      <Box direction="Column" gap="100">
        <Text size="L400">Theme</Text>
        <ClassicThemeSection />
        <ThemeImportSetting />
      </Box>
    );
  }

  return <CatalogThemeAppearanceSection onBrowseOpenChange={onBrowseOpenChange} />;
}

import { Box, Button, Text, config, toRem } from 'folds';
import { CaretRight, Code, Globe, menuIcon } from '$components/icons/phosphor';
import { Page, PageHero } from '$components/page';
import { useSetting } from '$state/hooks/settings';
import { settingsAtom } from '$state/settings';
import LogoSVG from '$public/res/svg/logo.svg';
import {
  latestRelease,
  type ChangelogBlock,
  type ChangelogInline,
  type ReleaseSection,
} from './changelog';
import * as css from './WelcomePage.css';

function InlineRuns({ runs }: { runs: ChangelogInline[] }) {
  return (
    <>
      {runs.map((run, index) => {
        const key = `${run.type}-${index}`;
        switch (run.type) {
          case 'text':
            return run.text;
          case 'strong':
            return (
              <strong key={key}>
                <InlineRuns runs={run.children} />
              </strong>
            );
          case 'emphasis':
            return (
              <em key={key}>
                <InlineRuns runs={run.children} />
              </em>
            );
          case 'code':
            return (
              <code key={key} className={css.ReleaseNotesCode}>
                {run.text}
              </code>
            );
          case 'link':
            return (
              <a key={key} href={run.href} target="_blank" rel="noreferrer noopener">
                <InlineRuns runs={run.children} />
              </a>
            );
          default:
            return null;
        }
      })}
    </>
  );
}

function inlineText(runs: ChangelogInline[]): string {
  return runs
    .map((run) => {
      switch (run.type) {
        case 'text':
        case 'code':
          return run.text;
        case 'strong':
        case 'emphasis':
        case 'link':
          return inlineText(run.children);
        default:
          return '';
      }
    })
    .join('');
}

function uniqueKeys<T>(items: T[], keyOf: (item: T) => string): { key: string; item: T }[] {
  const seen = new Map<string, number>();
  return items.map((item) => {
    const base = keyOf(item);
    const occurrence = seen.get(base) ?? 0;
    seen.set(base, occurrence + 1);
    return { key: `${base}#${occurrence}`, item };
  });
}

function blockKey(block: ChangelogBlock): string {
  switch (block.type) {
    case 'heading':
      return `heading:${block.text}`;
    case 'paragraph':
      return `paragraph:${inlineText(block.runs).slice(0, 48)}`;
    case 'list':
      return `list:${block.items[0] ? inlineText(block.items[0]).slice(0, 48) : ''}`;
    default:
      return 'block';
  }
}

function ReleaseNotesBlock({ block }: { block: ChangelogBlock }) {
  switch (block.type) {
    case 'heading':
      return (
        <Text as="h3" className={css.ReleaseNotesHeading} size="B400" priority="400">
          {block.text}
        </Text>
      );
    case 'paragraph':
      return (
        <Text as="p" className={css.ReleaseNotesParagraph} size="T400" priority="400">
          <InlineRuns runs={block.runs} />
        </Text>
      );
    case 'list':
      return (
        <ul className={css.ReleaseNotesList}>
          {uniqueKeys(block.items, (item) => inlineText(item).slice(0, 64)).map(({ key, item }) => (
            <li key={key}>
              <Text as="span" size="T400" priority="400">
                <InlineRuns runs={item} />
              </Text>
            </li>
          ))}
        </ul>
      );
    default:
      return null;
  }
}

function ReleaseNotes({ release }: { release: ReleaseSection }) {
  // Open on first run; the user's own close (or reopen) is the setting — persisted like any toggle.
  const [changelogOpen, setChangelogOpen] = useSetting(settingsAtom, 'welcomeChangelogOpen');

  return (
    <details
      className={css.ReleaseNotesDetails}
      open={changelogOpen}
      onToggle={(evt) => {
        const { open } = evt.currentTarget;
        if (open !== changelogOpen) setChangelogOpen(open);
      }}
    >
      <summary className={css.ReleaseNotesSummary}>
        <CaretRight className={css.ReleaseNotesChevron} size={16} aria-hidden />
        <Text as="span" className={css.ReleaseNotesSummaryLabel} size="B400" priority="400">
          Release notes —{' '}
          <span className={css.ReleaseNotesVersion}>v{release.version}</span>
        </Text>
      </summary>
      <div className={css.ReleaseNotesBody}>
        <Box direction="Column" gap="200">
          {uniqueKeys(release.blocks, blockKey).map(({ key, item }) => (
            <ReleaseNotesBlock key={key} block={item} />
          ))}
        </Box>
      </div>
    </details>
  );
}

/**
 * Post-login landing page.
 *
 * Deliberately carries the three links the fork is obliged to expose: the project site,
 * the source (AGPL §13 — this build is a modified network service), and the terms the
 * instance is run under. Upstream Maretrix shows two buttons here; the same shape is kept
 * so the layout does not drift.
 *
 * The latest release's section from `CHANGELOG.md` sits above the buttons in a `<details>`
 * block that starts open and remembers a manual close (`welcomeChangelogOpen`); the markdown
 * is bundled at build time, never fetched. The column is wider than the old hero section so
 * the notes read at about the timeline's reading width.
 */
export function WelcomePage() {
  return (
    <Page>
      <Box
        grow="Yes"
        style={{
          padding: config.space.S400,
          paddingBottom: config.space.S700,
          overflowY: 'auto',
          minHeight: 0,
        }}
      >
        <div className={css.WelcomeSection}>
          <PageHero
            icon={<img width="70" height="70" src={LogoSVG} alt="Maretrix logo" />}
            title="Welcome to Maretrix"
            subTitle="An uncucked Matrix client"
          >
            <Box direction="Column" gap="400">
              {latestRelease ? <ReleaseNotes release={latestRelease} /> : null}
              <Box justifyContent="Center">
                <Box grow="Yes" style={{ maxWidth: toRem(300) }} direction="Column" gap="300">
                  <Button
                    as="a"
                    href="https://daiwascarlet.com"
                    target="_blank"
                    rel="noreferrer noopener"
                    before={menuIcon(Globe)}
                  >
                    <Text as="span" size="B400" truncate>
                      daiwascarlet.com
                    </Text>
                  </Button>
                  <Button
                    as="a"
                    href="https://github.com/peakbluealbum/maretrix"
                    target="_blank"
                    rel="noreferrer noopener"
                    fill="Soft"
                    before={menuIcon(Code)}
                  >
                    <Text as="span" size="B400" truncate>
                      Source Code
                    </Text>
                  </Button>
                  <Button
                    as="a"
                    href="https://daiwascarlet.com/tos.html"
                    target="_blank"
                    rel="noreferrer noopener"
                    fill="Soft"
                    before={menuIcon(Globe)}
                  >
                    <Text as="span" size="B400" truncate>
                      Terms of Service
                    </Text>
                  </Button>
                </Box>
              </Box>
            </Box>
          </PageHero>
        </div>
      </Box>
    </Page>
  );
}

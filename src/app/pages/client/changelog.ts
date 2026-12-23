import changelogSource from '../../../../CHANGELOG.md?raw';

/**
 * The welcome empty-state changelog reads the repository `CHANGELOG.md` itself (the one
 * user-facing-only changelog) and renders only the newest released `## <version>` section.
 * It is bundled through Vite's `?raw` import, so nothing is fetched at runtime.
 */

export type ChangelogInline =
  | { type: 'text'; text: string }
  | { type: 'strong'; children: ChangelogInline[] }
  | { type: 'emphasis'; children: ChangelogInline[] }
  | { type: 'code'; text: string }
  | { type: 'link'; href: string; children: ChangelogInline[] };

export type ChangelogBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; runs: ChangelogInline[] }
  | { type: 'list'; items: ChangelogInline[][] };

export type ReleaseSection = {
  version: string;
  blocks: ChangelogBlock[];
};

const HEADING_RE = /^(#{2,6})\s+(.+?)\s*$/;
const SUBHEADING_RE = /^#{3,6}\s+(.+?)\s*$/;
const LIST_ITEM_RE = /^[-*]\s+(.*)$/;
const HTTP_URL_RE = /^https?:\/\//i;

export function parseInline(source: string): ChangelogInline[] {
  const runs: ChangelogInline[] = [];
  let text = '';

  const pushText = () => {
    if (!text) return;
    runs.push({ type: 'text', text });
    text = '';
  };

  let i = 0;
  while (i < source.length) {
    const ch = source[i];

    if (ch === '`') {
      const end = source.indexOf('`', i + 1);
      if (end > i + 1) {
        pushText();
        runs.push({ type: 'code', text: source.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }

    if (ch === '*' && source[i + 1] === '*') {
      const end = source.indexOf('**', i + 2);
      if (end > i + 2) {
        pushText();
        runs.push({ type: 'strong', children: parseInline(source.slice(i + 2, end)) });
        i = end + 2;
        continue;
      }
    }

    if (ch === '*') {
      const end = source.indexOf('*', i + 1);
      if (end > i + 1 && source[i + 1] !== '*' && source[end - 1] !== '*') {
        pushText();
        runs.push({ type: 'emphasis', children: parseInline(source.slice(i + 1, end)) });
        i = end + 1;
        continue;
      }
    }

    if (ch === '[') {
      const match = /^\[([^\]]+)\]\(([^()\s]+)\)/.exec(source.slice(i));
      const label = match?.[1];
      const href = match?.[2];
      if (match && label && href && HTTP_URL_RE.test(href)) {
        pushText();
        runs.push({ type: 'link', href, children: parseInline(label) });
        i += match[0].length;
        continue;
      }
    }

    if (ch === '<') {
      const match = /^<(https?:\/\/[^\s>]+)>/.exec(source.slice(i));
      const href = match?.[1];
      if (match && href) {
        pushText();
        runs.push({ type: 'link', href, children: [{ type: 'text', text: href }] });
        i += match[0].length;
        continue;
      }
    }

    text += ch ?? '';
    i += 1;
  }

  pushText();
  return runs;
}

function parseBlocks(lines: string[]): ChangelogBlock[] {
  const blocks: ChangelogBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i] ?? '';
    const line = raw.trim();

    if (!line) {
      i += 1;
      continue;
    }

    const subheading = SUBHEADING_RE.exec(line);
    if (subheading?.[1]) {
      blocks.push({ type: 'heading', text: subheading[1].trim() });
      i += 1;
      continue;
    }

    if (!raw.startsWith(' ') && LIST_ITEM_RE.test(raw)) {
      const items: string[] = [];
      while (i < lines.length) {
        const itemMatch = LIST_ITEM_RE.exec(lines[i] ?? '');
        if (!itemMatch) break;
        let text = (itemMatch[1] ?? '').trim();
        i += 1;
        while (i < lines.length) {
          const continuationRaw = lines[i] ?? '';
          const continuation = continuationRaw.trim();
          if (
            !continuation ||
            SUBHEADING_RE.test(continuation) ||
            HEADING_RE.test(continuation) ||
            LIST_ITEM_RE.test(continuationRaw)
          ) {
            break;
          }
          text = `${text} ${continuation}`;
          i += 1;
        }
        items.push(text);
      }
      blocks.push({ type: 'list', items: items.map(parseInline) });
      continue;
    }

    let paragraph = line;
    i += 1;
    while (i < lines.length) {
      const continuationRaw = lines[i] ?? '';
      const continuation = continuationRaw.trim();
      if (
        !continuation ||
        SUBHEADING_RE.test(continuation) ||
        HEADING_RE.test(continuation) ||
        LIST_ITEM_RE.test(continuationRaw)
      ) {
        break;
      }
      paragraph = `${paragraph} ${continuation}`;
      i += 1;
    }
    blocks.push({ type: 'paragraph', runs: parseInline(paragraph) });
  }

  return blocks;
}

/**
 * The newest released section in a CHANGELOG: the first `## <version>` heading that is not
 * `## Unreleased`, up to the next `## ` heading.
 */
export function parseLatestRelease(source: string): ReleaseSection | null {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');

  let version: string | null = null;
  let sectionStart = -1;
  for (let i = 0; i < lines.length; i += 1) {
    const match = HEADING_RE.exec(lines[i] ?? '');
    if (!match || match[1]?.length !== 2) continue;
    const title = (match[2] ?? '').trim();
    if (/^unreleased$/i.test(title)) continue;
    version = title;
    sectionStart = i + 1;
    break;
  }

  if (version === null) return null;

  let sectionEnd = lines.length;
  for (let i = sectionStart; i < lines.length; i += 1) {
    const match = HEADING_RE.exec(lines[i] ?? '');
    if (match && match[1]?.length === 2) {
      sectionEnd = i;
      break;
    }
  }

  return { version, blocks: parseBlocks(lines.slice(sectionStart, sectionEnd)) };
}

export const latestRelease: ReleaseSection | null = parseLatestRelease(changelogSource);

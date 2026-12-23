import { describe, expect, it } from 'vitest';
import { latestRelease, parseInline, parseLatestRelease } from './changelog';

const SAMPLE = `# Changelog

Intro.

## Unreleased

Nothing yet.

## 1.2.0

Quality-of-life release.

### Picker

- **Composer stays open.** The \`EmojiBoard\` no longer closes.
  It stays put across picks.
- **Second item** — plain.

### Other

Text paragraph.
Second line.

## 1.1.1

- old
`;

describe('parseLatestRelease', () => {
  it('skips the Unreleased section and returns the newest version', () => {
    expect(parseLatestRelease(SAMPLE)?.version).toBe('1.2.0');
  });

  it('parses headings, paragraphs and wrapped list items', () => {
    const release = parseLatestRelease(SAMPLE);
    expect(release?.blocks.map((block) => block.type)).toEqual([
      'paragraph',
      'heading',
      'list',
      'heading',
      'paragraph',
    ]);

    const list = release?.blocks[2];
    expect(list?.type).toBe('list');
    if (list?.type !== 'list') return;
    expect(list.items).toHaveLength(2);
    expect(list.items[0]).toEqual([
      { type: 'strong', children: [{ type: 'text', text: 'Composer stays open.' }] },
      { type: 'text', text: ' The ' },
      { type: 'code', text: 'EmojiBoard' },
      { type: 'text', text: ' no longer closes. It stays put across picks.' },
    ]);
    expect(list.items[1]).toEqual([
      { type: 'strong', children: [{ type: 'text', text: 'Second item' }] },
      { type: 'text', text: ' — plain.' },
    ]);

    const paragraph = release?.blocks[4];
    expect(paragraph?.type).toBe('paragraph');
    if (paragraph?.type !== 'paragraph') return;
    expect(paragraph.runs).toEqual([{ type: 'text', text: 'Text paragraph. Second line.' }]);
  });

  it('stops at the next version heading', () => {
    expect(JSON.stringify(parseLatestRelease(SAMPLE))).not.toContain('old');
  });

  it('returns null when there is no released section', () => {
    expect(parseLatestRelease('# Changelog\n\n## Unreleased\n\nNothing.\n')).toBeNull();
  });
});

describe('parseInline', () => {
  it('parses http(s) links and leaves other schemes as text', () => {
    expect(parseInline('see [docs](https://example.com/a)')).toEqual([
      { type: 'text', text: 'see ' },
      {
        type: 'link',
        href: 'https://example.com/a',
        children: [{ type: 'text', text: 'docs' }],
      },
    ]);
    expect(parseInline('[x](javascript:alert(1))')).toEqual([
      { type: 'text', text: '[x](javascript:alert(1))' },
    ]);
  });
});

describe('bundled changelog', () => {
  it('exposes the newest released section of CHANGELOG.md', () => {
    expect(latestRelease).not.toBeNull();
    expect(latestRelease?.version).not.toMatch(/unreleased/i);
    expect(latestRelease?.blocks.some((block) => block.type === 'list')).toBe(true);
  });
});

import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getCachedThemeCss, putCachedThemeCss, revalidateCachedThemeCss } from './cache';

const fetchMock = vi.fn<(...args: unknown[]) => unknown>();
vi.mock('$utils/fetch', () => ({
  fetch: (...args: unknown[]) => fetchMock(...args),
}));

const LEGACY_THEME_CSS = '/* @sable-theme */ .dark { --sable-primary-main: #c8102e; }';
const MIGRATED_THEME_CSS = '/* @sable-theme */ .dark { --mrx-primary-main: #c8102e; }';
const URL = 'https://catalog.example/theme.mrx.css';

beforeEach(() => {
  fetchMock.mockReset();
});

describe('saved-theme namespace migration in the theme cache', () => {
  it('migrates legacy saved theme CSS on read and persists the rewrite once', async () => {
    await putCachedThemeCss(URL, LEGACY_THEME_CSS);

    const first = await getCachedThemeCss(URL);
    expect(first).toBe(MIGRATED_THEME_CSS);

    // One-time: the migrated text was persisted, so later reads need no rewrite.
    const second = await getCachedThemeCss(URL);
    expect(second).toBe(MIGRATED_THEME_CSS);
  });

  it('passes already-migrated CSS through untouched', async () => {
    await putCachedThemeCss(URL, MIGRATED_THEME_CSS);
    expect(await getCachedThemeCss(URL)).toBe(MIGRATED_THEME_CSS);
  });

  it('keeps revalidation stable for a legacy theme after migration', async () => {
    await putCachedThemeCss(URL, LEGACY_THEME_CSS);
    await getCachedThemeCss(URL); // migrate + persist

    fetchMock.mockResolvedValue(
      new Response(LEGACY_THEME_CSS, {
        status: 200,
        headers: { etag: '"v1"', 'last-modified': 'Wed, 23 Dec 2026 00:00:00 GMT' },
      })
    );

    // The remote still serves the legacy source; contentHash still matches it,
    // so the cache is reported unchanged instead of churning "updated".
    const result = await revalidateCachedThemeCss(URL, 0);
    expect(result).toMatchObject({ status: 'unchanged', url: URL });
    expect(await getCachedThemeCss(URL)).toBe(MIGRATED_THEME_CSS);
  });
});

import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type * as EmojiBoardComponents from './components';
import type { GifData } from './types';
import { EmojiBoardTab } from './types';
import { EmojiBoard } from './EmojiBoard';

const { gif, emptyImagePacks, emptyRecentEmojis, gifSearchResult, settingValues } =
  vi.hoisted(() => {
    const gifData: GifData = {
      id: 'gif-1',
      title: 'Party',
      shareUrl: 'https://tenor.com/view/party-1',
      mediaUrl: 'https://media.tenor.com/party-1/party.gif',
      width: 100,
      height: 100,
    };
    const imagePacks: never[] = [];
    const recentEmojis: never[] = [];
    const gifResult = {
      gifs: { gifs: [gifData], favorites: [gifData] },
      loading: false,
      error: null,
      searchGifs: vi.fn<(query: string) => void>(),
      cancelSearch: vi.fn<() => void>(),
    };
    const settings: Record<string, unknown> = {
      enableGifPicker: true,
      saveStickerEmojiBandwidth: false,
      gifProvider: 'default',
    };
    return {
      gif: gifData,
      emptyImagePacks: imagePacks,
      emptyRecentEmojis: recentEmojis,
      gifSearchResult: gifResult,
      settingValues: settings,
    };
  });

vi.mock('$plugins/emoji', () => {
  const emoji = {
    unicode: '😀',
    label: 'Grinning',
    shortcode: 'grinning',
    hexcode: '1F600',
    group: 0,
  };
  return {
    EmojiGroupId: {
      People: 'People',
      Nature: 'Nature',
      Food: 'Food',
      Activity: 'Activity',
      Symbol: 'Symbol',
      Flag: 'Flag',
    },
    emojiGroups: [{ id: 'People', order: 0, emojis: [emoji] }],
    emojis: [emoji],
  };
});

vi.mock('$plugins/utils', () => ({
  getEmoticonSearchStr: (item: { shortcode?: string; label?: string; unicode?: string }) =>
    item.shortcode ?? item.label ?? item.unicode ?? '',
}));

vi.mock('$plugins/recent-emoji', () => ({ addRecentEmoji: vi.fn<() => void>() }));

vi.mock('$plugins/custom-emoji', () => ({
  ImageUsage: { Emoticon: 'emoticon', Sticker: 'sticker' },
}));

vi.mock('$hooks/useMatrixClient', () => {
  const mx = {
    getRoom: () => undefined,
    getUserId: () => '@me:example.org',
  };
  return { useMatrixClient: () => mx };
});

vi.mock('$hooks/useImagePacks', () => ({ useRelevantImagePacks: () => emptyImagePacks }));
vi.mock('$hooks/useRecentEmoji', () => ({ useRecentEmoji: () => emptyRecentEmojis }));
vi.mock('$hooks/useFavoriteGifs', () => {
  const favoriteGifs = { gifs: [gif] };
  return { useFavoriteGifs: () => favoriteGifs };
});
vi.mock('$hooks/useMediaAuthentication', () => ({ useMediaAuthentication: () => false }));
vi.mock('$hooks/useClientConfig', () => {
  const clientConfig = {};
  return { useClientConfig: () => clientConfig };
});
vi.mock('$components/emoji-board/useGifSearch', () => ({
  useGifSearch: () => gifSearchResult,
}));

vi.mock('$state/hooks/settings', () => {
  const noop = () => undefined;
  return {
    useSetting: (_atom: unknown, key: string) => [settingValues[key] ?? false, noop],
  };
});
vi.mock('$state/settings', () => ({
  settingsAtom: {},
  getSettings: () => ({
    iconCompactSizePx: 20,
    iconInlineSizePx: 20,
    iconToolbarSizePx: 24,
    iconEmptySizePx: 48,
  }),
}));

vi.mock('$utils/matrix', () => ({
  isUserId: () => false,
  mxcUrlToHttp: () => undefined,
}));

vi.mock('$utils/dom', () => ({
  targetFromEvent: (evt: Event, selector: string) => {
    const targets = (evt.composedPath?.() ?? []) as Element[];
    return targets.find((target) => target.matches?.(selector));
  },
  editableActiveElement: () => false,
}));

vi.mock('$utils/keyboard', () => ({
  preventScrollWithArrowKey: vi.fn<() => void>(),
}));
vi.mock('$utils/platform', () => ({ isMobileOrTablet: () => false }));

vi.mock('$components/media', () => ({
  Image: ({ alt, src }: { alt?: string; src?: string }) => <img alt={alt} src={src} />,
}));

vi.mock('@tanstack/react-virtual', () => {
  const virtualizers = new Map<number, unknown>();
  return {
    useVirtualizer: ({ count }: { count: number }) => {
      const cached = virtualizers.get(count);
      if (cached) return cached;
      const items = Array.from({ length: count }, (_, index) => ({
        index,
        start: index * 100,
        end: (index + 1) * 100,
        size: 100,
      }));
      const virtualizer = {
        getVirtualItems: () => items,
        getTotalSize: () => count * 100,
        scrollToIndex: vi.fn<() => void>(),
        measureElement: vi.fn<() => void>(),
      };
      virtualizers.set(count, virtualizer);
      return virtualizer;
    },
  };
});

vi.mock('$components/emoji-board/components', async (importOriginal) => {
  const actual = await importOriginal<typeof EmojiBoardComponents>();
  const empty = () => null;
  return {
    ...actual,
    EmojiBoardTabs: empty,
    Sidebar: empty,
    SidebarStack: empty,
    SidebarDivider: empty,
    GroupIcon: empty,
    ImageGroupIcon: empty,
    Preview: empty,
  };
});

type RenderBoardProps = {
  tab?: EmojiBoardTab;
  keepOpenOnSelect?: boolean;
};

const renderBoard = (props: RenderBoardProps = {}) => {
  const requestClose = vi.fn<() => void>();
  const onEmojiSelect = vi.fn<(unicode: string, shortcode: string) => void>();
  const onGifSelect = vi.fn<(gifData: GifData, spoiler?: boolean) => void>();
  const onCustomEmojiSelect = vi.fn<(mxc: string, shortcode: string) => void>();
  const onStickerSelect = vi.fn<(mxc: string, shortcode: string, label: string) => void>();
  const result = render(
    <EmojiBoard
      imagePackRooms={[]}
      requestClose={requestClose}
      onEmojiSelect={onEmojiSelect}
      onCustomEmojiSelect={onCustomEmojiSelect}
      onStickerSelect={onStickerSelect}
      onGifSelect={onGifSelect}
      sheet
      {...props}
    />
  );
  return { ...result, requestClose, onEmojiSelect, onGifSelect };
};

function PickerHost() {
  const [open, setOpen] = useState(true);
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)}>
        Open picker
      </button>
    );
  }
  return (
    <>
      <button type="button" onClick={() => setOpen(false)}>
        Close picker
      </button>
      <EmojiBoard
        imagePackRooms={[]}
        requestClose={() => setOpen(false)}
        keepOpenOnSelect
        sheet
      />
    </>
  );
}

describe('EmojiBoard persistent selection', () => {
  it('stays open after selecting an emoji when kept open', () => {
    const { requestClose, onEmojiSelect } = renderBoard({ keepOpenOnSelect: true });

    fireEvent.click(screen.getByRole('button', { name: 'Grinning emoji' }));

    expect(onEmojiSelect).toHaveBeenCalledWith('😀', 'grinning');
    expect(requestClose).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Grinning emoji' })).toBeInTheDocument();
  });

  it('stays open after selecting a GIF when kept open', () => {
    const { requestClose, onGifSelect } = renderBoard({
      tab: EmojiBoardTab.Gif,
      keepOpenOnSelect: true,
    });

    fireEvent.click(screen.getByRole('button', { name: 'Party gif' }));

    expect(onGifSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: gif.id, mediaUrl: gif.mediaUrl }),
      false
    );
    expect(requestClose).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Party gif' })).toBeInTheDocument();
  });

  it('keeps the previous close-on-select behavior for other pickers', () => {
    const { requestClose, onEmojiSelect } = renderBoard();

    fireEvent.click(screen.getByRole('button', { name: 'Grinning emoji' }));

    expect(onEmojiSelect).toHaveBeenCalledOnce();
    expect(requestClose).toHaveBeenCalledOnce();
  });

  it('reopens with an empty search query after an explicit close', () => {
    render(<PickerHost />);
    const search = screen.getByPlaceholderText('Search');
    fireEvent.change(search, { target: { value: 'grin' } });
    expect(screen.getByPlaceholderText('Search')).toHaveValue('grin');

    fireEvent.click(screen.getByRole('button', { name: 'Close picker' }));
    expect(screen.queryByRole('button', { name: 'Grinning emoji' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Open picker' }));
    expect(screen.getByPlaceholderText('Search')).toHaveValue('');
  });
});

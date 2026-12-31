import { createRef } from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Message } from './Message';
import { MessageLayout } from '$state/settings';

/* oxlint-disable typescript/no-explicit-any */

vi.mock('$components/message/modals/Options', () => ({
  OptionQuickMenu: () => <div data-testid="quick-menu" />,
}));

vi.mock('$hooks/useMatrixClient', () => ({
  useMatrixClient: () =>
    ({
      getUserId: () => '@me:example.com',
      mxcUrlToHttp: () => null,
    }) as any,
}));

vi.mock('$hooks/useMediaAuthentication', () => ({
  useMediaAuthentication: () => false,
}));

vi.mock('$hooks/useUserProfile', () => ({
  useUserProfile: () => ({}),
}));

vi.mock('$hooks/useMaretrixCosmetics', () => ({
  useMaretrixCosmetics: () => ({ color: undefined, font: undefined }),
}));

vi.mock('$hooks/useRoomMemberHydration', () => ({
  useRoomMemberHydration: () => undefined,
}));

vi.mock('$hooks/useRenderableMediaUrl', () => ({
  useRenderableMediaUrl: () => undefined,
  useAvatarMediaSource: () => ({ mediaSrc: undefined, error: false, onError: () => {} }),
}));

vi.mock('$hooks/useMentionClickHandler', () => ({
  useMentionClickHandler: () => undefined,
}));

vi.mock('$state/hooks/settings', () => ({
  useSetting: () => [false, vi.fn<() => void>()],
}));

const createRoom = () =>
  ({
    roomId: '!room:example.com',
    emit: () => {},
    getTimelineForEvent: () => undefined,
    getMember: () => undefined,
  }) as any;

const createMessageEvent = () =>
  ({
    getContent: () => ({ msgtype: 'm.text', body: 'hello world' }),
    getClearContent: () => ({ msgtype: 'm.text', body: 'hello world' }),
    getId: () => '$evt:example.com',
    getTs: () => 1700000000000,
    getSender: () => '@alice:example.com',
    getType: () => 'm.room.message',
    sender: null,
    on: () => {},
    off: () => {},
  }) as any;

describe('Message forwarded ref', () => {
  it('exposes the inner message HTMLDivElement on mount and clears on unmount', () => {
    const ref = createRef<HTMLDivElement>();

    const { container, unmount } = render(
      <Message
        ref={ref}
        room={createRoom()}
        mEvent={createMessageEvent()}
        collapse={false}
        highlight={false}
        messageSpacing="400"
        onUserClick={() => {}}
        onUsernameClick={() => {}}
        onReplyClick={() => {}}
        onReactionToggle={() => {}}
        hour24Clock
        dateFormatString="dd MMM yyyy"
        senderId="@alice:example.com"
        senderDisplayName="Alice"
      >
        hello world
      </Message>
    );

    const messageDiv = container.querySelector('[tabindex="0"]');
    expect(messageDiv).not.toBeNull();
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(ref.current).toBe(messageDiv);
    expect(ref.current).toHaveTextContent('hello world');

    unmount();

    expect(ref.current).toBeNull();
  });

  it('marks the row data-collapsed only when the message is collapsed', () => {
    const baseProps = {
      room: createRoom(),
      mEvent: createMessageEvent(),
      highlight: false,
      messageSpacing: '400' as const,
      onUserClick: () => {},
      onUsernameClick: () => {},
      onReplyClick: () => {},
      onReactionToggle: () => {},
      hour24Clock: true,
      dateFormatString: 'dd MMM yyyy',
      senderId: '@alice:example.com',
      senderDisplayName: 'Alice',
    };

    const { container, rerender } = render(
      <Message {...baseProps} collapse>
        hello world
      </Message>
    );
    expect(container.querySelector('[data-part="message"]')).toHaveAttribute(
      'data-collapsed',
      'true'
    );

    rerender(
      <Message {...baseProps} collapse={false}>
        hello world
      </Message>
    );
    expect(container.querySelector('[data-part="message"]')).not.toHaveAttribute('data-collapsed');
  });

  it('renders the hover toolbar inside the bubble hold for the default layout', async () => {
    const baseProps = {
      room: createRoom(),
      mEvent: createMessageEvent(),
      highlight: false,
      messageSpacing: '400' as const,
      onUserClick: () => {},
      onUsernameClick: () => {},
      onReplyClick: () => {},
      onReactionToggle: () => {},
      hour24Clock: true,
      dateFormatString: 'dd MMM yyyy',
      senderId: '@alice:example.com',
      senderDisplayName: 'Alice',
      messageLayout: MessageLayout.Modern,
    };

    const { container } = render(
      <Message {...baseProps} collapse={false}>
        hello world
      </Message>
    );
    const row = container.querySelector('[data-part="message"]') as HTMLElement;
    const hold = row.querySelector('[data-part="hold"]') as HTMLElement;
    const wrap = row.querySelector('[data-part="bubble-wrap"]') as HTMLElement;
    const bubble = row.querySelector('[data-part="bubble"]') as HTMLElement;
    const head = row.querySelector('[data-part="message-head"]') as HTMLElement;
    expect(hold).not.toBeNull();
    expect(wrap).not.toBeNull();
    expect(bubble).not.toBeNull();
    expect(head).not.toBeNull();
    // Task 51: the bubble's own box is the wrapper inside the hold (the hover halo is a
    // drop-shadow on it, so it follows the bubble's chamfer, not the hold with the tools).
    expect(wrap.parentElement).toBe(hold);
    expect(bubble.parentElement).toBe(wrap);
    expect(row.querySelector('[data-part="message-tools"]')).toBeNull();

    // Task 55/56: the full MXID is inline in the header — right after the username button, same
    // line — and present in the DOM at rest; styles.css.ts keeps it display:none (no layout
    // width) and shows it on hover.
    const mxid = row.querySelector('[data-part="hover-mxid"]') as HTMLElement;
    expect(mxid).not.toBeNull();
    expect(mxid.textContent).toBe('@alice:example.com');
    expect(mxid.closest('[data-part="message-head"]')).toBe(head);
    expect(mxid.parentElement).toBe(mxid.previousElementSibling?.parentElement);
    expect(mxid.previousElementSibling?.getAttribute('data-user-id')).toBe('@alice:example.com');
    expect(mxid.closest('[data-part="hold"]')).not.toBeNull();
    expect(bubble.contains(mxid)).toBe(true);

    fireEvent.pointerEnter(row);

    const tools = await waitFor(() => {
      const el = row.querySelector('[data-part="message-tools"]');
      expect(el).not.toBeNull();
      return el as HTMLElement;
    });

    // Task 41: the bar is mounted in the bubble's hold (the hold is the bubble's own box), so
    // scarlet-register.css floats it beside the bubble's top corner — outside the bubble, never
    // over the text, and absolute so the bubble rect never changes on hover.
    expect(tools.parentElement).toBe(hold);
    expect(bubble.querySelector('[data-part="message-tools"]')).toBeNull();
    // Task 55: the MXID stays in the header — it is no longer part of the hover tools tray.
    expect(tools.contains(row.querySelector('[data-part="hover-mxid"]'))).toBe(false);
  });

  it('does not render the hover MXID on continuation rows (no username header)', () => {
    const { container } = render(
      <Message
        room={createRoom()}
        mEvent={createMessageEvent()}
        highlight={false}
        messageSpacing="400"
        onUserClick={() => {}}
        onUsernameClick={() => {}}
        onReplyClick={() => {}}
        onReactionToggle={() => {}}
        hour24Clock
        dateFormatString="dd MMM yyyy"
        senderId="@alice:example.com"
        senderDisplayName="Alice"
        messageLayout={MessageLayout.Modern}
        collapse
      >
        hello world
      </Message>
    );
    const row = container.querySelector('[data-part="message"]') as HTMLElement;
    expect(row).toHaveAttribute('data-collapsed', 'true');
    expect(row.querySelector('[data-part="message-head"]')).toBeNull();
    expect(row.querySelector('[data-part="hover-mxid"]')).toBeNull();
  });

  it('keeps the hover toolbar at the row level for the non-default layouts', async () => {
    const { container } = render(
      <Message
        room={createRoom()}
        mEvent={createMessageEvent()}
        highlight={false}
        messageSpacing="400"
        onUserClick={() => {}}
        onUsernameClick={() => {}}
        onReplyClick={() => {}}
        onReactionToggle={() => {}}
        hour24Clock
        dateFormatString="dd MMM yyyy"
        senderId="@alice:example.com"
        senderDisplayName="Alice"
        messageLayout={MessageLayout.Bubble}
        collapse={false}
      >
        hello world
      </Message>
    );
    const row = container.querySelector('[data-part="message"]') as HTMLElement;
    expect(row.querySelector('[data-part="hold"]')).toBeNull();

    fireEvent.pointerEnter(row);

    const tools = await waitFor(() => {
      const el = row.querySelector('[data-part="message-tools"]');
      expect(el).not.toBeNull();
      return el as HTMLElement;
    });

    expect(tools.parentElement).toBe(row);
    // Task 55: the MXID is inline in the header for any full-header layout, not in the toolbar.
    const mxid = row.querySelector('[data-part="hover-mxid"]');
    expect(mxid?.textContent).toBe('@alice:example.com');
    expect(mxid?.closest('[data-part="message-head"]')).not.toBeNull();
    expect(tools.contains(mxid)).toBe(false);
  });
});

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import type { MatrixClient } from '$types/matrix-sdk';

const { migrate } = vi.hoisted(() => ({
  migrate: vi.fn<(mx: unknown) => Promise<unknown>>(async () => undefined),
}));

vi.mock('$utils/wireNamespaceMigration', () => ({
  migrateLegacyWireNamespace: migrate,
}));

import { useWireNamespaceMigration } from './useWireNamespaceMigration';

type SyncListener = (state: string, prevState: string | null) => void;

function makeMx(syncState: string | null) {
  const listeners = new Set<SyncListener>();
  const mx = {
    getSyncState: vi.fn<() => string | null>(() => syncState),
    on: vi.fn<(event: string, cb: SyncListener) => void>((_event, cb) => {
      listeners.add(cb);
    }),
    removeListener: vi.fn<(event: string, cb: SyncListener) => void>((_event, cb) => {
      listeners.delete(cb);
    }),
  };
  const emit = (state: string) => {
    [...listeners].forEach((cb) => cb(state, null));
  };
  return { mx: mx as unknown as MatrixClient, emit, listeners };
}

describe('useWireNamespaceMigration', () => {
  beforeEach(() => {
    migrate.mockClear();
  });

  it('waits for sync to become ready, then runs the migration once', () => {
    const { mx, emit, listeners } = makeMx('RECONNECTING');
    const { rerender } = renderHook(({ client }) => useWireNamespaceMigration(client), {
      initialProps: { client: mx },
    });

    expect(migrate).not.toHaveBeenCalled();
    expect(listeners.size).toBe(1);

    act(() => emit('PREPARED'));
    expect(migrate).toHaveBeenCalledTimes(1);
    expect(migrate).toHaveBeenCalledWith(mx);
    expect(listeners.size).toBe(0);

    act(() => emit('SYNCING'));
    rerender({ client: mx });
    expect(migrate).toHaveBeenCalledTimes(1);
  });

  it('runs immediately when the client is already synced', () => {
    const { mx } = makeMx('SYNCING');
    renderHook(() => useWireNamespaceMigration(mx));
    expect(migrate).toHaveBeenCalledTimes(1);
    expect(migrate).toHaveBeenCalledWith(mx);
  });

  it('does nothing without a client', () => {
    renderHook(() => useWireNamespaceMigration(undefined));
    expect(migrate).not.toHaveBeenCalled();
  });
});

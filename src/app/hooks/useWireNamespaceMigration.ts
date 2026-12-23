import { useEffect, useRef } from 'react';
import type { ClientEventHandlerMap, MatrixClient } from '$types/matrix-sdk';
import { ClientEvent } from '$types/matrix-sdk';
import { migrateLegacyWireNamespace } from '$utils/wireNamespaceMigration';
import { createLogger } from '$utils/debug';

const log = createLogger('wireNamespaceMigration');

const isSyncReady = (syncState: string | null): boolean =>
  syncState === 'PREPARED' || syncState === 'SYNCING' || syncState === 'CATCHUP';

/**
 * Runs the one-time 1.2.0 legacy wire-namespace migration once the client has
 * account data from its first sync.
 */
export const useWireNamespaceMigration = (mx: MatrixClient | undefined): void => {
  const startedForRef = useRef<MatrixClient | undefined>(undefined);

  useEffect(() => {
    if (!mx) return undefined;
    if (startedForRef.current === mx) return undefined;

    let cancelled = false;
    const run = () => {
      if (cancelled || startedForRef.current === mx) return;
      startedForRef.current = mx;
      migrateLegacyWireNamespace(mx).catch((error) => {
        log.warn('legacy wire namespace migration failed', error);
      });
    };

    if (isSyncReady(mx.getSyncState())) {
      run();
      return undefined;
    }

    const onSync: ClientEventHandlerMap[ClientEvent.Sync] = (state) => {
      if (!isSyncReady(state)) return;
      mx.removeListener(ClientEvent.Sync, onSync);
      run();
    };
    mx.on(ClientEvent.Sync, onSync);
    return () => {
      cancelled = true;
      mx.removeListener(ClientEvent.Sync, onSync);
    };
  }, [mx]);
};

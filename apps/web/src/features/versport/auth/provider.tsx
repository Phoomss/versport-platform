'use client';

import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import type { AuthAdapter } from './contracts';
import type { SessionStore } from './session';

const AuthContext = createContext<{
  adapter: AuthAdapter;
  session: SessionStore;
  mode: 'mock' | 'real';
  invalidate: () => void;
  logout: (all: boolean) => Promise<void>;
} | null>(null);

export function AuthProvider({
  adapter,
  session,
  mode = 'mock',
  children,
}: {
  adapter: AuthAdapter;
  session: SessionStore;
  mode?: 'mock' | 'real';
  children: ReactNode;
}) {
  const channel = useRef<BroadcastChannel>();
  const client = useQueryClient();
  useEffect(() => {
    void session.bootstrap();
  }, [session]);
  useEffect(() => {
    let { epoch, status } = session.getSnapshot();
    const stop = session.subscribe(() => {
      const next = session.getSnapshot();
      if (next.epoch !== epoch || (status === 'ready' && next.status === 'recovering')) {
        void client.cancelQueries({ queryKey: ['versport', 'private'] });
        client.removeQueries({ queryKey: ['versport', 'private'] });
        client.getMutationCache().clear();
      }
      ({ epoch, status } = next);
    });
    if (typeof BroadcastChannel !== 'undefined') {
      const transport = new BroadcastChannel('versport-auth-invalidation');
      channel.current = transport;
      transport.onmessage = (event) => {
        if (event.data === 'invalidate') session.invalidate();
      };
    }
    return () => {
      stop();
      channel.current?.close();
      channel.current = undefined;
    };
  }, [session, client]);

  const { grant } = useSyncExternalStore(
    session.subscribe,
    session.getSnapshot,
    session.getServerSnapshot,
  );
  useEffect(() => {
    if (!grant) return;
    const recoverIfExpired = () => {
      if (grant.expiresAt <= Date.now()) void session.recover();
    };
    const timer = window.setTimeout(recoverIfExpired, Math.max(0, grant.expiresAt - Date.now()));
    window.addEventListener('focus', recoverIfExpired);
    window.addEventListener('pageshow', recoverIfExpired);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('focus', recoverIfExpired);
      window.removeEventListener('pageshow', recoverIfExpired);
    };
  }, [grant, session]);

  return (
    <AuthContext.Provider
      value={{
        adapter,
        session,
        mode,
        invalidate() {
          session.invalidate();
          channel.current?.postMessage('invalidate');
        },
        logout(all) {
          const completion = session.revoke(all);
          channel.current?.postMessage('invalidate');
          return completion;
        },
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthMode(): 'mock' | 'real' {
  return useContext(AuthContext)?.mode ?? 'mock';
}

const noopSubscribe = () => () => {};
const anonymousSnapshot = { status: 'anonymous' as const, epoch: 0, grant: null };
const getAnonymousSnapshot = () => anonymousSnapshot;

export function useOptionalAuth() {
  const auth = useContext(AuthContext);
  const snapshot = useSyncExternalStore(
    auth ? auth.session.subscribe : noopSubscribe,
    auth ? auth.session.getSnapshot : getAnonymousSnapshot,
    auth ? auth.session.getServerSnapshot : getAnonymousSnapshot,
  );
  if (!auth) return null;
  return {
    ...auth,
    state: snapshot,
    grant: snapshot.grant,
    profile: snapshot.grant?.profile,
  };
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('AuthProvider is missing');
  const state = useSyncExternalStore(
    auth.session.subscribe,
    auth.session.getSnapshot,
    auth.session.getServerSnapshot,
  );
  return {
    ...auth,
    state,
    profile: state.grant && state.grant.expiresAt > Date.now() ? state.grant.profile : null,
  };
}

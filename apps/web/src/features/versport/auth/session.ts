import type { Session } from '../contracts';
import { AuthError, type AuthAdapter, type SessionGrant } from './contracts';

type SessionState = {
  epoch: number;
  status: 'anonymous' | 'ready' | 'recovering' | 'expired';
  grant: SessionGrant | null;
};

export function createSessionStore(adapter: AuthAdapter) {
  const initial: SessionState = { epoch: 0, status: 'anonymous', grant: null };
  let state = initial;
  let pending: Promise<boolean> | undefined;
  const listeners = new Set<() => void>();

  function publish(next: SessionState) {
    state = next;
    listeners.forEach((listener) => listener());
  }

  function clear(status: 'anonymous' | 'expired') {
    pending = undefined;
    publish({ epoch: state.epoch + 1, status, grant: null });
  }

  function accept(grant: SessionGrant, expectedEpoch: number) {
    if (state.epoch !== expectedEpoch) throw new AuthError('SESSION_EXPIRED');
    publish({ epoch: state.epoch + 1, status: 'ready', grant });
  }

  function recover() {
    if (pending) return pending;
    const { epoch, grant } = state;
    if (state.status !== 'ready' || !grant) return Promise.resolve(false);
    const flight = Promise.resolve()
      .then(() => adapter.refresh())
      .then(
        (next) => {
          if (state.epoch !== epoch) return false;
          if (next.profile.email !== grant.profile.email || next.expiresAt <= Date.now()) {
            adapter.discard();
            clear('expired');
            return false;
          }
          publish({ epoch, status: 'ready', grant: next });
          return true;
        },
        () => {
          if (state.epoch === epoch) {
            adapter.discard();
            clear('expired');
          }
          return false;
        },
      )
      .finally(() => {
        if (pending === flight) pending = undefined;
      });
    pending = flight;
    publish({ epoch, status: 'recovering', grant: null });
    return flight;
  }

  return {
    getSnapshot: () => state,
    getServerSnapshot: () => initial,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    current(): Session | null {
      return state.status === 'ready' && state.grant && state.grant.expiresAt > Date.now()
        ? state.grant.profile
        : null;
    },
    accept,
    recover,
    invalidate() {
      adapter.discard();
      clear('anonymous');
    },
    async revoke(all: boolean) {
      clear('anonymous');
      const { epoch } = state;
      try {
        await adapter.revoke(all);
      } finally {
        if (state.epoch === epoch) adapter.discard();
      }
    },
  };
}

export type SessionStore = ReturnType<typeof createSessionStore>;

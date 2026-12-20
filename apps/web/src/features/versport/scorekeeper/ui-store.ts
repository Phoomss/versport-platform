import { create } from 'zustand';

export interface ScorekeeperListState {
  filters: { date: string; sport: string; status: string };
  search: string;
  view: string;
  sort: 'live' | 'time' | 'sport';
}

export const initialListState: ScorekeeperListState = {
  filters: { date: '', sport: '', status: '' },
  search: '',
  view: 'all',
  sort: 'live',
};

// In-memory UI state only. Scope keys include transport, event and session epoch.
// No match data, drafts or credentials are persisted.
export const useScorekeeperListStore = create<{
  scopes: Record<string, ScorekeeperListState>;
  update: (scope: string, patch: Partial<ScorekeeperListState>) => void;
}>((set) => ({
  scopes: {},
  update: (scope, patch) =>
    set((state) => {
      const scopes = {
        ...state.scopes,
        [scope]: { ...(state.scopes[scope] ?? initialListState), ...patch },
      };
      const keys = Object.keys(scopes);
      for (const key of keys.slice(0, Math.max(0, keys.length - 20))) delete scopes[key];
      return { scopes };
    }),
}));

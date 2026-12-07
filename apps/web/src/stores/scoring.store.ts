import { create } from 'zustand';

interface ScoringUiState {
  isOnline: boolean;
  pendingQueueCount: number;
  setOnline: (online: boolean) => void;
  setPendingQueueCount: (count: number) => void;
}

/**
 * Lightweight Zustand Store for Live Scoring & Offline Queue UI state (SRS 02 §2.2.2)
 */
export const useScoringStore = create<ScoringUiState>((set) => ({
  isOnline: true,
  pendingQueueCount: 0,
  setOnline: (isOnline) => set({ isOnline }),
  setPendingQueueCount: (pendingQueueCount) => set({ pendingQueueCount }),
}));

'use client';

import { createContext, useContext } from 'react';

export interface SwitcherEventOption {
  id: string;
  slug: string;
  name: string;
  status: 'draft' | 'pending' | 'active' | 'suspended' | 'archived';
  institutionName?: string;
  visibility?: 'public' | 'private';
  startDate?: string | null;
  endDate?: string | null;
}

const AdminEventsContext = createContext<readonly SwitcherEventOption[]>([]);

export const AdminEventsProvider = AdminEventsContext.Provider;

export function useAdminSwitcherEvents(): readonly SwitcherEventOption[] {
  return useContext(AdminEventsContext);
}

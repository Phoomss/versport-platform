'use client';
import { useSearchParams } from 'next/navigation';
import type { ReactNode } from 'react';
import { Select } from '../primitives';

export const filterKeys = ['date', 'sport', 'team', 'venue', 'status', 'division'] as const;
type FilterKey = (typeof filterKeys)[number];
export type Option = readonly [string, string];

export function useFilters() {
  const params = useSearchParams();
  function setFilters(changes: Partial<Record<FilterKey, string>>) {
    const { pathname, search } = window.location;
    const next = new URLSearchParams(search);
    for (const key of filterKeys) {
      if (!(key in changes)) continue;
      const value = changes[key];
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const href = next.size ? `${pathname}?${next}` : pathname;
    if (href !== pathname + search) window.history.pushState(null, '', href);
  }
  function clear() {
    setFilters({ date: '', sport: '', team: '', venue: '', status: '', division: '' });
  }
  return { params, setFilters, clear };
}

export function withFilters(path: string, params: Pick<URLSearchParams, 'get'>) {
  const carry = new URLSearchParams();
  for (const key of filterKeys) {
    const value = params.get(key);
    if (value) carry.set(key, value);
  }
  return carry.size ? `${path}?${carry}` : path;
}

export function Heading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="vs-competition-heading">
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </header>
  );
}

export function FilterSelect({
  options,
  all,
  ...props
}: {
  options: readonly Option[];
  all?: string;
  name?: string;
  'aria-label'?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (event: React.ChangeEvent<HTMLSelectElement>) => void;
}) {
  return (
    <Select {...props}>
      {all && <option value="">{all}</option>}
      {options.map(([key, name]) => (
        <option key={key} value={key}>
          {name}
        </option>
      ))}
    </Select>
  );
}

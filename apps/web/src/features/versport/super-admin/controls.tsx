'use client';

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Button, Dialog, FormField, Input, Select } from '../primitives';
import { ErrorNotice } from '../ui';
import { PlatformError } from './contracts';

export function formText(form: FormData, field: string) {
  return String(form.get(field) ?? '').trim();
}

export function usePlatformSubmission() {
  const running = useRef(false);
  const mounted = useRef(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<PlatformError>();
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  async function run<T>(action: () => Promise<T>, done: (result: T) => void) {
    if (running.current) return;
    running.current = true;
    setPending(true);
    setError(undefined);
    try {
      const result = await action();
      if (mounted.current) done(result);
    } catch (cause) {
      if (mounted.current) {
        setError(
          cause instanceof PlatformError ? cause : new PlatformError('บันทึกไม่สำเร็จ กรุณาลองใหม่'),
        );
      }
    } finally {
      running.current = false;
      if (mounted.current) setPending(false);
    }
  }
  return { pending, error, run };
}

export function ConfirmChange({
  title,
  children,
  reasonMin,
  reasonMax,
  confirmLabel = 'ยืนยัน',
  onClose,
  onConfirm,
  onSuccess,
}: {
  title: string;
  children: ReactNode;
  reasonMin?: number;
  reasonMax?: number;
  confirmLabel?: string;
  onClose: () => void;
  onConfirm: (reason?: string) => Promise<void>;
  onSuccess: () => void;
}) {
  const submission = usePlatformSubmission();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const reason = formText(new FormData(event.currentTarget), 'reason');
    void submission.run(async () => {
      if (reason && reason.length < (reasonMin ?? 0)) {
        throw new PlatformError(`กรอกเหตุผลอย่างน้อย ${reasonMin} ตัวอักษร`, 'reason');
      }
      await onConfirm(reason || undefined);
    }, onSuccess);
  }
  return (
    <Dialog title={title} onClose={onClose} closeDisabled={submission.pending}>
      <form className="grid content-start gap-3" onSubmit={submit}>
        {children}
        {reasonMax && (
          <FormField
            label="เหตุผล (ไม่บังคับ)"
            error={submission.error?.field === 'reason' ? submission.error.message : undefined}
          >
            <Input name="reason" maxLength={reasonMax} disabled={submission.pending} />
          </FormField>
        )}
        {submission.error && <ErrorNotice error={submission.error} />}
        <div className="flex flex-wrap items-end gap-2 [&>*]:flex-auto">
          <Button primary type="submit" disabled={submission.pending}>
            {submission.pending ? 'กำลังบันทึก…' : confirmLabel}
          </Button>
          <Button onClick={onClose} disabled={submission.pending}>
            ยกเลิก
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export function Filter({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly (readonly [string, string])[];
}) {
  return (
    <FormField label={label}>
      <Select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">ทั้งหมด</option>
        {options.map(([key, name]) => (
          <option key={key} value={key}>
            {name}
          </option>
        ))}
      </Select>
    </FormField>
  );
}

const defaultPageSize = 3;
export function useRecordList<T>(
  records: T[],
  matches: (item: T, search: string, filters: string[]) => boolean,
  pageSize = defaultPageSize,
) {
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<string[]>([]);
  const [requestedPage, setPage] = useState(1);
  const matching = records.filter((item) => matches(item, search.trim().toLowerCase(), filters));
  const totalPages = Math.max(1, Math.ceil(matching.length / pageSize));
  const page = Math.min(requestedPage, totalPages);
  return {
    search,
    filters,
    page,
    setPage,
    totalPages,
    total: matching.length,
    rows: matching.slice((page - 1) * pageSize, page * pageSize),
    changeSearch(value: string) {
      setSearch(value);
      setPage(1);
    },
    changeFilter(index: number, value: string) {
      setFilters((previous) => Object.assign([...previous], { [index]: value }));
      setPage(1);
    },
  };
}

export function Pagination({
  page,
  totalPages,
  total,
  setPage,
}: {
  page: number;
  totalPages: number;
  total: number;
  setPage: (page: number) => void;
}) {
  return (
    <nav
      className="flex flex-wrap items-center justify-between gap-2 text-sm min-[601px]:justify-end [&_span]:text-muted-foreground"
      aria-label="หน้ารายการ"
    >
      <Button disabled={page <= 1} onClick={() => setPage(page - 1)}>
        ก่อนหน้า
      </Button>
      <span role="status">
        หน้า {page} / {totalPages} · {total} รายการ
      </span>
      <Button disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
        ถัดไป
      </Button>
    </nav>
  );
}

export function usePageHeading(view: string) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, [view]);
  return heading;
}

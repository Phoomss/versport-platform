import { ArrowUpRight, ImageIcon, Search } from 'lucide-react';
import Link from 'next/link';
import { useState, type FormEvent, type ReactNode } from 'react';

export const panel =
  'rounded-[1.5rem] border border-[var(--home-line)] bg-[var(--home-panel)] shadow-[var(--home-shadow)]';
const action =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold transition-[color,background-color,border-color,transform] [transition-duration:var(--motion-feedback)] [transition-timing-function:var(--motion-ease)] motion-safe:active:scale-[0.98] motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';
export const button = `${action} border-[var(--home-line)] bg-[var(--home-panel)] hover:border-[var(--home-accent)]`;
export const primary = `${action} border-transparent bg-[var(--home-lime)] text-[var(--home-ink)] hover:shadow-[0_0_20px_#c6f43250]`;

export function HomePhoto({
  src,
  fallback,
  contained = false,
}: {
  src?: string;
  fallback?: string;
  contained?: boolean;
}) {
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  const active = [src, fallback].find((url) => url && !failed[url]);
  return active ? (
    <img
      className={`absolute inset-0 size-full motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105 ${contained ? 'object-contain' : 'object-cover'}`}
      src={active}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed((previous) => ({ ...previous, [active]: true }))}
    />
  ) : (
    <ImageIcon aria-hidden="true" className="size-10 text-[var(--home-lime)] opacity-70" />
  );
}

export function HomeSection({
  id,
  title,
  children,
  action: sectionAction,
}: {
  id: string;
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`title-${id}`} className="scroll-mt-28 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h2
          id={`title-${id}`}
          tabIndex={-1}
          className="text-[clamp(1.45rem,3vw,2.125rem)] font-extrabold leading-tight"
        >
          {title}
        </h2>
        {sectionAction}
      </div>
      {children}
    </section>
  );
}

export function HomeSearch({
  label,
  value,
  onChange,
  onSearch,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onSearch: () => void;
}) {
  function submit(event: FormEvent) {
    event.preventDefault();
    onSearch();
  }
  return (
    <form
      role="search"
      aria-label={label}
      onSubmit={submit}
      className="flex min-w-0 items-center gap-2"
    >
      <Search className="ml-2 size-5 shrink-0 text-[var(--home-accent)]" aria-hidden="true" />
      <input
        aria-label={label}
        className="min-h-11 min-w-0 flex-1 rounded-xl bg-transparent px-1 text-sm placeholder:text-current placeholder:opacity-70 sm:text-base"
        placeholder="ค้นหาชื่องานกีฬา หรือสถาบัน"
        value={value}
        maxLength={100}
        onChange={(event) => onChange(event.target.value)}
      />
      <button className={`${primary} shrink-0`} type="submit">
        ค้นหา <ArrowUpRight className="hidden size-4 sm:block" aria-hidden="true" />
      </button>
    </form>
  );
}

export function HomeMessage({
  children,
  error,
  onRetry,
}: {
  children: ReactNode;
  error?: boolean;
  onRetry?: () => void;
}) {
  return (
    <div
      className={`${panel} flex flex-wrap items-center justify-between gap-3 px-4 py-4 text-sm text-[var(--home-muted)]`}
      role={error ? 'alert' : 'status'}
    >
      <p>{children}</p>
      {onRetry && (
        <button type="button" className={button} onClick={onRetry}>
          ลองอีกครั้ง
        </button>
      )}
    </div>
  );
}

export function TextAction({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--home-accent)] hover:underline"
      href={href}
    >
      {children}
      <ArrowUpRight aria-hidden="true" className="size-4" />
    </Link>
  );
}

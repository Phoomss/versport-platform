import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';
import type { CSSProperties } from 'react';

export const glassNavigationClearance =
  'pb-[calc(5.5rem+max(var(--spacing-16),env(safe-area-inset-bottom)))]';

type GlassNavigationItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export function GlassBottomNavigation({
  label,
  items,
  activeHref,
  accent,
}: {
  label: string;
  items: readonly GlassNavigationItem[];
  activeHref: string;
  accent?: string;
}) {
  return (
    <nav
      aria-label={label}
      data-glass-bottom-navigation=""
      style={accent ? ({ '--glass-nav-accent': accent } as CSSProperties) : undefined}
      className={[
        'fixed bottom-[max(var(--spacing-16),env(safe-area-inset-bottom))] z-30 [left:max(0.625rem,env(safe-area-inset-left))] [right:max(0.625rem,env(safe-area-inset-right))]',
        'mx-auto grid max-w-[35rem] auto-cols-fr grid-flow-col gap-0.5 rounded-[var(--radius-40)] border border-border bg-card p-1.5 text-foreground md:hidden',
        'shadow-[0_8px_24px_color-mix(in_srgb,var(--color-focus-outer)_24%,transparent),inset_0_1px_color-mix(in_srgb,var(--color-white)_40%,transparent)]',
        'supports-[backdrop-filter:blur(12px)]:bg-[color-mix(in_srgb,var(--card)_90%,transparent)] supports-[backdrop-filter:blur(12px)]:backdrop-blur-xl supports-[backdrop-filter:blur(12px)]:backdrop-saturate-150',
        'forced-colors:border-[CanvasText] forced-colors:!bg-[Canvas] forced-colors:shadow-none forced-colors:!backdrop-filter-none',
        '[@media(prefers-reduced-transparency:reduce)]:!bg-card [@media(prefers-reduced-transparency:reduce)]:!backdrop-filter-none',
      ].join(' ')}
    >
      {items.map(({ href, label: itemLabel, icon: Icon }) => {
        const active = href === activeHref;
        const fragment = href.startsWith('#');
        const NavigationLink = fragment ? 'a' : Link;
        return (
          <NavigationLink
            key={href}
            href={href}
            aria-current={active ? (fragment ? 'location' : 'page') : undefined}
            className={[
              'grid min-h-[3.375rem] min-w-0 content-center justify-items-center gap-0.5 rounded-[var(--radius-40)] border border-transparent px-0.5 py-1.5 text-center text-[0.6875rem] font-semibold leading-snug',
              'transition-[color,background-color,border-color,box-shadow] duration-200 hover:bg-muted motion-reduce:transition-none',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-current',
              'aria-[current]:border-border aria-[current]:bg-[color-mix(in_srgb,var(--primary)_14%,var(--card)_75%)] aria-[current]:font-bold aria-[current]:text-[color:color-mix(in_srgb,var(--foreground)_86%,var(--accent-foreground))]',
              'aria-[current]:shadow-[inset_0_1px_color-mix(in_srgb,var(--color-white)_32%,transparent),0_1px_8px_color-mix(in_srgb,var(--glass-nav-accent,var(--accent-foreground))_22%,transparent)]',
              'forced-colors:aria-[current]:border-[Highlight] forced-colors:aria-[current]:text-[LinkText]',
            ].join(' ')}
          >
            <Icon className="size-5" strokeWidth={active ? 2.25 : 1.75} aria-hidden="true" />
            <span className="[overflow-wrap:anywhere]">{itemLabel}</span>
          </NavigationLink>
        );
      })}
    </nav>
  );
}

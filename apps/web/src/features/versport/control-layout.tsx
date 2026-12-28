'use client';

import Link from 'next/link';
import { ChevronDown, ChevronRight, Menu, type LucideIcon } from 'lucide-react';
import { useRef, type MouseEventHandler, type ReactNode, type Ref } from 'react';
import { Badge } from '@/components/ui/badge';
import { ShadcnButton } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { Brand } from './ui';
import { MotionContent, navigationFeedback, SlidingIndicator } from './navigation-motion';

export interface NavItem {
  key: string;
  href?: string;
  onClick?: () => void;
  label: string;
  ariaLabel?: string;
  icon: LucideIcon;
  badge?: ReactNode;
}

export type NavGroup = { items: NavItem[] } & (
  { title: string; collapsible?: boolean } | { title?: undefined; collapsible?: never }
);

export interface QuickNavItem extends NavItem {
  ariaLabel: string;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
  onClick?: () => void;
}

export function ControlPanelNavigation({
  groups,
  selected,
  switcher,
  footer,
  onSelect,
  ariaLabel = 'เมนูจัดการงาน',
}: {
  groups: NavGroup[];
  selected: string;
  switcher: ReactNode;
  footer: ReactNode;
  onSelect?: () => void;
  ariaLabel?: string;
}) {
  return (
    <nav className="vs-management-nav flex flex-1 flex-col gap-3" aria-label={ariaLabel}>
      {switcher}
      {groups.map((group) => {
        const items = (
          <ul className="m-0 grid list-none gap-0.5 p-0">
            {group.items.map(({ key, href, onClick, label, ariaLabel: itemAriaLabel, icon: Icon, badge }) => (
              <li key={key}>
                {href ? (
                  <ShadcnButton
                    asChild
                    variant="ghost"
                    className="min-h-11 w-full justify-start gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold aria-[current=page]:bg-accent aria-[current=page]:font-bold aria-[current=page]:text-accent-foreground aria-[current=page]:shadow-[inset_3px_0_0_var(--accent-foreground)]"
                  >
                    <Link
                      href={href}
                      aria-label={itemAriaLabel}
                      onClick={() => {
                        onClick?.();
                        onSelect?.();
                      }}
                      aria-current={key === selected ? 'page' : undefined}
                    >
                      <Icon size={18} aria-hidden="true" className="vs-nav-icon shrink-0" />
                      <span className="min-w-0 flex-1 whitespace-normal">{label}</span>
                      {badge}
                    </Link>
                  </ShadcnButton>
                ) : (
                  <ShadcnButton
                    type="button"
                    variant="ghost"
                    aria-label={itemAriaLabel}
                    aria-current={key === selected ? 'page' : undefined}
                    onClick={() => {
                      onClick?.();
                      onSelect?.();
                    }}
                    className="min-h-11 w-full justify-start gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold aria-[current=page]:bg-accent aria-[current=page]:font-bold aria-[current=page]:text-accent-foreground aria-[current=page]:shadow-[inset_3px_0_0_var(--accent-foreground)]"
                  >
                    <Icon size={18} aria-hidden="true" className="vs-nav-icon shrink-0" />
                    <span className="min-w-0 flex-1 whitespace-normal">{label}</span>
                    {badge}
                  </ShadcnButton>
                )}
              </li>
            ))}
          </ul>
        );
        const key = group.title ?? group.items[0]?.key;
        if (group.collapsible) {
          return (
            <details
              key={key}
              open={group.items.some((item) => item.key === selected)}
              className="group"
            >
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-xl px-3 text-sm font-semibold text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                {group.title}
                <ChevronDown
                  size={16}
                  aria-hidden="true"
                  className="shrink-0 group-open:rotate-180"
                />
              </summary>
              {items}
            </details>
          );
        }
        return (
          <div className="vs-nav-group grid gap-0.5" key={key}>
            {group.title && (
              <span className="vs-nav-group-label px-3 py-1 text-xs font-bold text-muted-foreground">
                {group.title}
              </span>
            )}
            {items}
          </div>
        );
      })}
      <div className="vs-nav-footer mt-auto border-t border-border pt-3">{footer}</div>
    </nav>
  );
}

export function SidebarLogout({ children }: { children: ReactNode }) {
  return (
    <div className="vs-nav-logout-wrap flex min-h-11 items-center gap-2 rounded-xl px-2.5 hover:bg-accent [&_button]:min-h-11 [&_button]:flex-1 [&_button]:justify-start [&_button]:border-0 [&_button]:bg-transparent [&_button]:px-0 [&_button]:text-sm">
      {children}
    </div>
  );
}

export function ControlPanelFrame({
  platform,
  context,
  mobileLabel,
  drawerTitle = 'เมนูจัดการงาน',
  drawerDescription,
  menuButtonLabel = 'เปิดเมนูจัดการงาน',
  quickNavLabel = 'เมนูลัดจัดการงาน',
  topbarTitle,
  scopeLabel,
  drawer,
  onDrawerChange,
  navigation,
  quickNavItems,
  selected,
  heading,
  viewMotion,
  headingRef,
  subtitle,
  headingMeta,
  headerActions,
  breadcrumbs = [],
  onClickCapture,
  children,
}: {
  platform: boolean;
  context: ReactNode;
  mobileLabel: string;
  drawerTitle?: string;
  drawerDescription: string;
  menuButtonLabel?: string;
  quickNavLabel?: string;
  topbarTitle: string;
  scopeLabel: string;
  drawer: boolean;
  onDrawerChange: (open: boolean) => void;
  navigation: (onSelect?: () => void) => ReactNode;
  quickNavItems: QuickNavItem[];
  selected: string;
  heading: string;
  viewMotion?: { identity: string; order: number };
  headingRef?: Ref<HTMLHeadingElement>;
  subtitle?: string;
  headingMeta?: ReactNode;
  headerActions?: ReactNode;
  breadcrumbs?: BreadcrumbItem[];
  onClickCapture?: MouseEventHandler<HTMLDivElement>;
  children: ReactNode;
}) {
  const returnFocus = useRef<HTMLElement | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const sectionInDrawer = !quickNavItems.some((item) => item.key === selected);
  return (
    <div
      className={cn(
        'vs-management grid min-h-dvh grid-cols-[248px_minmax(0,1fr)] max-[900px]:block',
        platform ? 'vs-management-platform' : 'vs-management-event',
      )}
      onClickCapture={onClickCapture}
    >
      <aside
        className={cn(
          'vs-sidebar sticky top-0 flex h-dvh flex-col gap-4 overflow-y-auto border-r border-border bg-card p-5 max-[900px]:hidden',
          platform && 'py-6',
        )}
      >
        <div className="vs-sidebar-brand grid gap-1.5 border-b border-border pb-3">
          <Brand />
          <div className="vs-sidebar-context [&_p]:m-0 [&_p]:text-sm [&_p]:font-bold [&_p]:leading-snug [&_p]:[overflow-wrap:anywhere] [&_small]:mt-0.5 [&_small]:block [&_small]:text-xs [&_small]:text-muted-foreground">
            {context}
          </div>
        </div>
        {navigation()}
      </aside>
      <header className="vs-management-mobile sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-border bg-[var(--versport-nav-solid)] px-[clamp(1rem,4vw,1.5rem)] pb-2.5 pt-[max(0.65rem,env(safe-area-inset-top))] min-[901px]:hidden">
        <div className="vs-management-mobile-left flex min-w-0 items-center gap-2.5">
          <Brand />
          <Badge
            variant="secondary"
            className="vs-management-mobile-pill max-w-[11rem] truncate text-xs font-semibold"
          >
            {mobileLabel}
          </Badge>
        </div>
        <ShadcnButton
          ref={menuButton}
          size="icon"
          variant="outline"
          aria-label={menuButtonLabel}
          aria-haspopup="dialog"
          aria-expanded={drawer}
          onClick={() => onDrawerChange(true)}
        >
          <Menu size={20} aria-hidden="true" />
        </ShadcnButton>
      </header>
      <Sheet open={drawer} onOpenChange={onDrawerChange}>
        <SheetContent
          side="left"
          closeLabel="ปิด"
          className={cn(
            'p-0',
            viewMotion &&
              'motion-reduce:animate-none data-[state=open]:[animation-duration:var(--motion-content)] data-[state=closed]:[animation-duration:var(--motion-standard)]',
          )}
          onOpenAutoFocus={() => {
            returnFocus.current =
              document.activeElement instanceof HTMLElement ? document.activeElement : null;
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            const target = returnFocus.current?.isConnected
              ? returnFocus.current
              : menuButton.current;
            target?.focus({ preventScroll: true });
          }}
        >
          <SheetHeader>
            <Brand />
            <SheetTitle>{drawerTitle}</SheetTitle>
            <SheetDescription>{drawerDescription}</SheetDescription>
          </SheetHeader>
          <div className="vs-management-drawer flex flex-1 flex-col overflow-y-auto px-4 pb-6">
            {navigation(() => onDrawerChange(false))}
          </div>
        </SheetContent>
      </Sheet>
      <div className="vs-management-column flex min-h-dvh min-w-0 flex-col">
        <div
          className="vs-topbar sticky top-0 z-[15] flex min-h-14 items-center justify-between gap-3 border-b border-border bg-card/95 px-[clamp(1rem,3vw,2.25rem)] py-2.5 backdrop-blur-md max-[900px]:hidden"
          role="banner"
        >
          <p className="vs-topbar-crumb text-sm font-semibold [overflow-wrap:anywhere]">
            {topbarTitle}
          </p>
          <span className="vs-topbar-pill inline-flex max-w-[50%] items-center rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold text-muted-foreground [overflow-wrap:anywhere]">
            {scopeLabel}
          </span>
        </div>
        <main
          id="main-content"
          className={cn(
            'vs-management-main mx-auto grid w-full min-w-0 content-start gap-4 px-[clamp(1rem,2.25vw,2rem)] pb-12 pt-6 [overflow-wrap:anywhere] max-[900px]:px-[clamp(1rem,7vw,2rem)] max-[900px]:pb-[calc(5.75rem+env(safe-area-inset-bottom))]',
            platform
              ? 'max-w-[1220px] gap-5'
              : 'max-w-none [&>.vs-card]:max-w-[1060px] [&>.vs-card]:p-4 min-[601px]:[&>.vs-card]:p-6',
          )}
        >
          {breadcrumbs.length > 0 && (
            <nav className="vs-breadcrumb" aria-label="เส้นทางหน้าปัจจุบัน">
              <ol className="m-0 flex list-none flex-wrap items-center gap-1.5 p-0 text-sm text-muted-foreground">
                {breadcrumbs.map((crumb, index) => (
                  <li
                    key={`${crumb.label}-${index}`}
                    className="inline-flex min-w-0 items-center gap-1.5"
                  >
                    {index > 0 && (
                      <ChevronRight size={14} aria-hidden="true" className="shrink-0" />
                    )}
                    {crumb.href ? (
                      <Link
                        href={crumb.href}
                        className="inline-flex min-h-11 min-w-11 items-center font-semibold text-accent-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {crumb.label}
                      </Link>
                    ) : crumb.onClick ? (
                      <button
                        type="button"
                        onClick={crumb.onClick}
                        className="inline-flex min-h-11 min-w-11 items-center font-semibold text-accent-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {crumb.label}
                      </button>
                    ) : (
                      <span aria-current="page">{crumb.label}</span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <div className="vs-page-header mb-1 flex flex-wrap items-start justify-between gap-4">
            <div
              className={cn(
                'grid min-w-0 gap-1 [&>h1]:text-[1.7rem] [&>h1]:font-semibold',
                platform
                  ? 'vs-sa-heading min-[901px]:[&>h1]:text-[2rem]'
                  : 'vs-ea-heading min-[601px]:[&>h1]:text-[2rem]',
              )}
            >
              <h1 ref={headingRef} tabIndex={headingRef ? -1 : undefined}>
                {heading}
              </h1>
              {(subtitle || headingMeta) && (
                <div className="flex flex-wrap items-center gap-2">
                  {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
                  {headingMeta}
                </div>
              )}
            </div>
            {headerActions && (
              <div className="vs-page-header-actions flex flex-wrap items-center gap-2.5">
                {headerActions}
              </div>
            )}
          </div>
          {viewMotion ? (
            <div className="min-w-0 overflow-x-clip">
              <MotionContent {...viewMotion} className="grid min-w-0 content-start gap-4">
                {children}
              </MotionContent>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
      <nav
        data-menu-open={drawer}
        className={cn(
          'vs-management-bottom-nav fixed inset-x-0 bottom-0 z-[25] grid auto-cols-fr grid-flow-col gap-0.5 border-t border-border bg-[var(--versport-nav-solid)] px-2 pb-[max(0.45rem,env(safe-area-inset-bottom))] pt-1.5 shadow-lg data-[menu-open=true]:hidden min-[901px]:hidden',
          viewMotion && 'rounded-t-xl',
        )}
        aria-label={quickNavLabel}
      >
        {viewMotion && <SlidingIndicator activeKey={selected} />}
        {quickNavItems.map(({ key, href, onClick, label, ariaLabel, icon: Icon }) =>
          href ? (
            <ShadcnButton
              asChild
              variant="ghost"
              key={key}
              className={cn(
                'grid min-h-[50px] min-w-0 content-center justify-items-center gap-0.5 rounded-xl px-1 py-1 text-[0.72rem] font-semibold text-muted-foreground aria-[current=page]:text-accent-foreground',
                viewMotion ? navigationFeedback : 'aria-[current=page]:bg-accent',
              )}
            >
              <Link
                href={href}
                aria-label={ariaLabel}
                aria-current={key === selected ? 'page' : undefined}
                data-motion-tab={viewMotion ? '' : undefined}
              >
                <Icon size={19} aria-hidden="true" />
                <span>{label}</span>
              </Link>
            </ShadcnButton>
          ) : (
            <ShadcnButton
              type="button"
              variant="ghost"
              key={key}
              aria-label={ariaLabel}
              aria-current={key === selected ? 'page' : undefined}
              onClick={onClick}
              data-motion-tab={viewMotion ? '' : undefined}
              className={cn(
                'grid min-h-[50px] min-w-0 content-center justify-items-center gap-0.5 rounded-xl px-1 py-1 text-[0.72rem] font-semibold text-muted-foreground aria-[current=page]:text-accent-foreground',
                viewMotion ? navigationFeedback : 'aria-[current=page]:bg-accent',
              )}
            >
              <Icon size={19} aria-hidden="true" />
              <span>{label}</span>
            </ShadcnButton>
          ),
        )}
        <ShadcnButton
          type="button"
          variant="ghost"
          aria-label="เมนูทั้งหมด"
          aria-haspopup="dialog"
          aria-expanded={drawer}
          data-motion-tab={viewMotion ? '' : undefined}
          data-motion-active={viewMotion ? sectionInDrawer : undefined}
          onClick={() => onDrawerChange(true)}
          className={cn(
            'grid min-h-[50px] min-w-0 content-center justify-items-center gap-0.5 rounded-xl px-1 py-1 text-[0.72rem] font-semibold text-muted-foreground',
            viewMotion && navigationFeedback,
            sectionInDrawer &&
              (viewMotion ? 'text-accent-foreground' : 'bg-accent text-accent-foreground'),
          )}
        >
          <Menu size={19} aria-hidden="true" />
          <span>เมนู</span>
        </ShadcnButton>
      </nav>
    </div>
  );
}

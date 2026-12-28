'use client';

import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';

const useBeforePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export const navigationFeedback =
  'relative z-[1] transition-colors [transition-duration:var(--motion-standard)] active:opacity-75 motion-reduce:transition-none';

export function SlidingIndicator({
  activeKey,
  underline = false,
  reveal = false,
}: {
  activeKey: string;
  underline?: boolean;
  reveal?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useBeforePaint(() => {
    const indicator = ref.current!;
    const track = indicator.parentElement!;
    const target = track.querySelector<HTMLElement>(
      '[data-motion-tab][aria-current], [data-motion-tab][aria-selected="true"], [data-motion-tab][data-motion-active="true"]',
    );
    if (!target) {
      indicator.removeAttribute('data-positioned');
      return;
    }

    indicator.toggleAttribute('data-sliding', indicator.hasAttribute('data-positioned'));
    function position() {
      const { offsetLeft, offsetWidth, offsetHeight } = target!;
      if (offsetWidth === 0 || offsetHeight === 0) indicator.removeAttribute('data-sliding');
      indicator.style.setProperty('--indicator-x', `${offsetLeft}px`);
      indicator.style.width = `${offsetWidth}px`;
      if (!underline) {
        indicator.style.top = `${target!.offsetTop}px`;
        indicator.style.height = `${offsetHeight}px`;
      }
      indicator.toggleAttribute('data-positioned', offsetWidth > 0 && offsetHeight > 0);
    }

    position();
    const observer = new ResizeObserver(position);
    observer.observe(track);
    track.querySelectorAll('[data-motion-tab]').forEach((tab) => observer.observe(tab));
    if (reveal) {
      const start = target.offsetLeft;
      const end = start + target.offsetWidth;
      if (start < track.scrollLeft || end > track.scrollLeft + track.clientWidth) {
        track.scrollTo({
          left: start < track.scrollLeft ? start : end - track.clientWidth,
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'instant'
            : 'smooth',
        });
      }
    }
    return () => observer.disconnect();
  }, [activeKey, reveal, underline]);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-motion-indicator=""
      className={[
        'pointer-events-none absolute left-0 z-0 invisible data-[positioned]:visible [transform:translateX(var(--indicator-x,0px))]',
        'motion-safe:data-[sliding]:transition-[transform,width] motion-safe:data-[sliding]:[transition-duration:var(--motion-navigation)] motion-safe:data-[sliding]:[transition-timing-function:var(--motion-ease)]',
        underline
          ? 'bottom-0 h-[2.5px] rounded-full bg-primary'
          : 'rounded-[inherit] border border-border bg-[color-mix(in_srgb,var(--primary)_14%,var(--card)_75%)] shadow-[inset_0_1px_color-mix(in_srgb,var(--color-white)_32%,transparent),0_1px_8px_color-mix(in_srgb,var(--glass-nav-accent,var(--accent-foreground))_22%,transparent)] forced-colors:border-[Highlight]',
      ].join(' ')}
    />
  );
}

export function MotionContent({
  identity,
  order,
  className,
  children,
}: {
  identity: string;
  order: number;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const previous = useRef({ identity, order });

  useBeforePaint(() => {
    const last = previous.current;
    previous.current = { identity, order };
    const node = ref.current!;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (last.identity === identity || preference.matches || !node.animate) return;
    const horizontal = order >= 0 && last.order >= 0 && order !== last.order;
    const style = getComputedStyle(node);
    const animation = node.animate(
      [
        { opacity: 0.76, translate: horizontal ? `${order > last.order ? 10 : -10}px 0` : '0 5px' },
        { opacity: 1, translate: '0 0' },
      ],
      {
        duration: parseFloat(style.getPropertyValue('--motion-content')),
        easing: style.getPropertyValue('--motion-ease').trim(),
      },
    );
    const cancel = () => animation.cancel();
    preference.addEventListener('change', cancel);
    return () => {
      preference.removeEventListener('change', cancel);
      cancel();
    };
  }, [identity, order]);

  return (
    <div ref={ref} data-motion-content={identity} className={className}>
      {children}
    </div>
  );
}

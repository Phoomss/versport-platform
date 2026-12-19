'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type ElementRef,
  type HTMLAttributes,
} from 'react';
import { cn } from '@/lib/utils';

const ShadcnDialog = DialogPrimitive.Root;
const ShadcnDialogTrigger = DialogPrimitive.Trigger;
const ShadcnDialogPortal = DialogPrimitive.Portal;
const ShadcnDialogClose = DialogPrimitive.Close;

const ShadcnDialogOverlay = forwardRef<
  ElementRef<typeof DialogPrimitive.Overlay>,
  ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      'fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
      className,
    )}
    {...props}
  />
));
ShadcnDialogOverlay.displayName = DialogPrimitive.Overlay.displayName;

const ShadcnDialogContent = forwardRef<
  ElementRef<typeof DialogPrimitive.Content>,
  ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
    hideClose?: boolean;
    closeDisabled?: boolean;
    closeLabel?: string;
  }
>(({ className, children, hideClose, closeDisabled, closeLabel = 'ปิด', ...props }, ref) => (
  <ShadcnDialogPortal>
    <ShadcnDialogOverlay />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        'fixed left-1/2 top-1/2 z-50 grid max-h-[88dvh] w-[min(36rem,calc(100%-1.5rem))] -translate-x-1/2 -translate-y-1/2 gap-4 overflow-y-auto rounded-2xl border border-border bg-card p-5 text-foreground shadow-2xl duration-200 sm:p-6 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]',
        className,
      )}
      {...props}
    >
      {children}
      {!hideClose && (
        <DialogPrimitive.Close
          disabled={closeDisabled}
          aria-label={closeLabel}
          className="absolute right-3.5 top-3.5 inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-transparent text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
        >
          <X size={18} aria-hidden="true" />
        </DialogPrimitive.Close>
      )}
    </DialogPrimitive.Content>
  </ShadcnDialogPortal>
));
ShadcnDialogContent.displayName = DialogPrimitive.Content.displayName;

function ShadcnDialogHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-col gap-1.5 pr-12', className)} {...props} />;
}

const ShadcnDialogTitle = forwardRef<
  ElementRef<typeof DialogPrimitive.Title>,
  ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn('text-lg font-semibold leading-snug tracking-tight text-foreground', className)}
    {...props}
  />
));
ShadcnDialogTitle.displayName = DialogPrimitive.Title.displayName;

const ShadcnDialogDescription = forwardRef<
  ElementRef<typeof DialogPrimitive.Description>,
  ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn('text-sm text-muted-foreground', className)}
    {...props}
  />
));
ShadcnDialogDescription.displayName = DialogPrimitive.Description.displayName;

export {
  ShadcnDialog,
  ShadcnDialogPortal,
  ShadcnDialogOverlay,
  ShadcnDialogTrigger,
  ShadcnDialogClose,
  ShadcnDialogContent,
  ShadcnDialogHeader,
  ShadcnDialogTitle,
  ShadcnDialogDescription,
};

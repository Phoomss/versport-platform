'use client';

import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import {
  cloneElement,
  forwardRef,
  useId,
  useRef,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
} from 'react';
import { ShadcnAlert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { buttonVariants, ShadcnButton } from '@/components/ui/button';
import {
  ShadcnDialog,
  ShadcnDialogContent,
  ShadcnDialogHeader,
  ShadcnDialogTitle,
} from '@/components/ui/dialog';
import { ShadcnInput } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ShadcnSelect } from '@/components/ui/select';
import { ShadcnSkeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

export function buttonClass(primary = false, className = '') {
  return cn(buttonVariants({ variant: primary ? 'default' : 'outline' }), className);
}

export const Button = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<'button'> & { primary?: boolean }
>(function Button({ primary, className, type = 'button', ...props }, ref) {
  return (
    <ShadcnButton
      {...props}
      ref={ref}
      type={type}
      variant={primary ? 'default' : 'outline'}
      className={className}
    />
  );
});

export function IconButton({
  label,
  className,
  ...props
}: Omit<ComponentPropsWithoutRef<'button'>, 'aria-label'> & { label: string }) {
  return (
    <ShadcnButton
      {...props}
      type={props.type ?? 'button'}
      variant="outline"
      size="icon"
      aria-label={label}
      className={cn('min-h-11 min-w-11 p-2', className)}
    />
  );
}

export const Input = forwardRef<HTMLInputElement, ComponentPropsWithoutRef<'input'>>(function Input(
  { className, type, ...props },
  ref,
) {
  if (type === 'checkbox' || type === 'radio') {
    return (
      <input
        {...props}
        ref={ref}
        type={type}
        className={cn(
          'h-5 w-5 shrink-0 cursor-pointer rounded border border-input accent-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          className,
        )}
      />
    );
  }
  return <ShadcnInput {...props} ref={ref} type={type} className={className} />;
});

export const Select = forwardRef<HTMLSelectElement, ComponentPropsWithoutRef<'select'>>(
  function Select({ className, ...props }, ref) {
    return <ShadcnSelect {...props} ref={ref} className={className} />;
  },
);

export function FormField({
  label,
  labelIcon,
  children,
  error,
}: {
  label: string;
  labelIcon?: ReactNode;
  children: ReactElement<{ id?: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }>;
  error?: string;
}) {
  const generated = useId();
  const id = children.props.id ?? generated;
  const errorId = `${id}-error`;
  return (
    <div className="grid min-w-0 content-start gap-1.5 has-[input[type=checkbox]]:flex has-[input[type=checkbox]]:min-h-11 has-[input[type=checkbox]]:items-center has-[input[type=checkbox]]:gap-2.5">
      <Label
        htmlFor={id}
        className={cn(
          labelIcon && 'inline-flex items-center gap-1.5',
          'cursor-pointer',
        )}
      >
        {labelIcon}
        {label}
      </Label>
      {cloneElement(
        children,
        error
          ? {
              id,
              'aria-invalid': true,
              'aria-describedby': [children.props['aria-describedby'], errorId]
                .filter(Boolean)
                .join(' '),
            }
          : { id },
      )}
      {error && (
        <small id={errorId} className="text-xs font-medium text-[var(--color-error)]">
          {error}
        </small>
      )}
    </div>
  );
}

export function Alert({
  children,
  kind = 'neutral',
}: {
  children: ReactNode;
  kind?: 'neutral' | 'error' | 'warning' | 'success';
}) {
  return (
    <ShadcnAlert variant={kind} role={kind === 'error' ? 'alert' : 'status'}>
      {kind === 'error' ? (
        <AlertTriangle size={18} aria-hidden="true" />
      ) : kind === 'success' ? (
        <CheckCircle2 size={18} aria-hidden="true" />
      ) : kind === 'warning' ? (
        <AlertTriangle size={18} aria-hidden="true" />
      ) : (
        <Info size={18} aria-hidden="true" />
      )}
      <div className="min-w-0 flex-1">{children}</div>
    </ShadcnAlert>
  );
}

export function StatusChip({
  children,
  status = 'neutral',
}: {
  children: ReactNode;
  status?:
    | 'neutral'
    | 'live'
    | 'finished'
    | 'warning'
    | 'danger'
    | 'provisional'
    | 'submitted'
    | 'verified';
}) {
  return (
    <Badge variant={status} data-status={status}>
      {children}
    </Badge>
  );
}

export function EmptyState({ children = 'ยังไม่มีข้อมูล' }: { children?: ReactNode }) {
  return (
    <div
      className="rounded-2xl border border-dashed border-border bg-muted/35 px-4 py-8 text-center text-sm text-muted-foreground"
      role="status"
    >
      {children}
    </div>
  );
}

export function Skeleton({ label = 'กำลังโหลด…' }: { label?: string }) {
  return (
    <div role="status" className="grid gap-3">
      <span className="sr-only">{label}</span>
      <ShadcnSkeleton className="h-36 w-full rounded-2xl" aria-hidden="true" />
      <ShadcnSkeleton className="h-24 w-full rounded-2xl" aria-hidden="true" />
    </div>
  );
}

export function Dialog({
  title,
  onClose,
  closeDisabled = false,
  className,
  children,
}: {
  title: string;
  onClose: () => void;
  closeDisabled?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const returnFocus = useRef<HTMLElement | null>(null);
  return (
    <ShadcnDialog
      open
      onOpenChange={(open) => {
        if (!open && !closeDisabled) onClose();
      }}
    >
      <ShadcnDialogContent
        className={className}
        closeDisabled={closeDisabled}
        closeLabel="ปิด"
        aria-describedby={undefined}
        onOpenAutoFocus={() => {
          returnFocus.current =
            document.activeElement instanceof HTMLElement ? document.activeElement : null;
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          if (returnFocus.current?.isConnected) {
            returnFocus.current.focus();
          }
        }}
        onEscapeKeyDown={(event) => {
          if (closeDisabled) event.preventDefault();
        }}
        onPointerDownOutside={(event) => {
          if (closeDisabled) event.preventDefault();
        }}
      >
        <ShadcnDialogHeader>
          <ShadcnDialogTitle>{title}</ShadcnDialogTitle>
        </ShadcnDialogHeader>
        <div className="grid gap-3">{children}</div>
      </ShadcnDialogContent>
    </ShadcnDialog>
  );
}

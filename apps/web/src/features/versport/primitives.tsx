'use client';

import { AlertTriangle, X } from 'lucide-react';
import {
  cloneElement,
  forwardRef,
  useEffect,
  useId,
  useRef,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
} from 'react';

export function buttonClass(primary = false, className = '') {
  return ['vs-button', primary && 'vs-primary', className].filter(Boolean).join(' ');
}

export const Button = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<'button'> & { primary?: boolean }
>(function Button({ primary, className, type = 'button', ...props }, ref) {
  return <button {...props} ref={ref} type={type} className={buttonClass(primary, className)} />;
});

export function IconButton({
  label,
  className,
  ...props
}: Omit<ComponentPropsWithoutRef<'button'>, 'aria-label'> & { label: string }) {
  return <Button {...props} aria-label={label} className={`vs-icon-button ${className ?? ''}`} />;
}

export const Input = forwardRef<HTMLInputElement, ComponentPropsWithoutRef<'input'>>(
  function Input(props, ref) {
    return <input {...props} ref={ref} />;
  },
);

export const Select = forwardRef<HTMLSelectElement, ComponentPropsWithoutRef<'select'>>(
  function Select(props, ref) {
    return <select {...props} ref={ref} />;
  },
);

export function FormField({
  label,
  children,
  error,
}: {
  label: string;
  children: ReactElement<{ id?: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }>;
  error?: string;
}) {
  const generated = useId();
  const id = children.props.id ?? generated;
  const errorId = `${id}-error`;
  return (
    <div className="vs-field">
      <label htmlFor={id}>{label}</label>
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
        <small id={errorId} className="vs-field-error">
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
    <div className={`vs-notice vs-${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      {kind === 'error' && <AlertTriangle size={18} aria-hidden="true" />}
      {children}
    </div>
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
    <span className="vs-badge vs-status-chip" data-status={status}>
      {children}
    </span>
  );
}

export function EmptyState({ children = 'ยังไม่มีข้อมูล' }: { children?: ReactNode }) {
  return (
    <div className="vs-empty" role="status">
      {children}
    </div>
  );
}

export function Skeleton({ label = 'กำลังโหลด…' }: { label?: string }) {
  return (
    <div role="status" className="vs-stack vs-skeleton">
      <span className="sr-only">{label}</span>
      <div className="vs-skeleton-hero" aria-hidden="true" />
      <div className="vs-skeleton-card" aria-hidden="true" />
    </div>
  );
}

export function Dialog({
  title,
  onClose,
  closeDisabled = false,
  children,
}: {
  title: string;
  onClose: () => void;
  closeDisabled?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const heading = useId();
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  function close() {
    if (closeDisabled) return;
    ref.current?.close();
    onClose();
  }
  return (
    <dialog
      className="vs-dialog"
      ref={ref}
      aria-labelledby={heading}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <div className="vs-stack">
        <div className="vs-dialog-heading">
          <h2 id={heading}>{title}</h2>
          <IconButton label="ปิด" onClick={close} disabled={closeDisabled}>
            <X size={18} aria-hidden="true" />
          </IconButton>
        </div>
        {children}
      </div>
    </dialog>
  );
}

'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { cx } from '../lib/cx';
import { Button } from './Button';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: ReactNode;
  footer?: ReactNode;
  variant?: 'dialog' | 'drawer';
}

/**
 * Native <dialog> gives a real focus trap, Esc handling, top-layer stacking and
 * background inertness without a Dialog library. The drawer is a dialog styled
 * from the right edge, so it inherits the same behaviour.
 */
export function Dialog({ open, onClose, title, description, children, footer, variant = 'dialog' }: DialogProps) {
  const ref = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={cx('nc-dialog', variant === 'drawer' && 'nc-drawer')}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
    >
      <div className="nc-dialog__head">
        <div>
          <h2 className="nc-dialog__title" id={titleId}>
            {title}
          </h2>
          {description ? (
            <p id={descId} style={{ color: 'var(--color-text-muted)', margin: '6px 0 0', fontSize: '0.92rem' }}>
              {description}
            </p>
          ) : null}
        </div>
        <button
          type="button"
          className="nc-btn nc-btn--ghost nc-btn--icon"
          aria-label="Close dialog"
          onClick={onClose}
        >
          ✕
        </button>
      </div>
      <div style={{ paddingBlock: 16 }}>{children}</div>
      {footer ? <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>{footer}</div> : null}
    </dialog>
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  destructive = false,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant={destructive ? 'danger' : 'primary'} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    />
  );
}

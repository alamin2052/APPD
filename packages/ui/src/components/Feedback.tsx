'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { cx } from '../lib/cx';
import { Button } from './Button';

export function Alert({
  tone = 'info',
  title,
  children,
}: {
  tone?: 'info' | 'success' | 'warning' | 'error';
  title?: string;
  children?: ReactNode;
}) {
  const role = tone === 'error' ? 'alert' : 'status';
  return (
    <div className={cx('nc-alert', `nc-alert--${tone}`)} role={role}>
      <div>
        {title ? <strong style={{ display: 'block', marginBottom: 2 }}>{title}</strong> : null}
        {children}
      </div>
    </div>
  );
}

interface StateProps {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
}

export function EmptyState({ title, description, action, icon }: StateProps) {
  return (
    <div className="nc-state">
      {icon}
      <h3>{title}</h3>
      {description ? <p>{description}</p> : null}
      {action}
    </div>
  );
}

export function ErrorState({ title, description, onRetry, retryLabel = 'Try again' }: StateProps & { onRetry?: () => void; retryLabel?: string }) {
  return (
    <div className="nc-state" role="alert">
      <h3>{title}</h3>
      {description ? <p>{description}</p> : null}
      {onRetry ? (
        <Button variant="primary" size="small" onClick={onRetry}>
          {retryLabel}
        </Button>
      ) : null}
    </div>
  );
}

export function PermissionDenied({ description }: { description?: string }) {
  return (
    <div className="nc-state" role="alert">
      <h3>You do not have access</h3>
      <p>{description ?? 'This action needs a permission your role does not have. Ask a Super Admin if you need it.'}</p>
    </div>
  );
}

export type ToastTone = 'default' | 'error' | 'success';

interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
  action?: { label: string; onClick: () => void };
}

interface ToastApi {
  toast: (message: string, options?: { tone?: ToastTone; action?: ToastItem['action'] }) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

/** Queue, not a single slot: errors persist until dismissed. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const remove = useCallback((id: number) => {
    setItems((current) => current.filter((item) => item.id !== id));
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
  }, []);

  const toast = useCallback<ToastApi['toast']>(
    (message, options = {}) => {
      const id = nextId.current++;
      const tone = options.tone ?? 'default';
      setItems((current) => [...current, { id, message, tone, action: options.action }]);
      if (tone !== 'error') {
        timers.current.set(
          id,
          setTimeout(() => remove(id), 4000),
        );
      }
    },
    [remove],
  );

  useEffect(
    () => () => {
      timers.current.forEach((timer) => clearTimeout(timer));
    },
    [],
  );

  const api = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="nc-toast-region" role="region" aria-label="Notifications" aria-live="polite">
        {items.map((item) => (
          <div key={item.id} className={cx('nc-toast', item.tone === 'error' && 'nc-toast--error')}>
            <span>{item.message}</span>
            {item.action ? (
              <button
                type="button"
                className="nc-toast__close"
                style={{ fontWeight: 800 }}
                onClick={() => {
                  item.action?.onClick();
                  remove(item.id);
                }}
              >
                {item.action.label}
              </button>
            ) : null}
            <button
              type="button"
              className="nc-toast__close"
              aria-label="Dismiss notification"
              onClick={() => remove(item.id)}
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside <ToastProvider>');
  return context;
}

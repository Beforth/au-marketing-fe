import React, { useEffect, useRef } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

interface ToastProps {
  message: string;
  type: ToastType;
  onClose: () => void;
  /** milliseconds; errors stay longer by default so they can be read */
  duration?: number;
}

const LOOK = {
  success: { title: 'Done', Icon: CheckCircle2, bar: 'bg-bf-success', chip: 'bg-bf-success/10 text-bf-success' },
  error: { title: 'Please check', Icon: AlertCircle, bar: 'bg-bf-destructive', chip: 'bg-bf-destructive/10 text-bf-destructive' },
  info: { title: 'Note', Icon: Info, bar: 'bg-bf-info', chip: 'bg-bf-info/10 text-bf-info' },
} as const;

export const Toast: React.FC<ToastProps> = ({ message, type, onClose, duration }) => {
  const total = duration ?? (type === 'error' ? 6000 : 4000);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const left = useRef(total);
  const startedAt = useRef(0);

  const start = () => {
    startedAt.current = Date.now();
    timer.current = setTimeout(() => closeRef.current(), left.current);
  };
  const pause = () => {
    clearTimeout(timer.current);
    left.current -= Date.now() - startedAt.current; // hovering keeps it open; the time left carries on after
  };

  useEffect(() => {
    left.current = total;
    start();
    return () => clearTimeout(timer.current);
  }, [message, type, total]);

  const { title, Icon, bar, chip } = LOOK[type];

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      onMouseEnter={pause}
      onMouseLeave={start}
      className="group fixed right-6 bottom-6 z-[130] w-[min(20rem,calc(100vw-3rem))] overflow-hidden rounded-bf-lg border border-bf-border bg-white shadow-bf-md [animation:toast-in_.22s_ease-out]"
    >
      <div className="flex items-start gap-3 py-3 pl-3.5 pr-2.5">
        <span className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full ${chip}`}>
          <Icon size={16} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold leading-5 text-slate-900">{title}</p>
          <p className="text-[13px] leading-5 text-slate-600">{message}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="grid size-6 shrink-0 place-items-center rounded-bf-sm text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
        >
          <X size={14} />
        </button>
      </div>
      {/* time left: shrinks while the message is showing, stops while you hover */}
      <div className="h-0.5 w-full bg-slate-100">
        <div
          key={`${message}-${type}`}
          className={`h-full origin-left group-hover:[animation-play-state:paused] ${bar}`}
          style={{ animation: `toast-progress ${total}ms linear forwards` }}
        />
      </div>
    </div>
  );
};

/**
 * Confirmation dialog modal – replaces window.confirm with a consistent UI.
 */
import React, { useState } from 'react';
import { HelpCircle, Trash2 } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from '../befui/button';

export interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  message: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary' | 'default';
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'default',
}) => {
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const danger = variant === 'danger';
  const Icon = danger ? Trash2 : HelpCircle;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      contentClassName="max-w-sm"
      footer={
        <>
          <Button variant="outline" size="sm" className="flex-1" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={danger ? 'destructive' : 'primary'} size="sm" className="flex-1" onClick={handleConfirm} loading={loading}>
            {loading ? 'Please wait…' : confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="relative grid size-12 place-items-center motion-safe:animate-bf-pop">
          <span aria-hidden className={`absolute inset-0 rounded-full motion-safe:animate-ping [animation-iteration-count:2] ${danger ? 'bg-rose-200' : 'bg-blue-200'}`} />
          <span className={`relative grid size-12 place-items-center rounded-full ${danger ? 'bg-rose-100 text-rose-600' : 'bg-blue-100 text-blue-600'}`}>
            <Icon size={22} />
          </span>
        </span>
        <div className="text-sm text-slate-600 whitespace-pre-line">{message}</div>
      </div>
    </Modal>
  );
};

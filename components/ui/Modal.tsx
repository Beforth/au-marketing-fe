
import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { openPresencePopup } from '../../lib/presence-label-store';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  /** Optional class for the inner content box (e.g. max-w-4xl for wider modals) */
  contentClassName?: string;
  /** Line under the title; also gives the box a larger header with a rule below it */
  description?: string;
  /** Replaces the default padding and scrolling of the body (for a body with its own panes) */
  bodyClassName?: string;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, footer, contentClassName, description, bodyClassName }) => {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  // Who's Online shows "Creating a contact" while an "Add contact" popup is open.
  useEffect(() => (isOpen ? openPresencePopup(title) : undefined), [isOpen, title]);

  return (
    <DialogPrimitive.Root open={isOpen} modal={false}>
      <DialogPrimitive.Portal forceMount>
        <AnimatePresence>
          {isOpen && (
          // Layers: popup 120, toast 130, dropdowns, calendars and tooltips 99999, so they open above a popup.
          <motion.div
            key="modal"
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 isolate"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
          >
            <motion.div
              className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
              onClick={onClose}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
            />
            {/* Not modal and never dismissed from outside: this app's own dropdowns and date pickers are drawn outside the box. */}
            <DialogPrimitive.Content
              asChild
              forceMount
              aria-describedby={undefined}
              onInteractOutside={(e) => e.preventDefault()}
              onEscapeKeyDown={(e) => e.preventDefault()}
            >
            <motion.div
              className={`relative w-full bg-card rounded-xl shadow-xl border border-border overflow-visible ${contentClassName ?? 'max-w-lg'}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
            >
            <div className={description ? 'flex items-start justify-between gap-3 border-b border-border px-6 py-4' : 'px-6 pt-5 flex items-center justify-between gap-3'}>
              <div className="min-w-0">
                <DialogPrimitive.Title asChild>
                  <h3 className={`${description ? 'text-2xl' : 'text-base'} font-semibold tracking-tight text-foreground`}>{title}</h3>
                </DialogPrimitive.Title>
                {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
              </div>
              <button type="button" onClick={onClose} aria-label="Close" className="grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">
                <X size={16} />
              </button>
            </div>
            <div className={bodyClassName ?? 'px-6 py-4 max-h-[70vh] overflow-y-auto'}>
              {children}
            </div>
            {footer && (
              <div className="flex justify-end gap-2 px-6 pb-6">
                {footer}
              </div>
            )}
          </motion.div>
            </DialogPrimitive.Content>
        </motion.div>
          )}
        </AnimatePresence>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};

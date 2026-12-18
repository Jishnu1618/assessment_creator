'use client';

import React from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { X } from 'lucide-react';
import { cn } from '@/lib/format';

interface AppDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  maxWidthClassName?: string;
  hideCloseButton?: boolean;
  dismissible?: boolean;
  children: React.ReactNode;
}

export function AppDialog({
  open,
  onOpenChange,
  title,
  description,
  icon,
  maxWidthClassName = 'max-w-md',
  hideCloseButton = false,
  dismissible = true,
  children,
}: AppDialogProps) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!dismissible && !nextOpen) return;
        onOpenChange(nextOpen);
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="ui-backdrop fixed inset-0 z-[100] bg-black/45 dark:bg-black/65 backdrop-blur-xs" />
        <Dialog.Viewport className="fixed inset-0 z-[101] flex items-end sm:items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <Dialog.Popup
            className={cn(
              'ui-modal relative w-full rounded-2xl sm:rounded-3xl bg-[var(--surface-card)] border border-[var(--border-subtle)] p-5 sm:p-6 shadow-[var(--shadow-modal)] outline-none my-auto',
              'pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:pb-6',
              maxWidthClassName
            )}
          >
            {(title || !hideCloseButton) && (
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3 min-w-0">
                  {icon && <div className="shrink-0">{icon}</div>}
                  <div className="min-w-0">
                    {title && (
                      <Dialog.Title className="heading-display text-[17px] font-bold text-[var(--color-primary)] truncate">
                        {title}
                      </Dialog.Title>
                    )}
                    {description && (
                      <Dialog.Description className="text-[13px] text-[var(--color-muted)] mt-0.5 leading-snug">
                        {description}
                      </Dialog.Description>
                    )}
                  </div>
                </div>
                {!hideCloseButton && (
                  <Dialog.Close
                    aria-label="Close dialog"
                    className="btn-press p-1.5 rounded-xl text-[var(--color-muted)] hover:text-[var(--color-primary)] hover:bg-[var(--color-surface)] cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </Dialog.Close>
                )}
              </div>
            )}
            {children}
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

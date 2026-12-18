'use client';

import React, { useState, useEffect } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { MotionConfig } from 'motion/react';
import { Toaster } from 'sonner';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { useStore } from '@/store/useStore';
import { useAuthStore } from '@/store/useAuthStore';
import { AppTooltipProvider } from '@/components/ui/AppTooltip';

export default function ClientShell({ children }: { children: React.ReactNode }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light');
  const { fetchAssignments, fetchGroups, fetchLibraryItems } = useStore();
  const { theme, fontScale } = useAuthStore();

  useEffect(() => {
    fetchAssignments();
    fetchGroups();
    fetchLibraryItems();
  }, [fetchAssignments, fetchGroups, fetchLibraryItems]);

  useEffect(() => {
    const applyTheme = () => {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const isDark = theme === 'dark' || (theme === 'system' && prefersDark);
      document.documentElement.classList.toggle('dark', isDark);
      setResolvedTheme(isDark ? 'dark' : 'light');

      // Keep browser theme-color meta tag synced with explicit app theme choice
      const meta = document.querySelector('meta[name="theme-color"]:not([media])') as HTMLMetaElement | null;
      const targetColor = isDark ? '#09090B' : '#FAFAFA';
      if (meta) {
        meta.content = targetColor;
      }
    };

    applyTheme();

    if (theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', applyTheme);
      return () => mq.removeEventListener('change', applyTheme);
    }
  }, [theme]);

  useEffect(() => {
    const sizeMap = {
      compact: '15px',
      default: '16px',
      comfortable: '17px',
    } as const;
    document.documentElement.style.fontSize = sizeMap[fontScale] || '16px';
  }, [fontScale]);

  return (
    <MotionConfig reducedMotion="user">
      <AppTooltipProvider>
        <div className="relative flex h-dvh w-full overflow-hidden print:block print:h-auto print:overflow-visible">
          {/* Subtle static ambient backdrop (GPU-friendly, zero looping oscillations) */}
          <div className="fixed inset-0 z-[-1] pointer-events-none print:hidden" aria-hidden="true">
            <div
              className="absolute -top-32 right-[-6%] w-[520px] h-[520px] rounded-full opacity-45 dark:opacity-20 blur-[120px]"
              style={{
                background: 'radial-gradient(circle, rgba(255,121,80,0.22) 0%, transparent 70%)',
              }}
            />
            <div
              className="absolute -bottom-40 left-[-8%] w-[560px] h-[560px] rounded-full opacity-40 dark:opacity-15 blur-[130px]"
              style={{
                background: 'radial-gradient(circle, rgba(16,185,129,0.16) 0%, transparent 70%)',
              }}
            />
          </div>

          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-[276px] shrink-0 h-dvh bg-[var(--surface-elevated)] glass-chrome backdrop-blur-xl border-r border-[var(--border-subtle)] z-30 print:hidden">
            <Sidebar />
          </aside>

          {/* Mobile Accessible Drawer */}
          <Dialog.Root open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <Dialog.Portal>
              <Dialog.Backdrop className="ui-backdrop fixed inset-0 z-50 bg-black/45 backdrop-blur-xs lg:hidden print:hidden" />
              <Dialog.Viewport className="fixed inset-0 z-50 flex lg:hidden print:hidden">
                <Dialog.Popup
                  aria-label="Navigation menu"
                  className="ui-drawer relative w-[284px] max-w-[85vw] h-full bg-[var(--surface-card)] border-r border-[var(--border-subtle)] shadow-[var(--shadow-modal)] outline-none"
                >
                  <Sidebar isMobile={true} onClose={() => setIsMobileMenuOpen(false)} />
                </Dialog.Popup>
              </Dialog.Viewport>
            </Dialog.Portal>
          </Dialog.Root>

          {/* Right Application Shell */}
          <div className="flex-1 flex flex-col min-w-0 h-dvh overflow-hidden print:block print:h-auto print:overflow-visible">
            <div className="shrink-0 bg-[var(--surface-elevated)] glass-chrome backdrop-blur-xl border-b border-[var(--border-subtle)] pt-[env(safe-area-inset-top,0px)] print:hidden z-20">
              <div className="h-[58px]">
                <Header onMenuOpen={() => setIsMobileMenuOpen(true)} />
              </div>
            </div>

            <main className="flex-1 min-w-0 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-6 lg:px-8 py-6 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] print:p-0 print:overflow-visible print:block print:h-auto print:bg-white">
              {children}
            </main>
          </div>
        </div>

        <Toaster
          theme={resolvedTheme}
          position="bottom-right"
          richColors
          closeButton
          toastOptions={{
            className: 'font-sans',
          }}
        />
      </AppTooltipProvider>
    </MotionConfig>
  );
}

'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useStore } from '@/store/useStore';
import { useAuthStore } from '@/store/useAuthStore';
import {
  Sparkles,
  Settings,
  X,
  ChevronRight,
  LogOut,
  Check,
  LayoutGrid,
  BookOpen,
  FolderKanban,
  Users,
  Plus,
} from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { toast } from 'sonner';
import { cn } from '@/lib/format';
import { AppDialog } from '@/components/ui/AppDialog';

const SparklesIcon = ({ className }: { className?: string }) => (
  <svg width="16" height="16" viewBox="0 0 18 18" fill="none" className={className} aria-hidden="true">
    <path d="M9 0L10.909 6.091L17 8L10.909 9.909L9 16L7.091 9.909L1 8L7.091 6.091L9 0Z" fill="currentColor" />
  </svg>
);

function SchoolModal({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { currentSchool, availableSchools, switchSchool, signOutFromSchool } = useAuthStore();
  const router = useRouter();

  const handleSwitch = (schoolId: string, name: string) => {
    switchSchool(schoolId);
    toast.success(`Switched workspace to ${name}`);
    onOpenChange(false);
  };

  const handleManageSchools = () => {
    onOpenChange(false);
    router.push('/settings?tab=school');
  };

  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChange}
      title="School Workspace"
      description="Exam headers and PDFs automatically use the active school."
      maxWidthClassName="max-w-sm"
    >
      <div className="space-y-2 mb-4 max-h-[260px] overflow-y-auto overscroll-contain pr-0.5">
        {availableSchools.map((school) => {
          const id = school.id || school._id || '';
          const isActive = currentSchool?.id === id || currentSchool?._id === id;
          return (
            <button
              key={id}
              onClick={() => handleSwitch(id, school.name)}
              className={cn(
                'btn-press w-full flex items-center gap-3 p-3 rounded-2xl border text-left cursor-pointer',
                isActive
                  ? 'border-[var(--accent)]/60 bg-[var(--accent-soft)]'
                  : 'border-[var(--border-subtle)] bg-[var(--color-surface)]/50 hover:bg-[var(--color-surface)]'
              )}
            >
              <div className="w-10 h-10 rounded-xl overflow-hidden bg-white border border-[var(--border-subtle)] shrink-0 flex items-center justify-center p-1">
                <img
                  src={school.logo || '/school-crest-dps.jpg'}
                  alt={school.name}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-[14px] font-bold font-display text-[var(--color-primary)] truncate">
                    {school.name}
                  </p>
                  {school.board && (
                    <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
                      {school.board}
                    </span>
                  )}
                </div>
                <p className="text-[12px] text-[var(--color-muted)] truncate">{school.city}</p>
              </div>
              {isActive && <Check className="w-4 h-4 text-[var(--accent)] shrink-0" />}
            </button>
          );
        })}
      </div>

      <div className="border-t border-[var(--border-subtle)] pt-3 space-y-2">
        <button
          onClick={handleManageSchools}
          className="btn-press w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-[var(--accent)]/30 text-[var(--accent)] bg-[var(--accent-soft)] hover:brightness-95 cursor-pointer text-[13px] font-semibold"
        >
          <Plus className="w-4 h-4" />
          <span>Add or Manage Schools</span>
        </button>

        {currentSchool && (
          <button
            onClick={() => {
              signOutFromSchool();
              toast('Signed out from school workspace');
              onOpenChange(false);
            }}
            className="btn-press w-full flex items-center justify-center gap-2 py-2 rounded-xl text-[var(--color-danger)] hover:bg-red-500/10 cursor-pointer text-[13px] font-semibold"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out from school</span>
          </button>
        )}
      </div>
    </AppDialog>
  );
}

export default function Sidebar({
  isMobile = false,
  onClose = () => {},
}: {
  isMobile?: boolean;
  onClose?: () => void;
}) {
  const { setActiveTab, assignments, groups, libraryItems, resetForm } = useStore();
  const { currentSchool } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const [showSchoolModal, setShowSchoolModal] = useState(false);

  const navItems = [
    { id: 'Assignments', label: 'Assignments', href: '/', icon: LayoutGrid, badge: assignments.length },
    { id: 'My Groups', label: 'My Groups', href: '/groups', icon: Users, badge: groups.length },
    { id: "AI Teacher's Toolkit", label: 'AI Toolkit', href: '/toolkit', icon: BookOpen, badge: null },
    { id: 'My Library', label: 'My Library', href: '/library', icon: FolderKanban, badge: libraryItems.length },
  ];

  const isNavActive = (href: string) => {
    if (href === '/') return pathname === '/' || pathname === '/create' || pathname === '/output';
    return pathname.startsWith(href);
  };

  const handleCreateClick = () => {
    resetForm();
    router.push('/create');
    if (isMobile) onClose();
  };

  const handleNavigate = (tabId: string, href: string) => {
    setActiveTab(tabId);
    router.push(href);
    if (isMobile) onClose();
  };

  return (
    <>
      <SchoolModal open={showSchoolModal} onOpenChange={setShowSchoolModal} />

      <div className="flex flex-col h-full px-4 py-5 select-none relative w-full pt-[calc(1.25rem+env(safe-area-inset-top,0px))] lg:pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] lg:pb-5">
        {/* Mobile close button */}
        {isMobile && (
          <button
            onClick={onClose}
            className="btn-press absolute top-[calc(1.1rem+env(safe-area-inset-top,0px))] right-4 p-2 rounded-xl text-[var(--color-muted)] hover:text-[var(--color-primary)] hover:bg-[var(--color-surface)] cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Brand Wordmark */}
        <button
          onClick={() => handleNavigate('Assignments', '/')}
          className="btn-press flex items-center gap-2.5 mb-6 px-1.5 py-1 rounded-xl w-fit cursor-pointer text-left"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#EA580C] to-[#FF7950] flex items-center justify-center shadow-sm text-white shrink-0">
            <Sparkles className="w-4.5 h-4.5" />
          </div>
          <span className="text-[20px] font-extrabold font-display tracking-[-0.03em] text-[var(--color-primary)] leading-none">
            Edu<span className="text-[var(--accent)]">Ai</span>
          </span>
        </button>

        {/* Primary CTA */}
        <button
          id="create-assignment-btn"
          onClick={handleCreateClick}
          className="btn-press w-full h-[44px] rounded-full text-white font-semibold font-display text-[14.5px] flex items-center justify-center gap-2 mb-6 cursor-pointer whitespace-nowrap shadow-[var(--shadow-card)]"
          style={{
            background:
              'linear-gradient(#18181B, #18181B) padding-box, linear-gradient(135deg, #FF7950 0%, #C0350A 100%) border-box',
            border: '2.5px solid transparent',
          }}
        >
          <SparklesIcon className="shrink-0 text-[#FF8F6B]" />
          <span>Create Assignment</span>
        </button>

        {/* Navigation list */}
        <nav className="flex-1 space-y-1 overflow-y-auto overscroll-contain" aria-label="Main navigation">
          <div className="px-2.5 pb-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--color-placeholder)]">
            Workspace
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.href);

            return (
              <button
                key={item.id}
                id={`nav-${item.id.toLowerCase().replace(/\s+/g, '-').replace(/'/g, '')}`}
                onClick={() => handleNavigate(item.id, item.href)}
                className={cn(
                  'btn-press relative w-full h-[40px] flex items-center justify-between px-3 rounded-xl cursor-pointer text-[14px] font-medium',
                  active
                    ? 'text-[var(--color-primary)] font-semibold'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-primary)] hover:bg-[var(--color-surface)]/70'
                )}
              >
                {active && (
                  <motion.span
                    layoutId={isMobile ? 'sidebar-pill-mobile' : 'sidebar-pill-desktop'}
                    transition={{ type: 'spring', duration: 0.28, bounce: 0 }}
                    className="absolute inset-0 rounded-xl bg-[var(--surface-card)] border border-[var(--border-subtle)] shadow-[var(--shadow-xs)]"
                  />
                )}
                <span className="relative z-10 flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={cn(
                      'w-[18px] h-[18px] shrink-0',
                      active ? 'text-[var(--accent)]' : 'text-[var(--color-muted)]'
                    )}
                  />
                  <span className="truncate">{item.label}</span>
                </span>

                {item.badge !== null && (
                  <span
                    className={cn(
                      'relative z-10 tabular-nums px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0',
                      active
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'bg-[var(--color-surface)] text-[var(--color-muted)]'
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="mt-auto pt-4 border-t border-[var(--border-subtle)] space-y-2 w-full">
          <button
            id="nav-settings"
            onClick={() => handleNavigate('Settings', '/settings')}
            className={cn(
              'btn-press relative w-full h-[40px] flex items-center gap-2.5 px-3 rounded-xl cursor-pointer text-[14px] font-medium',
              pathname.startsWith('/settings')
                ? 'bg-[var(--surface-card)] text-[var(--color-primary)] font-semibold border border-[var(--border-subtle)] shadow-[var(--shadow-xs)]'
                : 'text-[var(--color-muted)] hover:text-[var(--color-primary)] hover:bg-[var(--color-surface)]/70'
            )}
          >
            <Settings
              className={cn(
                'w-[18px] h-[18px] shrink-0',
                pathname.startsWith('/settings') ? 'text-[var(--accent)]' : 'text-[var(--color-muted)]'
              )}
            />
            <span>Settings</span>
          </button>

          {/* Active School Card */}
          <button
            id="school-selector-btn"
            onClick={() => setShowSchoolModal(true)}
            className="btn-press w-full flex items-center gap-3 p-2.5 bg-[var(--surface-card)] rounded-2xl border border-[var(--border-subtle)] shadow-[var(--shadow-xs)] hover:border-[var(--border-strong)] cursor-pointer group text-left"
            aria-label="Select school workspace"
          >
            <div className="w-10 h-10 rounded-xl overflow-hidden bg-white shrink-0 flex items-center justify-center border border-[var(--border-subtle)] p-0.5">
              <img
                src={currentSchool?.logo || '/school-crest-dps.jpg'}
                alt={currentSchool?.name ? `${currentSchool.name} emblem` : 'School emblem'}
                className="w-full h-full object-contain rounded-lg"
              />
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-[13.5px] font-bold font-display text-[var(--color-primary)] leading-tight truncate">
                {currentSchool?.name ?? 'Select School'}
              </span>
              <span className="text-[11.5px] text-[var(--color-muted)] leading-tight mt-0.5 truncate">
                {currentSchool?.city ?? 'Tap to choose workspace'}
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--color-placeholder)] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </>
  );
}

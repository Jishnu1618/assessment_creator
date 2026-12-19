'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import NumberFlow from '@number-flow/react';
import { useStore, Assignment } from '@/store/useStore';
import {
  Search,
  Plus,
  Trash2,
  Eye,
  Sparkles,
  CheckCircle2,
  FileText,
  Clock,
  X,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { cn, formatSmartDate, pluralize } from '@/lib/format';
import { AppTooltip } from '@/components/ui/AppTooltip';

type StatusFilter = 'all' | Assignment['status'];

const STATUS_FILTERS: { id: StatusFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'completed', label: 'Completed' },
  { id: 'generating', label: 'Generating' },
  { id: 'pending', label: 'Pending' },
];

export default function FilledState() {
  const { assignments, deleteAssignment, resetForm, setSelectedAssignmentId } = useStore();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const stats = useMemo(() => {
    const total = assignments.length;
    const generating = assignments.filter((a) => a.status === 'generating').length;
    const completed = assignments.filter((a) => a.status === 'completed').length;
    return { total, generating, completed };
  }, [assignments]);

  const filteredAssignments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return assignments.filter((a) => {
      const matchesQuery =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.subject.toLowerCase().includes(q) ||
        a.className.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || a.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [assignments, searchQuery, statusFilter]);

  const handleCreateClick = () => {
    resetForm();
    router.push('/create');
  };

  const handleViewClick = (id: string) => {
    setSelectedAssignmentId(id);
    router.push('/output');
  };

  const handleDeleteClick = (item: Assignment) => {
    deleteAssignment(item.id);
    toast.success(`Removed "${item.title}"`);
  };

  const renderStatusBadge = (item: Assignment) => {
    if (item.status === 'generating') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11.5px] font-semibold bg-amber-500/12 text-amber-600 dark:text-amber-400 border border-amber-500/20 tabular-nums">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
          <span>Generating {item.progress}%</span>
        </span>
      );
    }
    if (item.status === 'completed') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11.5px] font-semibold bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span>Completed</span>
        </span>
      );
    }
    if (item.status === 'failed') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11.5px] font-semibold bg-red-500/12 text-red-600 dark:text-red-400 border border-red-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
          <span>Failed</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11.5px] font-semibold bg-[var(--color-surface)] text-[var(--color-muted)] border border-[var(--border-subtle)]">
        <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-placeholder)]" />
        <span>Pending</span>
      </span>
    );
  };

  return (
    <div className="w-full max-w-[1100px] mx-auto flex flex-col gap-6 pb-16">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mt-2 shrink-0" aria-hidden="true" />
          <div>
            <h1 className="heading-display text-[22px] sm:text-[24px] font-extrabold text-[var(--color-primary)]">
              Teacher Dashboard
            </h1>
            <p className="text-[13.5px] text-[var(--color-muted)] mt-0.5 max-w-[60ch]">
              Manage your AI assessment pipelines and print-ready exam papers.
            </p>
          </div>
        </div>

        <button
          onClick={handleCreateClick}
          className="btn-press inline-flex items-center justify-center gap-2 h-10 px-4 rounded-full bg-[var(--color-primary)] text-[var(--background)] hover:opacity-90 text-[13.5px] font-semibold font-display cursor-pointer shrink-0 shadow-[var(--shadow-xs)]"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>New Assignment</span>
        </button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="hover-lift flex flex-col p-5 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)]">
          <div className="text-[11px] font-bold text-[var(--color-muted)] uppercase tracking-[0.06em]">
            Total Creator Runs
          </div>
          <div className="tabular-nums text-[30px] font-extrabold text-[var(--color-primary)] mt-1.5 font-display tracking-tight leading-none">
            <NumberFlow value={stats.total} />
          </div>
          <div className="text-[12.5px] text-[var(--color-muted)] mt-2.5 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-[var(--color-placeholder)] shrink-0" />
            <span>{pluralize(stats.total, 'assignment')} deployed</span>
          </div>
        </div>

        <div className="hover-lift flex flex-col p-5 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)]">
          <div className="text-[11px] font-bold text-[var(--color-muted)] uppercase tracking-[0.06em]">
            Active Agent Cycles
          </div>
          <div className="tabular-nums text-[30px] font-extrabold text-[var(--color-primary)] mt-1.5 font-display tracking-tight leading-none">
            <NumberFlow value={stats.generating} />
          </div>
          <div className="text-[12.5px] text-[var(--color-muted)] mt-2.5 flex items-center gap-1.5">
            <Sparkles
              className={cn(
                'w-3.5 h-3.5 shrink-0',
                stats.generating > 0 ? 'text-amber-500 animate-pulse' : 'text-[var(--color-placeholder)]'
              )}
            />
            <span>{stats.generating > 0 ? 'Pipelines executing' : 'All pipelines idle'}</span>
          </div>
        </div>

        <div className="hover-lift flex flex-col p-5 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)]">
          <div className="text-[11px] font-bold text-[var(--color-muted)] uppercase tracking-[0.06em]">
            Completed Papers
          </div>
          <div className="tabular-nums text-[30px] font-extrabold text-[var(--color-primary)] mt-1.5 font-display tracking-tight leading-none">
            <NumberFlow value={stats.completed} />
          </div>
          <div className="text-[12.5px] text-[var(--color-muted)] mt-2.5 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>Ready for print &amp; export</span>
          </div>
        </div>
      </div>

      {/* Main Assignments Container */}
      <div className="bg-[var(--surface-card)] border border-[var(--border-subtle)] rounded-3xl p-4 sm:p-6 shadow-[var(--shadow-card)] w-full">
        {/* Filter Pills + Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
          <div
            role="tablist"
            aria-label="Filter assignments by status"
            className="inline-flex items-center gap-1 p-1 rounded-full bg-[var(--color-surface)] border border-[var(--border-subtle)] w-fit overflow-x-auto max-w-full"
          >
            {STATUS_FILTERS.map((filter) => {
              const active = statusFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(filter.id)}
                  className={cn(
                    'btn-press relative px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold cursor-pointer whitespace-nowrap',
                    active
                      ? 'text-[var(--color-primary)]'
                      : 'text-[var(--color-muted)] hover:text-[var(--color-primary)]'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="dashboard-filter-pill"
                      transition={{ type: 'spring', duration: 0.26, bounce: 0 }}
                      className="absolute inset-0 rounded-full bg-[var(--surface-card)] shadow-[var(--shadow-xs)] border border-[var(--border-subtle)]"
                    />
                  )}
                  <span className="relative z-10">{filter.label}</span>
                </button>
              );
            })}
          </div>

          <div className="relative flex items-center w-full md:w-72">
            <Search className="w-4 h-4 text-[var(--color-placeholder)] absolute left-3.5 pointer-events-none" />
            <input
              id="dashboard-assignment-search"
              name="assignmentSearch"
              aria-label="Search assignments"
              type="text"
              placeholder="Search title, subject, class..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-9 pr-8 rounded-full border border-[var(--border-subtle)] bg-[var(--background)] text-[13.5px] text-[var(--color-primary)] placeholder:text-[var(--color-placeholder)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="btn-press absolute right-2.5 p-1 rounded-full text-[var(--color-muted)] hover:text-[var(--color-primary)] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        {filteredAssignments.length === 0 ? (
          <div className="min-h-[220px] rounded-2xl border border-dashed border-[var(--border-subtle)] flex flex-col items-center justify-center p-6 text-center">
            <Search className="w-8 h-8 text-[var(--color-placeholder)] mb-2.5 stroke-[1.5]" />
            <p className="text-[14.5px] font-semibold text-[var(--color-primary)]">No matching assignments</p>
            <p className="text-[13px] text-[var(--color-muted)] mt-1">
              Try clearing your filters or create a new assignment.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block w-full overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--color-muted)]">
                    <th className="py-3 px-4">Assignment</th>
                    <th className="py-3 px-4">Assigned / Due</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  <AnimatePresence mode="popLayout" initial={false}>
                    {filteredAssignments.map((item) => {
                      const canView = item.status !== 'generating';
                      return (
                        <motion.tr
                          key={item.id}
                          layout
                          exit={{ opacity: 0, scale: 0.98 }}
                          transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                          className="group hover:bg-[var(--color-surface)]/50 transition-colors duration-150"
                        >
                          <td className="py-4 px-4 max-w-[360px]">
                            <div className="flex flex-col min-w-0">
                              <button
                                onClick={() => canView && handleViewClick(item.id)}
                                disabled={!canView}
                                className={cn(
                                  'text-left text-[15px] font-bold font-display truncate',
                                  canView
                                    ? 'text-[var(--color-primary)] hover:text-[var(--accent)] cursor-pointer'
                                    : 'text-[var(--color-placeholder)] cursor-not-allowed'
                                )}
                              >
                                {item.title}
                              </button>
                              <span className="text-[12.5px] text-[var(--color-muted)] mt-0.5 truncate">
                                {item.subject} · {item.className}
                              </span>
                            </div>
                          </td>

                          <td className="py-4 px-4 text-[13px] text-[var(--color-muted)] tabular-nums">
                            <div className="flex flex-col gap-0.5">
                              <span className="inline-flex items-center gap-1.5 text-[var(--color-primary)] font-medium">
                                <Clock className="w-3.5 h-3.5 text-[var(--color-placeholder)] shrink-0" />
                                <span>{formatSmartDate(item.assignedDate)}</span>
                              </span>
                              <span className="text-[12px] text-[var(--color-muted)] pl-5">
                                Due {item.dueDate}
                              </span>
                            </div>
                          </td>

                          <td className="py-4 px-4">{renderStatusBadge(item)}</td>

                          <td className="py-4 px-4 text-right">
                            <div className="inline-flex items-center justify-end gap-1">
                              <AppTooltip content="View paper">
                                <button
                                  onClick={() => handleViewClick(item.id)}
                                  disabled={!canView}
                                  aria-label={`View ${item.title}`}
                                  className="btn-press p-2 rounded-xl text-[var(--color-muted)] hover:text-[var(--color-primary)] hover:bg-[var(--color-surface)] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                              </AppTooltip>
                              <AppTooltip content="Delete assignment">
                                <button
                                  onClick={() => handleDeleteClick(item)}
                                  aria-label={`Delete ${item.title}`}
                                  className="btn-press p-2 rounded-xl text-[var(--color-muted)] hover:text-[var(--color-danger)] hover:bg-red-500/10 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </AppTooltip>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden space-y-3">
              <AnimatePresence mode="popLayout" initial={false}>
                {filteredAssignments.map((item) => {
                  const canView = item.status !== 'generating';
                  return (
                    <motion.div
                      key={item.id}
                      layout
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--background)] p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <button
                            onClick={() => canView && handleViewClick(item.id)}
                            disabled={!canView}
                            className="text-left text-[15px] font-bold font-display text-[var(--color-primary)] line-clamp-2"
                          >
                            {item.title}
                          </button>
                          <p className="text-[12.5px] text-[var(--color-muted)] mt-0.5 truncate">
                            {item.subject} · {item.className}
                          </p>
                        </div>
                        {renderStatusBadge(item)}
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)]">
                        <span className="text-[12px] text-[var(--color-muted)] tabular-nums">
                          Due {item.dueDate}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleViewClick(item.id)}
                            disabled={!canView}
                            className="btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--color-surface)] text-[12.5px] font-semibold text-[var(--color-primary)] disabled:opacity-40 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Open</span>
                          </button>
                          <button
                            onClick={() => handleDeleteClick(item)}
                            aria-label={`Delete ${item.title}`}
                            className="btn-press p-2 rounded-lg text-[var(--color-muted)] hover:text-[var(--color-danger)] hover:bg-red-500/10 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

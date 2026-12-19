'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Library, Search, BookOpen, FileText, Video, Link2, Plus, X } from 'lucide-react';
import { useStore, LibraryItem } from '@/store/useStore';
import { toast } from 'sonner';
import { AppDialog } from '@/components/ui/AppDialog';
import { AppSelect } from '@/components/ui/AppSelect';
import { cn, formatSmartDate, pluralize } from '@/lib/format';

const typeIcons: Record<LibraryItem['type'], React.ElementType> = {
  document: FileText,
  video: Video,
  link: Link2,
  assignment: BookOpen,
};

const typeColors: Record<LibraryItem['type'], string> = {
  document: '#FF7950',
  video: '#6C63FF',
  link: '#00C896',
  assignment: '#FF5B8D',
};

const typeLabels: Record<LibraryItem['type'], string> = {
  document: 'Document',
  video: 'Video',
  link: 'Link',
  assignment: 'Assignment',
};

const TYPE_OPTIONS = [
  { value: 'document', label: 'Document' },
  { value: 'video', label: 'Video' },
  { value: 'link', label: 'Link' },
  { value: 'assignment', label: 'Assignment' },
];

const SUBJECT_OPTIONS = ['Science', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'English'].map(
  (s) => ({ value: s, label: s })
);

export default function LibraryPage() {
  const { libraryItems: items, fetchLibraryItems, addLibraryItem, deleteLibraryItem } = useStore();
  const [search, setSearch] = useState('');
  const [activeType, setActiveType] = useState<LibraryItem['type'] | 'all'>('all');
  const [showUpload, setShowUpload] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('Science');
  const [newType, setNewType] = useState<LibraryItem['type']>('document');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchLibraryItems();
  }, [fetchLibraryItems]);

  const filtered = items.filter((item) => {
    const matchSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.subject.toLowerCase().includes(search.toLowerCase());
    const matchType = activeType === 'all' || item.type === activeType;
    return matchSearch && matchType;
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setSubmitting(true);
    try {
      await addLibraryItem({
        title: newTitle.trim(),
        type: newType,
        subject: newSubject,
      });
      toast.success(`Added "${newTitle.trim()}" to library`);
      setNewTitle('');
      setShowUpload(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (item: LibraryItem) => {
    await deleteLibraryItem(item.id);
    toast.success(`Removed "${item.title}"`);
  };

  return (
    <>
      <AppDialog
        open={showUpload}
        onOpenChange={setShowUpload}
        title="Add to Library"
        description="Save a teaching resource for quick reference."
        maxWidthClassName="max-w-sm"
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label htmlFor="library-title" className="text-[11.5px] font-bold text-[var(--color-muted)] uppercase tracking-wider">
              Title *
            </label>
            <input
              id="library-title"
              name="libraryTitle"
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Resource title..."
              className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--background)] text-[14px] text-[var(--color-primary)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
              required
            />
          </div>

          <div>
            <label className="text-[11.5px] font-bold text-[var(--color-muted)] uppercase tracking-wider block mb-1.5">
              Type
            </label>
            <AppSelect
              value={newType}
              onValueChange={(v) => setNewType(v as LibraryItem['type'])}
              options={TYPE_OPTIONS}
              ariaLabel="Select resource type"
            />
          </div>

          <div>
            <label className="text-[11.5px] font-bold text-[var(--color-muted)] uppercase tracking-wider block mb-1.5">
              Subject
            </label>
            <AppSelect
              value={newSubject}
              onValueChange={setNewSubject}
              options={SUBJECT_OPTIONS}
              ariaLabel="Select subject"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !newTitle.trim()}
            className="btn-press w-full py-2.5 rounded-xl text-white font-semibold font-display text-[14px] cursor-pointer disabled:opacity-50"
            style={{ background: 'linear-gradient(180deg, #FF7950 0%, #C0350A 100%)' }}
          >
            {submitting ? 'Saving...' : 'Add to Library'}
          </button>
        </form>
      </AppDialog>

      <div className="max-w-4xl mx-auto pb-16">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="heading-display text-[24px] font-extrabold text-[var(--color-primary)]">
              My Library
            </h1>
            <p className="text-[14px] text-[var(--color-muted)] mt-1 tabular-nums">
              {pluralize(items.length, 'resource')} saved · Your teaching materials collection.
            </p>
          </div>
          <button
            onClick={() => setShowUpload(true)}
            className="btn-press inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-white font-semibold font-display text-[14px] cursor-pointer shadow-sm w-fit"
            style={{ background: 'linear-gradient(180deg, #FF7950 0%, #C0350A 100%)' }}
          >
            <Plus className="w-4 h-4" />
            <span>Add Resource</span>
          </button>
        </div>

        {/* Filters + Search */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-5">
          <div className="relative sm:w-56">
            <Search className="w-3.5 h-3.5 text-[var(--color-placeholder)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="library-search"
              name="librarySearch"
              aria-label="Search library"
              type="text"
              placeholder="Search library..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-10 pl-9 pr-8 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[13.5px] text-[var(--color-primary)] placeholder:text-[var(--color-placeholder)] outline-none focus:border-[var(--accent)]"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="btn-press absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--color-muted)] hover:text-[var(--color-primary)] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div
            role="tablist"
            aria-label="Filter library resources"
            className="inline-flex items-center gap-1 p-1 rounded-full bg-[var(--color-surface)] border border-[var(--border-subtle)] overflow-x-auto max-w-full"
          >
            {(['all', 'document', 'video', 'link', 'assignment'] as const).map((type) => {
              const active = activeType === type;
              return (
                <button
                  key={type}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveType(type)}
                  className={cn(
                    'btn-press relative px-3 py-1 rounded-full text-[12.5px] font-semibold cursor-pointer whitespace-nowrap',
                    active
                      ? 'text-[var(--color-primary)]'
                      : 'text-[var(--color-muted)] hover:text-[var(--color-primary)]'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="library-filter-pill"
                      transition={{ type: 'spring', duration: 0.25, bounce: 0 }}
                      className="absolute inset-0 rounded-full bg-[var(--surface-card)] shadow-[var(--shadow-xs)] border border-[var(--border-subtle)]"
                    />
                  )}
                  <span className="relative z-10">{type === 'all' ? 'All' : `${typeLabels[type]}s`}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* List */}
        <div className="space-y-2.5">
          <AnimatePresence mode="popLayout" initial={false}>
            {filtered.map((item) => {
              const Icon = typeIcons[item.type] || FileText;
              const color = typeColors[item.type] || '#FF7950';
              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                  className="bg-[var(--surface-card)] border border-[var(--border-subtle)] rounded-2xl px-4 py-3.5 flex items-center gap-4 shadow-[var(--shadow-xs)] hover:border-[var(--border-strong)] transition-colors duration-150 group"
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: `${color}1A` }}
                  >
                    <Icon className="w-4.5 h-4.5" style={{ color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[14.5px] font-semibold font-display text-[var(--color-primary)] truncate">
                      {item.title}
                    </p>
                    <p className="text-[12.5px] text-[var(--color-muted)] mt-0.5 truncate">
                      {item.subject}
                      {item.createdAt ? ` · ${formatSmartDate(item.createdAt)}` : ''}
                      {item.size ? ` · ${item.size}` : ''}
                    </p>
                  </div>
                  <span
                    className="text-[11.5px] font-semibold px-2.5 py-1 rounded-lg shrink-0 hidden sm:inline-block"
                    style={{ background: `${color}18`, color }}
                  >
                    {typeLabels[item.type]}
                  </span>
                  <button
                    onClick={() => handleDelete(item)}
                    aria-label={`Remove ${item.title}`}
                    className="btn-press p-2 rounded-xl text-[var(--color-muted)] hover:text-[var(--color-danger)] hover:bg-red-500/10 cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 rounded-3xl border border-dashed border-[var(--border-subtle)] bg-[var(--surface-card)]/50">
            <Library className="w-10 h-10 mx-auto mb-3 text-[var(--color-placeholder)] stroke-[1.5]" />
            <p className="text-[15px] font-semibold text-[var(--color-primary)]">No items found</p>
            <p className="text-[13px] text-[var(--color-muted)] mt-1">
              Try a different search or add a new resource.
            </p>
          </div>
        )}
      </div>
    </>
  );
}

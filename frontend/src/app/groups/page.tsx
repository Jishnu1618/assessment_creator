'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu } from '@base-ui/react/menu';
import { Users, Plus, Search, MoreVertical, Trash2, X } from 'lucide-react';
import { useStore, Group } from '@/store/useStore';
import { toast } from 'sonner';
import { AppDialog } from '@/components/ui/AppDialog';
import { AppSelect } from '@/components/ui/AppSelect';
import { pluralize } from '@/lib/format';

const SUBJECT_OPTIONS = [
  'Science',
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'English',
  'History',
  'Geography',
].map((s) => ({ value: s, label: s }));

const GROUP_COLORS = ['#FF7950', '#6C63FF', '#00C896', '#FF5B8D'];

function CreateGroupDialog({
  open,
  onOpenChange,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (g: Partial<Group>) => Promise<void>;
}) {
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('Science');
  const [students, setStudents] = useState(30);
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    try {
      await onCreate({
        name: name.trim(),
        subject,
        students,
        color: GROUP_COLORS[Math.floor(Math.random() * GROUP_COLORS.length)],
      });
      toast.success(`Created group "${name.trim()}"`);
      setName('');
      setStudents(30);
      onOpenChange(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Create Group"
      description="Organize your class sections and student counts."
      maxWidthClassName="max-w-sm"
    >
      <form onSubmit={handleCreate} className="space-y-4">
        <div>
          <label htmlFor="group-name" className="text-[11.5px] font-bold text-[var(--color-muted)] uppercase tracking-wider">
            Group Name *
          </label>
          <input
            id="group-name"
            name="groupName"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Class 8A - Science"
            className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--background)] text-[14px] text-[var(--color-primary)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
            required
          />
        </div>

        <div>
          <label className="text-[11.5px] font-bold text-[var(--color-muted)] uppercase tracking-wider block mb-1.5">
            Subject
          </label>
          <AppSelect
            value={subject}
            onValueChange={setSubject}
            options={SUBJECT_OPTIONS}
            ariaLabel="Select subject"
          />
        </div>

        <div>
          <label htmlFor="group-students" className="text-[11.5px] font-bold text-[var(--color-muted)] uppercase tracking-wider">
            Number of Students
          </label>
          <input
            id="group-students"
            name="students"
            type="number"
            inputMode="numeric"
            value={students}
            onChange={(e) => setStudents(Math.max(1, Number(e.target.value)))}
            min={1}
            max={200}
            className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--background)] text-[14px] text-[var(--color-primary)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15 tabular-nums"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || !name.trim()}
          className="btn-press w-full py-2.5 rounded-xl text-white font-semibold font-display text-[14px] cursor-pointer disabled:opacity-50"
          style={{ background: 'linear-gradient(180deg, #FF7950 0%, #C0350A 100%)' }}
        >
          {submitting ? 'Creating...' : 'Create Group'}
        </button>
      </form>
    </AppDialog>
  );
}

export default function GroupsPage() {
  const { groups, fetchGroups, addGroup, deleteGroup } = useStore();
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  const filtered = groups.filter(
    (g) =>
      g.name.toLowerCase().includes(search.toLowerCase()) ||
      g.subject.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (group: Group) => {
    await deleteGroup(group.id);
    toast.success(`Deleted "${group.name}"`);
  };

  return (
    <>
      <CreateGroupDialog open={showCreate} onOpenChange={setShowCreate} onCreate={addGroup} />

      <div className="max-w-4xl mx-auto pb-16">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="heading-display text-[24px] font-extrabold text-[var(--color-primary)]">
              My Groups
            </h1>
            <p className="text-[14px] text-[var(--color-muted)] mt-1">
              Manage your class groups and student rosters.
            </p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="btn-press inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-white font-semibold font-display text-[14px] cursor-pointer shadow-sm w-fit"
            style={{ background: 'linear-gradient(180deg, #FF7950 0%, #C0350A 100%)' }}
          >
            <Plus className="w-4 h-4" />
            <span>New Group</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative max-w-sm mb-5">
          <Search className="w-4 h-4 text-[var(--color-placeholder)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="groups-search"
            name="groupsSearch"
            aria-label="Search groups"
            type="text"
            placeholder="Search groups..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-9 pr-8 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[14px] text-[var(--color-primary)] placeholder:text-[var(--color-placeholder)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15 shadow-[var(--shadow-xs)]"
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

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence mode="popLayout" initial={false}>
            {filtered.map((group) => (
              <motion.div
                key={group.id}
                layout
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                className="hover-lift bg-[var(--surface-card)] border border-[var(--border-subtle)] rounded-2xl p-5 shadow-[var(--shadow-card)]"
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{ background: `${group.color || '#FF7950'}20` }}
                    >
                      <Users className="w-5 h-5" style={{ color: group.color || '#FF7950' }} />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-[15.5px] font-bold font-display text-[var(--color-primary)] leading-tight truncate">
                        {group.name}
                      </h2>
                      <p className="text-[12.5px] text-[var(--color-muted)] mt-0.5 truncate">{group.subject}</p>
                    </div>
                  </div>

                  <Menu.Root>
                    <Menu.Trigger
                      aria-label={`Options for ${group.name}`}
                      className="btn-press p-1.5 rounded-xl text-[var(--color-muted)] hover:text-[var(--color-primary)] hover:bg-[var(--color-surface)] cursor-pointer outline-none shrink-0"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </Menu.Trigger>
                    <Menu.Portal>
                      <Menu.Positioner align="end" sideOffset={6} className="z-[110]">
                        <Menu.Popup className="ui-popover w-40 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-1 shadow-[var(--shadow-popover)] outline-none">
                          <Menu.Item
                            onClick={() => handleDelete(group)}
                            className="flex items-center gap-2 px-3 py-2 rounded-xl text-[13px] font-medium text-[var(--color-danger)] data-[highlighted]:bg-red-500/10 cursor-pointer outline-none"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete Group</span>
                          </Menu.Item>
                        </Menu.Popup>
                      </Menu.Positioner>
                    </Menu.Portal>
                  </Menu.Root>
                </div>

                <div className="flex items-center gap-2 text-[13px] text-[var(--color-muted)] tabular-nums">
                  <Users className="w-3.5 h-3.5 shrink-0" />
                  <span>{pluralize(group.students, 'student')}</span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 rounded-3xl border border-dashed border-[var(--border-subtle)] bg-[var(--surface-card)]/50">
            <Users className="w-10 h-10 mx-auto mb-3 text-[var(--color-placeholder)] stroke-[1.5]" />
            <p className="text-[15px] font-semibold text-[var(--color-primary)]">No groups found</p>
            <p className="text-[13px] text-[var(--color-muted)] mt-1">
              Try a different search or create your first class group.
            </p>
          </div>
        )}
      </div>
    </>
  );
}

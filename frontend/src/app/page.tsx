'use client';

import React, { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';
import EmptyState from '@/components/EmptyState';
import FilledState from '@/components/FilledState';

function DashboardSkeleton() {
  return (
    <div className="w-full max-w-[1100px] mx-auto space-y-6 animate-pulse" aria-hidden="true">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-6 w-48 rounded-lg bg-[var(--color-surface)]" />
          <div className="h-4 w-72 rounded-md bg-[var(--color-surface)]" />
        </div>
        <div className="h-10 w-36 rounded-full bg-[var(--color-surface)]" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-28 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 space-y-3"
          >
            <div className="h-3 w-24 rounded bg-[var(--color-surface)]" />
            <div className="h-8 w-14 rounded bg-[var(--color-surface)]" />
            <div className="h-3 w-32 rounded bg-[var(--color-surface)]" />
          </div>
        ))}
      </div>
      <div className="h-72 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 space-y-4">
        <div className="h-10 w-full rounded-xl bg-[var(--color-surface)]" />
        <div className="h-14 w-full rounded-xl bg-[var(--color-surface)]" />
        <div className="h-14 w-full rounded-xl bg-[var(--color-surface)]" />
      </div>
    </div>
  );
}

export default function Home() {
  const { assignments, loading, fetchAssignments } = useStore();
  const [hasFetched, setHasFetched] = useState(false);

  useEffect(() => {
    let active = true;
    fetchAssignments().finally(() => {
      if (active) setHasFetched(true);
    });
    return () => {
      active = false;
    };
  }, [fetchAssignments]);

  if (!hasFetched && loading && assignments.length === 0) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="w-full min-h-[500px]">
      {assignments.length === 0 ? <EmptyState /> : <FilledState />}
    </div>
  );
}

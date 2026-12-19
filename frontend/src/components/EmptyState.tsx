'use client';

import React from 'react';
import { Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store/useStore';

export default function EmptyState() {
  const router = useRouter();
  const { resetForm } = useStore();

  const handleStart = () => {
    resetForm();
    router.push('/create');
  };

  return (
    <div className="w-full flex flex-col items-center justify-center text-center py-10 min-h-[calc(100dvh-140px)]">
      {/* Adaptive Illustration */}
      <div className="w-52 h-52 relative flex items-center justify-center mb-4 select-none" aria-hidden="true">
        <svg viewBox="0 0 240 240" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="120" cy="120" r="96" className="fill-zinc-200/70 dark:fill-zinc-800/50" />
          <circle cx="120" cy="120" r="78" className="fill-zinc-100/90 dark:fill-zinc-900/70" />

          {/* Sparkle accent */}
          <path d="M64 72L66 78L72 80L66 82L64 88L62 82L56 80L62 78L64 72Z" fill="#FF7950" fillOpacity="0.85" />
          <circle cx="184" cy="142" r="4.5" className="fill-zinc-400 dark:fill-zinc-600" />

          {/* Floating mini card */}
          <rect
            x="150"
            y="62"
            width="48"
            height="30"
            rx="7"
            className="fill-white dark:fill-zinc-800 stroke-zinc-200 dark:stroke-zinc-700"
            strokeWidth="1.5"
          />
          <circle cx="161" cy="75" r="4" fill="#FF7950" fillOpacity="0.7" />
          <line x1="170" y1="72" x2="190" y2="72" className="stroke-zinc-200 dark:stroke-zinc-700" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="170" y1="78" x2="184" y2="78" className="stroke-zinc-200 dark:stroke-zinc-700" strokeWidth="2" strokeLinecap="round" />

          {/* Main sheet */}
          <rect
            x="76"
            y="62"
            width="72"
            height="96"
            rx="9"
            className="fill-white dark:fill-zinc-900 stroke-zinc-300 dark:stroke-zinc-700"
            strokeWidth="2"
          />
          <line x1="90" y1="82" x2="114" y2="82" className="stroke-zinc-800 dark:stroke-zinc-200" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="90" y1="98" x2="136" y2="98" className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="90" y1="111" x2="126" y2="111" className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="90" y1="124" x2="136" y2="124" className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="90" y1="137" x2="118" y2="137" className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth="3.5" strokeLinecap="round" />

          {/* Swoosh */}
          <path d="M74 68 C55 58, 52 42, 72 38" className="stroke-zinc-700 dark:stroke-zinc-400" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="72" cy="38" r="3" fill="#FF7950" />

          {/* Magnifying glass */}
          <line x1="148" y1="150" x2="172" y2="176" className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth="11" strokeLinecap="round" />
          <circle
            cx="128"
            cy="128"
            r="34"
            className="fill-white/95 dark:fill-zinc-900/95 stroke-zinc-300 dark:stroke-zinc-600"
            strokeWidth="5"
          />
          <path d="M116 116L140 140" stroke="#FF6B3D" strokeWidth="6.5" strokeLinecap="round" />
          <path d="M140 116L116 140" stroke="#FF6B3D" strokeWidth="6.5" strokeLinecap="round" />
        </svg>
      </div>

      <h1 className="heading-display text-[22px] font-bold text-[var(--color-primary)]">
        No assignments yet
      </h1>

      <p className="max-w-[52ch] text-[14.5px] text-[var(--color-muted)] leading-relaxed mt-2.5 px-4">
        Create your first assignment to build structured question papers, define marking rubrics, and generate answer keys tailored to your syllabus.
      </p>

      <button
        onClick={handleStart}
        className="btn-press mt-7 bg-[var(--color-primary)] text-[var(--background)] hover:opacity-90 font-semibold font-display px-6 rounded-full inline-flex items-center justify-center gap-2 shadow-[var(--shadow-card)] cursor-pointer h-[46px]"
      >
        <Plus className="w-4.5 h-4.5 stroke-[2.5]" />
        <span className="text-[14.5px]">Create Your First Assignment</span>
      </button>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5 px-4">
        <span className="px-3 py-1 rounded-full text-[12px] font-medium bg-[var(--surface-card)] border border-[var(--border-subtle)] text-[var(--color-muted)]">
          Syllabus RAG Grounding
        </span>
        <span className="px-3 py-1 rounded-full text-[12px] font-medium bg-[var(--surface-card)] border border-[var(--border-subtle)] text-[var(--color-muted)]">
          Multilingual Papers
        </span>
        <span className="px-3 py-1 rounded-full text-[12px] font-medium bg-[var(--surface-card)] border border-[var(--border-subtle)] text-[var(--color-muted)]">
          Print &amp; PDF Ready
        </span>
      </div>
    </div>
  );
}

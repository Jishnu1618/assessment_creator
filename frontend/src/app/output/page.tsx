'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useStore } from '@/store/useStore';
import { useAuthStore } from '@/store/useAuthStore';
import {
  Download,
  ArrowLeft,
  Printer,
  FileText,
  Copy,
  Check,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { cn, pluralize } from '@/lib/format';

type PaperViewMode = 'both' | 'questions' | 'answers';

const VIEW_MODES: { id: PaperViewMode; label: string }[] = [
  { id: 'both', label: 'Complete Paper' },
  { id: 'questions', label: 'Questions Only' },
  { id: 'answers', label: 'Answer Key' },
];

export default function OutputView() {
  const router = useRouter();
  const { generatedPaper, selectedAssignmentId, generatingAssignmentId } = useStore();
  const { user } = useAuthStore();
  const [viewMode, setViewMode] = useState<PaperViewMode>('both');
  const [copied, setCopied] = useState(false);
  const assignmentId = selectedAssignmentId || generatingAssignmentId;

  if (!generatedPaper) {
    return (
      <div className="w-full max-w-md mx-auto mt-16 bg-[var(--surface-card)] p-8 rounded-3xl border border-[var(--border-subtle)] text-center shadow-[var(--shadow-card)]">
        <div className="w-12 h-12 rounded-2xl bg-[var(--color-surface)] flex items-center justify-center mx-auto mb-4 text-[var(--color-muted)]">
          <FileText className="w-6 h-6" />
        </div>
        <h1 className="heading-display text-[19px] font-bold text-[var(--color-primary)] mb-2">
          No Assignment Loaded
        </h1>
        <p className="text-[13.5px] text-[var(--color-muted)] mb-6 leading-relaxed">
          Select a completed assignment from your dashboard or generate a new question paper.
        </p>
        <button
          onClick={() => router.push('/')}
          className="btn-press bg-[var(--color-primary)] text-[var(--background)] hover:opacity-90 py-2.5 px-6 rounded-full font-semibold font-display text-[14px] cursor-pointer"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    if (assignmentId) {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const downloadUrl = `${baseUrl}/api/assignments/${assignmentId}/pdf`;
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', `Assignment-${assignmentId}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Downloading PDF...');
    } else {
      window.print();
    }
  };

  const handleCopyPaper = async () => {
    const lines = [
      generatedPaper.schoolName,
      `${generatedPaper.subject} · ${generatedPaper.className}`,
      `Time Allowed: ${generatedPaper.timeAllowed} | Maximum Marks: ${generatedPaper.maxMarks}`,
      '',
      generatedPaper.instructions,
      '',
      'QUESTIONS',
      ...generatedPaper.questions.map((q, i) => `${i + 1}. ${q.text} [${q.marks} Marks]`),
      '',
      'ANSWER KEY',
      ...generatedPaper.answers.map((a, i) => `${i + 1}. ${a.text}`),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      toast.success('Copied question paper to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Unable to copy to clipboard');
    }
  };

  const renderDifficultyBadge = (difficulty: string) => {
    const diff = difficulty.toLowerCase();
    if (diff === 'easy') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Easy
        </span>
      );
    }
    if (diff === 'moderate' || diff === 'medium') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          Moderate
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/20">
        <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
        Challenging
      </span>
    );
  };

  const firstName = user?.name?.split(' ')[0] || 'Educator';

  return (
    <div className="w-full flex flex-col pb-16 max-w-[1000px] mx-auto print:pb-0 print:max-w-full">
      {/* Top Action Banner */}
      <div className="bg-[#18181B] dark:bg-zinc-900 text-white rounded-t-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-b-0 border-zinc-800 print:hidden">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-[#FF8F6B]">
            Ready for Classroom
          </p>
          <p className="text-[15px] font-semibold font-display text-white leading-snug mt-0.5">
            {firstName}, here is your {generatedPaper.subject} paper ({generatedPaper.className})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={handleCopyPaper}
            className="btn-press bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold font-display py-2 px-3.5 rounded-xl inline-flex items-center gap-1.5 cursor-pointer text-[13px]"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied' : 'Copy Text'}</span>
          </button>

          <button
            onClick={handlePrint}
            className="btn-press bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold font-display py-2 px-3.5 rounded-xl inline-flex items-center gap-1.5 cursor-pointer text-[13px]"
          >
            <Printer className="w-4 h-4" />
            <span>Print</span>
          </button>

          <button
            onClick={handleDownloadPDF}
            className="btn-press text-white font-semibold font-display py-2 px-4 rounded-xl inline-flex items-center gap-1.5 cursor-pointer text-[13px] shadow-sm"
            style={{ background: 'linear-gradient(180deg, #FF7950 0%, #C0350A 100%)' }}
          >
            <Download className="w-4 h-4 stroke-[2.2]" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* Paper Sheet */}
      <div className="bg-[var(--surface-card)] border border-[var(--border-subtle)] rounded-b-3xl px-5 sm:px-10 lg:px-12 py-7 w-full flex flex-col gap-5 shadow-[var(--shadow-card)] print:shadow-none print:border-0 print:px-0 print:py-0 print:rounded-none print:bg-white print:text-black">
        {/* Controls Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)] print:hidden">
          <div className="flex items-center gap-2 text-[var(--color-muted)] text-[13px] font-semibold">
            <FileText className="w-4 h-4 shrink-0" />
            <span>Interactive Exam Preview</span>
            <span className="text-[var(--border-strong)]">·</span>
            <span className="tabular-nums">{pluralize(generatedPaper.questions.length, 'question')}</span>
          </div>

          <div
            role="tablist"
            aria-label="Paper display mode"
            className="inline-flex items-center gap-1 p-1 rounded-full bg-[var(--color-surface)] border border-[var(--border-subtle)] w-fit"
          >
            {VIEW_MODES.map((mode) => {
              const active = viewMode === mode.id;
              return (
                <button
                  key={mode.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setViewMode(mode.id)}
                  className={cn(
                    'btn-press relative px-3 py-1 rounded-full text-[12px] font-semibold cursor-pointer whitespace-nowrap',
                    active
                      ? 'text-[var(--color-primary)]'
                      : 'text-[var(--color-muted)] hover:text-[var(--color-primary)]'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="output-view-pill"
                      transition={{ type: 'spring', duration: 0.24, bounce: 0 }}
                      className="absolute inset-0 rounded-full bg-[var(--surface-card)] shadow-[var(--shadow-xs)] border border-[var(--border-subtle)]"
                    />
                  )}
                  <span className="relative z-10">{mode.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* School Header */}
        <div className="text-center flex flex-col items-center gap-1 mt-1 select-text">
          <h1 className="heading-display text-[22px] font-bold text-[var(--color-primary)] print:text-black">
            {generatedPaper.schoolName}
          </h1>
          <span className="text-[15.5px] font-semibold text-[var(--color-primary)] print:text-black">
            Subject: {generatedPaper.subject}
          </span>
          <span className="text-[14px] font-medium text-[var(--color-muted)] print:text-neutral-700">
            {generatedPaper.className}
          </span>
        </div>

        {/* Time & Marks */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[14.5px] font-semibold text-[var(--color-primary)] border-y-2 border-[var(--color-primary)]/80 py-2.5 tabular-nums print:text-black print:border-black">
          <span>Time Allowed: {generatedPaper.timeAllowed}</span>
          <span>Maximum Marks: {generatedPaper.maxMarks}</span>
        </div>

        {/* Instructions */}
        <p className="text-[14.5px] text-[var(--color-primary)] leading-relaxed max-w-[65ch] select-text print:text-black">
          {generatedPaper.instructions}
        </p>

        {/* Candidate Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[14px] text-[var(--color-primary)] py-1 print:grid-cols-3 print:text-black">
          <div className="flex items-end gap-1.5">
            <span className="font-semibold shrink-0">Name:</span>
            <span className="border-b border-[var(--color-primary)]/70 flex-1 h-4 print:border-black" />
          </div>
          <div className="flex items-end gap-1.5">
            <span className="font-semibold shrink-0">Roll No:</span>
            <span className="border-b border-[var(--color-primary)]/70 flex-1 h-4 print:border-black" />
          </div>
          <div className="flex items-end gap-1.5">
            <span className="font-semibold shrink-0">Section:</span>
            <span className="border-b border-[var(--color-primary)]/70 flex-1 h-4 print:border-black" />
          </div>
        </div>

        {/* Questions Section */}
        {(viewMode === 'both' || viewMode === 'questions') && (
          <section className="space-y-4 border-t border-[var(--border-subtle)] pt-5 print:block">
            <div className="text-center">
              <h2 className="text-[17px] font-bold font-display text-[var(--color-primary)] print:text-black">
                Section A — Questions
              </h2>
              <p className="text-[13px] italic text-[var(--color-muted)] mt-0.5 print:text-neutral-700">
                Attempt all questions carefully. Marks are indicated alongside each question.
              </p>
            </div>

            <ol className="space-y-1.5 text-[15px] text-[var(--color-primary)] select-text print:text-black">
              {generatedPaper.questions.map((q, index) => (
                <li
                  key={q.id}
                  className="flex items-start gap-3 py-3 px-3 rounded-2xl border-b border-[var(--border-subtle)] last:border-0 hover:bg-[var(--color-surface)]/45 transition-colors duration-150 print:px-0 print:py-2 print:border-neutral-200"
                >
                  <span className="tabular-nums font-bold text-[var(--color-muted)] shrink-0 w-6 text-right mt-0.5 print:text-black">
                    {index + 1}.
                  </span>
                  <div className="flex-1 flex flex-col sm:flex-row sm:items-start gap-2.5 justify-between min-w-0">
                    <span className="leading-relaxed max-w-[65ch]">{q.text}</span>
                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-start">
                      <span className="print:hidden">{renderDifficultyBadge(q.difficulty)}</span>
                      <span className="tabular-nums bg-[var(--color-surface)] border border-[var(--border-subtle)] text-[var(--color-primary)] font-semibold px-2.5 py-0.5 rounded-lg text-[11.5px] whitespace-nowrap print:bg-transparent print:border-neutral-400 print:text-black">
                        [{pluralize(q.marks, 'Mark')}]
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ol>

            <p className="font-bold text-[14px] text-[var(--color-muted)] text-center pt-2 print:text-black">
              — End of Question Paper —
            </p>
          </section>
        )}

        {/* Answer Key Section */}
        {(viewMode === 'both' || viewMode === 'answers') && (
          <section className="mt-2 border-t border-[var(--border-subtle)] pt-5 flex flex-col gap-3 select-text print:block print:break-before-page">
            <h2 className="text-[16px] font-bold font-display text-[var(--color-primary)] print:text-black">
              Teacher Answer Key &amp; Grading Guide
            </h2>
            <ol className="space-y-4 text-[14.5px] text-[var(--color-muted)] leading-relaxed print:text-neutral-800">
              {generatedPaper.answers.map((a, index) => (
                <li key={a.id} className="flex items-start gap-2.5">
                  <span className="tabular-nums font-bold text-[var(--color-primary)] shrink-0 w-6 text-right print:text-black">
                    {index + 1}.
                  </span>
                  <div className="flex-1 flex flex-col gap-1.5 min-w-0">
                    <p className="max-w-[65ch] text-[var(--color-primary)]/90 print:text-black">{a.text}</p>
                    {a.formula && (
                      <p className="text-[13px] font-mono bg-[var(--color-surface)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-[var(--color-primary)] w-fit max-w-full overflow-x-auto print:bg-neutral-100 print:text-black">
                        {a.formula}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>

      {/* Bottom Back Button */}
      <div className="w-full mt-5 print:hidden">
        <button
          onClick={() => router.push('/')}
          className="btn-press bg-[var(--surface-card)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--color-primary)] font-semibold font-display px-5 rounded-full inline-flex items-center gap-2 shadow-[var(--shadow-xs)] cursor-pointer h-[44px]"
        >
          <ArrowLeft className="w-4 h-4 stroke-[2]" />
          <span className="text-[14px]">Back to Assignments</span>
        </button>
      </div>
    </div>
  );
}

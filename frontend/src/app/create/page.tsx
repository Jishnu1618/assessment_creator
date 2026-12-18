'use client';

import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import NumberFlow from '@number-flow/react';
import { useStore } from '@/store/useStore';
import {
  Upload,
  Calendar,
  X,
  Mic,
  ChevronRight,
  ChevronLeft,
  FileCheck,
  Sparkles,
  Loader2,
  Plus,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { AppDialog } from '@/components/ui/AppDialog';
import { AppSelect } from '@/components/ui/AppSelect';
import { cn, pluralize } from '@/lib/format';

const QUESTION_CATEGORIES = [
  'Multiple Choice Questions',
  'Short Questions',
  'Diagram/Graph-Based Questions',
  'Numerical Problems',
  'Long Essay Questions',
  'Fill in the Blanks',
  'True / False',
].map((cat) => ({ value: cat, label: cat }));

const LANGUAGE_PRESETS = [
  { id: 'English', label: 'English' },
  { id: 'Bengali', label: 'Bengali (বাংলা)' },
  { id: 'Hindi', label: 'Hindi (हिंदी)' },
  { id: 'Other', label: 'Other' },
];

export default function CreateAssignment() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dateInputRef = useRef<HTMLInputElement>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const {
    assignmentName,
    setAssignmentName,
    dueDate,
    setDueDate,
    uploadedFileName,
    uploadedFileSize,
    setUploadedFile,
    questionTypes,
    addQuestionType,
    removeQuestionType,
    updateQuestionCounter,
    updateQuestionTypeSelection,
    additionalInfo,
    setAdditionalInfo,
    language,
    setLanguage,
    triggerAIGeneration,
    generationStatus,
    generationProgress,
    generationStatusText,
  } = useStore();

  const getTodayDateString = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const totalQuestions = questionTypes.reduce((acc, curr) => acc + curr.count, 0);
  const totalMarks = questionTypes.reduce((acc, curr) => acc + curr.count * curr.marks, 0);

  const handleFileAccepted = (file: File) => {
    const sizeStr =
      file.size >= 1024 * 1024
        ? (file.size / (1024 * 1024)).toFixed(2) + ' MB'
        : Math.max(1, Math.round(file.size / 1024)) + ' KB';
    setUploadedFile(file.name, sizeStr, file);
    toast.success(`Attached "${file.name}"`);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileAccepted(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileAccepted(e.target.files[0]);
    }
  };

  const toggleRecording = () => {
    const SpeechRecognition =
      (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast.error('Voice dictation is unavailable in this browser. Type your instructions below.');
      return;
    }

    if (isRecording) {
      setIsRecording(false);
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const recognition = new (SpeechRecognition as any)();
    recognition.continuous = false;
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsRecording(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      const speechToText = event.results?.[0]?.[0]?.transcript;
      if (speechToText) {
        setAdditionalInfo(additionalInfo + (additionalInfo ? ' ' : '') + speechToText);
        toast.success('Voice note added');
      }
    };
    recognition.onerror = () => setIsRecording(false);
    recognition.onend = () => setIsRecording(false);

    try {
      recognition.start();
    } catch {
      setIsRecording(false);
    }
  };

  const getLoaderMessage = (progress: number) => {
    if (progress < 25) return 'Analyzing syllabus details and guidelines...';
    if (progress < 50) return 'Uploading references and connecting with Gemini AI...';
    if (progress < 75) return 'Drafting high-fidelity questions matching marks distribution...';
    if (progress < 95) return 'Structuring detailed answers and teacher grading keys...';
    return 'Finalizing printable paper layout...';
  };

  const isGenerating = generationStatus === 'pending' || generationStatus === 'generating';
  const activeLangPreset = ['English', 'Bengali', 'Hindi'].includes(language) ? language : 'Other';

  return (
    <>
      {/* Live Agentic Generation Modal */}
      <AppDialog
        open={isGenerating}
        onOpenChange={() => {}}
        dismissible={false}
        hideCloseButton
        maxWidthClassName="max-w-[460px]"
      >
        <div className="flex flex-col items-center text-center py-2">
          <div className="w-14 h-14 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent)]/20 flex items-center justify-center mb-5 relative">
            <Sparkles className="w-6 h-6 text-[var(--accent)]" />
            <Loader2 className="w-9 h-9 animate-spin text-[var(--accent)]/35 absolute" />
          </div>

          <h2 className="heading-display text-[20px] font-bold text-[var(--color-primary)] mb-4">
            Generating Assignment
          </h2>

          <div className="w-full bg-[#121215] rounded-2xl border border-zinc-800 p-4 text-left font-mono text-[12.5px] text-zinc-400 mb-5 shadow-inner">
            <div className="flex items-center gap-1.5 mb-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
              <span className="text-[11px] text-zinc-500 ml-2 select-none">eduai-agentic-pipeline.log</span>
            </div>
            <div className="space-y-1.5 min-h-[44px]">
              <div className="text-zinc-600 select-none">$ eduai-pipeline --generate --model=gemini-2.5</div>
              <div className="text-zinc-100 flex items-start gap-1.5">
                <span className="text-[var(--accent)] select-none">&gt;</span>
                <span>{generationStatusText || getLoaderMessage(generationProgress)}</span>
              </div>
            </div>
          </div>

          <div className="w-full bg-[var(--color-surface)] h-2 rounded-full overflow-hidden mb-3">
            <div
              className="h-full rounded-full transition-[width] duration-300 ease-[var(--ease-out)]"
              style={{
                width: `${generationProgress}%`,
                background: 'linear-gradient(90deg, #FF7950 0%, #EA580C 100%)',
              }}
            />
          </div>

          <div className="flex items-center justify-between w-full text-[12px] font-bold text-[var(--color-muted)]">
            <span className="uppercase tracking-wider">EduAi Pipeline</span>
            <span className="tabular-nums text-[var(--color-primary)] text-[14px]">
              <NumberFlow value={generationProgress} />%
            </span>
          </div>
        </div>
      </AppDialog>

      <div className="w-full flex flex-col gap-5 pb-20 max-w-[820px] mx-auto">
        {/* Page Header + Live Blueprint Summary */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mt-2 shrink-0" aria-hidden="true" />
            <div>
              <h1 className="heading-display text-[22px] font-extrabold text-[var(--color-primary)]">
                Create Assignment
              </h1>
              <p className="text-[13.5px] text-[var(--color-muted)] mt-0.5">
                Configure structure, syllabus reference, and AI grading parameters.
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--surface-card)] border border-[var(--border-subtle)] text-[12.5px] font-semibold text-[var(--color-primary)] shadow-[var(--shadow-xs)] tabular-nums w-fit">
            <NumberFlow value={totalQuestions} />
            <span className="text-[var(--color-muted)]">
              {pluralize(totalQuestions, 'question').replace(/^\d+\s*/, '')}
            </span>
            <span className="text-[var(--border-strong)]">·</span>
            <NumberFlow value={totalMarks} />
            <span className="text-[var(--color-muted)]">
              {pluralize(totalMarks, 'mark').replace(/^\d+\s*/, '')}
            </span>
          </div>
        </div>

        {/* Stepper Bar */}
        <div className="grid grid-cols-2 gap-3 px-0.5">
          <div className="flex flex-col gap-1.5">
            <div className="h-[3px] bg-[var(--accent)] rounded-full" />
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--color-primary)]">
              Step 1 · Configuration
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="h-[3px] bg-[var(--color-surface)] rounded-full" />
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--color-placeholder)]">
              Step 2 · AI Generation
            </span>
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-[var(--surface-card)] rounded-3xl border border-[var(--border-subtle)] p-5 sm:p-8 flex flex-col gap-6 w-full shadow-[var(--shadow-card)]">
          <div>
            <h2 className="heading-display text-[18px] font-bold text-[var(--color-primary)]">
              Assignment Details
            </h2>
            <p className="text-[13px] text-[var(--color-muted)] mt-0.5">
              Provide a title or upload curriculum material for context-aware questions.
            </p>
          </div>

          {/* Assignment Name */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="assignment-name-input" className="text-[14px] font-semibold text-[var(--color-primary)]">
              Assignment Name{' '}
              <span className="text-[12px] text-[var(--color-muted)] font-normal">
                (Optional — auto-generated if blank)
              </span>
            </label>
            <input
              id="assignment-name-input"
              type="text"
              placeholder="e.g. Quiz on Photosynthesis, Midterm Biology Test"
              value={assignmentName}
              onChange={(e) => setAssignmentName(e.target.value)}
              className="w-full bg-[var(--background)] border border-[var(--border-subtle)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15 rounded-xl px-4 py-3 text-[14.5px] font-medium text-[var(--color-primary)] placeholder:text-[var(--color-placeholder)] outline-none transition-[border-color,box-shadow] duration-150"
            />
          </div>

          {/* File Upload Dropzone */}
          <div className="flex flex-col gap-2">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingOver(true);
              }}
              onDragLeave={() => setIsDraggingOver(false)}
              onDrop={handleDrop}
              onClick={!uploadedFileName ? () => fileInputRef.current?.click() : undefined}
              className={cn(
                'border-2 border-dashed rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center text-center min-h-[164px] transition-[border-color,background-color] duration-150',
                !uploadedFileName && 'cursor-pointer',
                isDraggingOver
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border-strong)] bg-[var(--background)]/50 hover:bg-[var(--color-surface)]/50'
              )}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                className="hidden"
                accept="image/*,application/pdf"
              />

              <AnimatePresence mode="popLayout" initial={false}>
                {uploadedFileName ? (
                  <motion.div
                    key="uploaded"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                    className="flex flex-col items-center"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center mb-3">
                      <FileCheck className="w-6 h-6" />
                    </div>
                    <span className="text-[14.5px] font-bold font-display text-[var(--color-primary)] truncate max-w-[260px] sm:max-w-[360px]">
                      {uploadedFileName}
                    </span>
                    <span className="text-[12.5px] text-[var(--color-muted)] mt-0.5 tabular-nums">
                      {uploadedFileSize}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setUploadedFile(null, null);
                        toast('File removed');
                      }}
                      className="btn-press mt-4 px-4 py-1.5 rounded-full border border-red-500/25 bg-red-500/8 hover:bg-red-500/15 text-[var(--color-danger)] text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Remove File</span>
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                    className="flex flex-col items-center"
                  >
                    <div className="w-11 h-11 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] flex items-center justify-center text-[var(--color-primary)] shadow-[var(--shadow-xs)] mb-3">
                      <Upload className="w-5 h-5 stroke-[2]" />
                    </div>
                    <span className="text-[14.5px] font-semibold text-[var(--color-primary)]">
                      Choose a file or drag &amp; drop it here
                    </span>
                    <span className="text-[12.5px] text-[var(--color-muted)] mt-1">
                      PDF, JPEG, or PNG up to 10MB
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="btn-press mt-4 bg-[var(--surface-card)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--color-primary)] text-[13px] font-semibold py-2 px-5 rounded-xl cursor-pointer shadow-[var(--shadow-xs)]"
                    >
                      Browse Files
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Due Date */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="due-date-input" className="text-[14px] font-semibold text-[var(--color-primary)]">
              Due Date
            </label>
            <div
              onClick={() => {
                try {
                  (dateInputRef.current as HTMLInputElement & { showPicker?: () => void })?.showPicker?.();
                } catch {
                  // Ignore browsers without showPicker
                }
              }}
              className="relative w-full h-[46px] cursor-pointer"
            >
              <input
                id="due-date-input"
                ref={dateInputRef}
                type="date"
                min={getTodayDateString()}
                value={dueDate ? dueDate.split('-').reverse().join('-') : ''}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val) {
                    const todayStr = getTodayDateString();
                    if (val < todayStr) {
                      toast.error('Please select today or a future due date.');
                      return;
                    }
                    setDueDate(val.split('-').reverse().join('-'));
                  } else {
                    setDueDate('');
                  }
                }}
                className="w-full h-full bg-[var(--background)] border border-[var(--border-subtle)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15 rounded-xl pl-4 pr-11 text-[14.5px] font-medium text-[var(--color-primary)] outline-none cursor-pointer tabular-nums"
              />
              <Calendar className="w-4.5 h-4.5 text-[var(--color-muted)] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Question Type Distribution */}
          <div className="flex flex-col gap-3 border-t border-[var(--border-subtle)] pt-5">
            <div className="hidden sm:grid sm:grid-cols-[1fr_116px_116px_36px] gap-3 text-[12px] font-bold uppercase tracking-[0.05em] text-[var(--color-muted)] px-1">
              <span>Question Type</span>
              <span className="text-center">Questions</span>
              <span className="text-center">Marks Each</span>
              <span />
            </div>

            <div className="space-y-2.5">
              <AnimatePresence mode="popLayout" initial={false}>
                {questionTypes.map((row) => (
                  <motion.div
                    key={row.id}
                    layout
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                    className="grid grid-cols-1 sm:grid-cols-[1fr_116px_116px_36px] gap-2.5 sm:gap-3 items-center p-3 sm:p-0 rounded-2xl sm:rounded-none border sm:border-0 border-[var(--border-subtle)] bg-[var(--background)]/50 sm:bg-transparent"
                  >
                    <AppSelect
                      value={row.type}
                      onValueChange={(val) => updateQuestionTypeSelection(row.id, val)}
                      options={QUESTION_CATEGORIES}
                      ariaLabel="Select question category"
                    />

                    <div className="flex items-center justify-between sm:justify-center gap-2">
                      <span className="sm:hidden text-[12.5px] font-medium text-[var(--color-muted)]">
                        Questions
                      </span>
                      <div className="inline-flex items-center bg-[var(--background)] border border-[var(--border-subtle)] rounded-xl p-0.5 gap-1">
                        <button
                          type="button"
                          onClick={() => updateQuestionCounter(row.id, 'count', 'dec')}
                          aria-label="Decrease question count"
                          className="btn-press w-7 h-7 rounded-lg flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-primary)] hover:bg-[var(--color-surface)] text-[15px] font-bold cursor-pointer"
                        >
                          −
                        </button>
                        <span className="tabular-nums w-7 text-center font-semibold text-[13.5px] text-[var(--color-primary)]">
                          {row.count}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuestionCounter(row.id, 'count', 'inc')}
                          aria-label="Increase question count"
                          className="btn-press w-7 h-7 rounded-lg flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-primary)] hover:bg-[var(--color-surface)] text-[15px] font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-center gap-2">
                      <span className="sm:hidden text-[12.5px] font-medium text-[var(--color-muted)]">
                        Marks each
                      </span>
                      <div className="inline-flex items-center bg-[var(--background)] border border-[var(--border-subtle)] rounded-xl p-0.5 gap-1">
                        <button
                          type="button"
                          onClick={() => updateQuestionCounter(row.id, 'marks', 'dec')}
                          aria-label="Decrease marks"
                          className="btn-press w-7 h-7 rounded-lg flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-primary)] hover:bg-[var(--color-surface)] text-[15px] font-bold cursor-pointer"
                        >
                          −
                        </button>
                        <span className="tabular-nums w-7 text-center font-semibold text-[13.5px] text-[var(--color-primary)]">
                          {row.marks}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuestionCounter(row.id, 'marks', 'inc')}
                          aria-label="Increase marks"
                          className="btn-press w-7 h-7 rounded-lg flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-primary)] hover:bg-[var(--color-surface)] text-[15px] font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-end sm:justify-center">
                      <button
                        type="button"
                        onClick={() => removeQuestionType(row.id)}
                        disabled={questionTypes.length <= 1}
                        className="btn-press w-8 h-8 flex items-center justify-center rounded-xl text-[var(--color-muted)] hover:text-[var(--color-danger)] hover:bg-red-500/10 disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer"
                        aria-label="Remove question type"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={addQuestionType}
              className="btn-press inline-flex items-center gap-2 mt-1 self-start text-[13.5px] font-semibold text-[var(--color-primary)] hover:text-[var(--accent)] cursor-pointer py-1"
            >
              <span className="w-6 h-6 rounded-full bg-[var(--color-primary)] text-[var(--background)] flex items-center justify-center shrink-0">
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              </span>
              <span>Add Question Type</span>
            </button>

            <div className="flex items-center justify-end gap-6 text-[14px] font-medium text-[var(--color-primary)] mt-1 border-t border-[var(--border-subtle)] pt-4 tabular-nums">
              <span className="text-[var(--color-muted)]">
                Total Questions:{' '}
                <strong className="text-[var(--color-primary)] font-bold">
                  <NumberFlow value={totalQuestions} />
                </strong>
              </span>
              <span className="text-[var(--color-muted)]">
                Total Marks:{' '}
                <strong className="text-[var(--color-primary)] font-bold">
                  <NumberFlow value={totalMarks} />
                </strong>
              </span>
            </div>
          </div>

          {/* Language Selection */}
          <div className="flex flex-col gap-2.5 border-t border-[var(--border-subtle)] pt-5">
            <label className="text-[14px] font-semibold text-[var(--color-primary)]">
              Generation Language
            </label>
            <div className="flex flex-wrap gap-2">
              {LANGUAGE_PRESETS.map((preset) => {
                const active = activeLangPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      if (preset.id === 'Other') {
                        setLanguage('');
                      } else {
                        setLanguage(preset.id);
                      }
                    }}
                    className={cn(
                      'btn-press relative px-4 py-2 rounded-xl text-[13.5px] font-semibold border cursor-pointer',
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border-subtle)] bg-[var(--background)] text-[var(--color-muted)] hover:text-[var(--color-primary)]'
                    )}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {activeLangPreset === 'Other' && (
              <input
                type="text"
                placeholder="Type custom language (e.g. Spanish, French, Tamil...)"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full bg-[var(--background)] border border-[var(--border-subtle)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15 rounded-xl px-4 py-2.5 text-[14px] font-medium text-[var(--color-primary)] placeholder:text-[var(--color-placeholder)] outline-none mt-1"
                required
              />
            )}
          </div>

          {/* Additional Information */}
          <div className="flex flex-col gap-2 border-t border-[var(--border-subtle)] pt-5">
            <label htmlFor="additional-info-input" className="text-[14px] font-semibold text-[var(--color-primary)]">
              Additional Information{' '}
              <span className="text-[12px] text-[var(--color-muted)] font-normal">(Optional)</span>
            </label>
            <div className="relative">
              <textarea
                id="additional-info-input"
                placeholder="e.g. Generate a question paper for 3 hour exam duration with NCERT Chapter 4 focus…"
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
                className="w-full bg-[var(--background)] border border-[var(--border-subtle)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15 rounded-2xl p-4 pb-12 text-[14px] font-medium text-[var(--color-primary)] placeholder:text-[var(--color-placeholder)] outline-none min-h-[116px] resize-none"
              />
              <button
                type="button"
                onClick={toggleRecording}
                aria-label={isRecording ? 'Stop voice input' : 'Start voice input'}
                className={cn(
                  'btn-press absolute bottom-3.5 right-3.5 p-2.5 rounded-full border shadow-[var(--shadow-xs)] cursor-pointer',
                  isRecording
                    ? 'bg-[var(--color-danger)] border-[var(--color-danger)] text-white animate-pulse'
                    : 'bg-[var(--surface-card)] border-[var(--border-subtle)] text-[var(--color-muted)] hover:text-[var(--color-primary)]'
                )}
              >
                <Mic className="w-4 h-4 stroke-[2]" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center justify-between w-full mt-1">
          <button
            type="button"
            onClick={() => router.push('/')}
            className="btn-press bg-[var(--surface-card)] border border-[var(--border-subtle)] text-[var(--color-primary)] hover:border-[var(--border-strong)] font-semibold font-display px-6 rounded-full inline-flex items-center justify-center gap-1.5 cursor-pointer h-[44px] shadow-[var(--shadow-xs)]"
          >
            <ChevronLeft className="w-4 h-4 stroke-[2]" />
            <span className="text-[14.5px]">Previous</span>
          </button>

          <button
            type="button"
            onClick={() => triggerAIGeneration(router.push)}
            disabled={isGenerating}
            className="btn-press bg-[var(--color-primary)] text-[var(--background)] hover:opacity-90 font-semibold font-display px-7 rounded-full inline-flex items-center justify-center gap-2 shadow-[var(--shadow-card)] cursor-pointer h-[44px] disabled:opacity-50"
          >
            <span className="text-[14.5px]">Generate Paper</span>
            <ChevronRight className="w-4 h-4 stroke-[2]" />
          </button>
        </div>
      </div>
    </>
  );
}

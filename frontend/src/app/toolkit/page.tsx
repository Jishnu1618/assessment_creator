'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  BookOpen,
  FileText,
  Brain,
  Wand2,
  ChevronRight,
  Loader2,
  Copy,
  Check,
} from 'lucide-react';
import { toast } from 'sonner';
import { AppDialog } from '@/components/ui/AppDialog';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface Tool {
  id: string;
  name: string;
  description: string;
  placeholder: string;
  icon: React.ElementType;
  color: string;
  badge?: string;
}

const tools: Tool[] = [
  {
    id: 'lesson-plan',
    name: 'Lesson Plan Generator',
    description: 'Generate comprehensive lesson plans aligned to curriculum standards.',
    placeholder:
      'e.g. A 45-minute lesson plan for CBSE Class 8 Science on Electroplating and Chemical Effects of Electric Current...',
    icon: BookOpen,
    color: '#FF7950',
    badge: 'Popular',
  },
  {
    id: 'rubric',
    name: 'Rubric Builder',
    description: 'Create detailed grading rubrics for any assignment type.',
    placeholder:
      'e.g. A 20-mark grading rubric for a Class 8 Science lab report on testing conductivity of liquids...',
    icon: FileText,
    color: '#6C63FF',
  },
  {
    id: 'quiz',
    name: 'Quiz Generator',
    description: 'Auto-generate quizzes with MCQ, fill-in-the-blank, and more.',
    placeholder:
      'e.g. A 5-question quick formative quiz for Class 8 on Conductors, Insulators, and Electrolysis with answer key...',
    icon: Brain,
    color: '#00C896',
    badge: 'New',
  },
  {
    id: 'feedback',
    name: 'Student Feedback Writer',
    description: 'Generate personalized, constructive feedback for student submissions.',
    placeholder:
      'e.g. Student Aarav (Class 8) explained copper sulfate electrolysis well but mixed up cathode and anode polarity...',
    icon: Wand2,
    color: '#FF5B8D',
  },
  {
    id: 'summary',
    name: 'Topic Summarizer',
    description: 'Summarize complex topics into age-appropriate explanations.',
    placeholder:
      'e.g. Summarize Electroplating and Electrolysis of Water for 13-year-old CBSE Class 8 students...',
    icon: Sparkles,
    color: '#F59E0B',
  },
];

export default function ToolkitPage() {
  const [activeTool, setActiveTool] = useState<Tool | null>(null);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [copied, setCopied] = useState(false);

  const openTool = (tool: Tool) => {
    setActiveTool(tool);
    setPrompt('');
    setResult('');
    setCopied(false);
  };

  const handleGenerate = async () => {
    if (!activeTool || !prompt.trim()) return;
    setLoading(true);
    setResult('');
    setCopied(false);

    try {
      const response = await fetch(`${API_BASE_URL}/api/toolkit/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toolId: activeTool.id,
          prompt: prompt.trim(),
        }),
      });

      const data = (await response.json()) as { result?: string; message?: string; error?: string };
      if (!response.ok || !data.result) {
        throw new Error(data.error || data.message || `Server returned HTTP ${response.status}`);
      }

      setResult(data.result);
      toast.success(`${activeTool.name} ready`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to generate content';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyResult = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      toast.success('Copied output to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy');
    }
  };

  const ActiveIcon = activeTool?.icon || Sparkles;

  return (
    <>
      <AppDialog
        open={Boolean(activeTool)}
        onOpenChange={(open) => {
          if (!open) setActiveTool(null);
        }}
        title={activeTool?.name}
        description={activeTool?.description}
        icon={
          activeTool && (
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: `${activeTool.color}20` }}
            >
              <ActiveIcon className="w-5 h-5" style={{ color: activeTool.color }} />
            </div>
          )
        }
        maxWidthClassName="max-w-xl"
      >
        <div className="space-y-4">
          <div>
            <label
              htmlFor="toolkit-prompt"
              className="text-[11.5px] font-bold text-[var(--color-muted)] uppercase tracking-wider"
            >
              Describe what you need
            </label>
            <textarea
              id="toolkit-prompt"
              name="toolkitPrompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={activeTool?.placeholder}
              rows={4}
              className="mt-1.5 w-full px-3.5 py-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--background)] text-[14px] text-[var(--color-primary)] placeholder:text-[var(--color-placeholder)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15 resize-none"
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || !prompt.trim()}
            className="btn-press w-full py-2.5 rounded-xl text-white font-semibold font-display text-[14px] cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm"
            style={{ background: 'linear-gradient(180deg, #FF7950 0%, #C0350A 100%)' }}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating with Gemini...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>{result ? 'Regenerate with AI' : 'Generate with AI'}</span>
              </>
            )}
          </button>

          {result && (
            <div className="bg-[var(--background)] rounded-2xl border border-[var(--border-subtle)] p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[11.5px] font-bold text-[var(--color-muted)] uppercase tracking-wider">
                  Generated Output
                </p>
                <button
                  onClick={handleCopyResult}
                  className="btn-press inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--accent)] hover:opacity-80 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <div className="max-h-[300px] overflow-y-auto overscroll-contain pr-1">
                <pre className="text-[13.5px] font-sans text-[var(--color-primary)] whitespace-pre-wrap leading-relaxed max-w-[65ch] select-text">
                  {result}
                </pre>
              </div>
            </div>
          )}
        </div>
      </AppDialog>

      <div className="max-w-4xl mx-auto pb-16">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-5 h-5 text-[var(--accent)] shrink-0" />
            <h1 className="heading-display text-[24px] font-extrabold text-[var(--color-primary)]">
              AI Teacher&apos;s Toolkit
            </h1>
          </div>
          <p className="text-[14px] text-[var(--color-muted)] max-w-[60ch]">
            Focused AI utilities designed to speed up lesson planning, rubric design, and feedback.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                onClick={() => openTool(tool)}
                className="btn-press hover-lift bg-[var(--surface-card)] border border-[var(--border-subtle)] rounded-2xl p-5 shadow-[var(--shadow-card)] cursor-pointer group text-left flex items-start gap-4"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: `${tool.color}1A` }}
                >
                  <Icon className="w-6 h-6" style={{ color: tool.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="text-[15.5px] font-bold font-display text-[var(--color-primary)] truncate">
                      {tool.name}
                    </h2>
                    {tool.badge && (
                      <span
                        className="text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0"
                        style={{ background: `${tool.color}1E`, color: tool.color }}
                      >
                        {tool.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-[13px] text-[var(--color-muted)] leading-relaxed">{tool.description}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--color-placeholder)] shrink-0 mt-1 transition-transform duration-150 group-hover:translate-x-0.5" />
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}

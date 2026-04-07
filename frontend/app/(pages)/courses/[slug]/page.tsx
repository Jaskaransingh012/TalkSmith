'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { getCourseBySlug } from '@/lib/courses-data';
import CodeExecutor from '@/components/code/CodeExecutor';
import Link from 'next/link';
import {
  ChevronLeft,
  Star,
  Users,
  BookOpen,
  Terminal,
  Target,
  CheckCircle2,
  Lock,
  Circle,
} from 'lucide-react';
import TestCasePanel from '@/components/code/TestCasePanel';

const typeIcons = {
  lesson: BookOpen,
  coding: Terminal,
  quiz: Target,
};

type LeftTab = 'problem' | 'modules';

export default function CourseDetailPage() {
  const { slug } = useParams();
  const course = getCourseBySlug(slug as string);
  const [activeModule, setActiveModule] = useState(course?.modules[1]);
  const [leftTab, setLeftTab] = useState<LeftTab>('problem');

  if (!course) {
    return (
      <div className="min-h-screen bg-[#0a0a0b] flex items-center justify-center text-zinc-500 font-mono text-sm">
        Course not found in arsenal...
      </div>
    );
  }

  const challenge = activeModule?.codingChallenge;

  return (
    <div className="h-[87vh] bg-[#0a0a0b] text-zinc-100 flex flex-col overflow-hidden">

      {/* ── Top Bar ── */}
      <header className="h-11 flex-shrink-0 bg-[#111113] border-b border-zinc-800 flex items-center px-4 gap-3 z-20">
        <Link
          href="/courses"
          className="flex items-center gap-1 text-zinc-500 hover:text-indigo-400 transition-colors font-mono text-xs uppercase tracking-wider"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Back
        </Link>

        <div className="w-px h-5 bg-zinc-800" />

        <span className="text-zinc-400 text-sm font-medium truncate flex-1">
          {course.title}
        </span>

        <div className="flex items-center gap-2 text-xs flex-shrink-0">
          <span className="flex items-center gap-1 text-amber-400 font-mono">
            <Star className="w-3 h-3 fill-current" />
            {course.rating}
          </span>
          <span className="flex items-center gap-1 text-zinc-500 font-mono">
            <Users className="w-3 h-3" />
            {course.studentsEnrolled.toLocaleString()}
          </span>
          <span className="bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded">
            {course.language}
          </span>
        </div>
      </header>

      {/* ── Three-Panel Body ── */}
      <div className="flex flex-1 overflow-hidden">

        {/* ── LEFT PANEL: Problem / Modules ── */}
        <aside className="w-[340px] flex-shrink-0 flex flex-col border-r border-zinc-800 overflow-hidden">

          {/* Left tabs */}
          <div className="flex bg-[#111113] border-b border-zinc-800 flex-shrink-0">
            {(['problem', 'modules'] as LeftTab[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setLeftTab(tab)}
                className={`px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider border-b-2 transition-colors ${
                  leftTab === tab
                    ? 'text-indigo-400 border-indigo-500'
                    : 'text-zinc-500 border-transparent hover:text-zinc-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-zinc-800">
            {leftTab === 'problem' ? (
              <ProblemPanel challenge={challenge} course={course} module={activeModule} />
            ) : (
              <ModulesPanel
                modules={course.modules}
                activeId={activeModule?.id}
                onSelect={(m) => setActiveModule(m)}
              />
            )}
          </div>
        </aside>

        {/* ── CENTER PANEL: Code Editor ── */}
        <main className="flex-1 flex flex-col overflow-hidden border-r border-zinc-800 min-w-0">
          {activeModule?.type === 'coding' && challenge ? (
            <CodeExecutor
              starterCode={challenge.starterCode}
              language={course.language}
              languageId={course.languageId}
              testCases={challenge.testCases}
              problemTitle={challenge.title}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-zinc-600">
              <BookOpen className="w-10 h-10" />
              <p className="font-mono text-sm uppercase tracking-wider">Select a coding challenge</p>
            </div>
          )}

        </main>

        {/* ── RIGHT PANEL: Test Results / Console ── */}
        {/* CodeExecutor now owns this — see CodeExecutor.tsx */}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   Problem Panel
───────────────────────────────────────── */

function ProblemPanel({ challenge, course, module }: any) {
  const [visibleHints, setVisibleHints] = useState(0);

  if (!challenge) {
    return (
      <div className="p-6 text-zinc-600 font-mono text-xs uppercase tracking-wider">
        No challenge selected
      </div>
    );
  }

  const handleShowHint = () => {
    setVisibleHints((prev) => Math.min(prev + 1, challenge.hints.length));
  };

  return (
    <div className="p-5 space-y-5">
      {/* Title + meta */}
      <div>
        <h1 className="text-base font-semibold text-zinc-100 leading-snug mb-2">
          {challenge.title}
        </h1>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded">
            {course.difficulty}
          </span>
          <span className="font-mono text-[10px] text-zinc-500 uppercase tracking-wider">
            {course.language}
          </span>
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-zinc-400 leading-relaxed">
        {challenge.problem}
      </p>

      {/* Examples */}
      {challenge.testCases
        ?.filter((tc: any) => !tc.isHidden)
        .slice(0, 2)
        .map((tc: any, i: number) => (
          <div
            key={tc.id}
            className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 space-y-2"
          >
            <div className="font-mono text-[10px] text-zinc-500 uppercase tracking-wider">
              Example {i + 1}
            </div>

            {tc.description && (
              <p className="text-xs text-zinc-500">{tc.description}</p>
            )}

            <div className="space-y-1 font-mono text-xs">
              <div className="flex gap-2">
                <span className="text-indigo-400 min-w-[56px]">Input:</span>
                <span className="text-zinc-300">{tc.input}</span>
              </div>
              <div className="flex gap-2">
                <span className="text-indigo-400 min-w-[56px]">Output:</span>
                <span className="text-emerald-400">
                  {tc.expectedOutput}
                </span>
              </div>
            </div>
          </div>
        ))}

      {/* Constraints */}
      {challenge.constraints?.length > 0 && (
        <div>
          <div className="font-mono text-[10px] text-zinc-500 uppercase tracking-wider mb-3">
            Constraints
          </div>
          <ul className="space-y-1.5">
            {challenge.constraints.map((c: string, i: number) => (
              <li
                key={i}
                className="flex items-start gap-2 text-xs text-zinc-500 font-mono"
              >
                <span className="mt-1.5 w-1 h-1 rounded-full bg-zinc-700 flex-shrink-0" />
                {c}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Hints Section */}
      {challenge.hints?.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="font-mono text-[10px] text-zinc-500 uppercase tracking-wider">
              Hints
            </div>

            {visibleHints < challenge.hints.length && (
              <button
                onClick={handleShowHint}
                className="text-[10px] font-mono uppercase tracking-wider text-yellow-400 hover:text-yellow-300 transition"
              >
                Show Hint
              </button>
            )}
          </div>

          <div className="space-y-2">
            {challenge.hints.slice(0, visibleHints).map((hint: string, i: number) => (
              <div
                key={i}
                className="bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-xs text-zinc-400 font-mono"
              >
                <span className="text-yellow-400 mr-2">
                  Hint {i + 1}:
                </span>
                {hint}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────
   Modules Panel
───────────────────────────────────────── */
function ModulesPanel({ modules, activeId, onSelect }: any) {
  const iconMap: Record<string, React.ElementType> = {
    lesson: BookOpen,
    coding: Terminal,
    quiz: Target,
  };

  const iconBg: Record<string, string> = {
    lesson: 'bg-indigo-500/10 text-indigo-400',
    coding: 'bg-teal-500/10 text-teal-400',
    quiz: 'bg-orange-500/10 text-orange-400',
  };

  return (
    <div className="p-3 space-y-1">
      {modules.map((mod: any) => {
        const Icon = iconMap[mod.type] ?? BookOpen;
        const isActive = mod.id === activeId;
        const isLocked = mod.locked;

        return (
          <button
            key={mod.id}
            onClick={() => !isLocked && onSelect(mod)}
            disabled={isLocked}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all border ${
              isActive
                ? 'bg-indigo-500/10 border-indigo-500/20'
                : isLocked
                ? 'border-transparent opacity-40 cursor-not-allowed'
                : 'border-transparent hover:bg-zinc-800/60 hover:border-zinc-700/50'
            }`}
          >
            <div className={`w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0 ${iconBg[mod.type] ?? 'bg-zinc-800 text-zinc-400'}`}>
              <Icon className="w-3.5 h-3.5" />
            </div>

            <div className="flex-1 min-w-0">
              <div className={`text-xs font-medium truncate ${isActive ? 'text-indigo-300' : 'text-zinc-300'}`}>
                {mod.title}
              </div>
              <div className="font-mono text-[10px] text-zinc-600 mt-0.5">
                {mod.type} · {mod.duration}
              </div>
            </div>

            <div className="flex-shrink-0">
              {isLocked ? (
                <Lock className="w-3 h-3 text-zinc-700" />
              ) : mod.completed ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              ) : isActive ? (
                <Circle className="w-3 h-3 text-indigo-400 fill-indigo-400" />
              ) : null}
            </div>
          </button>
        );
      })}
    </div>
  );
}
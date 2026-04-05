'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { getCourseBySlug } from '@/lib/courses-data';
import CodeExecutor from '@/components/code/CodeExecutor';
import { 
  Sword, 
  Clock, 
  Users, 
  Star, 
  CheckCircle2, 
  Lock, 
  Play,
  ChevronLeft,
  Terminal,
  BookOpen,
  Target
} from 'lucide-react';
import Link from 'next/link';

const typeIcons = {
  lesson: BookOpen,
  coding: Terminal,
  quiz: Target,
};

export default function CourseDetailPage() {
  const { slug } = useParams();
  const course = getCourseBySlug(slug as string);
  const [activeModule, setActiveModule] = useState(course?.modules[1]); // Start with first coding challenge

  if (!course) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center text-zinc-500 font-mono">
        Course not found in arsenal...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 relative overflow-hidden">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[30%] h-[30%] rounded-full bg-indigo-900/10 blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <Link href="/courses" className="inline-flex items-center gap-2 text-zinc-500 hover:text-indigo-400 transition-colors font-mono text-sm mb-6">
          <ChevronLeft className="w-4 h-4" />
          Back to Arsenal
        </Link>

        {/* Course Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-4 mb-4">
            <span className="text-4xl">{course.thumbnail}</span>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold font-mono">{course.title}</h1>
              <div className="flex items-center gap-3 text-sm text-zinc-400 mt-1">
                <span className="uppercase">{course.language}</span>
                <span>•</span>
                <div className="flex items-center gap-1 text-amber-400">
                  <Star className="w-4 h-4 fill-current" />
                  {course.rating}
                </div>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  {course.studentsEnrolled.toLocaleString()} warriors
                </div>
              </div>
            </div>
          </div>
          <p className="text-zinc-400 max-w-3xl">{course.description}</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Module Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1 space-y-4"
          >
            <div className="bg-zinc-900/40 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden">
              <div className="px-4 py-3 bg-zinc-900/60 border-b border-white/10">
                <h3 className="font-bold font-mono text-sm uppercase tracking-wider text-zinc-300">Training Modules</h3>
              </div>
              
              <div className="divide-y divide-white/5">
                {course.modules.map((module, index) => {
                  const Icon = typeIcons[module.type];
                  const isActive = activeModule?.id === module.id;
                  const isLocked = module.locked;
                  
                  return (
                    <button
                      key={module.id}
                      onClick={() => !isLocked && setActiveModule(module)}
                      disabled={isLocked}
                      className={`w-full px-4 py-3 flex items-start gap-3 text-left transition-all ${
                        isActive ? 'bg-indigo-500/10' : 'hover:bg-white/5'
                      } ${isLocked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                    >
                      <div className={`mt-0.5 ${isActive ? 'text-indigo-400' : 'text-zinc-500'}`}>
                        {isLocked ? <Lock className="w-4 h-4" /> : module.completed ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Icon className="w-4 h-4" />}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className={`text-sm font-medium truncate ${isActive ? 'text-indigo-300' : 'text-zinc-300'}`}>
                            {module.title}
                          </span>
                          <span className="text-xs text-zinc-500 font-mono">{module.duration}</span>
                        </div>
                        <p className="text-xs text-zinc-500 truncate">{module.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Main Content Area */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2"
          >
            {activeModule?.type === 'coding' && activeModule.codingChallenge ? (
              <div className="space-y-6">
                {/* Challenge Header */}
                <div className="bg-zinc-900/40 backdrop-blur-md border border-white/10 rounded-2xl p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                      <Terminal className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold font-mono">{activeModule.codingChallenge.title}</h2>
                      <span className="text-xs text-zinc-500 font-mono uppercase">Combat Challenge</span>
                    </div>
                  </div>
                  <p className="text-zinc-300 leading-relaxed">{activeModule.codingChallenge.problem}</p>
                  
                  {activeModule.codingChallenge.constraints && (
                    <div className="mt-4 p-4 bg-zinc-900/60 rounded-lg border border-zinc-800">
                      <div className="text-xs text-zinc-500 uppercase font-mono mb-2">Constraints</div>
                      <ul className="list-disc list-inside text-sm text-zinc-400 space-y-1">
                        {activeModule.codingChallenge.constraints.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Code Editor */}
                <CodeExecutor
                  starterCode={activeModule.codingChallenge.starterCode}
                  language={course.language}
                  languageId={course.languageId}
                  testCases={activeModule.codingChallenge.testCases}
                  problemTitle={activeModule.codingChallenge.title}
                />
              </div>
            ) : (
              <div className="bg-zinc-900/40 backdrop-blur-md border border-white/10 rounded-2xl p-12 text-center">
                <BookOpen className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold font-mono mb-2">Lesson Content</h3>
                <p className="text-zinc-500">This module contains reading material and theory.</p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
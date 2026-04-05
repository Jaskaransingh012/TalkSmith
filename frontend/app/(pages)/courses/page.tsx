'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { courses } from '@/lib/courses-data';
import { 
  Sword, 
  Clock, 
  Users, 
  Star, 
  ChevronRight,
  Flame,
  Shield,
  Target,
  Crown
} from 'lucide-react';

const difficultyIcons = {
  recruit: Shield,
  soldier: Sword,
  veteran: Target,
  elite: Crown,
  legend: Flame,
};

const difficultyColors = {
  recruit: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  soldier: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
  veteran: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  elite: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
  legend: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
};

export default function CoursesPage() {
  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 relative overflow-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-900/20 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-violet-900/20 blur-[120px]" />
      </div>
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-mono mb-6">
            <Sword className="w-4 h-4" />
            COMBAT TRAINING MODULES
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-4 font-mono">
            Choose Your <span className="text-indigo-400">Arsenal</span>
          </h1>
          <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
            Master the weapons of modern warfare. From Python's serpentine precision 
            to C++'s raw power—forge your path to victory.
          </p>
        </motion.div>

        {/* Course Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course, index) => {
            const DifficultyIcon = difficultyIcons[course.difficulty];
            
            return (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link href={`/courses/${course.slug}`}>
                  <div className="group h-full bg-zinc-900/40 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden hover:border-indigo-500/30 transition-all hover:shadow-[0_0_40px_rgba(99,102,241,0.15)]">
                    {/* Thumbnail */}
                    <div className="h-48 bg-gradient-to-br from-zinc-800 to-zinc-900 flex items-center justify-center text-6xl relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      <span className="relative z-10 transform group-hover:scale-110 transition-transform duration-500">
                        {course.thumbnail}
                      </span>
                      
                      {/* Difficulty Badge */}
                      <div className={`absolute top-4 right-4 px-3 py-1 rounded-full border text-xs font-mono font-bold uppercase flex items-center gap-1 ${difficultyColors[course.difficulty]}`}>
                        <DifficultyIcon className="w-3 h-3" />
                        {course.difficulty}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-6">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-xs font-mono text-zinc-500 uppercase">{course.language}</span>
                        <span className="text-zinc-700">•</span>
                        <div className="flex items-center gap-1 text-amber-400">
                          <Star className="w-3 h-3 fill-current" />
                          <span className="text-xs font-mono">{course.rating}</span>
                        </div>
                      </div>

                      <h3 className="text-xl font-bold mb-2 group-hover:text-indigo-400 transition-colors font-mono">
                        {course.title}
                      </h3>
                      <p className="text-zinc-400 text-sm mb-4 line-clamp-2">
                        {course.description}
                      </p>

                      {/* Stats */}
                      <div className="flex items-center gap-4 text-xs text-zinc-500 font-mono mb-4">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {course.duration}
                        </div>
                        <div className="flex items-center gap-1">
                          <Target className="w-3 h-3" />
                          {course.totalModules} modules
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {course.studentsEnrolled.toLocaleString()}
                        </div>
                      </div>

                      {/* Tags */}
                      <div className="flex flex-wrap gap-2 mb-4">
                        {course.tags.map(tag => (
                          <span key={tag} className="px-2 py-1 rounded bg-zinc-800 text-zinc-400 text-xs font-mono">
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* CTA */}
                      <div className="flex items-center justify-between pt-4 border-t border-white/5">
                        <span className="text-xs text-zinc-500 font-mono uppercase">Begin Training</span>
                        <motion.div 
                          className="w-8 h-8 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-500 group-hover:text-white transition-all"
                          whileHover={{ x: 4 }}
                        >
                          <ChevronRight className="w-4 h-4" />
                        </motion.div>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
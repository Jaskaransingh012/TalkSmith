
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Link from 'next/link';
import { useAuth } from '@clerk/clerk-react';
import axios from 'axios';
import {
  Sword,
  Clock,
  Users,
  Star,
  ChevronRight,
  Flame,
  Shield,
  Target,
  Crown,
  Search,
  Filter,
  Zap,
  Trophy,
  Activity,
  BookOpen,
  TrendingUp,
  Clock3,
  CheckCircle2,
  Lock,
  Play,
  MoreHorizontal,
  Bookmark,
  Sparkles,
  Terminal,
  Cpu,
  Database,
  Globe,
  Layers,
  Crosshair,
  Rocket,
  Award,
  BarChart3,
  Grid3X3,
  List,
  X,
  ChevronDown,
  RotateCcw,
  ArrowRight,
  ZapIcon
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

// ─── Types ─────────────────────────────────────────────────────────────────
interface Progress {
  completedModules: number;
  totalModules: number;
  lastAccessed: string;
  timeSpent: number; // minutes
}

interface Course {
  id: string;
  slug: string;
  title: string;
  description: string;
  language: 'python' | 'cpp' | 'java' | 'javascript' | 'typescript';
  languageId: number;
  difficulty: 'recruit' | 'soldier' | 'veteran' | 'elite' | 'legend';
  thumbnail: string;
  totalModules: number;
  duration: string;
  studentsEnrolled: number;
  rating: number;
  tags: string[];
  isEnrolled?: boolean;
  progress?: Progress;
  isPinned?: boolean;
  isNew?: boolean;
  xpReward?: number;
}

interface UserStats {
  totalXP: number;
  level: number;
  streakDays: number;
  coursesCompleted: number;
  coursesInProgress: number;
  battlePoints: number;
  rank: string;
}

// ─── Mock Data for Demo ────────────────────────────────────────────────────
const mockUserStats: UserStats = {
  totalXP: 8450,
  level: 12,
  streakDays: 8,
  coursesCompleted: 3,
  coursesInProgress: 2,
  battlePoints: 1250,
  rank: 'Veteran'
};

const mockCourses: Course[] = [
  {
    id: 'py-001',
    slug: 'python-warfare',
    title: 'Python Warfare',
    description: 'Master Python from basics to advanced algorithms. Conquer data structures, OOP, and battle-tested patterns.',
    language: 'python',
    languageId: 71,
    difficulty: 'recruit',
    thumbnail: '🐍',
    totalModules: 12,
    duration: '18 hours',
    studentsEnrolled: 15420,
    rating: 4.9,
    tags: ['Beginner', 'Data Structures', 'Algorithms'],
    isEnrolled: true,
    isPinned: true,
    xpReward: 1200,
    progress: {
      completedModules: 5,
      totalModules: 12,
      lastAccessed: '2 hours ago',
      timeSpent: 340
    }
  },
  {
    id: 'cpp-001',
    slug: 'cpp-armory',
    title: 'C++ Armory',
    description: 'Forge high-performance weapons with C++. Master memory management, STL, and systems programming.',
    language: 'cpp',
    languageId: 54,
    difficulty: 'soldier',
    thumbnail: '⚔️',
    totalModules: 15,
    duration: '24 hours',
    studentsEnrolled: 8930,
    rating: 4.8,
    tags: ['Intermediate', 'Memory', 'Performance'],
    isEnrolled: true,
    xpReward: 1500,
    progress: {
      completedModules: 2,
      totalModules: 15,
      lastAccessed: '1 day ago',
      timeSpent: 180
    }
  },
  {
    id: 'java-001',
    slug: 'java-fortress',
    title: 'Java Fortress',
    description: 'Build enterprise-grade strongholds with Java. Master OOP, collections, and concurrency.',
    language: 'java',
    languageId: 62,
    difficulty: 'veteran',
    thumbnail: '☕',
    totalModules: 18,
    duration: '30 hours',
    studentsEnrolled: 12150,
    rating: 4.7,
    tags: ['Advanced', 'OOP', 'Enterprise'],
    isNew: true,
    xpReward: 2000
  },
  {
    id: 'js-001',
    slug: 'javascript-blitz',
    title: 'JavaScript Blitz',
    description: 'Lightning-fast web development. DOM manipulation, async programming, and modern ES6+ features.',
    language: 'javascript',
    languageId: 63,
    difficulty: 'recruit',
    thumbnail: '⚡',
    totalModules: 10,
    duration: '15 hours',
    studentsEnrolled: 22100,
    rating: 4.8,
    tags: ['Web', 'Frontend', 'Beginner'],
    xpReward: 1000
  },
  {
    id: 'ts-001',
    slug: 'typescript-tactical',
    title: 'TypeScript Tactical',
    description: 'Type-safe warfare. Advanced types, generics, and enterprise-scale architecture patterns.',
    language: 'typescript',
    languageId: 74,
    difficulty: 'soldier',
    thumbnail: '🔷',
    totalModules: 14,
    duration: '20 hours',
    studentsEnrolled: 6500,
    rating: 4.9,
    tags: ['Type Safety', 'Advanced', 'Enterprise'],
    isNew: true,
    xpReward: 1400
  },
  {
    id: 'rust-001',
    slug: 'rust-revolution',
    title: 'Rust Revolution',
    description: 'Systems programming with zero-cost abstractions. Memory safety without garbage collection.',
    language: 'cpp',
    languageId: 73,
    difficulty: 'elite',
    thumbnail: '🦀',
    totalModules: 20,
    duration: '35 hours',
    studentsEnrolled: 3200,
    rating: 4.9,
    tags: ['Systems', 'Memory Safety', 'Performance'],
    xpReward: 2500
  },
  {
    id: 'go-001',
    slug: 'go-guerrilla',
    title: 'Go Guerrilla',
    description: 'Fast, concurrent backend services. Goroutines, channels, and cloud-native development.',
    language: 'cpp',
    languageId: 60,
    difficulty: 'veteran',
    thumbnail: '🐹',
    totalModules: 16,
    duration: '22 hours',
    studentsEnrolled: 7800,
    rating: 4.6,
    tags: ['Backend', 'Concurrency', 'Cloud'],
    xpReward: 1800
  },
  {
    id: 'sql-001',
    slug: 'sql-siege',
    title: 'SQL Siege',
    description: 'Database warfare. Complex queries, optimization, and data fortress construction.',
    language: 'python',
    languageId: 82,
    difficulty: 'soldier',
    thumbnail: '🗄️',
    totalModules: 11,
    duration: '16 hours',
    studentsEnrolled: 11200,
    rating: 4.7,
    tags: ['Database', 'SQL', 'Backend'],
    xpReward: 1200
  }
];

// ─── Particle System ────────────────────────────────────────────────────────
type Particle = {
  id: number;
  x: string;
  y: string;
  size: number;
  color: string;
  duration: number;
  delay: number;
};

function FloatingParticles() {
  const [particles, setParticles] = useState<Particle[]>([]);
  const id = useRef(0);

  useEffect(() => {
    const colors = ["#6366f1", "#a855f7", "#818cf8", "#c4b5fd", "#fbbf24", "#22d3ee", "#f97316"];
    const spawn = () => {
      const pid = id.current++;
      const p: Particle = {
        id: pid,
        x: `${Math.random() * 100}%`,
        y: `${60 + Math.random() * 40}%`,
        size: 1.5 + Math.random() * 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        duration: 3 + Math.random() * 4,
        delay: Math.random() * 0.5,
      };
      setParticles((prev) => [...prev.slice(-50), p]);
      setTimeout(() => setParticles((prev) => prev.filter((x) => x.id !== pid)), 7000);
    };
    const iv = setInterval(spawn, 300);
    for (let i = 0; i < 15; i++) setTimeout(spawn, i * 100);
    return () => clearInterval(iv);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: p.x,
            top: p.y,
            width: p.size,
            height: p.size,
            background: p.color,
            boxShadow: `0 0 ${p.size * 4}px ${p.color}`,
          }}
          initial={{ opacity: 0, y: 0 }}
          animate={{ opacity: [0, 0.9, 0], y: -150 }}
          transition={{ duration: p.duration, delay: p.delay, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}

// ─── Scanline ──────────────────────────────────────────────────────────────
function Scanline() {
  return (
    <motion.div
      className="fixed left-0 right-0 h-[2px] pointer-events-none z-50"
      style={{ background: "linear-gradient(90deg, transparent, rgba(99,102,241,0.4), rgba(168,85,247,0.4), transparent)" }}
      animate={{ y: ["-10vh", "110vh"] }}
      transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
    />
  );
}

// ─── Glitch Text ───────────────────────────────────────────────────────────
function GlitchText({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <span className="relative z-10">{children}</span>
      <span className="absolute top-0 left-0 z-20 opacity-50 animate-pulse" style={{ color: "#a855f7", clipPath: "inset(0 0 50% 0)" }}>
        {children}
      </span>
      <span className="absolute top-0 left-0 z-20 opacity-30 animate-pulse" style={{ color: "#22d3ee", animationDelay: "0.2s", clipPath: "inset(50% 0 0 0)" }}>
        {children}
      </span>
    </div>
  );
}

// ─── XP Progress Bar ───────────────────────────────────────────────────────
function XPProgressBar({ current, max, level }: { current: number; max: number; level: number }) {
  const progress = (current / max) * 100;
  
  return (
    <div className="relative">
      <div className="flex items-center justify-between mb-2 text-xs font-mono">
        <span className="text-zinc-400">LEVEL {level}</span>
        <span className="text-indigo-400">{current} / {max} XP</span>
      </div>
      <div className="h-3 bg-zinc-800/80 rounded-full overflow-hidden border border-white/[0.08]">
        <motion.div
          className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full relative"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse" />
        </motion.div>
      </div>
    </div>
  );
}

// ─── Stat Card ─────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, value, label, color, trend }: { icon: React.ElementType; value: string | number; label: string; color: string; trend?: string }) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      className="relative group"
    >
      <div className="absolute -inset-[1px] rounded-xl opacity-0 group-hover:opacity-100 transition-opacity blur-sm" style={{ background: `linear-gradient(135deg, ${color}40, transparent)` }} />
      <div className="relative bg-zinc-900/60 backdrop-blur-xl rounded-xl border border-white/[0.08] p-4">
        <div className="flex items-start justify-between">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
            <Icon className="w-5 h-5" style={{ color }} />
          </div>
          {trend && (
            <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              {trend}
            </span>
          )}
        </div>
        <div className="mt-3">
          <div className="text-2xl font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>{value}</div>
          <div className="text-[10px] font-mono text-zinc-500 tracking-wider uppercase">{label}</div>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Difficulty Badge ──────────────────────────────────────────────────────
function DifficultyBadge({ level, showIcon = true }: { level: string; showIcon?: boolean }) {
  const config: Record<string, { icon: React.ElementType; color: string; bg: string; border: string }> = {
    recruit: { icon: Shield, color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" },
    soldier: { icon: Sword, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20" },
    veteran: { icon: Target, color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20" },
    elite: { icon: Crown, color: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/20" },
    legend: { icon: Flame, color: "text-rose-400", bg: "bg-rose-500/10", border: "border-rose-500/20" },
  };
  
  const { icon: Icon, color, bg, border } = config[level] || config.recruit;

  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border ${bg} ${border} ${color}`}>
      {showIcon && <Icon className="w-3 h-3" />}
      <span className="text-[10px] font-mono uppercase tracking-wider font-bold">{level}</span>
    </div>
  );
}

// ─── Course Card ───────────────────────────────────────────────────────────
function CourseCard({ course, index, viewMode }: { course: Course; index: number; viewMode: 'grid' | 'list' }) {
  const isGrid = viewMode === 'grid';
  const progressPercent = course.progress ? (course.progress.completedModules / course.progress.totalModules) * 100 : 0;
  
  if (isGrid) {
    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
        className="group relative"
      >
        <div className="absolute -inset-[1px] rounded-2xl bg-gradient-to-r from-indigo-500/0 via-purple-500/0 to-indigo-500/0 group-hover:from-indigo-500/30 group-hover:via-purple-500/30 group-hover:to-indigo-500/30 transition-all duration-500 blur-sm" />
        
        <Link href={`/courses/${course.slug}`}>
          <div className="relative h-full bg-zinc-900/80 backdrop-blur-xl border border-white/[0.08] rounded-2xl overflow-hidden group-hover:border-indigo-500/30 transition-all duration-300 group-hover:shadow-[0_0_40px_rgba(99,102,241,0.2)]">
            {/* Image Area */}
            <div className="h-44 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-zinc-800 via-zinc-900 to-black" />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-transparent to-transparent z-10" />
              
              <div className="absolute inset-0 flex items-center justify-center text-7xl transform group-hover:scale-110 transition-transform duration-700">
                {course.thumbnail}
              </div>
              
              {/* Badges */}
              <div className="absolute top-3 left-3 z-20 flex flex-col gap-2">
                <DifficultyBadge level={course.difficulty} />
                {course.isNew && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-rose-500/20 border border-rose-500/30 text-rose-400 text-[10px] font-mono uppercase tracking-wider font-bold">
                    <Sparkles className="w-3 h-3" />
                    New
                  </span>
                )}
              </div>
              
              {course.isEnrolled && (
                <div className="absolute top-3 right-3 z-20">
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 text-[10px] font-mono uppercase tracking-wider font-bold">
                    <CheckCircle2 className="w-3 h-3" />
                    Enrolled
                  </span>
                </div>
              )}

              {/* Progress Overlay for Enrolled */}
              {course.isEnrolled && course.progress && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-zinc-800 z-20">
                  <motion.div
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercent}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                  />
                </div>
              )}
            </div>

            {/* Content */}
            <div className="p-5">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-mono text-zinc-500 uppercase">{course.language}</span>
                <span className="text-zinc-700">•</span>
                <div className="flex items-center gap-1 text-amber-400">
                  <Star className="w-3 h-3 fill-current" />
                  <span className="text-xs font-mono">{course.rating}</span>
                </div>
                <span className="text-zinc-700">•</span>
                <span className="text-xs font-mono text-zinc-500">{course.xpReward} XP</span>
              </div>

              <h3 className="text-lg font-bold text-white mb-2 group-hover:text-indigo-400 transition-colors line-clamp-1" style={{ fontFamily: "'Syne', sans-serif" }}>
                {course.title}
              </h3>
              
              <p className="text-zinc-400 text-sm mb-4 line-clamp-2">
                {course.description}
              </p>

              {/* Stats Row */}
              <div className="flex items-center gap-4 text-xs text-zinc-500 font-mono mb-4">
                <div className="flex items-center gap-1">
                  <Clock3 className="w-3.5 h-3.5" />
                  {course.duration}
                </div>
                <div className="flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5" />
                  {course.totalModules} modules
                </div>
                <div className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" />
                  {(course.studentsEnrolled / 1000).toFixed(1)}k
                </div>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {course.tags.slice(0, 3).map(tag => (
                  <span key={tag} className="px-2 py-0.5 rounded bg-zinc-800/80 text-zinc-400 text-[10px] font-mono border border-white/[0.05]">
                    {tag}
                  </span>
                ))}
              </div>

              {/* Action */}
              <div className="flex items-center justify-between pt-4 border-t border-white/[0.06]">
                {course.isEnrolled && course.progress ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-400 font-mono">{Math.round(progressPercent)}% Complete</span>
                    <span className="text-xs text-zinc-600">•</span>
                    <span className="text-xs text-zinc-500 font-mono">{course.progress.lastAccessed}</span>
                  </div>
                ) : (
                  <span className="text-xs text-zinc-500 font-mono uppercase tracking-wider">Start Training</span>
                )}
                
                <motion.div
                  className="w-8 h-8 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-500 group-hover:text-white transition-all"
                  whileHover={{ x: 4 }}
                >
                  {course.isEnrolled ? <Play className="w-4 h-4 ml-0.5" /> : <ChevronRight className="w-4 h-4" />}
                </motion.div>
              </div>
            </div>
          </div>
        </Link>
      </motion.div>
    );
  }

  // List View
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className="group relative"
    >
      <Link href={`/courses/${course.slug}`}>
        <div className="relative flex items-center gap-6 bg-zinc-900/60 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-4 hover:border-indigo-500/30 transition-all hover:bg-zinc-900/80">
          {/* Thumbnail */}
          <div className="w-24 h-24 rounded-xl bg-gradient-to-br from-zinc-800 to-zinc-900 flex items-center justify-center text-4xl flex-shrink-0 border border-white/[0.06]">
            {course.thumbnail}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <DifficultyBadge level={course.difficulty} />
              {course.isEnrolled && (
                <span className="text-[10px] font-mono text-indigo-400 uppercase">Enrolled</span>
              )}
              {course.isNew && (
                <span className="text-[10px] font-mono text-rose-400 uppercase">New</span>
              )}
            </div>
            
            <h3 className="text-lg font-bold text-white mb-1 group-hover:text-indigo-400 transition-colors" style={{ fontFamily: "'Syne', sans-serif" }}>
              {course.title}
            </h3>
            
            <p className="text-zinc-400 text-sm mb-2 line-clamp-1">{course.description}</p>
            
            <div className="flex items-center gap-4 text-xs text-zinc-500 font-mono">
              <span className="uppercase">{course.language}</span>
              <span>•</span>
              <span>{course.duration}</span>
              <span>•</span>
              <span>{course.totalModules} modules</span>
              <span>•</span>
              <span className="text-amber-400">★ {course.rating}</span>
            </div>
          </div>

          {/* Progress or XP */}
          <div className="flex-shrink-0 w-32">
            {course.isEnrolled && course.progress ? (
              <div className="text-right">
                <div className="text-sm font-bold text-white mb-1">{Math.round(progressPercent)}%</div>
                <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full" style={{ width: `${progressPercent}%` }} />
                </div>
                <div className="text-xs text-zinc-500 mt-1 font-mono">{course.progress.completedModules}/{course.progress.totalModules} modules</div>
              </div>
            ) : (
              <div className="text-right">
                <div className="text-sm font-bold text-indigo-400">+{course.xpReward} XP</div>
                <div className="text-xs text-zinc-500 font-mono">Reward</div>
              </div>
            )}
          </div>

          {/* Arrow */}
          <ChevronRight className="w-5 h-5 text-zinc-600 group-hover:text-indigo-400 transition-colors" />
        </div>
      </Link>
    </motion.div>
  );
}


// ─── Filter Section ────────────────────────────────────────────────────────

function FilterSection({ 
  filters, 
  setFilters, 
  searchQuery, 
  setSearchQuery,
  viewMode,
  setViewMode,
  sortBy,
  setSortBy
}: { 
  filters: any;
  setFilters: (f: any) => void;
  searchQuery: string;
  setSearchQuery: (s: string) => void;
  viewMode: 'grid' | 'list';
  setViewMode: (v: 'grid' | 'list') => void;
  sortBy: string;
  setSortBy: (s: string) => void;
}) {
  const difficulties = ['recruit', 'soldier', 'veteran', 'elite', 'legend'];
  const languages = [
    { id: 'python', label: 'Python', icon: '🐍' },
    { id: 'cpp', label: 'C++', icon: '⚔️' },
    { id: 'java', label: 'Java', icon: '☕' },
    { id: 'javascript', label: 'JavaScript', icon: '⚡' },
    { id: 'typescript', label: 'TypeScript', icon: '🔷' },
  ];

  const toggleDifficulty = (diff: string) => {
    setFilters((prev: any) => ({
      ...prev,
      difficulties: prev.difficulties.includes(diff)
        ? prev.difficulties.filter((d: string) => d !== diff)
        : [...prev.difficulties, diff]
    }));
  };

  const toggleLanguage = (lang: string) => {
    setFilters((prev: any) => ({
      ...prev,
      languages: prev.languages.includes(lang)
        ? prev.languages.filter((l: string) => l !== lang)
        : [...prev.languages, lang]
    }));
  };

  return (
    <div className="space-y-6">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search arsenal..."
          className="w-full bg-zinc-900/60 border border-white/[0.08] rounded-xl pl-10 pr-4 py-3 text-sm text-white font-mono placeholder-zinc-600 focus:outline-none focus:border-indigo-500/50 transition-all"
        />
      </div>

      {/* View Toggle & Sort */}
      <div className="flex items-center gap-3">
        <div className="flex bg-zinc-900/60 border border-white/[0.08] rounded-lg p-1">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-md transition-all ${viewMode === 'grid' ? 'bg-indigo-500/20 text-indigo-400' : 'text-zinc-500 hover:text-zinc-300'}`}
          >
            <Grid3X3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-md transition-all ${viewMode === 'list' ? 'bg-indigo-500/20 text-indigo-400' : 'text-zinc-500 hover:text-zinc-300'}`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
        
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="flex-1 bg-zinc-900/60 border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-zinc-300 font-mono focus:outline-none focus:border-indigo-500/50"
        >
          <option value="recommended">Recommended</option>
          <option value="newest">Newest First</option>
          <option value="rating">Highest Rated</option>
          <option value="difficulty">Difficulty</option>
          <option value="students">Most Popular</option>
        </select>
      </div>

      {/* Difficulty Filter */}
      <div>
        <h4 className="text-xs font-mono text-zinc-500 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Target className="w-3.5 h-3.5" />
          Difficulty Tier
        </h4>
        <div className="space-y-2">
          {difficulties.map((diff) => (
            <button
              key={diff}
              onClick={() => toggleDifficulty(diff)}
              className={`w-full flex items-center justify-between p-2.5 rounded-lg border transition-all ${
                filters.difficulties.includes(diff)
                  ? 'border-indigo-500/30 bg-indigo-500/10'
                  : 'border-white/[0.06] bg-zinc-900/40 hover:border-white/[0.12]'
              }`}
            >
              <DifficultyBadge level={diff} />
              {filters.difficulties.includes(diff) && <CheckCircle2 className="w-4 h-4 text-indigo-400" />}
            </button>
          ))}
        </div>
      </div>

      {/* Language Filter */}
      <div>
        <h4 className="text-xs font-mono text-zinc-500 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Terminal className="w-3.5 h-3.5" />
          Language
        </h4>
        <div className="space-y-2">
          {languages.map((lang) => (
            <button
              key={lang.id}
              onClick={() => toggleLanguage(lang.id)}
              className={`w-full flex items-center justify-between p-2.5 rounded-lg border transition-all ${
                filters.languages.includes(lang.id)
                  ? 'border-indigo-500/30 bg-indigo-500/10'
                  : 'border-white/[0.06] bg-zinc-900/40 hover:border-white/[0.12]'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">{lang.icon}</span>
                <span className="text-sm text-zinc-300 font-mono">{lang.label}</span>
              </div>
              {filters.languages.includes(lang.id) && <CheckCircle2 className="w-4 h-4 text-indigo-400" />}
            </button>
          ))}
        </div>
      </div>

      {/* Status Filters */}
      <div>
        <h4 className="text-xs font-mono text-zinc-500 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Bookmark className="w-3.5 h-3.5" />
          Status
        </h4>
        <div className="space-y-2">
          {[
            { id: 'enrolled', label: 'My Training', icon: CheckCircle2 },
            { id: 'new', label: 'New Arrivals', icon: Sparkles },
            { id: 'pinned', label: 'Pinned', icon: Bookmark },
          ].map((status) => (
            <button
              key={status.id}
              onClick={() => setFilters((prev: any) => ({ ...prev, status: prev.status === status.id ? null : status.id }))}
              className={`w-full flex items-center justify-between p-2.5 rounded-lg border transition-all ${
                filters.status === status.id
                  ? 'border-indigo-500/30 bg-indigo-500/10'
                  : 'border-white/[0.06] bg-zinc-900/40 hover:border-white/[0.12]'
              }`}
            >
              <div className="flex items-center gap-2">
                <status.icon className="w-4 h-4 text-zinc-400" />
                <span className="text-sm text-zinc-300 font-mono">{status.label}</span>
              </div>
              {filters.status === status.id && <CheckCircle2 className="w-4 h-4 text-indigo-400" />}
            </button>
          ))}
        </div>
      </div>

      {/* Clear Filters */}
      <button
        onClick={() => {
          setFilters({ difficulties: [], languages: [], status: null });
          setSearchQuery('');
        }}
        className="w-full flex items-center justify-center gap-2 p-3 rounded-lg border border-white/[0.08] text-zinc-400 hover:text-white hover:border-white/[0.15] transition-all text-sm font-mono"
      >
        <RotateCcw className="w-4 h-4" />
        Reset Filters
      </button>
    </div>
  );
}

// ─── Enrolled Course Mini Card ─────────────────────────────────────────────
function EnrolledMiniCard({ course }: { course: Course }) {
  const progress = course.progress ? (course.progress.completedModules / course.progress.totalModules) * 100 : 0;
  
  return (
    <Link href={`/courses/${course.slug}`}>
      <motion.div
        whileHover={{ x: 4 }}
        className="group flex items-center gap-3 p-3 rounded-xl bg-zinc-900/40 border border-white/[0.06] hover:border-indigo-500/30 hover:bg-zinc-900/60 transition-all cursor-pointer"
      >
        <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-zinc-800 to-zinc-900 flex items-center justify-center text-2xl border border-white/[0.06] flex-shrink-0">
          {course.thumbnail}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-medium text-white truncate group-hover:text-indigo-400 transition-colors">{course.title}</h4>
          <div className="flex items-center gap-2 mt-1">
            <div className="h-1.5 w-20 bg-zinc-800 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full" style={{ width: `${progress}%` }} />
            </div>
            <span className="text-xs text-zinc-500 font-mono">{Math.round(progress)}%</span>
          </div>
        </div>
        <Play className="w-4 h-4 text-zinc-600 group-hover:text-indigo-400 transition-colors" />
      </motion.div>
    </Link>
  );
}


// ─── Main Page Component ───────────────────────────────────────────────────
export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>(mockCourses);
  const [filteredCourses, setFilteredCourses] = useState<Course[]>(mockCourses);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('recommended');
  const [filters, setFilters] = useState({
    difficulties: [],
    languages: [],
    status: null as string | null,
  });
  const [activeTab, setActiveTab] = useState('all'); // all, enrolled, recommended
  const containerRef = useRef<HTMLDivElement>(null);

  // Filter and sort courses
  useEffect(() => {
    let result = [...courses];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(c => 
        c.title.toLowerCase().includes(query) ||
        c.description.toLowerCase().includes(query) ||
        c.tags.some(t => t.toLowerCase().includes(query))
      );
    }

    // Difficulty filter
    if (filters.difficulties.length > 0) {
      result = result.filter(c => filters.difficulties.includes(c.difficulty));
    }

    // Language filter
    if (filters.languages.length > 0) {
      result = result.filter(c => filters.languages.includes(c.language));
    }

    // Status filter
    if (filters.status) {
      if (filters.status === 'enrolled') result = result.filter(c => c.isEnrolled);
      if (filters.status === 'new') result = result.filter(c => c.isNew);
      if (filters.status === 'pinned') result = result.filter(c => c.isPinned);
    }

    // Tab filter
    if (activeTab === 'enrolled') result = result.filter(c => c.isEnrolled);
    if (activeTab === 'recommended') result = result.filter(c => !c.isEnrolled);

    // Sorting
    switch (sortBy) {
      case 'newest':
        result = result.sort((a, b) => (a.isNew === b.isNew ? 0 : a.isNew ? -1 : 1));
        break;
      case 'rating':
        result = result.sort((a, b) => b.rating - a.rating);
        break;
      case 'difficulty':
        const diffOrder = ['recruit', 'soldier', 'veteran', 'elite', 'legend'];
        result = result.sort((a, b) => diffOrder.indexOf(a.difficulty) - diffOrder.indexOf(b.difficulty));
        break;
      case 'students':
        result = result.sort((a, b) => b.studentsEnrolled - a.studentsEnrolled);
        break;
    }

    setFilteredCourses(result);
  }, [courses, searchQuery, filters, sortBy, activeTab]);

  // GSAP animations
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".course-card",
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.08, ease: "power2.out", scrollTrigger: { trigger: ".course-card", start: "top 90%" } }
      );
    }, containerRef);
    return () => ctx.revert();
  }, [filteredCourses, viewMode]);

  const enrolledCourses = courses.filter(c => c.isEnrolled);
  const pinnedCourses = courses.filter(c => c.isPinned);
  const newCourses = courses.filter(c => c.isNew);

  return (
    <div
      ref={containerRef}
      className="min-h-screen text-white overflow-x-hidden selection:bg-indigo-500/30"
      style={{ background: "#0a0a0f", fontFamily: "'DM Sans', sans-serif" }}
    >
      {/* Google Fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500&family=JetBrains+Mono:wght@400;500&display=swap');
      `}</style>

      {/* Background */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(rgba(99,102,241,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.03) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />
      <div
        className="fixed pointer-events-none"
        style={{
          top: "-20%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "120vw",
          height: "60vh",
          background: "radial-gradient(ellipse, rgba(99,102,241,0.12) 0%, transparent 60%)",
        }}
      />
      <FloatingParticles />
      <Scanline />

      {/* Corner Brackets */}
      {[
        { style: { top: 20, left: 20 } },
        { style: { top: 20, right: 20, transform: "scaleX(-1)" } },
        { style: { bottom: 20, left: 20, transform: "scaleY(-1)" } },
        { style: { bottom: 20, right: 20, transform: "scale(-1)" } },
      ].map(({ style }, i) => (
        <div key={i} className="fixed w-10 h-10 pointer-events-none z-20" style={style}>
          <div className="absolute w-[2px] h-full rounded-full bg-indigo-500/50" />
          <div className="absolute w-full h-[2px] rounded-full bg-indigo-500/50" />
        </div>
      ))}

      {/* ── Hero Section ── */}
      <header className="pt-24 pb-12 px-6 relative z-10">
        <div className="max-w-7xl mx-auto">
          {/* User Stats Bar */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-6 rounded-2xl bg-zinc-900/60 backdrop-blur-xl border border-white/[0.08]"
          >
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-3xl border border-indigo-500/30 shadow-[0_0_30px_rgba(99,102,241,0.3)]">
                  <Crown className="w-8 h-8 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono text-indigo-400 uppercase tracking-wider">{mockUserStats.rank}</span>
                    <span className="text-zinc-700">•</span>
                    <span className="text-xs font-mono text-zinc-500">Lvl {mockUserStats.level}</span>
                  </div>
                  <h2 className="text-2xl font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>Commander</h2>
                </div>
              </div>

              <div className="flex-1 max-w-md">
                <XPProgressBar current={mockUserStats.totalXP % 1000} max={1000} level={mockUserStats.level} />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <StatCard icon={Trophy} value={mockUserStats.coursesCompleted} label="Completed" color="#fbbf24" trend="+1" />
                <StatCard icon={Activity} value={mockUserStats.coursesInProgress} label="In Progress" color="#22d3ee" />
                <StatCard icon={Zap} value={mockUserStats.streakDays} label="Day Streak" color="#f97316" />
              </div>
            </div>
          </motion.div>

          {/* Header Content */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 mb-4"
              >
                <Sword className="w-4 h-4 text-indigo-400" />
                <span className="text-xs font-mono text-indigo-300 tracking-widest uppercase">Combat Training Grounds</span>
              </motion.div>
              
              <GlitchText className="text-5xl md:text-6xl font-black tracking-tight mb-3 block" style={{ fontFamily: "'Syne', sans-serif" }}>
                CHOOSE YOUR ARSENAL
              </GlitchText>
              
              <p className="text-lg text-zinc-400 font-light max-w-2xl">
                Master the weapons of modern warfare. From Python's serpentine precision to C++'s raw power—forge your path to victory.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link href="/courses/upload">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-mono text-sm tracking-wider shadow-[0_0_30px_rgba(99,102,241,0.4)] hover:shadow-[0_0_50px_rgba(99,102,241,0.6)] transition-all flex items-center gap-2"
                >
                  <Rocket className="w-4 h-4" />
                  Forge Course
                </motion.button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* ── Enrolled Courses Strip ── */}
      {enrolledCourses.length > 0 && (
        <section className="px-6 mb-12 relative z-10">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center">
                  <Activity className="w-5 h-5 text-indigo-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>Active Training</h2>
                  <p className="text-xs font-mono text-zinc-500">{enrolledCourses.length} courses in progress</p>
                </div>
              </div>
              <Link href="/dashboard" className="text-sm text-indigo-400 hover:text-indigo-300 font-mono flex items-center gap-1 transition-colors">
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {enrolledCourses.slice(0, 3).map((course, idx) => (
                <EnrolledMiniCard key={course.id} course={course} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Main Content ── */}
      <main className="px-6 pb-24 max-w-7xl mx-auto relative z-10">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <aside className="lg:w-64 flex-shrink-0">
            <div className="sticky top-24 space-y-6">
              <div className="p-5 rounded-2xl bg-zinc-900/60 backdrop-blur-xl border border-white/[0.08]">
                <div className="flex items-center gap-2 mb-6">
                  <Filter className="w-5 h-5 text-indigo-400" />
                  <h3 className="font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>Filters</h3>
                </div>
                <FilterSection
                  filters={filters}
                  setFilters={setFilters}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  viewMode={viewMode}
                  setViewMode={setViewMode}
                  sortBy={sortBy}
                  setSortBy={setSortBy}
                />
              </div>

              {/* Quick Stats */}
              <div className="p-5 rounded-2xl bg-zinc-900/60 backdrop-blur-xl border border-white/[0.08] space-y-4">
                <h3 className="font-bold text-white text-sm" style={{ fontFamily: "'Syne', sans-serif" }}>Arsenal Intel</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-zinc-400 font-mono">
                    <span>Total Courses</span>
                    <span className="text-white">{courses.length}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400 font-mono">
                    <span>Enrolled</span>
                    <span className="text-indigo-400">{enrolledCourses.length}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400 font-mono">
                    <span>New This Week</span>
                    <span className="text-rose-400">{newCourses.length}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400 font-mono">
                    <span>Completion Rate</span>
                    <span className="text-emerald-400">68%</span>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Course Grid */}
          <div className="flex-1">
            {/* Tabs */}
            <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
              {[
                { id: 'all', label: 'All Weapons', count: courses.length },
                { id: 'enrolled', label: 'My Arsenal', count: enrolledCourses.length },
                { id: 'recommended', label: 'Recommended', count: courses.filter(c => !c.isEnrolled).length },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-lg font-mono text-sm whitespace-nowrap transition-all ${
                    activeTab === tab.id
                      ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                      : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'
                  }`}
                >
                  {tab.label}
                  <span className={`ml-2 text-xs ${activeTab === tab.id ? 'text-indigo-300' : 'text-zinc-600'}`}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            {/* Results Count */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-zinc-500 font-mono">
                Showing {filteredCourses.length} {filteredCourses.length === 1 ? 'course' : 'courses'}
                {searchQuery && ` for "${searchQuery}"`}
              </p>
            </div>

            {/* Grid */}
            <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6" : "space-y-4"}>
              <AnimatePresence mode="popLayout">
                {filteredCourses.map((course, index) => (
                  <CourseCard key={course.id} course={course} index={index} viewMode={viewMode} />
                ))}
              </AnimatePresence>
            </div>

            {filteredCourses.length === 0 && (
              <div className="text-center py-20">
                <div className="w-20 h-20 rounded-full bg-zinc-900/60 border border-white/[0.08] flex items-center justify-center mx-auto mb-4">
                  <Search className="w-8 h-8 text-zinc-600" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2" style={{ fontFamily: "'Syne', sans-serif" }}>No courses found</h3>
                <p className="text-zinc-500 font-mono">Adjust your filters to find training modules</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] py-8 px-6 relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Sword className="w-4 h-4 text-white" />
            </div>
            <span className="font-mono text-xs text-zinc-600">TALKSMITH ARSENAL © 2024</span>
          </div>
          <div className="flex gap-6 text-xs font-mono text-zinc-600">
            <span className="hover:text-zinc-300 cursor-pointer transition-colors">Field Manual</span>
            <span className="hover:text-zinc-300 cursor-pointer transition-colors">Intel Network</span>
            <span className="hover:text-zinc-300 cursor-pointer transition-colors">System Status</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

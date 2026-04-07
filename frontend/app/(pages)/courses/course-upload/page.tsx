'use client';

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import axios from "axios";
import { useAuth } from "@clerk/clerk-react";
import {
  Upload,
  Plus,
  Trash2,
  Code,
  BookOpen,
  Target,
  Zap,
  Shield,
  Sword,
  Crown,
  ChevronDown,
  ChevronUp,
  Save,
  AlertCircle,
  CheckCircle2,
  Terminal,
  Cpu,
  Database,
  Globe,
  Layers,
  Clock,
  Users,
  Star,
  Sparkles,
  RotateCcw,
  Play,
  Lock,
  Unlock,
  FileCode,
  TestTube,
  Lightbulb,
  X,
  GripVertical,
  Send,
  Hammer,
  Flame,
  Crosshair,
  Badge,
  Radio,
  Activity
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

// ─── Types ─────────────────────────────────────────────────────────────────
interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
  description: string;
  isHidden: boolean;
}

interface CodingChallenge {
  id: string;
  title: string;
  problem: string;
  starterCode: string;
  testCases: TestCase[];
  hints: string[];
}

interface Module {
  id: string;
  title: string;
  description: string;
  type: 'lesson' | 'coding';
  duration: string;
  locked: boolean;
  codingChallenge?: CodingChallenge;
}

interface Course {
  id: string;
  slug: string;
  title: string;
  description: string;
  language: 'python' | 'cpp' | 'java' | 'javascript' | 'typescript';
  languageId: number;
  difficulty: 'recruit' | 'soldier' | 'veteran' | 'elite' | 'warlord';
  thumbnail: string;
  totalModules: number;
  duration: string;
  tags: string[];
  modules: Module[];
}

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

// ─── Glitch Effect ──────────────────────────────────────────────────────────
function GlitchText({ children, className, style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`relative ${className}`} style={style}>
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

// ─── Game Button ────────────────────────────────────────────────────────────
function GameButton({ children, variant = "primary", className = "", onClick, icon: Icon, disabled = false }: { children: React.ReactNode; variant?: "primary" | "secondary" | "danger" | "ghost"; className?: string; onClick?: () => void; icon?: React.ElementType; disabled?: boolean }) {
  const variants = {
    primary: "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-[0_0_30px_rgba(99,102,241,0.4)] hover:shadow-[0_0_50px_rgba(99,102,241,0.6)] disabled:opacity-50",
    secondary: "bg-zinc-900/80 backdrop-blur-xl border border-white/[0.08] text-zinc-300 hover:text-white hover:border-indigo-500/40",
    danger: "bg-red-950/50 border border-red-500/30 text-red-400 hover:bg-red-900/50 hover:border-red-500/50",
    ghost: "text-zinc-400 hover:text-white hover:bg-white/5",
  };

  return (
    <motion.button
      whileHover={disabled ? {} : { scale: 1.02 }}
      whileTap={disabled ? {} : { scale: 0.97 }}
      onClick={onClick}
      disabled={disabled}
      className={`relative overflow-hidden px-6 py-3 rounded-xl font-mono text-sm tracking-wider transition-all duration-300 flex items-center justify-center gap-2 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
    >
      {variant === "primary" && !disabled && (
        <div className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity" style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.15), transparent)" }} />
      )}
      {Icon && <Icon className="w-4 h-4" />}
      {children}
    </motion.button>
  );
}

// ─── Input Field ────────────────────────────────────────────────────────────
function InputField({ label, value, onChange, type = "text", icon: Icon, placeholder = "", required = false, className = "" }: { label: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; type?: string; icon?: React.ElementType; placeholder?: string; required?: boolean; className?: string }) {
  return (
    <div className={`group ${className}`}>
      <label className="block text-[11px] font-mono text-zinc-500 tracking-widest uppercase mb-2 group-focus-within:text-indigo-400 transition-colors">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      <div className="relative">
        {Icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2">
            <Icon className="w-4 h-4 text-zinc-600 group-focus-within:text-indigo-400 transition-colors" />
          </div>
        )}
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          className="w-full bg-zinc-900/60 border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white font-mono placeholder-zinc-600 focus:outline-none focus:border-indigo-500/50 transition-all duration-300"
          style={{ fontFamily: "'JetBrains Mono', monospace", paddingLeft: Icon ? "2.5rem" : "1rem" }}
        />
        <div className="absolute inset-0 rounded-xl opacity-0 group-focus-within:opacity-100 transition-opacity pointer-events-none" style={{ boxShadow: "inset 0 0 20px rgba(99,102,241,0.1)" }} />
      </div>
    </div>
  );
}

// ─── TextArea Field ─────────────────────────────────────────────────────────
function TextAreaField({ label, value, onChange, placeholder = "", required = false, rows = 4 }: { label: string; value: string; onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void; placeholder?: string; required?: boolean; rows?: number }) {
  return (
    <div className="group">
      <label className="block text-[11px] font-mono text-zinc-500 tracking-widest uppercase mb-2 group-focus-within:text-indigo-400 transition-colors">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      <div className="relative">
        <textarea
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          rows={rows}
          className="w-full bg-zinc-900/60 border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white font-mono placeholder-zinc-600 focus:outline-none focus:border-indigo-500/50 transition-all duration-300 resize-none"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        />
        <div className="absolute inset-0 rounded-xl opacity-0 group-focus-within:opacity-100 transition-opacity pointer-events-none" style={{ boxShadow: "inset 0 0 20px rgba(99,102,241,0.1)" }} />
      </div>
    </div>
  );
}

// ─── Select Field ───────────────────────────────────────────────────────────
function SelectField({ label, value, onChange, options, icon: Icon, required = false }: { label: string; value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; options: { value: string; label: string; color?: string }[]; icon?: React.ElementType; required?: boolean }) {
  return (
    <div className="group">
      <label className="block text-[11px] font-mono text-zinc-500 tracking-widest uppercase mb-2 group-focus-within:text-indigo-400 transition-colors">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      <div className="relative">
        {Icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10">
            <Icon className="w-4 h-4 text-zinc-600 group-focus-within:text-indigo-400 transition-colors" />
          </div>
        )}
        <select
          value={value}
          onChange={onChange}
          required={required}
          className="w-full bg-zinc-900/60 border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white font-mono focus:outline-none focus:border-indigo-500/50 transition-all duration-300 appearance-none cursor-pointer"
          style={{ fontFamily: "'JetBrains Mono', monospace", paddingLeft: Icon ? "2.5rem" : "1rem" }}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} style={{ color: opt.color || "inherit" }}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 pointer-events-none" />
      </div>
    </div>
  );
}

// ─── Difficulty Badge ───────────────────────────────────────────────────────
function DifficultyBadge({ level }: { level: string }) {
  const colors: Record<string, string> = {
    recruit: "#22d3ee",
    soldier: "#4ade80",
    veteran: "#a855f7",
    elite: "#f97316",
    warlord: "#ef4444",
  };
  
  const icons: Record<string, React.ElementType> = {
    recruit: Shield,
    soldier: Sword,
    veteran: Target,
    elite: Crown,
    warlord: Flame,
  };
  
  const Icon = icons[level] || Shield;
  const color = colors[level] || "#22d3ee";

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border" style={{ borderColor: `${color}40`, background: `${color}10` }}>
      <Icon className="w-3.5 h-3.5" style={{ color }} />
      <span className="text-xs font-mono uppercase tracking-wider" style={{ color }}>{level}</span>
    </div>
  );
}

// ─── Module Card ────────────────────────────────────────────────────────────
function ModuleEditor({ module, index, onUpdate, onDelete, onMove }: { module: Module; index: number; onUpdate: (module: Module) => void; onDelete: () => void; onMove: (direction: 'up' | 'down') => void }) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [activeTab, setActiveTab] = useState<'details' | 'challenge'>('details');

  const addTestCase = () => {
    if (!module.codingChallenge) return;
    const newTestCase: TestCase = {
      id: `tc-${Date.now()}`,
      input: '',
      expectedOutput: '',
      description: '',
      isHidden: false,
    };
    onUpdate({
      ...module,
      codingChallenge: {
        ...module.codingChallenge,
        testCases: [...module.codingChallenge.testCases, newTestCase],
      },
    });
  };

  const updateTestCase = (tcId: string, field: keyof TestCase, value: any) => {
    if (!module.codingChallenge) return;
    onUpdate({
      ...module,
      codingChallenge: {
        ...module.codingChallenge,
        testCases: module.codingChallenge.testCases.map((tc) =>
          tc.id === tcId ? { ...tc, [field]: value } : tc
        ),
      },
    });
  };

  const removeTestCase = (tcId: string) => {
    if (!module.codingChallenge) return;
    onUpdate({
      ...module,
      codingChallenge: {
        ...module.codingChallenge,
        testCases: module.codingChallenge.testCases.filter((tc) => tc.id !== tcId),
      },
    });
  };

  const addHint = () => {
    if (!module.codingChallenge) return;
    onUpdate({
      ...module,
      codingChallenge: {
        ...module.codingChallenge,
        hints: [...module.codingChallenge.hints, ''],
      },
    });
  };

  const updateHint = (idx: number, value: string) => {
    if (!module.codingChallenge) return;
    const newHints = [...module.codingChallenge.hints];
    newHints[idx] = value;
    onUpdate({
      ...module,
      codingChallenge: { ...module.codingChallenge, hints: newHints },
    });
  };

  const removeHint = (idx: number) => {
    if (!module.codingChallenge) return;
    onUpdate({
      ...module,
      codingChallenge: {
        ...module.codingChallenge,
        hints: module.codingChallenge.hints.filter((_, i) => i !== idx),
      },
    });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative group"
    >
      <div className="absolute -inset-[1px] rounded-2xl bg-gradient-to-r from-indigo-500/20 via-purple-500/20 to-indigo-500/20 opacity-0 group-hover:opacity-100 transition-opacity blur-sm" />
      <div className="relative bg-zinc-900/80 backdrop-blur-xl rounded-2xl border border-white/[0.08] overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-4 p-4 border-b border-white/[0.06]">
          <div className="flex items-center gap-2">
            <button onClick={() => onMove('up')} className="p-1 hover:bg-white/5 rounded transition-colors" disabled={index === 0}>
              <ChevronUp className={`w-4 h-4 ${index === 0 ? 'text-zinc-700' : 'text-zinc-400'}`} />
            </button>
            <button onClick={() => onMove('down')} className="p-1 hover:bg-white/5 rounded transition-colors">
              <ChevronDown className="w-4 h-4 text-zinc-400" />
            </button>
          </div>
          
          <div className="flex-1 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${module.type === 'coding' ? 'bg-indigo-500/20 border border-indigo-500/30' : 'bg-zinc-800 border border-white/[0.08]'}`}>
              {module.type === 'coding' ? <Code className="w-5 h-5 text-indigo-400" /> : <BookOpen className="w-5 h-5 text-zinc-400" />}
            </div>
            <div>
              <input
                type="text"
                value={module.title}
                onChange={(e) => onUpdate({ ...module, title: e.target.value })}
                className="bg-transparent text-white font-medium focus:outline-none w-full"
                placeholder="Module Title"
              />
              <div className="flex items-center gap-2 text-xs text-zinc-500 font-mono">
                <span>MODULE {String(index + 1).padStart(2, '0')}</span>
                <span>•</span>
                <span className={module.type === 'coding' ? 'text-indigo-400' : 'text-zinc-400'}>{module.type.toUpperCase()}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-2 hover:bg-white/5 rounded-lg transition-colors"
            >
              {isExpanded ? <ChevronUp className="w-5 h-5 text-zinc-400" /> : <ChevronDown className="w-5 h-5 text-zinc-400" />}
            </button>
            <button onClick={onDelete} className="p-2 hover:bg-red-500/10 rounded-lg transition-colors group/delete">
              <Trash2 className="w-5 h-5 text-zinc-500 group-hover/delete:text-red-400 transition-colors" />
            </button>
          </div>
        </div>

        {/* Content */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: "auto" }}
              exit={{ height: 0 }}
              className="overflow-hidden"
            >
              <div className="p-4 space-y-4">
                {module.type === 'coding' && (
                  <div className="flex gap-2 mb-4">
                    <button
                      onClick={() => setActiveTab('details')}
                      className={`px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-all ${activeTab === 'details' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'text-zinc-500 hover:text-zinc-300'}`}
                    >
                      Details
                    </button>
                    <button
                      onClick={() => setActiveTab('challenge')}
                      className={`px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-all flex items-center gap-2 ${activeTab === 'challenge' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'text-zinc-500 hover:text-zinc-300'}`}
                    >
                      <Terminal className="w-3.5 h-3.5" />
                      Coding Challenge
                    </button>
                  </div>
                )}

                {activeTab === 'details' && (
                  <div className="space-y-4">
                    <TextAreaField
                      label="Description"
                      value={module.description}
                      onChange={(e) => onUpdate({ ...module, description: e.target.value })}
                      placeholder="What will warriors learn in this module?"
                      rows={2}
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <InputField
                        label="Duration"
                        value={module.duration}
                        onChange={(e) => onUpdate({ ...module, duration: e.target.value })}
                        placeholder="e.g. 45 min"
                        icon={Clock}
                      />
                      <div className="flex items-end">
                        <label className="flex items-center gap-3 cursor-pointer group">
                          <div className={`relative w-12 h-6 rounded-full transition-all duration-300 ${module.locked ? 'bg-zinc-700' : 'bg-gradient-to-r from-indigo-500 to-purple-600'}`}>
                            <motion.div
                              className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-lg"
                              animate={{ left: module.locked ? "2px" : "calc(100% - 22px)" }}
                              transition={{ type: "spring", stiffness: 500, damping: 30 }}
                            />
                          </div>
                          <span className="text-sm font-mono text-zinc-400 group-hover:text-zinc-300 transition-colors flex items-center gap-2">
                            {module.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                            {module.locked ? 'Locked' : 'Unlocked'}
                          </span>
                          <input
                            type="checkbox"
                            checked={!module.locked}
                            onChange={(e) => onUpdate({ ...module, locked: !e.target.checked })}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'challenge' && module.codingChallenge && (
                  <div className="space-y-4">
                    <InputField
                      label="Challenge Title"
                      value={module.codingChallenge.title}
                      onChange={(e) => onUpdate({ ...module, codingChallenge: { ...module.codingChallenge!, title: e.target.value } })}
                      placeholder="e.g. Hello Warrior"
                      icon={Crosshair}
                    />
                    <TextAreaField
                      label="Problem Statement"
                      value={module.codingChallenge.problem}
                      onChange={(e) => onUpdate({ ...module, codingChallenge: { ...module.codingChallenge!, problem: e.target.value } })}
                      placeholder="Describe the coding challenge..."
                      rows={3}
                    />
                    <div className="space-y-2">
                      <label className="block text-[11px] font-mono text-zinc-500 tracking-widest uppercase">Starter Code</label>
                      <textarea
                        value={module.codingChallenge.starterCode}
                        onChange={(e) => onUpdate({ ...module, codingChallenge: { ...module.codingChallenge!, starterCode: e.target.value } })}
                        className="w-full bg-black/50 border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-zinc-300 font-mono focus:outline-none focus:border-indigo-500/50 transition-all duration-300"
                        rows={6}
                        style={{ fontFamily: "'JetBrains Mono', monospace" }}
                      />
                    </div>

                    {/* Test Cases */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="block text-[11px] font-mono text-zinc-500 tracking-widest uppercase flex items-center gap-2">
                          <TestTube className="w-3.5 h-3.5" />
                          Test Cases
                        </label>
                        <GameButton variant="ghost" onClick={addTestCase} icon={Plus} className="py-1.5 px-3 text-xs">
                          Add Test
                        </GameButton>
                      </div>
                      <div className="space-y-2">
                        {module.codingChallenge.testCases.map((tc, idx) => (
                          <motion.div
                            key={tc.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="bg-zinc-950/50 rounded-xl p-3 border border-white/[0.06] space-y-2"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-mono text-zinc-400">TEST CASE {idx + 1}</span>
                              <div className="flex items-center gap-2">
                                <label className="flex items-center gap-2 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={tc.isHidden}
                                    onChange={(e) => updateTestCase(tc.id, 'isHidden', e.target.checked)}
                                    className="rounded border-zinc-700 bg-zinc-800 text-indigo-500 focus:ring-indigo-500/20"
                                  />
                                  <span className="text-xs text-zinc-500">Hidden</span>
                                </label>
                                <button onClick={() => removeTestCase(tc.id)} className="p-1 hover:bg-red-500/10 rounded">
                                  <X className="w-3.5 h-3.5 text-zinc-500 hover:text-red-400" />
                                </button>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="text"
                                value={tc.input}
                                onChange={(e) => updateTestCase(tc.id, 'input', e.target.value)}
                                placeholder="Input"
                                className="bg-zinc-900/50 border border-white/[0.06] rounded-lg px-3 py-2 text-xs text-zinc-300 font-mono"
                              />
                              <input
                                type="text"
                                value={tc.expectedOutput}
                                onChange={(e) => updateTestCase(tc.id, 'expectedOutput', e.target.value)}
                                placeholder="Expected Output"
                                className="bg-zinc-900/50 border border-white/[0.06] rounded-lg px-3 py-2 text-xs text-zinc-300 font-mono"
                              />
                            </div>
                            <input
                              type="text"
                              value={tc.description}
                              onChange={(e) => updateTestCase(tc.id, 'description', e.target.value)}
                              placeholder="Description (optional)"
                              className="w-full bg-zinc-900/50 border border-white/[0.06] rounded-lg px-3 py-2 text-xs text-zinc-400 font-mono"
                            />
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    {/* Hints */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="block text-[11px] font-mono text-zinc-500 tracking-widest uppercase flex items-center gap-2">
                          <Lightbulb className="w-3.5 h-3.5" />
                          Hints
                        </label>
                        <GameButton variant="ghost" onClick={addHint} icon={Plus} className="py-1.5 px-3 text-xs">
                          Add Hint
                        </GameButton>
                      </div>
                      <div className="space-y-2">
                        {module.codingChallenge.hints.map((hint, idx) => (
                          <div key={idx} className="flex gap-2">
                            <input
                              type="text"
                              value={hint}
                              onChange={(e) => updateHint(idx, e.target.value)}
                              placeholder={`Hint ${idx + 1}`}
                              className="flex-1 bg-zinc-900/50 border border-white/[0.06] rounded-lg px-3 py-2 text-xs text-zinc-300 font-mono"
                            />
                            <button onClick={() => removeHint(idx)} className="p-2 hover:bg-red-500/10 rounded-lg">
                              <X className="w-3.5 h-3.5 text-zinc-500 hover:text-red-400" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

// ─── Main Page Component ────────────────────────────────────────────────────
export default function CourseUploadPage() {
  const { getToken } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const containerRef = useRef<HTMLDivElement>(null);

  const [course, setCourse] = useState<Course>({
    id: '',
    slug: '',
    title: '',
    description: '',
    language: 'python',
    languageId: 71,
    difficulty: 'recruit',
    thumbnail: '🐍',
    totalModules: 0,
    duration: '',
    tags: [],
    modules: [],
  });

  const [tagInput, setTagInput] = useState('');

  // Auto-generate slug from title
  useEffect(() => {
    if (course.title) {
      setCourse((prev) => ({
        ...prev,
        slug: course.title.toLowerCase().replace(/\\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
      }));
    }
  }, [course.title]);

  // Update totalModules when modules change
  useEffect(() => {
    setCourse((prev) => ({ ...prev, totalModules: prev.modules.length }));
  }, [course.modules]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".upload-card",
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: "power2.out", scrollTrigger: { trigger: ".upload-card", start: "top 85%" } }
      );
    }, containerRef);
    return () => ctx.revert();
  }, []);

  const addModule = (type: 'lesson' | 'coding') => {
    const newModule: Module = {
      id: `mod-${Date.now()}`,
      title: type === 'coding' ? 'New Coding Challenge' : 'New Lesson',
      description: '',
      type,
      duration: '30 min',
      locked: true,
      ...(type === 'coding' && {
        codingChallenge: {
          id: `ch-${Date.now()}`,
          title: '',
          problem: '',
          starterCode: '',
          testCases: [],
          hints: [],
        },
      }),
    };
    setCourse((prev) => ({ ...prev, modules: [...prev.modules, newModule] }));
  };

  const updateModule = (index: number, updatedModule: Module) => {
    setCourse((prev) => ({
      ...prev,
      modules: prev.modules.map((m, i) => (i === index ? updatedModule : m)),
    }));
  };

  const deleteModule = (index: number) => {
    setCourse((prev) => ({
      ...prev,
      modules: prev.modules.filter((_, i) => i !== index),
    }));
  };

  const moveModule = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === course.modules.length - 1) return;
    
    setCourse((prev) => {
      const newModules = [...prev.modules];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      [newModules[index], newModules[targetIndex]] = [newModules[targetIndex], newModules[index]];
      return { ...prev, modules: newModules };
    });
  };

  const addTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!course.tags.includes(tagInput.trim())) {
        setCourse((prev) => ({ ...prev, tags: [...prev.tags, tagInput.trim()] }));
      }
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setCourse((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      setSubmitStatus('idle');
      
      const token = await getToken();
      
      // Replace with your actual API endpoint
      const response = await axios.post('http://localhost:8080/api/courses', course, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      setSubmitStatus('success');
      console.log('Course uploaded:', response.data);
      
      // Reset form after success
      setTimeout(() => {
        setCourse({
          id: '',
          slug: '',
          title: '',
          description: '',
          language: 'python',
          languageId: 71,
          difficulty: 'recruit',
          thumbnail: '🐍',
          totalModules: 0,
          duration: '',
          tags: [],
          modules: [],
        });
      }, 2000);
    } catch (error) {
      console.error('Upload failed:', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isValid = course.title && course.description && course.modules.length > 0;

  return (
    <div
      ref={containerRef}
      className="min-h-screen text-white overflow-x-hidden selection:bg-indigo-500/30"
      style={{ background: "#0a0a0f", fontFamily: "'DM Sans', sans-serif" }}
    >
      {/* Google Fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500&family=JetBrains+Mono:wght@400;500&display=swap');
        .code-editor {
          background: linear-gradient(135deg, rgba(0,0,0,0.6) 0%, rgba(20,20,30,0.4) 100%);
        }
      `}</style>

      {/* Background Grid */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px)
          `,
          backgroundSize: "50px 50px",
        }}
      />

      {/* Radial Glow */}
      <div
        className="fixed pointer-events-none"
        style={{
          top: "-30%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "100vw",
          height: "80vh",
          background: "radial-gradient(ellipse, rgba(99,102,241,0.15) 0%, transparent 60%)",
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

      {/* ── Header ── */}
      <header className="pt-32 pb-16 px-6 relative z-10">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 mb-6"
          >
            <Upload className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-mono text-indigo-300 tracking-widest uppercase">Course Arsenal</span>
          </motion.div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <GlitchText className="text-5xl md:text-6xl font-black tracking-tight mb-3" style={{ fontFamily: "'Syne', sans-serif" }}>
                FORGE COURSE
              </GlitchText>
              <p className="text-lg text-zinc-400 font-light max-w-xl">
                Craft elite training programs. Arm the next generation of warriors.
              </p>
            </div>
            <div className="flex gap-3">
              <GameButton variant="secondary" icon={RotateCcw} onClick={() => setCourse({ ...course, modules: [], tags: [], title: '', description: '', slug: '' })}>
                Clear
              </GameButton>
              <GameButton 
                variant="primary" 
                icon={isSubmitting ? Activity : Send} 
                onClick={handleSubmit}
                disabled={!isValid || isSubmitting}
              >
                {isSubmitting ? 'Deploying...' : 'Deploy Course'}
              </GameButton>
            </div>
          </div>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="px-6 pb-32 max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Basic Info */}
          <div className="lg:col-span-2 space-y-8">
            {/* Course Identity */}
            <div className="upload-card relative overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-900/60 backdrop-blur-xl p-8">
              <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10" style={{ background: "radial-gradient(circle, #6366f1, transparent)", transform: "translate(30%, -30%)" }} />
              
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center">
                  <Database className="w-5 h-5 text-indigo-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>Course Identity</h2>
                  <p className="text-[10px] font-mono text-zinc-500 tracking-widest uppercase">Basic Intel</p>
                </div>
              </div>

              <div className="space-y-6">
                <InputField
                  label="Course Title"
                  value={course.title}
                  onChange={(e) => setCourse({ ...course, title: e.target.value })}
                  placeholder="e.g. Python Warfare"
                  icon={Target}
                  required
                />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InputField
                    label="Slug"
                    value={course.slug}
                    onChange={(e) => setCourse({ ...course, slug: e.target.value })}
                    placeholder="auto-generated"
                    icon={Globe}
                  />
                  <InputField
                    label="Duration"
                    value={course.duration}
                    onChange={(e) => setCourse({ ...course, duration: e.target.value })}
                    placeholder="e.g. 18 hours"
                    icon={Clock}
                  />
                </div>

                <TextAreaField
                  label="Description"
                  value={course.description}
                  onChange={(e) => setCourse({ ...course, description: e.target.value })}
                  placeholder="Describe the course mission and objectives..."
                  required
                  rows={4}
                />

                {/* Tags */}
                <div>
                  <label className="block text-[11px] font-mono text-zinc-500 tracking-widest uppercase mb-2">
                    Battle Tags
                  </label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {course.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-xs text-indigo-300 font-mono"
                      >
                        {tag}
                        <button onClick={() => removeTag(tag)} className="hover:text-white">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={addTag}
                    placeholder="Type tag and press Enter..."
                    className="w-full bg-zinc-900/60 border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white font-mono placeholder-zinc-600 focus:outline-none focus:border-indigo-500/50 transition-all duration-300"
                  />
                </div>
              </div>
            </div>

            {/* Modules */}
            <div className="upload-card space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/20 border border-purple-500/40 flex items-center justify-center">
                    <Layers className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>Training Modules</h2>
                    <p className="text-[10px] font-mono text-zinc-500 tracking-widest uppercase">{course.modules.length} Modules Configured</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <GameButton variant="secondary" onClick={() => addModule('lesson')} icon={BookOpen} className="py-2 px-4 text-xs">
                    Add Lesson
                  </GameButton>
                  <GameButton variant="primary" onClick={() => addModule('coding')} icon={Code} className="py-2 px-4 text-xs">
                    Add Coding
                  </GameButton>
                </div>
              </div>

              <div className="space-y-4">
                <AnimatePresence>
                  {course.modules.map((module, index) => (
                    <ModuleEditor
                      key={module.id}
                      module={module}
                      index={index}
                      onUpdate={(updated) => updateModule(index, updated)}
                      onDelete={() => deleteModule(index)}
                      onMove={(dir) => moveModule(index, dir)}
                    />
                  ))}
                </AnimatePresence>
                
                {course.modules.length === 0 && (
                  <div className="text-center py-12 border-2 border-dashed border-white/[0.08] rounded-2xl">
                    <Layers className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
                    <p className="text-zinc-500 font-mono text-sm">No modules yet. Start building your course!</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Settings */}
          <div className="space-y-8">
            {/* Language & Difficulty */}
            <div className="upload-card relative overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-900/60 backdrop-blur-xl p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
                  <Cpu className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>Arsenal Config</h3>
                  <p className="text-[10px] font-mono text-zinc-500 tracking-widest uppercase">Tech Specs</p>
                </div>
              </div>

              <div className="space-y-6">
                <SelectField
                  label="Programming Language"
                  value={course.language}
                  onChange={(e) => {
                    const lang = e.target.value as Course['language'];
                    const langIds: Record<string, number> = { python: 71, cpp: 54, java: 62, javascript: 63, typescript: 74 };
                    const thumbnails: Record<string, string> = { python: '🐍', cpp: '⚔️', java: '☕', javascript: '⚡', typescript: '🔷' };
                    setCourse({ ...course, language: lang, languageId: langIds[lang], thumbnail: thumbnails[lang] });
                  }}
                  options={[
                    { value: 'python', label: '🐍 Python' },
                    { value: 'cpp', label: '⚔️ C++' },
                    { value: 'java', label: '☕ Java' },
                    { value: 'javascript', label: '⚡ JavaScript' },
                    { value: 'typescript', label: '🔷 TypeScript' },
                  ]}
                  icon={Code}
                />

                <div>
                  <label className="block text-[11px] font-mono text-zinc-500 tracking-widest uppercase mb-3">Difficulty Tier</label>
                  <div className="grid grid-cols-1 gap-2">
                    {['recruit', 'soldier', 'veteran', 'elite', 'warlord'].map((level) => (
                      <button
                        key={level}
                        onClick={() => setCourse({ ...course, difficulty: level as Course['difficulty'] })}
                        className={`flex items-center justify-between p-3 rounded-xl border transition-all duration-300 ${
                          course.difficulty === level
                            ? 'border-white/20 bg-zinc-900/90'
                            : 'border-white/[0.06] bg-zinc-900/40 hover:border-white/[0.12]'
                        }`}
                      >
                        <DifficultyBadge level={level} />
                        {course.difficulty === level && <CheckCircle2 className="w-4 h-4 text-indigo-400" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-zinc-500 tracking-widest uppercase mb-2">Thumbnail Emoji</label>
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-3xl border border-indigo-500/30" style={{ boxShadow: "0 0 30px rgba(99,102,241,0.3)" }}>
                      {course.thumbnail}
                    </div>
                    <input
                      type="text"
                      value={course.thumbnail}
                      onChange={(e) => setCourse({ ...course, thumbnail: e.target.value })}
                      maxLength={2}
                      className="flex-1 bg-zinc-900/60 border border-white/[0.08] rounded-xl px-4 py-3 text-center text-2xl focus:outline-none focus:border-indigo-500/50 transition-all duration-300"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Preview Card */}
            <div className="upload-card relative overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-900/60 backdrop-blur-xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <Sparkles className="w-5 h-5 text-purple-400" />
                <h3 className="text-sm font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>Live Preview</h3>
              </div>
              
              <div className="bg-zinc-950/50 rounded-xl p-4 border border-white/[0.06]">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center text-2xl border border-indigo-500/20">
                    {course.thumbnail || '📚'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-white font-medium truncate">{course.title || 'Untitled Course'}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <DifficultyBadge level={course.difficulty} />
                      <span className="text-xs text-zinc-500 font-mono">{course.language.toUpperCase()}</span>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-zinc-400 line-clamp-2 mb-3">{course.description || 'No description provided.'}</p>
                <div className="flex items-center gap-4 text-xs text-zinc-500 font-mono">
                  <span className="flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5" />
                    {course.totalModules} modules
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {course.duration || 'TBD'}
                  </span>
                </div>
              </div>
            </div>

            {/* Status */}
            {submitStatus !== 'idle' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-xl p-4 border ${submitStatus === 'success' ? 'bg-emerald-950/30 border-emerald-500/30' : 'bg-red-950/30 border-red-500/30'}`}
              >
                <div className="flex items-center gap-3">
                  {submitStatus === 'success' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-red-400" />
                  )}
                  <span className={`text-sm font-mono ${submitStatus === 'success' ? 'text-emerald-400' : 'text-red-400'}`}>
                    {submitStatus === 'success' ? 'Course deployed successfully!' : 'Deployment failed. Check console.'}
                  </span>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] py-8 px-6 relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Hammer className="w-4 h-4 text-white" />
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

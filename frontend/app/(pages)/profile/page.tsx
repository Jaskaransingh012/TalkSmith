'use client';
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Zap,
  Target,
  Trophy,
  Flame,
  Shield,
  Sword,
  Settings,
  ChevronRight,
  Power,
  Download,
  Trash2,
  Bell,
  Mic,
  BarChart3,
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  Star,
  TrendingUp,
  Award,
  Crown,
  Sparkles,
  Play,
  Pause,
  RotateCcw,
  Menu,
} from "lucide-react";
import { useUser } from "@clerk/nextjs";
import { useAuth } from "@clerk/clerk-react";
import axios from "axios";

gsap.registerPlugin(ScrollTrigger);

// ─── Types ─────────────────────────────────────────────────────────────────
interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  currentRole: string | null;
  targetRole: string | null;
  experienceLevel: "recruit" | "veteran" | "elite";
  avatarUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  preferences: {
    id: string;
    userId: string;
    pressureLevel: "relaxed" | "realistic" | "stress";
    interviewerPersona: string;
    feedbackDetail: "brief" | "detailed" | "granular";
    preferredLanguage: string;
    defaultInterviewTypes: {
      technical: boolean;
      behavioral: boolean;
      systemDesign: boolean;
    };
  };
  stats: {
    id: string;
    userId: string;
    totalInterviews: number;
    averageScore: number;
    streakDays: number;
    longestStreak: number;
    completedGoals: number;
    totalSubmissions: number;
    rank: string;
    battlePoints: number;
    lastActivityAt: string | null;
  };
  subscription: {
    id: string;
    userId: string;
    plan: string;
    status: string;
    stripeCustomerId: string | null;
    stripeSubscriptionId: string | null;
    nextBilling: string | null;
    cancelledAt: string | null;
    interviewsUsed: number;
    interviewsLimit: number;
    aiFeedbackEnabled: boolean;
    codeExecutionEnabled: boolean;
    createdAt: string;
    updatedAt: string;
  };
  achievements: any[];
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
    const colors = ["#6366f1", "#a855f7", "#818cf8", "#c4b5fd", "#fbbf24", "#22d3ee"];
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
      className="fixed left-0 right-0 h-[2px] pointer-events-none z-10"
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
      <span className="absolute top-0 left-0 z-20 opacity-50 animate-pulse" style={{ color: "#a855f7" }}>
        {children}
      </span>
      <span className="absolute top-0 left-0 z-20 opacity-30 animate-pulse" style={{ color: "#22d3ee", animationDelay: "0.2s" }}>
        {children}
      </span>
    </div>
  );
}

// ─── XP Progress Ring ──────────────────────────────────────────────────────
function XPProgressRing({ progress, size = 140 }: { progress: number; size?: number }) {
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#progressGradient)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          style={{ filter: "drop-shadow(0 0 8px rgba(99,102,241,0.6))" }}
        />
        <defs>
          <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-black text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
          {progress}%
        </span>
        <span className="text-[10px] font-mono text-zinc-400 tracking-widest uppercase">XP</span>
      </div>
    </div>
  );
}

// ─── Stat Card ─────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, value, label, color }: { icon: React.ElementType; value: string | number; label: string; color: string }) {
  return (
    <motion.div
      className="relative group"
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
    >
      <div
        className="absolute -inset-[1px] rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: `linear-gradient(135deg, ${color}40, transparent)`, filter: "blur(8px)" }}
      />
      <div className="relative bg-zinc-900/80 backdrop-blur-xl rounded-xl border border-white/[0.08] p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${color}20`, border: `1px solid ${color}40` }}>
            <Icon className="w-5 h-5" style={{ color }} />
          </div>
          <div>
            <div className="text-xl font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>{value}</div>
            <div className="text-[10px] font-mono text-zinc-500 tracking-wider uppercase">{label}</div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Game Button ────────────────────────────────────────────────────────────
function GameButton({ children, variant = "primary", className = "", onClick, icon: Icon }: { children: React.ReactNode; variant?: "primary" | "secondary" | "danger"; className?: string; onClick?: () => void; icon?: React.ElementType }) {
  const variants = {
    primary: "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-[0_0_30px_rgba(99,102,241,0.4)] hover:shadow-[0_0_50px_rgba(99,102,241,0.6)]",
    secondary: "bg-zinc-900/80 backdrop-blur-xl border border-white/[0.08] text-zinc-300 hover:text-white hover:border-indigo-500/40",
    danger: "bg-red-950/50 border border-red-500/30 text-red-400 hover:bg-red-900/50 hover:border-red-500/50",
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className={`relative overflow-hidden px-6 py-3 rounded-xl font-mono text-sm tracking-wider transition-all duration-300 flex items-center justify-center gap-2 ${variants[variant]} ${className}`}
    >
      {variant === "primary" && (
        <div className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity" style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.15), transparent)" }} />
      )}
      {Icon && <Icon className="w-4 h-4" />}
      {children}
    </motion.button>
  );
}

// ─── Toggle Switch ─────────────────────────────────────────────────────────
function ToggleSwitch({ checked, onChange, label }: { checked: boolean; onChange: (checked: boolean) => void; label: string }) {
  return (
    <div className="flex items-center justify-between group cursor-pointer" onClick={() => onChange(!checked)}>
      <span className="text-sm text-zinc-400 group-hover:text-zinc-300 transition-colors font-mono">{label}</span>
      <div
        className={`relative w-12 h-6 rounded-full transition-all duration-300 ${checked ? "bg-gradient-to-r from-indigo-500 to-purple-600" : "bg-zinc-800 border border-white/[0.08]"
          }`}
      >
        <motion.div
          className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-lg"
          animate={{ left: checked ? "calc(100% - 22px)" : "2px" }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          style={{ boxShadow: checked ? "0 0 10px rgba(99,102,241,0.6)" : "none" }}
        />
      </div>
    </div>
  );
}

// ─── Streak Display ─────────────────────────────────────────────────────────
function StreakDisplay({ days }: { days: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-1">
        {[...Array(7)].map((_, i) => (
          <motion.div
            key={i}
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{
              background: i < days % 7 ? "linear-gradient(135deg, #f97316, #fbbf24)" : "rgba(255,255,255,0.05)",
              border: `1px solid ${i < days % 7 ? "rgba(251,191,36,0.5)" : "rgba(255,255,255,0.08)"}`,
              boxShadow: i < days % 7 ? "0 0 12px rgba(251,191,36,0.4)" : "none",
            }}
            whileHover={{ scale: 1.1 }}
          >
            {i < days % 7 && <Flame className="w-3.5 h-3.5 text-white" />}
          </motion.div>
        ))}
      </div>
      <div className="text-sm">
        <span className="text-orange-400 font-bold">{days}</span>
        <span className="text-zinc-500 font-mono text-xs ml-1">day streak</span>
      </div>
    </div>
  );
}

// ─── Experience Level Selector ─────────────────────────────────────────────
function ExperienceSelector({ value, onChange }: { value: string; onChange: (val: any) => void }) {
  const levels = [
    { id: "recruit", label: "Recruit", icon: Shield, color: "#22d3ee" },
    { id: "veteran", label: "Veteran", icon: Sword, color: "#a855f7" },
    { id: "elite", label: "Elite", icon: Crown, color: "#fbbf24" },
  ];

  return (
    <div className="flex gap-2">
      {levels.map((level) => (
        <motion.button
          key={level.id}
          onClick={() => onChange(level.id)}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          className={`flex-1 py-3 px-3 rounded-xl border transition-all duration-300 flex flex-col items-center gap-1 ${
            value === level.id
              ? "border-white/20 bg-zinc-900/90"
              : "border-white/[0.06] bg-zinc-900/40 hover:border-white/[0.12]"
          }`}
          style={value === level.id ? { boxShadow: `0 0 20px ${level.color}30` } : {}}
        >
          <level.icon className="w-5 h-5" style={{ color: value === level.id ? level.color : "#52525b" }} />
          <span className="text-xs font-mono tracking-wider" style={{ color: value === level.id ? level.color : "#71717a" }}>
            {level.label}
          </span>
        </motion.button>
      ))}
    </div>
  );
}

// ─── Pressure Level Selector ───────────────────────────────────────────────
function PressureSelector({ value, onChange }: { value: string; onChange: (val: any) => void }) {
  const levels = [
    { id: "relaxed", label: "Training", color: "#22d3ee" },
    { id: "realistic", label: "Battle", color: "#a855f7" },
    { id: "stress", label: "War Mode", color: "#ef4444" },
  ];

  return (
    <div className="flex gap-2">
      {levels.map((level) => (
        <motion.button
          key={level.id}
          onClick={() => onChange(level.id)}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          className={`flex-1 py-3 px-3 rounded-xl border transition-all duration-300 ${
            value === level.id
              ? "border-white/20 bg-zinc-900/90"
              : "border-white/[0.06] bg-zinc-900/40 hover:border-white/[0.12]"
          }`}
          style={value === level.id ? { boxShadow: `0 0 20px ${level.color}30`, color: level.color } : { color: "#71717a" }}
        >
          <span className="text-xs font-mono tracking-wider uppercase">{level.label}</span>
        </motion.button>
      ))}
    </div>
  );
}

// ─── Input Field ────────────────────────────────────────────────────────────
function InputField({ label, value, onChange, type = "text", icon: Icon, placeholder = "" }: { label: string; value: string; onChange: (e: any) => void; type?: string; icon?: React.ElementType; placeholder?: string }) {
  return (
    <div className="group">
      <label className="block text-[10px] font-mono text-zinc-500 tracking-widest uppercase mb-2 group-focus-within:text-indigo-400 transition-colors">
        {label}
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
          className="w-full bg-zinc-900/60 border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white font-mono placeholder-zinc-600 focus:outline-none focus:border-indigo-500/50 transition-all duration-300"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        />
        <div className="absolute inset-0 rounded-xl opacity-0 group-focus-within:opacity-100 transition-opacity pointer-events-none" style={{ boxShadow: "inset 0 0 20px rgba(99,102,241,0.1)" }} />
      </div>
    </div>
  );
}

// ─── Save Bar ───────────────────────────────────────────────────────────────
function SaveBar({ isDirty, isSaving, isSaved, onSave }: { isDirty: boolean; isSaving: boolean; isSaved: boolean; onSave: () => void }) {
  return (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: isDirty ? 0 : 100, opacity: isDirty ? 1 : 0 }}
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
    >
      <div className="bg-zinc-900/95 backdrop-blur-xl border border-white/[0.15] rounded-2xl p-4 flex items-center gap-6 shadow-[0_0_40px_rgba(0,0,0,0.5)]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
            <Bell className="w-4 h-4 text-amber-400" />
          </div>
          <span className="text-sm font-mono text-zinc-300">Unsaved changes detected</span>
        </div>
        <div className="flex gap-3">
          <GameButton variant="secondary" onClick={() => {}}>
            Reset
          </GameButton>
          <GameButton variant="primary" onClick={onSave} icon={isSaving ? Pause : CheckCircle2}>
            {isSaving ? "Saving..." : "Deploy Changes"}
          </GameButton>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Avatar Upload ───────────────────────────────────────────────────────────
function AvatarUploader({ avatarUrl, fullName }: { avatarUrl?: string | null; fullName: string }) {
  return (
    <div className="flex flex-col items-center">
      <motion.div
        className="relative group cursor-pointer"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center overflow-hidden border-2 border-indigo-500/30" style={{ boxShadow: "0 0 30px rgba(99,102,241,0.3)" }}>
          {avatarUrl ? (
            <img src={avatarUrl} alt={fullName} className="w-full h-full object-cover" />
          ) : (
            <span className="text-4xl font-black text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
              {fullName.charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <div className="absolute inset-0 bg-black/60 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <Sword className="w-8 h-8 text-white" />
        </div>
        <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-indigo-500 border-2 border-zinc-900 flex items-center justify-center">
          <ChevronRight className="w-4 h-4 text-white" />
        </div>
      </motion.div>
      <span className="mt-3 text-xs font-mono text-zinc-500 tracking-wider">CHANGE AVATAR</span>
    </div>
  );
}

// ─── Danger Zone ────────────────────────────────────────────────────────────
function DangerZone({ onExport, onDelete }: { onExport: () => void; onDelete: () => void }) {
  return (
    <div className="bg-red-950/20 backdrop-blur-xl rounded-2xl border border-red-500/20 p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-lg bg-red-500/20 border border-red-500/40 flex items-center justify-center">
          <Shield className="w-5 h-5 text-red-400" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-red-400" style={{ fontFamily: "'Syne', sans-serif" }}>Danger Zone</h3>
          <p className="text-[10px] font-mono text-red-400/60 tracking-widest uppercase">Critical Actions</p>
        </div>
      </div>
      <div className="space-y-3">
        <button
          onClick={onExport}
          className="w-full flex items-center justify-between px-4 py-3 bg-zinc-900/60 border border-white/[0.08] rounded-xl hover:border-white/[0.15] transition-all duration-300 group"
        >
          <div className="flex items-center gap-3">
            <Download className="w-4 h-4 text-zinc-400 group-hover:text-white" />
            <span className="text-sm font-mono text-zinc-400 group-hover:text-white">Export Data</span>
          </div>
          <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-zinc-400" />
        </button>
        <button
          onClick={onDelete}
          className="w-full flex items-center justify-between px-4 py-3 bg-red-950/40 border border-red-500/30 rounded-xl hover:bg-red-950/60 hover:border-red-500/50 transition-all duration-300 group"
        >
          <div className="flex items-center gap-3">
            <Trash2 className="w-4 h-4 text-red-400" />
            <span className="text-sm font-mono text-red-400">Delete Account</span>
          </div>
          <ChevronRight className="w-4 h-4 text-red-400/60" />
        </button>
      </div>
    </div>
  );
}

// ─── Progress Snapshot Card ─────────────────────────────────────────────────
function ProgressCard({ stats }: { stats: UserProfile['stats'] }) {
  const xpProgress = Math.round((stats.completedGoals / 10) * 100);
  
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-900/60 backdrop-blur-xl p-8">
      <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10" style={{ background: "radial-gradient(circle, #6366f1, transparent)", transform: "translate(30%, -30%)" }} />

      <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
        <div className="flex-shrink-0">
          <XPProgressRing progress={xpProgress} size={160} />
        </div>

        <div className="flex-grow space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Flame className="w-5 h-5 text-orange-400" />
              <h3 className="text-lg font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>Training Streak</h3>
            </div>
            <StreakDisplay days={stats.streakDays} />
          </div>

          <div className="pt-4 border-t border-white/[0.06]">
            <div className="flex items-center gap-2 mb-3">
              <Target className="w-5 h-5 text-indigo-400" />
              <h3 className="text-lg font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>Current Mission</h3>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-1 w-3 h-3 rounded-full bg-indigo-500" style={{ boxShadow: "0 0 10px rgba(99,102,241,0.6)" }} />
              <div>
                <div className="text-zinc-300">Complete 3 system design battles</div>
                <div className="text-xs font-mono text-zinc-500 mt-1">Target: Mar 30, 2024</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Stats Card ─────────────────────────────────────────────────────────────
function StatsCard({ stats }: { stats: UserProfile['stats'] }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 px-1">
        <BarChart3 className="w-5 h-5 text-indigo-400" />
        <h3 className="text-lg font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>Combat Stats</h3>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <StatCard icon={Mic} value={stats.totalInterviews} label="Battles" color="#6366f1" />
        <StatCard icon={Trophy} value={`${stats.averageScore}%`} label="Avg Score" color="#a855f7" />
        <StatCard icon={Star} value={stats.completedGoals} label="Missions" color="#fbbf24" />
        <StatCard icon={TrendingUp} value={stats.streakDays} label="Day Streak" color="#22d3ee" />
      </div>
    </div>
  );
}

// ─── Main Profile Page ─────────────────────────────────────────────────────
export default function ProfilePage() {

  const {user, isLoaded} = useUser();
  const {getToken} = useAuth();

  const [profileData, setProfileData] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [formState, setFormState] = useState<"idle" | "dirty" | "saving" | "saved">("idle");
  const containerRef = useRef<HTMLDivElement>(null);

  // Local state for form editing
  const [editForm, setEditForm] = useState({
    fullName: "",
    email: "",
    currentRole: "",
    targetRole: "",
    experienceLevel: "recruit" as "recruit" | "veteran" | "elite",
  });

  const [editPreferences, setEditPreferences] = useState({
    pressureLevel: "realistic" as "relaxed" | "realistic" | "stress",
    interviewerPersona: "generic",
    feedbackDetail: "detailed" as "brief" | "detailed" | "granular",
    defaultInterviewTypes: {
      technical: true,
      behavioral: true,
      systemDesign: false,
    },
  });

  const handleProfileChange = (field: keyof typeof editForm, value: any) => {
    setEditForm((prev) => ({ ...prev, [field]: value }));
    setFormState("dirty");
  };

  const handlePreferencesChange = (field: keyof typeof editPreferences, value: any) => {
    setEditPreferences((prev) => ({ ...prev, [field]: value }));
    setFormState("dirty");
  };

  const saveProfile = () => {
    setFormState("saving");
    // TODO: Implement API call to save changes
    setTimeout(() => {
      setFormState("saved");
      setTimeout(() => setFormState("idle"), 2000);
    }, 1500);
  };

  useEffect(()=>{
    const fetchProfile = async () =>{
      try {
        setLoading(true);
        const token = await getToken();

        const response = await axios.get("http://localhost:8080/api/users/profile",{
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        });

        console.log("response ",response);

        const userData = response.data.userProfile;
        setProfileData(userData);
        
        // Initialize edit forms with API data
        setEditForm({
          fullName: userData.fullName || "",
          email: userData.email || "",
          currentRole: userData.currentRole || "",
          targetRole: userData.targetRole || "",
          experienceLevel: userData.experienceLevel || "recruit",
        });

        setEditPreferences({
          pressureLevel: userData.preferences?.pressureLevel || "realistic",
          interviewerPersona: userData.preferences?.interviewerPersona || "generic",
          feedbackDetail: userData.preferences?.feedbackDetail || "detailed",
          defaultInterviewTypes: userData.preferences?.defaultInterviewTypes || {
            technical: true,
            behavioral: true,
            systemDesign: false,
          },
        });
      } catch (error) {
        console.error("Failed to fetch profile:", error);
      } finally {
        setLoading(false);
      }
    }

    if(isLoaded && user){
      fetchProfile();
    }
  },[user, isLoaded, getToken])

  useEffect(() => {
    if (!loading && profileData) {
      const ctx = gsap.context(() => {
        // Hero animation
        gsap.fromTo(
          ".hero-content > *",
          { y: 40, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, stagger: 0.15, ease: "power3.out", delay: 0.2 }
        );
        // Card animations
        gsap.fromTo(
          ".profile-card",
          { y: 50, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: "power2.out", scrollTrigger: { trigger: ".profile-card", start: "top 85%" } }
        );
      }, containerRef);
      return () => ctx.revert();
    }
  }, [loading, profileData]);

  if (loading || !profileData) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#0a0a0f" }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-2 border-indigo-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  const { stats, subscription, preferences } = profileData;

  // Format next billing date
  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  // Get plan display name
  const getPlanDisplayName = (plan: string) => {
    const planNames: Record<string, string> = {
      recruit: "Recruit",
      soldier: "Soldier",
      warlord: "Warlord",
      legend: "Legend"
    };
    return planNames[plan] || plan.charAt(0).toUpperCase() + plan.slice(1);
  };

  return (
    <div
      ref={containerRef}
      className="min-h-screen text-white overflow-hidden selection:bg-indigo-500/30"
      style={{ background: "#0a0a0f", fontFamily: "'DM Sans', sans-serif" }}
    >
      {/* Google Fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500&family=JetBrains+Mono:wght@400;500&display=swap');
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
        <div className="max-w-7xl mx-auto hero-content">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 mb-6"
          >
            <User className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-mono text-indigo-300 tracking-widest uppercase">Operator Profile</span>
          </motion.div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <GlitchText className="text-5xl md:text-6xl font-black tracking-tight mb-3" style={{ fontFamily: "'Syne', sans-serif" }}>
                YOUR ARMORY
              </GlitchText>
              <p className="text-lg text-zinc-400 font-light max-w-xl">
                Configure your combat parameters and dominate the battlefield.
              </p>
            </div>
            <div className="flex gap-3">
              <GameButton variant="secondary" icon={RotateCcw}>Reset</GameButton>
              <GameButton variant="primary" icon={CheckCircle2} onClick={saveProfile}>Deploy</GameButton>
            </div>
          </div>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="px-6 pb-32 max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Progress Snapshot */}
            <div className="profile-card">
              <ProgressCard stats={stats} />
            </div>

            {/* Personal Details */}
            <div className="profile-card relative overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-900/60 backdrop-blur-xl p-8">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center">
                  <Sword className="w-5 h-5 text-indigo-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>Personal Details</h2>
                  <p className="text-[10px] font-mono text-zinc-500 tracking-widest uppercase">Identity Configuration</p>
                </div>
              </div>

              <div className="flex flex-col lg:flex-row gap-8">
                <div className="lg:w-1/3">
                  <AvatarUploader avatarUrl={profileData.avatarUrl} fullName={editForm.fullName} />
                </div>

                <div className="lg:w-2/3 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <InputField label="Call Sign" value={editForm.fullName} onChange={(e) => handleProfileChange("fullName", e.target.value)} icon={User} />
                    <InputField label="Comms Channel" value={editForm.email} onChange={(e) => handleProfileChange("email", e.target.value)} type="email" icon={Bell} />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <InputField label="Current Rank" value={editForm.currentRole} onChange={(e) => handleProfileChange("currentRole", e.target.value)} icon={Award} placeholder="e.g. Software Engineer" />
                    <InputField label="Target Rank" value={editForm.targetRole} onChange={(e) => handleProfileChange("targetRole", e.target.value)} icon={Target} placeholder="e.g. Senior Engineer" />
                  </div>

                  <div className="pt-4">
                    <label className="block text-[10px] font-mono text-zinc-500 tracking-widest uppercase mb-3">Combat Experience</label>
                    <ExperienceSelector
                      value={editForm.experienceLevel}
                      onChange={(val) => handleProfileChange("experienceLevel", val)}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Interview Preferences */}
            <div className="profile-card relative overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-900/60 backdrop-blur-xl p-8">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 rounded-lg bg-purple-500/20 border border-purple-500/40 flex items-center justify-center">
                  <Settings className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>Combat Parameters</h2>
                  <p className="text-[10px] font-mono text-zinc-500 tracking-widest uppercase">Mission Configuration</p>
                </div>
              </div>

              <div className="space-y-8">
                <div>
                  <label className="block text-[10px] font-mono text-zinc-500 tracking-widest uppercase mb-3">Pressure Level</label>
                  <PressureSelector
                    value={editPreferences.pressureLevel}
                    onChange={(val) => handlePreferencesChange("pressureLevel", val)}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-zinc-500 tracking-widest uppercase mb-3">Interviewer Type</label>
                  <select
                    value={editPreferences.interviewerPersona}
                    onChange={(e) => handlePreferencesChange("interviewerPersona", e.target.value)}
                    className="w-full bg-zinc-900/60 border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white font-mono focus:outline-none focus:border-indigo-500/50 transition-all duration-300"
                  >
                    <option value="mentor">Supportive Mentor</option>
                    <option value="faang">FAANG Commander</option>
                    <option value="founder">Startup Founder</option>
                    <option value="lead">Technical Lead</option>
                    <option value="generic">Generic</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-zinc-500 tracking-widest uppercase mb-3">Feedback Depth</label>
                  <div className="flex gap-2">
                    {(["brief", "detailed", "granular"] as const).map((level) => (
                      <motion.button
                        key={level}
                        onClick={() => handlePreferencesChange("feedbackDetail", level)}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.97 }}
                        className={`flex-1 py-3 px-3 rounded-xl border transition-all duration-300 ${
                          editPreferences.feedbackDetail === level
                            ? "border-white/20 bg-zinc-900/90 text-indigo-400"
                            : "border-white/[0.06] bg-zinc-900/40 text-zinc-400 hover:text-white"
                        }`}
                      >
                        <span className="text-xs font-mono tracking-wider uppercase">{level}</span>
                      </motion.button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-zinc-500 tracking-widest uppercase mb-3">Mission Types</label>
                  <div className="space-y-3">
                    <ToggleSwitch
                      checked={editPreferences.defaultInterviewTypes.technical}
                      onChange={(checked) => handlePreferencesChange("defaultInterviewTypes", { ...editPreferences.defaultInterviewTypes, technical: checked })}
                      label="Technical Combat"
                    />
                    <ToggleSwitch
                      checked={editPreferences.defaultInterviewTypes.behavioral}
                      onChange={(checked) => handlePreferencesChange("defaultInterviewTypes", { ...editPreferences.defaultInterviewTypes, behavioral: checked })}
                      label="Behavioral Warfare"
                    />
                    <ToggleSwitch
                      checked={editPreferences.defaultInterviewTypes.systemDesign}
                      onChange={(checked) => handlePreferencesChange("defaultInterviewTypes", { ...editPreferences.defaultInterviewTypes, systemDesign: checked })}
                      label="System Design Ops"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            {/* Quick Stats */}
            <StatsCard stats={stats} />

            {/* Account Status */}
            <div className="profile-card relative overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-900/60 backdrop-blur-xl p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
                  <Crown className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>Rank Status</h3>
                  <p className="text-[10px] font-mono text-zinc-500 tracking-widest uppercase">{getPlanDisplayName(subscription.plan).toUpperCase()} TIER</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-mono text-zinc-500">Current Plan</span>
                  <span className="text-sm font-mono text-amber-400">{getPlanDisplayName(subscription.plan)} Monthly</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-mono text-zinc-500">Next Requisition</span>
                  <span className="text-sm font-mono text-zinc-300">{formatDate(subscription.nextBilling)}</span>
                </div>

                <div className="pt-4 border-t border-white/[0.06]">
                  <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-3">Monthly Quota</div>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-xs font-mono text-zinc-500">Combat Missions</span>
                        <span className="text-xs font-mono text-zinc-300">{subscription.interviewsUsed}/{subscription.interviewsLimit}</span>
                      </div>
                      <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min((subscription.interviewsUsed / subscription.interviewsLimit) * 100, 100)}%` }}
                          transition={{ duration: 1, ease: "easeOut" }}
                        />
                      </div>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs font-mono text-zinc-500">AI Analysis</span>
                      <span className={`text-xs font-mono ${subscription.aiFeedbackEnabled ? 'text-emerald-400' : 'text-zinc-500'}`}>
                        {subscription.aiFeedbackEnabled ? 'UNLIMITED' : 'DISABLED'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs font-mono text-zinc-500">Code Execution</span>
                      <span className={`text-xs font-mono ${subscription.codeExecutionEnabled ? 'text-emerald-400' : 'text-zinc-500'}`}>
                        {subscription.codeExecutionEnabled ? 'ENABLED' : 'DISABLED'}
                      </span>
                    </div>
                  </div>
                </div>

                <GameButton variant="secondary" className="w-full mt-4" icon={Sparkles}>
                  Upgrade Arsenal
                </GameButton>
              </div>
            </div>

            {/* Danger Zone */}
            <DangerZone onExport={() => {}} onDelete={() => {}} />
          </div>
        </div>
      </main>

      {/* Save Bar */}
      <SaveBar isDirty={formState === "dirty"} isSaving={formState === "saving"} isSaved={formState === "saved"} onSave={saveProfile} />

      {/* Footer */}
      <footer className="border-t border-white/[0.06] py-8 px-6 relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Sword className="w-4 h-4 text-white" />
            </div>
            <span className="font-mono text-xs text-zinc-600">TALKSMITH OPS © 2024</span>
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


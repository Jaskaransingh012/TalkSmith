'use client';
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart3,
  TrendingUp,
  Trophy,
  Target,
  Flame,
  Zap,
  Sword,
  Shield,
  Crown,
  Clock,
  Activity,
  Users,
  BookOpen,
  Code2,
  Brain,
  ChevronRight,
  Star,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Play,
  RotateCcw,
  Award,
  Sparkles,
  BarChart2,
  PieChart,
  LineChart,
  Terminal,
  GitBranch,
  Cpu,
  Globe,
  Lock,
  Unlock,
  Radio,
  Crosshair
} from "lucide-react";
import { useUser } from "@clerk/nextjs";
import axios from "axios";

gsap.registerPlugin(ScrollTrigger);

// ─── Types based on Prisma Schema ───────────────────────────────────────────
interface DashboardData {
  user: {
    id: string;
    fullName: string;
    experienceLevel: string;
    avatarUrl: string | null;
  };
  stats: {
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
    plan: string;
    interviewsUsed: number;
    interviewsLimit: number;
  };
  recentSessions: {
    id: string;
    title: string;
    difficulty: string;
    status: string;
    overallScore: number | null;
    createdAt: string;
    completedAt: string | null;
    questionCount: number;
  }[];
  courseProgress: {
    courseId: string;
    courseTitle: string;
    language: string;
    difficulty: string;
    percentComplete: number;
    completedModules: number;
    totalModules: number;
    thumbnail: string;
  }[];
  recentSubmissions: {
    id: string;
    status: string;
    executionTime: number | null;
    language: string;
    submittedAt: string;
    challengeTitle: string;
  }[];
  achievements: {
    id: string;
    title: string;
    description: string;
    icon: string;
    rarity: string;
    earnedAt: string;
  }[];
  skillStats: {
    category: string;
    attempts: number;
    avgScore: number;
    successRate: number;
  }[];
  leaderboardPosition: {
    position: number;
    period: string;
    battlePoints: number;
  };
  weeklyActivity: {
    day: string;
    interviews: number;
    submissions: number;
    battlePoints: number;
  }[];
}

// ─── Utility Components ──────────────────────────────────────────────────────
const GlitchText = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={`relative ${className}`}>
    <span className="relative z-10">{children}</span>
    <span className="absolute top-0 left-0 z-20 opacity-50 text-purple-500 animate-pulse">{children}</span>
    <span className="absolute top-0 left-0 z-20 opacity-30 text-cyan-400 animate-pulse" style={{ animationDelay: "0.1s" }}>{children}</span>
  </div>
);

const NeonBorder = ({ children, color = "indigo", active = false }: { children: React.ReactNode; color?: string; active?: boolean }) => {
  const colorMap: Record<string, string> = {
    indigo: "from-indigo-500 to-purple-600",
    cyan: "from-cyan-500 to-blue-600",
    amber: "from-amber-500 to-orange-600",
    emerald: "from-emerald-500 to-green-600",
    rose: "from-rose-500 to-red-600",
  };
  
  return (
    <div className="relative group">
      {active && (
        <div className={`absolute -inset-[1px] bg-gradient-to-r ${colorMap[color]} rounded-2xl blur opacity-30 group-hover:opacity-50 transition-opacity`} />
      )}
      <div className="relative bg-zinc-900/80 backdrop-blur-xl border border-white/[0.08] rounded-2xl overflow-hidden">
        {children}
      </div>
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, subtext, color, trend }: any) => (
  <motion.div 
    whileHover={{ y: -4, scale: 1.02 }}
    className="relative group"
  >
    <div className={`absolute -inset-[1px] bg-gradient-to-r ${color} rounded-2xl blur opacity-0 group-hover:opacity-20 transition-opacity`} />
    <div className="relative bg-zinc-900/90 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-6 h-full">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-xl bg-opacity-20 border border-opacity-30`} style={{ backgroundColor: color.includes('indigo') ? '#6366f120' : color.includes('purple') ? '#a855f720' : '#22d3ee20', borderColor: color.includes('indigo') ? '#6366f140' : color.includes('purple') ? '#a855f740' : '#22d3ee40' }}>
          <Icon className="w-6 h-6" style={{ color: color.includes('indigo') ? '#6366f1' : color.includes('purple') ? '#a855f7' : '#22d3ee' }} />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-xs font-mono ${trend > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {trend > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingUp className="w-3 h-3 rotate-180" />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div className="text-3xl font-black text-white mb-1" style={{ fontFamily: "'Syne', sans-serif" }}>{value}</div>
      <div className="text-xs font-mono text-zinc-400 tracking-widest uppercase mb-1">{label}</div>
      {subtext && <div className="text-xs text-zinc-500">{subtext}</div>}
    </div>
  </motion.div>
);

const ProgressBar = ({ value, max, color = "indigo", size = "md" }: { value: number; max: number; color?: string; size?: "sm" | "md" | "lg" }) => {
  const percentage = Math.min((value / max) * 100, 100);
  const heightClass = size === "sm" ? "h-1.5" : size === "md" ? "h-2" : "h-3";
  
  const colorMap: Record<string, string> = {
    indigo: "from-indigo-500 to-purple-500",
    cyan: "from-cyan-500 to-blue-500",
    amber: "from-amber-500 to-orange-500",
    emerald: "from-emerald-500 to-green-500",
  };
  
  return (
    <div className={`w-full ${heightClass} bg-zinc-800 rounded-full overflow-hidden`}>
      <motion.div 
        className={`h-full bg-gradient-to-r ${colorMap[color]} rounded-full relative`}
        initial={{ width: 0 }}
        animate={{ width: `${percentage}%` }}
        transition={{ duration: 1, ease: "easeOut" }}
      >
        <div className="absolute inset-0 bg-white/20 animate-pulse" />
      </motion.div>
    </div>
  );
};

const Badge = ({ children, variant = "default" }: { children: React.ReactNode; variant?: "default" | "success" | "warning" | "danger" | "elite" }) => {
  const variants = {
    default: "bg-zinc-800 text-zinc-300 border-zinc-700",
    success: "bg-emerald-500/20 text-emerald-400 border-emerald-500/40",
    warning: "bg-amber-500/20 text-amber-400 border-amber-500/40",
    danger: "bg-rose-500/20 text-rose-400 border-rose-500/40",
    elite: "bg-gradient-to-r from-amber-500/20 to-purple-500/20 text-amber-300 border-amber-500/40",
  };
  
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-mono border ${variants[variant]}`}>
      {children}
    </span>
  );
};

// ─── Main Dashboard Component ────────────────────────────────────────────────
export default function CommandCenterDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTimeRange, setSelectedTimeRange] = useState("7d");
  const containerRef = useRef<HTMLDivElement>(null);

  // Mock data initialization (replace with API call)
  useEffect(() => {
    const mockData: DashboardData = {
      user: {
        id: "1",
        fullName: "Commander Shepard",
        experienceLevel: "elite",
        avatarUrl: null,
      },
      stats: {
        totalInterviews: 47,
        averageScore: 87.5,
        streakDays: 12,
        longestStreak: 28,
        completedGoals: 15,
        totalSubmissions: 156,
        rank: "Warlord",
        battlePoints: 8750,
        lastActivityAt: new Date().toISOString(),
      },
      subscription: {
        plan: "warlord",
        interviewsUsed: 18,
        interviewsLimit: 50,
      },
      recentSessions: [
        { id: "1", title: "System Design: Uber", difficulty: "legend", status: "completed", overallScore: 92, createdAt: "2024-01-15", completedAt: "2024-01-15", questionCount: 3 },
        { id: "2", title: "Frontend: React Patterns", difficulty: "veteran", status: "completed", overallScore: 88, createdAt: "2024-01-14", completedAt: "2024-01-14", questionCount: 4 },
        { id: "3", title: "Algorithms: Graph Traversal", difficulty: "soldier", status: "active", overallScore: null, createdAt: "2024-01-16", completedAt: null, questionCount: 2 },
      ],
      courseProgress: [
        { courseId: "1", courseTitle: "DSA Warfare", language: "cpp", difficulty: "veteran", percentComplete: 75, completedModules: 12, totalModules: 16, thumbnail: "⚔️" },
        { courseId: "2", courseTitle: "System Design Ops", language: "python", difficulty: "elite", percentComplete: 45, completedModules: 5, totalModules: 11, thumbnail: "🏗️" },
        { courseId: "3", courseTitle: "React Tactical", language: "javascript", difficulty: "soldier", percentComplete: 90, completedModules: 9, totalModules: 10, thumbnail: "⚛️" },
      ],
      recentSubmissions: [
        { id: "1", status: "accepted", executionTime: 45, language: "cpp", submittedAt: "2024-01-16T10:30:00Z", challengeTitle: "Two Sum Extreme" },
        { id: "2", status: "wrong_answer", executionTime: 120, language: "python", submittedAt: "2024-01-16T09:15:00Z", challengeTitle: "LRU Cache" },
        { id: "3", status: "accepted", executionTime: 80, language: "javascript", submittedAt: "2024-01-15T16:45:00Z", challengeTitle: "Promise Pool" },
      ],
      achievements: [
        { id: "1", title: "First Blood", description: "Complete first interview", icon: "🩸", rarity: "common", earnedAt: "2024-01-01" },
        { id: "2", title: "Streak Warrior", description: "7-day streak", icon: "🔥", rarity: "rare", earnedAt: "2024-01-10" },
        { id: "3", title: "Perfect Score", description: "100% on System Design", icon: "💎", rarity: "epic", earnedAt: "2024-01-15" },
      ],
      skillStats: [
        { category: "Arrays", attempts: 45, avgScore: 85, successRate: 78 },
        { category: "Graphs", attempts: 23, avgScore: 72, successRate: 65 },
        { category: "DP", attempts: 18, avgScore: 68, successRate: 55 },
        { category: "System Design", attempts: 12, avgScore: 91, successRate: 92 },
        { category: "Behavioral", attempts: 34, avgScore: 88, successRate: 95 },
      ],
      leaderboardPosition: { position: 42, period: "weekly", battlePoints: 8750 },
      weeklyActivity: [
        { day: "Mon", interviews: 2, submissions: 5, battlePoints: 150 },
        { day: "Tue", interviews: 1, submissions: 3, battlePoints: 80 },
        { day: "Wed", interviews: 3, submissions: 7, battlePoints: 220 },
        { day: "Thu", interviews: 0, submissions: 4, battlePoints: 60 },
        { day: "Fri", interviews: 2, submissions: 6, battlePoints: 180 },
        { day: "Sat", interviews: 4, submissions: 8, battlePoints: 300 },
        { day: "Sun", interviews: 1, submissions: 2, battlePoints: 50 },
      ],
    };
    
    setTimeout(() => {
      setData(mockData);
      setLoading(false);
    }, 800);
  }, []);

  useEffect(() => {
    if (!loading && data && containerRef.current) {
      const ctx = gsap.context(() => {
        gsap.fromTo(".dashboard-card", 
          { y: 50, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: "power2.out" }
        );
      }, containerRef);
      return () => ctx.revert();
    }
  }, [loading, data]);

  if (loading || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#0a0a0f" }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 border-2 border-indigo-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  const { user, stats, subscription, recentSessions, courseProgress, recentSubmissions, achievements, skillStats, leaderboardPosition, weeklyActivity } = data;

  return (
    <div ref={containerRef} className="min-h-screen text-white overflow-x-hidden selection:bg-indigo-500/30" style={{ background: "#0a0a0f", fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');`}</style>

      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0" style={{ backgroundImage: `linear-gradient(rgba(99,102,241,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.03) 1px, transparent 1px)`, backgroundSize: "50px 50px" }} />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] opacity-20" style={{ background: "radial-gradient(ellipse, rgba(99,102,241,0.3), transparent 60%)" }} />
      </div>

      {/* Scanline */}
      <motion.div className="fixed left-0 right-0 h-[2px] pointer-events-none z-50 bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" animate={{ top: ["0%", "100%"] }} transition={{ duration: 8, repeat: Infinity, ease: "linear" }} />

      {/* ─── Header ─── */}
      <header className="relative z-10 pt-24 pb-8 px-6 border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-6">
              <div className="relative">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-3xl font-black border-2 border-indigo-400/30" style={{ fontFamily: "'Syne', sans-serif", boxShadow: "0 0 40px rgba(99,102,241,0.4)" }}>
                  {user.fullName.charAt(0)}
                </div>
                <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-zinc-900 border-2 border-amber-500 flex items-center justify-center">
                  <Crown className="w-4 h-4 text-amber-500" />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-3 mb-1">
                  {/* @ts-ignore */}
                  <GlitchText className="text-3xl font-black tracking-tight" style={{ fontFamily: "'Syne', sans-serif" }}>
                    {user.fullName}
                  </GlitchText>
                  <Badge variant="elite">{stats.rank}</Badge>
                </div>
                <div className="flex items-center gap-4 text-sm font-mono text-zinc-400">
                  <span className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-400" />
                    {stats.battlePoints.toLocaleString()} BP
                  </span>
                  <span className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-orange-400" />
                    {stats.streakDays} Day Streak
                  </span>
                  <span className="text-zinc-600">|</span>
                  <span className="text-zinc-500 capitalize">{user.experienceLevel} Class</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {["24h", "7d", "30d", "all"].map((range) => (
                <button
                  key={range}
                  onClick={() => setSelectedTimeRange(range)}
                  className={`px-4 py-2 rounded-lg font-mono text-xs tracking-wider transition-all ${
                    selectedTimeRange === range 
                      ? "bg-indigo-500/20 border border-indigo-500/50 text-indigo-300" 
                      : "bg-zinc-900/50 border border-white/[0.08] text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  {range === "all" ? "ALL TIME" : range.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* ─── Main Content ─── */}
      <main className="relative z-10 px-6 py-8 max-w-7xl mx-auto space-y-8">
        
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 dashboard-card">
          <StatCard icon={Target} label="Total Battles" value={stats.totalInterviews} subtext={`Avg Score: ${stats.averageScore}%`} color="from-indigo-500 to-purple-600" trend={12} />
          <StatCard icon={Code2} label="Code Submissions" value={stats.totalSubmissions} subtext={`${recentSubmissions.filter(s => s.status === "accepted").length} Accepted`} color="from-cyan-500 to-blue-600" trend={8} />
          <StatCard icon={Trophy} label="Battle Points" value={stats.battlePoints.toLocaleString()} subtext={`Rank #${leaderboardPosition.position} Weekly`} color="from-amber-500 to-orange-600" trend={-3} />
          <StatCard icon={BookOpen} label="Courses Active" value={courseProgress.length} subtext={`${courseProgress.reduce((acc, c) => acc + c.completedModules, 0)} Modules Done`} color="from-emerald-500 to-green-600" trend={24} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - 2/3 */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Weekly Activity Chart */}
            <NeonBorder color="indigo" active>
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <Activity className="w-5 h-5 text-indigo-400" />
                    <h3 className="text-lg font-bold" style={{ fontFamily: "'Syne', sans-serif" }}>Combat Activity</h3>
                  </div>
                  <div className="flex gap-4 text-xs font-mono">
                    <span className="flex items-center gap-2 text-zinc-400"><div className="w-2 h-2 rounded-full bg-indigo-500" /> Interviews</span>
                    <span className="flex items-center gap-2 text-zinc-400"><div className="w-2 h-2 rounded-full bg-cyan-500" /> Submissions</span>
                  </div>
                </div>
                <div className="h-48 flex items-end justify-between gap-2">
                  {weeklyActivity.map((day, i) => (
                    <div key={day.day} className="flex-1 flex flex-col items-center gap-2">
                      <div className="w-full flex flex-col gap-1 h-40 justify-end">
                        <motion.div 
                          initial={{ height: 0 }}
                          animate={{ height: `${(day.interviews / 4) * 100}%` }}
                          transition={{ delay: i * 0.1 }}
                          className="w-full bg-indigo-500/80 rounded-t-sm relative group"
                        >
                          <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-zinc-800 px-2 py-1 rounded text-xs font-mono opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                            {day.interviews} Battles
                          </div>
                        </motion.div>
                        <motion.div 
                          initial={{ height: 0 }}
                          animate={{ height: `${(day.submissions / 8) * 100}%` }}
                          transition={{ delay: i * 0.1 + 0.05 }}
                          className="w-full bg-cyan-500/60 rounded-t-sm"
                        />
                      </div>
                      <span className="text-xs font-mono text-zinc-500">{day.day}</span>
                    </div>
                  ))}
                </div>
              </div>
            </NeonBorder>

            {/* Skill Radar / Category Performance */}
            <NeonBorder color="purple">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-6">
                  <Crosshair className="w-5 h-5 text-purple-400" />
                  <h3 className="text-lg font-bold" style={{ fontFamily: "'Syne', sans-serif" }}>Tactical Proficiency</h3>
                </div>
                <div className="space-y-4">
                  {skillStats.map((skill, i) => (
                    <div key={skill.category} className="group">
                      <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-medium text-zinc-300">{skill.category}</span>
                          <span className="text-xs font-mono text-zinc-500">{skill.attempts} Ops</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-mono text-zinc-400">{skill.avgScore}% avg</span>
                          <span className={`text-xs font-mono ${skill.successRate > 80 ? 'text-emerald-400' : skill.successRate > 60 ? 'text-amber-400' : 'text-rose-400'}`}>
                            {skill.successRate}% SR
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex-1">
                          <ProgressBar value={skill.avgScore} max={100} color={skill.avgScore > 80 ? "emerald" : skill.avgScore > 60 ? "amber" : "indigo"} size="sm" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </NeonBorder>

            {/* Recent Interview Sessions */}
            <NeonBorder color="cyan">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <Radio className="w-5 h-5 text-cyan-400" />
                    <h3 className="text-lg font-bold" style={{ fontFamily: "'Syne', sans-serif" }}>Recent Operations</h3>
                  </div>
                  <button className="text-xs font-mono text-cyan-400 hover:text-cyan-300 transition-colors flex items-center gap-1">
                    View All <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
                <div className="space-y-3">
                  {recentSessions.map((session) => (
                    <div key={session.id} className="group flex items-center justify-between p-4 bg-zinc-900/50 border border-white/[0.06] rounded-xl hover:border-cyan-500/30 transition-all">
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${session.status === 'completed' ? 'bg-emerald-500/20' : 'bg-amber-500/20'}`}>
                          {session.status === 'completed' ? <CheckCircle2 className="w-5 h-5 text-emerald-400" /> : <Play className="w-5 h-5 text-amber-400" />}
                        </div>
                        <div>
                          <div className="font-medium text-zinc-200 group-hover:text-white transition-colors">{session.title}</div>
                          <div className="flex items-center gap-3 text-xs font-mono text-zinc-500 mt-1">
                            <span className="capitalize">{session.difficulty}</span>
                            <span>•</span>
                            <span>{session.questionCount} Questions</span>
                            {session.status === 'completed' && <span>•</span>}
                            {session.status === 'completed' && <span>{session.overallScore}% Score</span>}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        {session.status === 'completed' ? (
                          <div className="text-right">
                            <div className="text-lg font-bold text-emerald-400" style={{ fontFamily: "'Syne', sans-serif" }}>{session.overallScore}%</div>
                            <div className="text-xs font-mono text-zinc-500">Completed</div>
                          </div>
                        ) : (
                          <button className="px-4 py-2 rounded-lg bg-cyan-500/20 border border-cyan-500/40 text-cyan-400 text-xs font-mono hover:bg-cyan-500/30 transition-colors">
                            Resume
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </NeonBorder>
          </div>

          {/* Right Column - 1/3 */}
          <div className="space-y-8">
            
            {/* Course Progress */}
            <NeonBorder color="amber">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-6">
                  <BookOpen className="w-5 h-5 text-amber-400" />
                  <h3 className="text-lg font-bold" style={{ fontFamily: "'Syne', sans-serif" }}>Training Progress</h3>
                </div>
                <div className="space-y-4">
                  {courseProgress.map((course) => (
                    <div key={course.courseId} className="group">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{course.thumbnail}</span>
                          <div>
                            <div className="font-medium text-zinc-200 text-sm">{course.courseTitle}</div>
                            <div className="text-xs font-mono text-zinc-500 capitalize">{course.language} • {course.difficulty}</div>
                          </div>
                        </div>
                        <span className="text-xs font-mono text-amber-400">{course.percentComplete}%</span>
                      </div>
                      <ProgressBar value={course.percentComplete} max={100} color="amber" size="sm" />
                      <div className="flex justify-between mt-2 text-xs font-mono text-zinc-600">
                        <span>{course.completedModules}/{course.totalModules} Modules</span>
                        {course.percentComplete === 100 ? (
                          <span className="text-emerald-400">Completed</span>
                        ) : (
                          <button className="text-amber-400 hover:text-amber-300">Continue</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </NeonBorder>

            {/* Recent Achievements */}
            <NeonBorder color="purple">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <Award className="w-5 h-5 text-purple-400" />
                    <h3 className="text-lg font-bold" style={{ fontFamily: "'Syne', sans-serif" }}>Medals & Honors</h3>
                  </div>
                  <span className="text-xs font-mono text-zinc-500">{achievements.length} Unlocked</span>
                </div>
                <div className="space-y-3">
                  {achievements.map((ach) => (
                    <div key={ach.id} className="flex items-center gap-4 p-3 bg-zinc-900/50 border border-white/[0.06] rounded-xl hover:border-purple-500/30 transition-all group">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-indigo-500/20 flex items-center justify-center text-2xl border border-purple-500/20 group-hover:scale-110 transition-transform">
                        {ach.icon}
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-zinc-200 text-sm">{ach.title}</div>
                        <div className="text-xs text-zinc-500">{ach.description}</div>
                      </div>
                      <div className={`px-2 py-1 rounded text-xs font-mono border ${
                        ach.rarity === 'epic' ? 'bg-purple-500/20 text-purple-400 border-purple-500/40' :
                        ach.rarity === 'rare' ? 'bg-blue-500/20 text-blue-400 border-blue-500/40' :
                        'bg-zinc-800 text-zinc-400 border-zinc-700'
                      }`}>
                        {ach.rarity}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </NeonBorder>

            {/* Usage Quota */}
            <NeonBorder color="rose">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-6">
                  <Shield className="w-5 h-5 text-rose-400" />
                  <h3 className="text-lg font-bold" style={{ fontFamily: "'Syne', sans-serif" }}>Arsenal Capacity</h3>
                </div>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2 text-sm">
                      <span className="text-zinc-400">Interview Quota</span>
                      <span className="font-mono text-zinc-300">{subscription.interviewsUsed}/{subscription.interviewsLimit}</span>
                    </div>
                    <ProgressBar value={subscription.interviewsUsed} max={subscription.interviewsLimit} color="rose" />
                  </div>
                  <div className="pt-4 border-t border-white/[0.06] space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-500">Plan</span>
                      <span className="font-mono text-amber-400 capitalize">{subscription.plan}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-500">Next Reset</span>
                      <span className="font-mono text-zinc-300">7 days</span>
                    </div>
                  </div>
                </div>
              </div>
            </NeonBorder>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-3">
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="p-4 bg-indigo-500/10 border border-indigo-500/30 rounded-xl flex flex-col items-center gap-2 hover:bg-indigo-500/20 transition-colors">
                <Sword className="w-6 h-6 text-indigo-400" />
                <span className="text-xs font-mono text-indigo-300">New Battle</span>
              </motion.button>
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="p-4 bg-purple-500/10 border border-purple-500/30 rounded-xl flex flex-col items-center gap-2 hover:bg-purple-500/20 transition-colors">
                <Brain className="w-6 h-6 text-purple-400" />
                <span className="text-xs font-mono text-purple-300">Training</span>
              </motion.button>
            </div>
          </div>
        </div>

        {/* Bottom Section - Recent Submissions */}
        <NeonBorder color="indigo">
          <div className="p-6 dashboard-card">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Terminal className="w-5 h-5 text-indigo-400" />
                <h3 className="text-lg font-bold" style={{ fontFamily: "'Syne', sans-serif" }}>Recent Code Deployments</h3>
              </div>
              <div className="flex gap-2">
                <Badge variant="success">Accepted: {recentSubmissions.filter(s => s.status === "accepted").length}</Badge>
                <Badge variant="danger">Failed: {recentSubmissions.filter(s => s.status !== "accepted").length}</Badge>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left border-b border-white/[0.06]">
                    <th className="pb-3 text-xs font-mono text-zinc-500 tracking-widest uppercase">Challenge</th>
                    <th className="pb-3 text-xs font-mono text-zinc-500 tracking-widest uppercase">Language</th>
                    <th className="pb-3 text-xs font-mono text-zinc-500 tracking-widest uppercase">Status</th>
                    <th className="pb-3 text-xs font-mono text-zinc-500 tracking-widest uppercase">Execution</th>
                    <th className="pb-3 text-xs font-mono text-zinc-500 tracking-widest uppercase">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {recentSubmissions.map((sub) => (
                    <tr key={sub.id} className="group hover:bg-white/[0.02] transition-colors">
                      <td className="py-4 text-sm text-zinc-300">{sub.challengeTitle}</td>
                      <td className="py-4">
                        <span className="px-2 py-1 rounded bg-zinc-800 text-xs font-mono text-zinc-400 uppercase">{sub.language}</span>
                      </td>
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          {sub.status === "accepted" ? (
                            <><CheckCircle2 className="w-4 h-4 text-emerald-400" /><span className="text-xs text-emerald-400 font-mono">ACCEPTED</span></>
                          ) : sub.status === "wrong_answer" ? (
                            <><XCircle className="w-4 h-4 text-rose-400" /><span className="text-xs text-rose-400 font-mono">WRONG ANSWER</span></>
                          ) : (
                            <><AlertCircle className="w-4 h-4 text-amber-400" /><span className="text-xs text-amber-400 font-mono uppercase">{sub.status}</span></>
                          )}
                        </div>
                      </td>
                      <td className="py-4 text-xs font-mono text-zinc-400">{sub.executionTime}ms</td>
                      <td className="py-4 text-xs font-mono text-zinc-500">{new Date(sub.submittedAt).toLocaleTimeString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </NeonBorder>
      </main>

      {/* Corner Decorations */}
      {[{ t: 20, l: 20 }, { t: 20, r: 20, sx: -1 }, { b: 20, l: 20, sy: -1 }, { b: 20, r: 20, sx: -1, sy: -1 }].map((pos, i) => (
        <div key={i} className="fixed w-8 h-8 pointer-events-none z-20" style={{ top: pos.t, bottom: pos.b, left: pos.l, right: pos.r, transform: `scaleX(${pos.sx || 1}) scaleY(${pos.sy || 1})` }}>
          <div className="absolute w-full h-[2px] bg-indigo-500/50 top-0 left-0" />
          <div className="absolute w-[2px] h-full bg-indigo-500/50 top-0 left-0" />
        </div>
      ))}
    </div>
  );
}
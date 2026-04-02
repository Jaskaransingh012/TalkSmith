'use client';
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { motion } from "framer-motion";
import {
  Sword, Zap, Target, Trophy, Flame, Shield, Users, Globe,
  Code, Brain, Mic, Github, Twitter, Linkedin, Heart, Rocket, Lock,
} from "lucide-react";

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
            left: p.x, top: p.y, width: p.size, height: p.size,
            background: p.color, boxShadow: `0 0 ${p.size * 4}px ${p.color}`,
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
      <span className="absolute top-0 left-0 z-20 opacity-50 animate-pulse" style={{ color: "#a855f7" }}>{children}</span>
      <span className="absolute top-0 left-0 z-20 opacity-30 animate-pulse" style={{ color: "#22d3ee", animationDelay: "0.2s" }}>{children}</span>
    </div>
  );
}

// ─── Feature Card ───────────────────────────────────────────────────────────
function FeatureCard({ icon: Icon, title, description, color }: { icon: React.ElementType; title: string; description: string; color: string }) {
  return (
    <motion.div className="relative group" whileHover={{ y: -8, transition: { duration: 0.3 } }}>
      <div className="absolute -inset-[1px] rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ background: `linear-gradient(135deg, ${color}40, transparent)`, filter: "blur(20px)" }} />
      <div className="relative bg-zinc-900/60 backdrop-blur-xl rounded-2xl border border-white/[0.08] p-8 h-full">
        <div className="w-14 h-14 rounded-xl flex items-center justify-center mb-6" style={{ background: `${color}20`, border: `1px solid ${color}40` }}>
          <Icon className="w-7 h-7" style={{ color }} />
        </div>
        <h3 className="text-xl font-bold text-white mb-3" style={{ fontFamily: "'Syne', sans-serif" }}>{title}</h3>
        <p className="text-sm text-zinc-400 leading-relaxed">{description}</p>
      </div>
    </motion.div>
  );
}

// ─── Stat Counter ───────────────────────────────────────────────────────────
function StatCounter({ value, label, suffix = "" }: { value: string; label: string; suffix?: string }) {
  return (
    <motion.div className="text-center" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
      <div className="text-5xl md:text-6xl font-black text-white mb-2" style={{ fontFamily: "'Syne', sans-serif" }}>
        <span style={{ background: "linear-gradient(135deg, #6366f1, #a855f7)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{value}</span>
        {suffix && <span className="text-purple-400">{suffix}</span>}
      </div>
      <div className="text-sm font-mono text-zinc-500 tracking-widest uppercase">{label}</div>
    </motion.div>
  );
}

// ─── Team Member ────────────────────────────────────────────────────────────
function TeamMember({ name, role, avatar }: { name: string; role: string; avatar: string }) {
  return (
    <motion.div className="relative group" whileHover={{ y: -4 }}>
      <div className="bg-zinc-900/60 backdrop-blur-xl rounded-2xl border border-white/[0.08] p-6 text-center">
        <div className="w-24 h-24 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center" style={{ boxShadow: "0 0 40px rgba(99,102,241,0.3)" }}>
          <span className="text-3xl font-black text-white" style={{ fontFamily: "'Syne', sans-serif" }}>{avatar}</span>
        </div>
        <h4 className="text-lg font-bold text-white mb-1" style={{ fontFamily: "'Syne', sans-serif" }}>{name}</h4>
        <p className="text-sm font-mono text-zinc-500 tracking-wide">{role}</p>
      </div>
    </motion.div>
  );
}

// ─── Timeline Item ─────────────────────────────────────────────────────────
function TimelineItem({ year, title, description, isLast = false }: { year: string; title: string; description: string; isLast?: boolean }) {
  return (
    <div className="relative pl-8 pb-8">
      {!isLast && <div className="absolute left-3 top-3 w-px h-full bg-gradient-to-b from-indigo-500/50 to-transparent" />}
      <div className="absolute left-0 top-0 w-6 h-6 rounded-full bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center">
        <div className="w-2 h-2 rounded-full bg-indigo-500" style={{ boxShadow: "0 0 10px rgba(99,102,241,0.8)" }} />
      </div>
      <div className="text-xs font-mono text-indigo-400 tracking-widest mb-2">{year}</div>
      <h4 className="text-lg font-bold text-white mb-2" style={{ fontFamily: "'Syne', sans-serif" }}>{title}</h4>
      <p className="text-sm text-zinc-400">{description}</p>
    </div>
  );
}

// ─── Main About Page ───────────────────────────────────────────────────────
export default function AboutPage() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".hero-content > *", { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.15, ease: "power3.out", delay: 0.2 });
      gsap.fromTo(".fade-up", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: "power2.out", scrollTrigger: { trigger: ".fade-up", start: "top 85%" } });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="min-h-screen text-white overflow-hidden" style={{ background: "#0a0a0f", fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500&family=JetBrains+Mono:wght@400;500&display=swap');`}</style>

      {/* Background */}
      <div className="fixed inset-0 pointer-events-none" style={{ backgroundImage: `linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px)`, backgroundSize: "50px 50px" }} />
      <div className="fixed pointer-events-none" style={{ top: "-30%", left: "50%", transform: "translateX(-50%)", width: "100vw", height: "80vh", background: "radial-gradient(ellipse, rgba(99,102,241,0.15) 0%, transparent 60%)" }} />

      <FloatingParticles />
      <Scanline />

      {/* Corner Brackets */}
      {[{ style: { top: 20, left: 20 } }, { style: { top: 20, right: 20, transform: "scaleX(-1)" } }, { style: { bottom: 20, left: 20, transform: "scaleY(-1)" } }, { style: { bottom: 20, right: 20, transform: "scale(-1)" } }].map(({ style }, i) => (
        <div key={i} className="fixed w-10 h-10 pointer-events-none z-20" style={style}>
          <div className="absolute w-[2px] h-full rounded-full bg-indigo-500/50" />
          <div className="absolute w-full h-[2px] rounded-full bg-indigo-500/50" />
        </div>
      ))}

      {/* ── Hero ── */}
      <header className="pt-36 pb-20 px-6 relative z-10">
        <div className="max-w-5xl mx-auto hero-content text-center">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }} className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 mb-8">
            <Shield className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-mono text-indigo-300 tracking-widest uppercase">Mission Briefing</span>
          </motion.div>

          <GlitchText className="text-5xl md:text-7xl font-black tracking-tight mb-6" style={{ fontFamily: "'Syne', sans-serif" }}>
            ABOUT TALKSMITH
          </GlitchText>

          <p className="text-xl text-zinc-400 max-w-3xl mx-auto leading-relaxed font-light">
            The ultimate AI-powered interview combat arena. Train, battle, and dominate the battlefield of technical interviews.
          </p>

          <motion.div className="flex justify-center gap-6 mt-10" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
            <a href="#" className="w-12 h-12 rounded-xl bg-zinc-900/80 border border-white/[0.08] flex items-center justify-center hover:border-indigo-500/50 transition-all duration-300 group">
              <Github className="w-5 h-5 text-zinc-400 group-hover:text-white" />
            </a>
            <a href="#" className="w-12 h-12 rounded-xl bg-zinc-900/80 border border-white/[0.08] flex items-center justify-center hover:border-indigo-500/50 transition-all duration-300 group">
              <Twitter className="w-5 h-5 text-zinc-400 group-hover:text-white" />
            </a>
            <a href="#" className="w-12 h-12 rounded-xl bg-zinc-900/80 border border-white/[0.08] flex items-center justify-center hover:border-indigo-500/50 transition-all duration-300 group">
              <Linkedin className="w-5 h-5 text-zinc-400 group-hover:text-white" />
            </a>
          </motion.div>
        </div>
      </header>

      {/* ── Stats ── */}
      <section className="py-16 px-6 relative z-10">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          <StatCounter value="50" suffix="K+" label="Active Operatives" />
          <StatCounter value="2" suffix="M+" label="Interviews Conducted" />
          <StatCounter value="98" suffix="%" label="Success Rate" />
          <StatCounter value="150" suffix="+" label="Countries" />
        </div>
      </section>

      {/* ── Story ── */}
      <section className="py-24 px-6 relative z-10">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <div className="fade-up">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/30 mb-6">
              <Code className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-mono text-indigo-300 tracking-widest uppercase">The Origin</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-white mb-6 leading-tight" style={{ fontFamily: "'Syne', sans-serif" }}>
              Born from the <span style={{ background: "linear-gradient(135deg, #6366f1, #a855f7)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Battlefield</span>
            </h2>
            <p className="text-zinc-400 leading-relaxed mb-6">
              TalkSmith emerged from the frustration of countless engineers who faced the gauntlet of technical interviews. We knew there had to be a better way to prepare.
            </p>
            <p className="text-zinc-400 leading-relaxed mb-6">
              Our mission: Transform interview preparation from a nerve-wracking mystery into an engaging, data-driven combat simulation where every session makes you stronger.
            </p>
            <div className="flex items-center gap-4">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 border-2 border-zinc-900 flex items-center justify-center">
                    <Users className="w-4 h-4 text-white" />
                  </div>
                ))}
              </div>
              <div>
                <div className="text-white font-semibold">Join the Ranks</div>
                <div className="text-xs font-mono text-zinc-500">50K+ operators worldwide</div>
              </div>
            </div>
          </div>

          <div className="fade-up relative">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-purple-600/20 rounded-3xl blur-3xl" />
            <div className="relative bg-zinc-900/80 backdrop-blur-xl rounded-3xl border border-white/[0.08] p-8 space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center flex-shrink-0">
                  <Brain className="w-6 h-6 text-indigo-400" />
                </div>
                <div>
                  <h4 className="text-white font-semibold mb-1">AI-Powered Analysis</h4>
                  <p className="text-sm text-zinc-400">Real-time evaluation using advanced LLM technology trained on thousands of interview sessions.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                  <Mic className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <h4 className="text-white font-semibold mb-1">Voice Combat</h4>
                  <p className="text-sm text-zinc-400">Practice with realistic voice-based interviews that simulate real pressure and time constraints.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                  <Trophy className="w-6 h-6 text-amber-400" />
                </div>
                <div>
                  <h4 className="text-white font-semibold mb-1">Gamified Progress</h4>
                  <p className="text-sm text-zinc-400">Track your journey with XP, ranks, streaks, and achievements that keep you motivated.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="py-24 px-6 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16 fade-up">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-purple-500/10 border border-purple-500/30 mb-6">
              <Zap className="w-4 h-4 text-purple-400" />
              <span className="text-xs font-mono text-purple-300 tracking-widest uppercase">Arsenal</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-white mb-6" style={{ fontFamily: "'Syne', sans-serif" }}>
              Combat-Ready <span style={{ background: "linear-gradient(135deg, #6366f1, #a855f7)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Weapons</span>
            </h2>
            <p className="text-zinc-400 max-w-2xl mx-auto">Our arsenal of tools designed to give you every advantage on the battlefield.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 fade-up">
            <FeatureCard icon={Brain} title="AI Interviewer" description="Engage with our advanced AI that adapts to your skill level and provides real-time feedback." color="#6366f1" />
            <FeatureCard icon={Code} title="Code Combat" description="Live coding challenges with syntax highlighting, test cases, and comprehensive evaluation." color="#a855f7" />
            <FeatureCard icon={Target} title="Precision Reports" description="Detailed performance analytics highlighting strengths, weaknesses, and areas for improvement." color="#22d3ee" />
            <FeatureCard icon={Shield} title="Safe Environment" description="Practice without judgment in a supportive space where mistakes are learning opportunities." color="#10b981" />
            <FeatureCard icon={Rocket} title="Battle Modes" description="Choose your difficulty - Training, Battle, or War Mode - for the perfect challenge level." color="#f97316" />
            <FeatureCard icon={Lock} title="Enterprise Ready" description="Deploy on-premise or cloud with SSO, custom models, and dedicated support." color="#fbbf24" />
          </div>
        </div>
      </section>

      {/* ── Timeline ── */}
      <section className="py-24 px-6 relative z-10">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16 fade-up">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 mb-6">
              <Flame className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-mono text-amber-300 tracking-widest uppercase">Battle Log</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-white" style={{ fontFamily: "'Syne', sans-serif" }}>Our Journey</h2>
          </div>

          <div className="bg-zinc-900/60 backdrop-blur-xl rounded-2xl border border-white/[0.08] p-8 fade-up">
            <TimelineItem year="2022 Q1" title="Operation Launch" description="TalkSmith enters alpha testing with 500 beta operators. Initial AI models trained on 10K+ interview transcripts." />
            <TimelineItem year="2022 Q3" title="Public Deployment" description="Official launch with voice combat feature. Reached 10K active users within the first month." />
            <TimelineItem year="2023 Q1" title="Warlord Tier Released" description="Enterprise features launched including custom AI training and team analytics dashboards." />
            <TimelineItem year="2023 Q4" title="Global Expansion" description="Expanded to 150+ countries. Launched mobile companion app for practice on the go." />
            <TimelineItem year="2024 Q1" title="Overlord Mode" description="Advanced war simulation with real-time multiplayer battles and global leaderboards." isLast />
          </div>
        </div>
      </section>

      {/* ── Team ── */}
      <section className="py-24 px-6 relative z-10">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16 fade-up">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-pink-500/10 border border-pink-500/30 mb-6">
              <Users className="w-4 h-4 text-pink-400" />
              <span className="text-xs font-mono text-pink-300 tracking-widest uppercase">Strike Force</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-white" style={{ fontFamily: "'Syne', sans-serif" }}>Elite Team</h2>
          </div>

          <div className="grid md:grid-cols-4 gap-6 fade-up">
            <TeamMember name="Sarah Chen" role="Commander" avatar="SC" />
            <TeamMember name="Marcus Reed" role="AI Strategist" avatar="MR" />
            <TeamMember name="Priya Sharma" role="Combat Designer" avatar="PS" />
            <TeamMember name="Alex Kim" role="Systems Lead" avatar="AK" />
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 px-6 relative z-10">
        <div className="max-w-3xl mx-auto text-center fade-up">
          <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-zinc-900/60 backdrop-blur-xl p-12">
            <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(99,102,241,0.15) 0%, transparent 60%)" }} />
            <div className="relative z-10">
              <GlitchText className="text-4xl md:text-5xl font-black text-white mb-6" style={{ fontFamily: "'Syne', sans-serif" }}>
                Ready to Deploy?
              </GlitchText>
              <p className="text-zinc-400 mb-8 max-w-lg mx-auto">Join thousands of engineers who have already leveled up their interview skills.</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="px-8 py-4 rounded-xl font-mono text-sm tracking-wider text-white bg-gradient-to-r from-indigo-500 to-purple-600 shadow-[0_0_30px_rgba(99,102,241,0.4)] flex items-center justify-center gap-2">
                  <Rocket className="w-4 h-4" />
                  Start Free Trial
                </motion.button>
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="px-8 py-4 rounded-xl font-mono text-sm tracking-wider text-zinc-300 bg-zinc-900/80 border border-white/[0.08] hover:border-indigo-500/40 flex items-center justify-center gap-2">
                  <Globe className="w-4 h-4" />
                  Contact Sales
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-white/[0.06] py-8 px-6 relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Sword className="w-4 h-4 text-white" />
            </div>
            <span className="font-mono text-xs text-zinc-600">TALKSMITH OPS © 2024</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-600">
            <span>Built with</span>
            <Heart className="w-3 h-3 text-red-500" />
            <span>for warriors worldwide</span>
          </div>
          <div className="flex gap-6 text-xs font-mono text-zinc-600">
            <span className="hover:text-zinc-300 cursor-pointer transition-colors">Privacy</span>
            <span className="hover:text-zinc-300 cursor-pointer transition-colors">Terms</span>
            <span className="hover:text-zinc-300 cursor-pointer transition-colors">Support</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
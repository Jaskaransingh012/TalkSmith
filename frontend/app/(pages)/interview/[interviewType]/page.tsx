// app/page.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  Sword, 
  Target, 
  Zap, 
  Shield, 
  Brain, 
  Flame, 
  ChevronRight,
  Sparkles,
  Cpu,
  Clock,
  AlertCircle,
  CheckCircle2,
  Terminal,
  TrendingUp
} from 'lucide-react';
import axios from 'axios';
import { useParams, useRouter } from 'next/navigation';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

// --- Types ---
interface SkillOption {
  id: string;
  label: string;
  icon: React.ReactNode;
  color: string;
}

// --- Components ---

const ParticleBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      alpha: number;
    }> = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 50; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        size: Math.random() * 2 + 1,
        alpha: Math.random() * 0.5 + 0.1
      });
    }

    let animationId: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(99, 102, 241, ${p.alpha})`;
        ctx.fill();

        particles.slice(i + 1).forEach(p2 => {
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          if (dist < 150) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(99, 102, 241, ${0.1 * (1 - dist / 150)})`;
            ctx.stroke();
          }
        });
      });
      
      animationId = requestAnimationFrame(animate);
    };
    
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="fixed inset-0 pointer-events-none opacity-30"
      style={{ zIndex: 0 }}
    />
  );
};

const FormSection = ({ 
  title, 
  children, 
  delay = 0,
  icon: Icon 
}: { 
  title: string; 
  children: React.ReactNode; 
  delay?: number;
  icon?: any;
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className="relative"
    >
      <div className="flex items-center gap-3 mb-4">
        {Icon && (
          <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Icon className="w-5 h-5" />
          </div>
        )}
        <h2 className="font-mono text-lg font-bold text-white tracking-wide uppercase">
          {title}
        </h2>
      </div>
      <div className="pl-14">
        {children}
      </div>
    </motion.div>
  );
};

const DifficultyScale = ({ value, onChange }: { value: number; onChange: (val: number) => void }) => {
  const levels = [
    { label: 'Recruit', color: 'bg-emerald-500', desc: 'Basic training' },
    { label: 'Soldier', color: 'bg-blue-500', desc: 'Standard combat' },
    { label: 'Veteran', color: 'bg-amber-500', desc: 'Intense battle' },
    { label: 'Elite', color: 'bg-orange-500', desc: 'Expert warfare' },
    { label: 'Legend', color: 'bg-rose-500', desc: 'Nightmare mode' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-end mb-2">
        <span className="text-2xl font-bold font-mono text-white">{levels[value - 1].label}</span>
        <span className="text-sm text-zinc-400">{levels[value - 1].desc}</span>
      </div>
      
      <div className="relative h-3 bg-zinc-800 rounded-full overflow-hidden">
        <motion.div 
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-rose-500 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${(value / 5) * 100}%` }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        />
        
        {/* Interactive segments */}
        <div className="absolute inset-0 flex">
          {[1, 2, 3, 4, 5].map((level) => (
            <button
              key={level}
              onClick={() => onChange(level)}
              className={`flex-1 hover:bg-white/5 transition-colors relative group`}
            >
              <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 text-xs text-zinc-500 opacity-0 group-hover:opacity-100 transition-opacity font-mono">
                {level}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-between text-xs text-zinc-500 font-mono">
        <span>1</span>
        <span>2</span>
        <span>3</span>
        <span>4</span>
        <span>5</span>
      </div>
    </div>
  );
};

const SkillTag = ({ 
  label, 
  selected, 
  onClick, 
  icon 
}: { 
  label: string; 
  selected: boolean; 
  onClick: () => void;
  icon?: React.ReactNode;
}) => (
  <motion.button
    onClick={onClick}
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
    className={`
      px-4 py-2 rounded-lg font-mono text-sm border-2 transition-all flex items-center gap-2
      ${selected 
        ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300 shadow-[0_0_20px_rgba(99,102,241,0.3)]' 
        : 'bg-zinc-900/50 border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-zinc-300'
      }
    `}
  >
    {icon && <span className="w-4 h-4">{icon}</span>}
    {label}
    {selected && <CheckCircle2 className="w-3 h-3 ml-1" />}
  </motion.button>
);

const StatCard = ({ label, value, icon: Icon, color = "indigo" }: { label: string; value: string; icon: any; color?: string }) => (
  <motion.div 
    className="bg-zinc-900/30 border border-white/10 rounded-xl p-4 flex items-center gap-3"
    whileHover={{ y: -2, borderColor: 'rgba(99, 102, 241, 0.3)' }}
  >
    <div className={`w-10 h-10 rounded-lg bg-${color}-500/10 flex items-center justify-center text-${color}-400`}>
      <Icon className="w-5 h-5" />
    </div>
    <div>
      <div className="text-xs text-zinc-500 uppercase tracking-wider font-mono">{label}</div>
      <div className="text-lg font-bold text-white font-mono">{value}</div>
    </div>
  </motion.div>
);

// --- Main Component ---

export default function BattlePreparation() {
  const [primarySkill, setPrimarySkill] = useState('');
  const [difficulty, setDifficulty] = useState(3);
  const [context, setContext] = useState('');
  const [isInitializing, setIsInitializing] = useState(false);
  const [selectedFocus, setSelectedFocus] = useState<string[]>(['algo', 'system']);

  const router = useRouter();
  const interviewTitle = useParams().interviewType;

  const focusAreas = [
    { id: 'algo', label: 'Algorithms', icon: <Terminal className="w-4 h-4" /> },
    { id: 'system', label: 'System Design', icon: <Cpu className="w-4 h-4" /> },
    { id: 'behavioral', label: 'Behavioral', icon: <Brain className="w-4 h-4" /> },
    { id: 'frontend', label: 'Frontend', icon: <Target className="w-4 h-4" /> },
  ];

  const toggleFocus = (id: string) => {
    setSelectedFocus(prev => 
      prev.includes(id) 
        ? prev.filter(f => f !== id)
        : [...prev, id]
    );
  };

  const handleInitialize = async () => {
    if (!primarySkill.trim()) return;
    
    try {
      setIsInitializing(true);
      const interviewConfig = await axios.post('http://localhost:8080/api/interview/generate-interview', {
        skills: primarySkill,
        difficulty: difficulty,
        title: interviewTitle,
        focus: selectedFocus,
        context: context
      });
      
      const data = interviewConfig.data;
      if (data.success) {
        const id = data.interview._id;
        router.push(`/interview/${interviewTitle}/${id}`);
      } else {
        alert("Failed to generate battle scenario");
      }
    } catch (error) {
      console.error(error);
      alert("Combat initialization failed");
    } finally {
      setIsInitializing(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#050505] text-zinc-100 relative overflow-hidden selection:bg-indigo-500/30 font-sans">
      <ParticleBackground />
      
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-900/20 blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-violet-900/20 blur-[120px]" />
      </div>

      {/* Grid Pattern */}
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 md:px-8 py-12">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16 pt-8"
        >
          <motion.div 
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-mono mb-6"
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Flame className="w-4 h-4" />
            BATTLE PREPARATION PROTOCOL
          </motion.div>
          
          <h1 className="font-mono text-4xl md:text-6xl font-bold text-white mb-4 tracking-tight">
            Configure Your
            <span className="block mt-2 bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
              Combat Scenario
            </span>
          </h1>
          
          <div className="h-px w-48 mx-auto bg-gradient-to-r from-transparent via-indigo-500 to-transparent mb-4" />
          
          <p className="text-zinc-400 text-sm font-mono max-w-md mx-auto">
            Calibrate your AI opponent. Define your arsenal. Enter the arena prepared for war.
          </p>
        </motion.div>

        {/* Battle Stats Overview */}
        <motion.div 
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <StatCard label="Difficulty" value={['Recruit', 'Soldier', 'Veteran', 'Elite', 'Legend'][difficulty - 1]} icon={TrendingUp} />
          <StatCard label="Focus Areas" value={`${selectedFocus.length} Selected`} icon={Target} />
          <StatCard label="Est. Duration" value={`${20 + difficulty * 10} min`} icon={Clock} />
          <StatCard label="AI Opponent" value="Adaptive" icon={Brain} color="purple" />
        </motion.div>

        {/* Configuration Form */}
        <div className="space-y-8 relative">
          
          {/* Primary Weapon (Skill) */}
          <FormSection title="Primary Weapon" delay={0.4} icon={Sword}>
            <div className="relative group">
              <input
                type="text"
                value={primarySkill}
                onChange={(e) => setPrimarySkill(e.target.value)}
                placeholder="e.g., React, Distributed Systems, Machine Learning..."
                className="w-full px-4 py-4 font-mono text-lg bg-zinc-900/50 border-2 border-zinc-700 rounded-xl focus:outline-none focus:border-indigo-500 focus:shadow-[0_0_30px_rgba(99,102,241,0.2)] placeholder:text-zinc-600 text-white transition-all"
              />
              <motion.div
                className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500"
                animate={{ opacity: primarySkill ? 0 : 1 }}
              >
                <Terminal className="w-5 h-5" />
              </motion.div>
            </div>
            
            {/* Quick Select Tags */}
            <div className="flex flex-wrap gap-2 mt-4">
              {['JavaScript', 'System Design', 'React', 'Python', 'DevOps'].map((skill) => (
                <button
                  key={skill}
                  onClick={() => setPrimarySkill(skill)}
                  className="px-3 py-1 text-xs font-mono bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white rounded-full transition-colors border border-zinc-700"
                >
                  {skill}
                </button>
              ))}
            </div>
          </FormSection>

          {/* Combat Focus */}
          <FormSection title="Combat Focus" delay={0.5} icon={Target}>
            <div className="flex flex-wrap gap-3">
              {focusAreas.map((area) => (
                <SkillTag
                  key={area.id}
                  label={area.label}
                  icon={area.icon}
                  selected={selectedFocus.includes(area.id)}
                  onClick={() => toggleFocus(area.id)}
                />
              ))}
            </div>
            <p className="mt-3 text-xs text-zinc-500 font-mono flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              Select multiple areas for mixed combat scenarios
            </p>
          </FormSection>

          {/* Difficulty Calibration */}
          <FormSection title="Threat Level" delay={0.6} icon={Zap}>
            <div className="bg-zinc-900/30 border border-white/10 rounded-2xl p-6">
              <DifficultyScale value={difficulty} onChange={setDifficulty} />
              
              <div className="mt-6 flex items-start gap-3 p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
                <Shield className="w-5 h-5 text-indigo-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-sm font-bold text-white mb-1">AI Behavior at this level:</div>
                  <div className="text-xs text-zinc-400 leading-relaxed">
                    {difficulty <= 2 && "Supportive opponent. Provides hints and allows retries. Good for warming up."}
                    {difficulty === 3 && "Balanced challenger. Follows up on weak answers. Standard interview simulation."}
                    {difficulty === 4 && "Aggressive interrogator. Pushes back on vague answers. Minimal hints."}
                    {difficulty === 5 && "Ruthless examiner. Unforgiving of knowledge gaps. High pressure, rapid follow-ups."}
                  </div>
                </div>
              </div>
            </div>
          </FormSection>

          {/* Tactical Intel (Context) */}
          <FormSection title="Tactical Intel (Optional)" delay={0.7} icon={Brain}>
            <div className="relative">
              <textarea
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder="Share your weaknesses, target company, or specific scenarios you want to practice against..."
                rows={3}
                className="w-full px-4 py-3 font-mono text-sm bg-zinc-900/50 border-2 border-zinc-700 rounded-xl focus:outline-none focus:border-indigo-500 focus:shadow-[0_0_30px_rgba(99,102,241,0.2)] placeholder:text-zinc-600 text-white resize-none transition-all"
              />
              <div className="absolute bottom-3 right-3 text-xs text-zinc-600 font-mono">
                {context.length}/500
              </div>
            </div>
          </FormSection>

          {/* Initialize Battle Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="pt-8"
          >
            <motion.button
              onClick={handleInitialize}
              disabled={isInitializing || !primarySkill.trim()}
              className={`
                w-full relative py-6 rounded-2xl font-mono text-lg font-bold border-2 overflow-hidden group
                ${isInitializing || !primarySkill.trim()
                  ? 'border-zinc-700 text-zinc-600 cursor-not-allowed bg-zinc-900/30' 
                  : 'border-indigo-500 text-white bg-indigo-500/10 hover:bg-indigo-500/20 hover:shadow-[0_0_40px_rgba(99,102,241,0.4)] cursor-pointer'
                }
              `}
              whileHover={!isInitializing && primarySkill.trim() ? { scale: 1.02 } : {}}
              whileTap={!isInitializing && primarySkill.trim() ? { scale: 0.98 } : {}}
            >
              {/* Animated border for loading state */}
              {isInitializing && (
                <motion.div
                  className="absolute inset-0 rounded-2xl"
                  style={{
                    background: 'linear-gradient(90deg, transparent, rgba(99,102,241,0.4), transparent)',
                    backgroundSize: '200% 100%',
                  }}
                  animate={{
                    backgroundPosition: ['200% 0%', '-200% 0%'],
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                />
              )}

              <span className="relative z-10 flex items-center justify-center gap-3">
                {isInitializing ? (
                  <>
                    <motion.div
                      className="w-5 h-5 border-2 border-transparent border-t-white rounded-full"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    />
                    Initializing Combat Scenario...
                  </>
                ) : (
                  <>
                    <Sword className="w-5 h-5" />
                    Enter the Arena
                    <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </span>

              {/* Hover glow effect */}
              {!isInitializing && primarySkill.trim() && (
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-indigo-500/10 to-indigo-500/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              )}
            </motion.button>

            {/* Validation message */}
            <AnimatePresence>
              {!primarySkill.trim() && (
                <motion.p 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="text-center mt-4 text-sm text-amber-500/80 font-mono flex items-center justify-center gap-2"
                >
                  <AlertCircle className="w-4 h-4" />
                  Select your primary weapon to proceed
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-20 pt-8 border-t border-white/10 text-center"
        >
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-mono text-xs text-zinc-500">AI Combat Engine v2.1 Online</span>
          </div>
          <p className="font-mono text-xs text-zinc-600">
            TalkSmith Battle Arena • Adaptive Difficulty Protocol Active
          </p>
        </motion.div>
      </div>
    </main>
  );
}
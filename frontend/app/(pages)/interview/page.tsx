"use client";

import { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  Mic, 
  Code2, 
  Brain, 
  Terminal, 
  MessageSquare, 
  Users, 
  Zap, 
  Target, 
  Trophy,
  ChevronRight,
  Sparkles,
  Cpu,
  LineChart,
  Clock,
  Shield,
  Play,
  ArrowRight,
  Star,
  Menu,
  X,
  CheckCircle2,
  Flame,
  Sword
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Register GSAP plugins
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

// --- Utility ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---
interface InterviewType {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  duration: string;
  questions: number;
  color: string;
  bgGradient: string;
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
      className="absolute inset-0 pointer-events-none opacity-40"
      style={{ zIndex: 0 }}
    />
  );
};

const InterviewCard3D = ({ 
  type, 
  isSelected, 
  onClick 
}: { 
  type: InterviewType; 
  isSelected: boolean; 
  onClick: () => void;
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = (y - centerY) / 10;
    const rotateY = (centerX - x) / 10;
    
    gsap.to(cardRef.current, {
      rotateX: rotateX,
      rotateY: rotateY,
      transformPerspective: 1000,
      duration: 0.3,
      ease: "power2.out"
    });
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    gsap.to(cardRef.current, {
      rotateX: 0,
      rotateY: 0,
      duration: 0.5,
      ease: "power2.out"
    });
  };

  return (
    <motion.div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative cursor-pointer group"
      style={{ transformStyle: 'preserve-3d' }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className={`
        relative overflow-hidden rounded-2xl p-6 h-full border-2 transition-all duration-300
        ${isSelected 
          ? 'border-indigo-500 bg-indigo-500/10 shadow-[0_0_30px_rgba(99,102,241,0.3)]' 
          : 'border-white/10 bg-zinc-900/50 hover:border-indigo-500/50 hover:bg-zinc-900'
        }
        shadow-[4px_4px_0px_0px_rgba(99,102,241,0.3)]
      `}>
        <div className={`absolute inset-0 opacity-20 ${type.bgGradient}`} />
        
        <AnimatePresence>
          {isSelected && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute top-4 right-4 w-6 h-6 bg-indigo-500 rounded-full flex items-center justify-center"
            >
              <Sparkles className="w-3 h-3 text-white" />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative z-10">
          <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-4 bg-indigo-500/20 text-indigo-400">
            {type.icon}
          </div>
          
          <h3 className="text-xl font-bold mb-2 font-mono">
            {type.title}
          </h3>
          
          <p className="text-sm text-zinc-400 mb-4 line-clamp-2">
            {type.description}
          </p>
          
          <div className="flex items-center gap-3 text-xs text-zinc-500">
            <span className={`
              px-2 py-1 rounded-full font-semibold
              ${type.difficulty === 'Easy' ? 'bg-emerald-500/20 text-emerald-400' : 
                type.difficulty === 'Medium' ? 'bg-amber-500/20 text-amber-400' : 
                'bg-rose-500/20 text-rose-400'}
            `}>
              {type.difficulty}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {type.duration}
            </span>
          </div>
        </div>

        <div className="absolute inset-0 bg-gradient-to-t from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>
    </motion.div>
  );
};

const StatsCounter = ({ value, label, icon: Icon }: { value: string; label: string; icon: any }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    if (!ref.current) return;
    
    const numValue = parseInt(value.replace(/\D/g, ''));
    
    ScrollTrigger.create({
      trigger: ref.current,
      start: "top 80%",
      once: true,
      onEnter: () => {
        gsap.to({ val: 0 }, {
          val: numValue,
          duration: 2,
          ease: "power2.out",
          onUpdate: function() {
            setCount(Math.floor(this.targets()[0].val));
          }
        });
      }
    });
    
    return () => {
      ScrollTrigger.getAll().forEach(st => {
        if (st.trigger === ref.current) st.kill();
      });
    };
  }, [value]);

  return (
    <motion.div 
      ref={ref}
      className="text-center p-6 rounded-2xl bg-zinc-900/30 border border-white/10 backdrop-blur-sm"
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
    >
      <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400">
        <Icon className="w-6 h-6" />
      </div>
      <div className="text-4xl font-bold font-mono mb-1 text-white">
        {count}{value.replace(/\d/g, '')}
      </div>
      <div className="text-sm text-zinc-500 uppercase tracking-wider">{label}</div>
    </motion.div>
  );
};

const FeatureItem = ({ icon: Icon, title, description, index }: { icon: any; title: string; description: string; index: number }) => {
  const ref = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (!ref.current) return;
    
    gsap.fromTo(ref.current,
      { opacity: 0, x: index % 2 === 0 ? -50 : 50 },
      {
        opacity: 1,
        x: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ref.current,
          start: "top 85%",
          toggleActions: "play none none reverse"
        }
      }
    );
  }, [index]);

  return (
    <div ref={ref} className="flex gap-4 p-6 rounded-xl bg-zinc-900/50 border border-white/10 hover:border-indigo-500/30 transition-colors">
      <div className="shrink-0 w-12 h-12 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <h3 className="text-lg font-semibold mb-1 text-white">{title}</h3>
        <p className="text-sm text-zinc-400 leading-relaxed">{description}</p>
      </div>
    </div>
  );
};

// --- Main Page Component ---

export default function TalkSmithLanding() {
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  const heroRef = useRef<HTMLDivElement>(null);
  const arenaRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.2], [1, 0.9]);

  // Interview Types Data
  const interviewTypes: InterviewType[] = [
    {
      id: 'algorithms',
      title: 'Algorithms & Data Structures',
      description: 'Master the fundamentals with classic LeetCode-style problems. Arrays, trees, graphs, and dynamic programming challenges await.',
      icon: <Code2 className="w-6 h-6" />,
      difficulty: 'Hard',
      duration: '45 min',
      questions: 3,
      color: 'indigo',
      bgGradient: 'bg-gradient-to-br from-blue-500/20 to-purple-500/20'
    },
    {
      id: 'system-design',
      title: 'System Design',
      description: 'Architect scalable distributed systems. Design APIs, databases, and microservices for high-traffic applications.',
      icon: <Cpu className="w-6 h-6" />,
      difficulty: 'Hard',
      duration: '60 min',
      questions: 2,
      color: 'indigo',
      bgGradient: 'bg-gradient-to-br from-orange-500/20 to-red-500/20'
    },
    {
      id: 'behavioral',
      title: 'Behavioral & Culture Fit',
      description: 'STAR method mastery. Share your past experiences, leadership moments, and conflict resolution stories.',
      icon: <Users className="w-6 h-6" />,
      difficulty: 'Medium',
      duration: '30 min',
      questions: 6,
      color: 'indigo',
      bgGradient: 'bg-gradient-to-br from-violet-500/20 to-pink-500/20'
    },
    {
      id: 'frontend',
      title: 'Frontend Engineering',
      description: 'Build interactive UIs, optimize performance, and demonstrate mastery of React, CSS, and browser fundamentals.',
      icon: <Terminal className="w-6 h-6" />,
      difficulty: 'Medium',
      duration: '45 min',
      questions: 4,
      color: 'indigo',
      bgGradient: 'bg-gradient-to-br from-cyan-500/20 to-blue-500/20'
    }
  ];

  useEffect(() => {
    // Cursor follower
    const handleMouseMove = (e: MouseEvent) => {
      if (cursorRef.current) {
        gsap.to(cursorRef.current, {
          x: e.clientX - 16,
          y: e.clientY - 16,
          duration: 0.1,
          ease: "power2.out"
        });
      }
    };
    
    window.addEventListener('mousemove', handleMouseMove);

    // Hero parallax
    if (heroRef.current) {
      gsap.to(".floating-element", {
        y: -100,
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 1
        }
      });
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      ScrollTrigger.getAll().forEach(st => st.kill());
    };
  }, []);

  const handleStartInterview = () => {
    if (!selectedType) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      console.log(`Starting interview: ${selectedType}`);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 selection:bg-indigo-500/30 overflow-x-hidden font-sans">
      {/* Progress Bar */}
      <motion.div 
        className="fixed top-0 left-0 right-0 h-1 bg-indigo-500 origin-left z-50"
        style={{ scaleX: scrollYProgress }}
      />

      {/* Custom Cursor */}
      <div 
        ref={cursorRef}
        className="fixed top-0 left-0 w-8 h-8 rounded-full border border-indigo-500/50 pointer-events-none z-[100] mix-blend-difference hidden md:block"
      />

      {/* Navigation */}


      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="fixed inset-0 bg-black z-40 flex flex-col items-center justify-center gap-8 text-2xl font-bold">
          <a href="#arena" onClick={() => setIsMenuOpen(false)}>Arena</a>
          <a href="#features" onClick={() => setIsMenuOpen(false)}>Arsenal</a>
          <a href="#pricing" onClick={() => setIsMenuOpen(false)}>Ranks</a>
        </div>
      )}

      {/* --- HERO SECTION --- */}
      <motion.section 
        ref={heroRef}
        className="relative min-h-screen flex flex-col items-center justify-center px-4 overflow-hidden"
        style={{ opacity: heroOpacity, scale: heroScale }}
      >
        <ParticleBackground />
        
        {/* Floating Battle Elements */}
        <div className="floating-element absolute top-20 left-10 w-20 h-20 border border-indigo-500/20 rounded-full animate-pulse" />
        <div className="floating-element absolute bottom-40 right-20 w-32 h-32 border border-indigo-500/10 rounded-full" />
        <div className="floating-element absolute top-1/3 right-1/4 w-4 h-4 bg-indigo-500/30 rounded-full" />
        <div className="floating-element absolute bottom-1/3 left-1/4 w-6 h-6 border border-amber-500/30 rotate-45" />
        
        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

        {/* Background Blobs */}
        <div className="absolute inset-0 z-0 opacity-30">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-900 blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-violet-900 blur-[120px]" />
        </div>

        <div className="relative z-10 text-center max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="mb-6"
          >
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-medium font-mono">
              <Flame className="w-4 h-4" />
              v2.0 BATTLE MODE UNLOCKED
            </span>
          </motion.div>

          <motion.h1 
            className="text-6xl md:text-8xl lg:text-9xl font-bold tracking-tight mb-6"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <span className="block">Conquer Your</span>
            <span className="block relative mt-2">
              <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent animate-pulse">
                Interview Battle
              </span>
              <motion.svg
                className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-64 h-12"
                viewBox="0 0 200 20"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1, delay: 1 }}
              >
                <motion.path
                  d="M0,10 Q50,20 100,10 T200,10"
                  fill="none"
                  stroke="rgb(99, 102, 241)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.5, delay: 0.5 }}
                />
              </motion.svg>
            </span>
          </motion.h1>

          <motion.p
            className="text-xl md:text-2xl text-zinc-400 mb-12 max-w-2xl mx-auto leading-relaxed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            Step into the arena. Train with AI opponents that adapt to your skill level, 
            give brutal feedback, and prepare you for the toughest technical warfare.
          </motion.p>

          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <button 
              onClick={() => {
                document.getElementById('arena')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="group relative px-8 py-4 bg-indigo-500 text-white rounded-full font-semibold text-lg overflow-hidden transition-all hover:scale-105 hover:shadow-[0_0_40px_rgba(99,102,241,0.4)] flex items-center gap-2"
            >
              <span className="relative z-10 flex items-center gap-2">
                Enter the Arena
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-indigo-400 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
            
            <button className="px-8 py-4 rounded-full border border-white/10 hover:border-indigo-500/50 hover:bg-indigo-500/5 transition-all text-lg font-medium backdrop-blur-sm flex items-center gap-2">
              <Play className="w-4 h-4 fill-current" />
              Watch Combat
            </button>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <div className="w-6 h-10 rounded-full border-2 border-white/20 flex justify-center pt-2">
            <motion.div 
              className="w-1.5 h-1.5 bg-indigo-500 rounded-full"
              animate={{ y: [0, 12, 0], opacity: [1, 0.3, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            />
          </div>
        </motion.div>
      </motion.section>

      {/* --- STATS SECTION --- */}
      <section className="py-20 px-4 relative bg-zinc-900/20 border-y border-white/5">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          <StatsCounter value="50k+" label="Battles Fought" icon={Trophy} />
          <StatsCounter value="94%" label="Victory Rate" icon={Target} />
          <StatsCounter value="4.9" label="Combat Rating" icon={Star} />
          <StatsCounter value="100+" label="Guilds" icon={Shield} />
        </div>
      </section>

      {/* --- ARENA SECTION --- */}
      <section id="arena" ref={arenaRef} className="py-32 px-4 relative min-h-screen">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <motion.h2 
              className="text-4xl md:text-6xl font-bold tracking-tight mb-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-zinc-500">Choose Your</span>
              <br />
              <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                Battlefield
              </span>
            </motion.h2>
            <motion.p 
              className="text-zinc-400 max-w-2xl mx-auto text-lg"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              Select your opponent. Each arena tests different skills—from algorithmic warfare to strategic discourse.
            </motion.p>
          </div>

          {/* Bento Grid */}
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16"
            layout
          >
            {interviewTypes.map((interview, index) => (
              <motion.div
                key={interview.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className={index === 0 ? "md:col-span-2 lg:col-span-2" : ""}
              >
                <InterviewCard3D
                  type={interview}
                  isSelected={selectedType === interview.id}
                  onClick={() => setSelectedType(interview.id)}
                />
              </motion.div>
            ))}
          </motion.div>

          {/* Selected Combat Panel */}
          <AnimatePresence>
            {selectedType && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="bg-zinc-900/50 border border-white/10 rounded-2xl p-8 backdrop-blur-sm">
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div>
                      <h3 className="text-2xl font-bold mb-2 font-mono text-white">
                        Ready for Combat?
                      </h3>
                      <p className="text-zinc-400">
                        You've selected <span className="text-indigo-400 font-semibold">
                          {interviewTypes.find(i => i.id === selectedType)?.title}
                        </span>. 
                        This battle will last approximately {interviewTypes.find(i => i.id === selectedType)?.duration}.
                      </p>
                    </div>
                    
                    <button
                      onClick={handleStartInterview}
                      disabled={loading}
                      className="relative px-8 py-4 bg-indigo-500 text-white rounded-xl font-semibold overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed min-w-[200px] shadow-[0_0_30px_rgba(99,102,241,0.3)]"
                    >
                      {loading ? (
                        <span className="flex items-center justify-center gap-2">
                          <motion.div
                            className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                            animate={{ rotate: 360 }}
                            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                          />
                          Loading Arena...
                        </span>
                      ) : (
                        <span className="flex items-center justify-center gap-2 group-hover:gap-3 transition-all">
                          Begin Battle
                          <Zap className="w-5 h-5" />
                        </span>
                      )}
                      
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* --- ARSENAL (FEATURES) SECTION --- */}
      <section id="features" className="py-24 px-4 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
              <span className="text-zinc-500">Your</span>{' '}
              <span className="text-white">Battle Arsenal</span>
            </h2>
            <p className="text-zinc-400">Level up your combat skills with elite weaponry</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureItem 
              icon={Brain}
              title="AI Warlord Opponent"
              description="Advanced conversational AI that adapts tactics in real-time, providing ruthless feedback like a senior engineer in battle."
              index={0}
            />
            <FeatureItem 
              icon={LineChart}
              title="Battle Analytics"
              description="Detailed combat reports on your technical accuracy, communication clarity, and tactical weaknesses."
              index={1}
            />
            <FeatureItem 
              icon={Clock}
              title="Pressure Mode"
              description="Simulate real interview conditions with countdown timers and stress scenarios to forge your nerves of steel."
              index={2}
            />
            <FeatureItem 
              icon={Target}
              title="Company Intel"
              description="Tailored battle plans for FAANG, startups, and specific guilds based on real combat intelligence."
              index={3}
            />
            <FeatureItem 
              icon={Shield}
              title="Safe Training Grounds"
              description="Make mistakes, learn, and retry without judgment. Your dojo before the real war."
              index={4}
            />
            <FeatureItem 
              icon={Trophy}
              title="Victory Tracking"
              description="Earn badges, track win streaks, and watch your combat rating climb with detailed battle histories."
              index={5}
            />
          </div>
        </div>
      </section>

      {/* --- TESTIMONIALS --- */}
      <section className="py-32 px-4 bg-zinc-900/20 border-y border-white/5">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-20 tracking-tight">
            <span className="text-amber-500">★</span> Battle Legends
          </h2>
          
          <div className="relative">
            <div className="flex flex-col md:flex-row gap-6 justify-center items-stretch">
              <div className="bg-zinc-900/50 border border-white/10 p-8 rounded-2xl max-w-md flex flex-col justify-between hover:-translate-y-2 transition-transform duration-300">
                <div>
                  <div className="flex gap-1 mb-6">
                    {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />)}
                  </div>
                  <p className="text-lg text-zinc-300 leading-relaxed mb-6">"I was terrified of system design battles. After 5 combats with TalkSmith, I walked into my Google interview and dominated. The feedback was brutally honest—exactly what I needed to level up."</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center font-bold">SC</div>
                  <div>
                    <div className="font-bold text-white">Sarah Chen</div>
                    <div className="text-xs text-zinc-500">Warrior @ Google</div>
                  </div>
                </div>
              </div>

              <div className="bg-zinc-900/50 border border-white/10 p-8 rounded-2xl max-w-md flex flex-col justify-between hover:-translate-y-2 transition-transform duration-300 md:mt-12">
                <div>
                  <div className="flex gap-1 mb-6">
                    {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />)}
                  </div>
                  <p className="text-lg text-zinc-300 leading-relaxed mb-6">"The coding environment is seamless. It feels like sparring with a real senior dev who pushes you to your limits. Worth every coin."</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center font-bold">MJ</div>
                  <div>
                    <div className="font-bold text-white">Marcus Johnson</div>
                    <div className="text-xs text-zinc-500">Frontend Champion @ Spotify</div>
                  </div>
                </div>
              </div>

              <div className="bg-zinc-900/50 border border-white/10 p-8 rounded-2xl max-w-md flex flex-col justify-between hover:-translate-y-2 transition-transform duration-300">
                <div>
                  <div className="flex gap-1 mb-6">
                    {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />)}
                  </div>
                  <p className="text-lg text-zinc-300 leading-relaxed mb-6">"I used to pay 200 gold/hour for mock battles. TalkSmith gives me unlimited combat for a fraction. Absolute game changer."</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-500 to-orange-500 flex items-center justify-center font-bold">ER</div>
                  <div>
                    <div className="font-bold text-white">Elena Rodriguez</div>
                    <div className="text-xs text-zinc-500">Full Stack Gladiator @ Airbnb</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- RANKS (PRICING) --- */}
      <section id="pricing" className="py-32 px-4 bg-[#020202]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
              Choose Your <span className="text-indigo-500">Rank</span>
            </h2>
            <p className="text-zinc-400 text-lg">Invest in your combat training. Cancel anytime.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Recruit */}
            <div className="p-8 rounded-3xl bg-zinc-900/50 border border-white/10 flex flex-col relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-20">
                <Shield className="w-24 h-24 text-zinc-600" />
              </div>
              <h3 className="text-xl font-medium text-zinc-300 mb-2 font-mono">Recruit</h3>
              <div className="text-4xl font-bold text-white mb-6">0<span className="text-lg text-zinc-500 font-normal"> gold</span></div>
              <p className="text-zinc-400 mb-8">Perfect for casual training and learning the basics of combat.</p>
              <ul className="space-y-4 mb-8 flex-1">
                {['3 Battles / month', 'Basic Combat Report', 'Training Ground Access'].map(f => (
                  <li key={f} className="flex items-center gap-3 text-zinc-300 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-zinc-500" /> {f}
                  </li>
                ))}
              </ul>
              <button className="w-full py-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold transition-colors">
                Join Ranks
              </button>
            </div>

            {/* Champion */}
            <div className="p-8 rounded-3xl bg-gradient-to-br from-indigo-600 to-purple-700 text-white flex flex-col relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-amber-500 text-black text-xs font-bold px-3 py-1 rounded-bl-xl">LEGENDARY</div>
              <div className="absolute top-0 right-0 p-4 opacity-20">
                <Trophy className="w-24 h-24 text-white" />
              </div>
              <h3 className="text-xl font-medium text-indigo-100 mb-2 font-mono">Champion</h3>
              <div className="text-4xl font-bold text-white mb-6">29<span className="text-lg text-indigo-200 font-normal"> gold/mo</span></div>
              <p className="text-indigo-100 mb-8">For serious warriors targeting elite tech guilds.</p>
              <ul className="space-y-4 mb-8 flex-1">
                {['Unlimited Battles', 'Advanced War Analytics', 'System Design Arena', 'Live Code Execution', 'Priority Support'].map(f => (
                  <li key={f} className="flex items-center gap-3 text-white text-sm font-medium">
                    <CheckCircle2 className="w-4 h-4 text-amber-400" /> {f}
                  </li>
                ))}
              </ul>
              <button className="w-full py-4 rounded-xl bg-white text-indigo-600 hover:bg-zinc-100 font-bold transition-colors shadow-lg shadow-black/20">
                Become Champion
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* --- CTA SECTION --- */}
      <section className="py-32 px-4 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-500/5 to-transparent" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
              Ready for Your Next <span className="text-indigo-500">Battle?</span>
            </h2>
            <p className="text-xl text-zinc-400 mb-8 max-w-2xl mx-auto">
              Join thousands of warriors who've conquered their dream guilds through rigorous battlefield training.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                onClick={() => document.getElementById('arena')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-8 py-4 bg-indigo-500 text-white rounded-full font-semibold text-lg hover:shadow-[0_0_30px_rgba(99,102,241,0.4)] transition-all hover:scale-105 flex items-center justify-center gap-2"
              >
                Enter the Arena
                <Sword className="w-5 h-5" />
              </button>
              <button className="px-8 py-4 border border-white/10 rounded-full font-semibold text-lg hover:bg-zinc-900 transition-all">
                View Ranks
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="py-12 px-4 border-t border-white/10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 font-mono text-2xl font-bold">
            <div className="w-6 h-6 bg-indigo-500 rounded-full flex items-center justify-center">
              <Sword className="w-3 h-3 text-white" />
            </div>
            TalkSmith
          </div>
          <p className="text-sm text-zinc-500">
            © 2024 TalkSmith Battle Arena. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm text-zinc-400">
            <a href="#" className="hover:text-indigo-400 transition-colors">War Room</a>
            <a href="#" className="hover:text-indigo-400 transition-colors">Combat Log</a>
            <a href="#" className="hover:text-indigo-400 transition-colors">Guild Charter</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
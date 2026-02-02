"use client";

import { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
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
  Play
} from 'lucide-react';

// Register GSAP plugins
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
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

    // Create particles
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
        ctx.fillStyle = `hsl(var(--primary) / ${p.alpha})`;
        ctx.fill();

        // Connect nearby particles
        particles.slice(i + 1).forEach(p2 => {
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          if (dist < 150) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `hsl(var(--primary) / ${0.1 * (1 - dist / 150)})`;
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
  onClick, 
  category 
}: { 
  type: InterviewType; 
  isSelected: boolean; 
  onClick: () => void;
  category: 'coding' | 'general';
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
      className={`relative cursor-pointer group ${category === 'coding' ? 'font-mono' : ''}`}
      style={{ transformStyle: 'preserve-3d' }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className={`
        relative overflow-hidden rounded-2xl p-6 h-full border-2 transition-all duration-300
        ${isSelected 
          ? 'border-primary bg-primary/10 shadow-[0_0_30px_rgba(var(--primary),0.3)]' 
          : 'border-border/50 bg-card/50 hover:border-primary/50 hover:bg-card'
        }
        ${category === 'coding' ? 'shadow-[4px_4px_0px_0px_hsl(var(--primary))]' : 'shadow-[4px_4px_0px_0px_hsl(var(--muted-foreground))]'}
      `}>
        {/* Background Gradient */}
        <div className={`absolute inset-0 opacity-20 ${type.bgGradient}`} />
        
        {/* Selection Indicator */}
        <AnimatePresence>
          {isSelected && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute top-4 right-4 w-6 h-6 bg-primary rounded-full flex items-center justify-center"
            >
              <Sparkles className="w-3 h-3 text-primary-foreground" />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative z-10">
          <div className={`
            w-12 h-12 rounded-lg flex items-center justify-center mb-4
            ${category === 'coding' ? 'bg-primary/20 text-primary' : 'bg-secondary text-secondary-foreground'}
          `}>
            {type.icon}
          </div>
          
          <h3 className={`text-xl font-bold mb-2 ${category === 'coding' ? 'font-mono' : 'font-[var(--font-caveat)]'}`}>
            {type.title}
          </h3>
          
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {type.description}
          </p>
          
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className={`
              px-2 py-1 rounded-full
              ${type.difficulty === 'Easy' ? 'bg-green-500/20 text-green-500' : 
                type.difficulty === 'Medium' ? 'bg-yellow-500/20 text-yellow-500' : 
                'bg-red-500/20 text-red-500'}
            `}>
              {type.difficulty}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {type.duration}
            </span>
          </div>
        </div>

        {/* Hover Effect Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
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
    const suffix = value.replace(/\d/g, '');
    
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
      className="text-center p-6 rounded-2xl bg-card/30 border border-border/50 backdrop-blur-sm"
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
    >
      <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-primary/10 flex items-center justify-center text-primary">
        <Icon className="w-6 h-6" />
      </div>
      <div className="text-4xl font-bold font-[var(--font-caveat)] mb-1">
        {count}{value.replace(/\d/g, '')}
      </div>
      <div className="text-sm text-muted-foreground uppercase tracking-wider">{label}</div>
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
    <div ref={ref} className="flex gap-4 p-6 rounded-xl bg-card/50 border border-border/50 hover:border-primary/30 transition-colors">
      <div className="shrink-0 w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <h3 className="text-lg font-semibold mb-1">{title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
      </div>
    </div>
  );
};

// --- Main Page Component ---

export default function InterviewSelectionPage() {
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState<'coding' | 'general'>('coding');
  const router = useRouter();
  
  // Refs for GSAP
  const heroRef = useRef<HTMLDivElement>(null);
  const arenaRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.2], [1, 0.9]);

  // Interview Types Data
  const codingInterviews: InterviewType[] = [
    {
      id: 'algorithms',
      title: 'Algorithms & Data Structures',
      description: 'Master the fundamentals with classic LeetCode-style problems. Arrays, trees, graphs, and dynamic programming challenges await.',
      icon: <Code2 className="w-6 h-6" />,
      difficulty: 'Hard',
      duration: '45 min',
      questions: 3,
      color: 'hsl(var(--primary))',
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
      color: 'hsl(var(--primary))',
      bgGradient: 'bg-gradient-to-br from-orange-500/20 to-red-500/20'
    },
    {
      id: 'frontend',
      title: 'Frontend Engineering',
      description: 'Build interactive UIs, optimize performance, and demonstrate mastery of React, CSS, and browser fundamentals.',
      icon: <Terminal className="w-6 h-6" />,
      difficulty: 'Medium',
      duration: '45 min',
      questions: 4,
      color: 'hsl(var(--primary))',
      bgGradient: 'bg-gradient-to-br from-cyan-500/20 to-blue-500/20'
    },
    {
      id: 'sql-databases',
      title: 'SQL & Databases',
      description: 'Write complex queries, optimize indexes, and design schema for relational databases under time pressure.',
      icon: <LineChart className="w-6 h-6" />,
      difficulty: 'Medium',
      duration: '30 min',
      questions: 5,
      color: 'hsl(var(--primary))',
      bgGradient: 'bg-gradient-to-br from-green-500/20 to-emerald-500/20'
    }
  ];

  const generalInterviews: InterviewType[] = [
    {
      id: 'behavioral',
      title: 'Behavioral & Culture Fit',
      description: 'STAR method mastery. Share your past experiences, leadership moments, and conflict resolution stories.',
      icon: <Users className="w-6 h-6" />,
      difficulty: 'Medium',
      duration: '30 min',
      questions: 6,
      color: 'hsl(var(--muted-foreground))',
      bgGradient: 'bg-gradient-to-br from-violet-500/20 to-pink-500/20'
    },
    {
      id: 'product-sense',
      title: 'Product Sense',
      description: 'Demonstrate user empathy, market analysis, and product strategy thinking. Design features users love.',
      icon: <Target className="w-6 h-6" />,
      difficulty: 'Medium',
      duration: '45 min',
      questions: 3,
      color: 'hsl(var(--muted-foreground))',
      bgGradient: 'bg-gradient-to-br from-yellow-500/20 to-orange-500/20'
    },
    {
      id: 'leadership',
      title: 'Leadership Principles',
      description: 'Senior-level behavioral questions focusing on team management, vision setting, and organizational impact.',
      icon: <Trophy className="w-6 h-6" />,
      difficulty: 'Hard',
      duration: '60 min',
      questions: 8,
      color: 'hsl(var(--muted-foreground))',
      bgGradient: 'bg-gradient-to-br from-purple-500/20 to-indigo-500/20'
    },
    {
      id: 'communication',
      title: 'Communication Skills',
      description: 'Articulate complex technical concepts to non-technical stakeholders. Practice clarity and persuasion.',
      icon: <MessageSquare className="w-6 h-6" />,
      difficulty: 'Easy',
      duration: '20 min',
      questions: 4,
      color: 'hsl(var(--muted-foreground))',
      bgGradient: 'bg-gradient-to-br from-teal-500/20 to-cyan-500/20'
    }
  ];

  useEffect(() => {
    // Hero parallax elements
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

    // Arena section pinning
    if (arenaRef.current) {
      ScrollTrigger.create({
        trigger: arenaRef.current,
        start: "top 20%",
        end: "bottom 80%",
        pin: ".category-selector",
        pinSpacing: false
      });
    }

    return () => {
      ScrollTrigger.getAll().forEach(st => st.kill());
    };
  }, []);

  const handleStartInterview = () => {
    if (!selectedType) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      router.push(`/interview/${selectedType}`);
    }, 2000);
  };

  const currentInterviews = activeCategory === 'coding' ? codingInterviews : generalInterviews;

  return (
    <div className="min-h-screen bg-background overflow-x-hidden selection:bg-primary/30">
      {/* Progress Bar */}
      <motion.div 
        className="fixed top-0 left-0 right-0 h-1 bg-primary origin-left z-50"
        style={{ scaleX: scrollYProgress }}
      />

      {/* Hero Section */}
      <motion.section 
        ref={heroRef}
        className="relative min-h-screen flex flex-col items-center justify-center px-4 overflow-hidden"
        style={{ opacity: heroOpacity, scale: heroScale }}
      >
        <ParticleBackground />
        
        {/* Floating Elements */}
        <div className="floating-element absolute top-20 left-10 w-20 h-20 border border-primary/20 rounded-full animate-pulse" />
        <div className="floating-element absolute bottom-40 right-20 w-32 h-32 border border-primary/10 rounded-full" />
        <div className="floating-element absolute top-1/3 right-1/4 w-4 h-4 bg-primary/30 rounded-full" />
        
        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

        <div className="relative z-10 text-center max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="mb-6"
          >
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium">
              <Sparkles className="w-4 h-4" />
              AI-Powered Interview Simulation
            </span>
          </motion.div>

          <motion.h1 
            className="text-6xl md:text-8xl font-bold font-[var(--font-caveat)] tracking-tight mb-6"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <span className="block">Choose Your</span>
            <span className="block relative mt-2">
              <span className="bg-gradient-to-r from-primary via-primary/80 to-primary bg-clip-text text-transparent">
                Battlefield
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
                  stroke="hsl(var(--primary))"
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
            className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            Step into the arena. Whether you're conquering algorithms or mastering behavioral narratives, 
            your journey to interview mastery starts here.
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
              className="group relative px-8 py-4 bg-primary text-primary-foreground rounded-full font-semibold text-lg overflow-hidden transition-all hover:scale-105 hover:shadow-[0_0_40px_rgba(var(--primary),0.4)]"
            >
              <span className="relative z-10 flex items-center gap-2">
                Enter Arena
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/80 to-primary opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
            
            <button className="px-8 py-4 rounded-full border border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-lg font-medium">
              Watch Demo
            </button>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <div className="w-6 h-10 rounded-full border-2 border-border flex justify-center pt-2">
            <motion.div 
              className="w-1.5 h-1.5 bg-primary rounded-full"
              animate={{ y: [0, 12, 0], opacity: [1, 0.3, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            />
          </div>
        </motion.div>
      </motion.section>

      {/* Stats Section */}
      <section ref={statsRef} className="py-20 px-4 relative">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          <StatsCounter value="10k+" label="Interviews" icon={Play} />
          <StatsCounter value="94%" label="Success Rate" icon={Target} />
          <StatsCounter value="4.8" label="Rating" icon={Trophy} />
          <StatsCounter value="50+" label="Companies" icon={Shield} />
        </div>
      </section>

      {/* Main Arena Section */}
      <section id="arena" ref={arenaRef} className="py-20 px-4 relative min-h-screen">
        <div className="max-w-7xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-16">
            <motion.h2 
              className="text-4xl md:text-5xl font-bold font-[var(--font-caveat)] mb-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              Select Your Arena
            </motion.h2>
            <motion.p 
              className="text-muted-foreground max-w-2xl mx-auto text-lg"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              Two distinct battlegrounds await. Choose between technical warfare or strategic discourse.
            </motion.p>
          </div>

          {/* Category Toggle */}
          <div className="category-selector flex justify-center mb-12">
            <div className="inline-flex p-1 rounded-full bg-card border border-border backdrop-blur-sm">
              <button
                onClick={() => {
                  setActiveCategory('coding');
                  setSelectedType(null);
                }}
                className={`relative px-8 py-3 rounded-full text-sm font-semibold transition-all duration-300 flex items-center gap-2
                  ${activeCategory === 'coding' ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}
                `}
              >
                {activeCategory === 'coding' && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-primary rounded-full"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  <Terminal className="w-4 h-4" />
                  Technical Arena
                </span>
              </button>
              
              <button
                onClick={() => {
                  setActiveCategory('general');
                  setSelectedType(null);
                }}
                className={`relative px-8 py-3 rounded-full text-sm font-semibold transition-all duration-300 flex items-center gap-2
                  ${activeCategory === 'general' ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}
                `}
              >
                {activeCategory === 'general' && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-primary rounded-full"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  <Brain className="w-4 h-4" />
                  Behavioral Arena
                </span>
              </button>
            </div>
          </div>

          {/* Arena Description */}
          <motion.div 
            key={activeCategory}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12 max-w-3xl mx-auto"
          >
            <div className={`
              inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4 text-sm
              ${activeCategory === 'coding' ? 'bg-blue-500/10 text-blue-500' : 'bg-purple-500/10 text-purple-500'}
            `}>
              {activeCategory === 'coding' ? <Code2 className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
              {activeCategory === 'coding' ? 'Technical Assessment Zone' : 'Soft Skills Evaluation Zone'}
            </div>
            <p className="text-muted-foreground">
              {activeCategory === 'coding' 
                ? "Dive into algorithmic challenges, system design scenarios, and code reviews. Best for software engineering roles at top tech companies."
                : "Master the art of storytelling, leadership principles, and cultural alignment. Essential for senior roles and management tracks."
              }
            </p>
          </motion.div>

          {/* Interview Grid - Bento Style */}
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16"
            layout
          >
            <AnimatePresence mode="wait">
              {currentInterviews.map((interview, index) => (
                <motion.div
                  key={interview.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: index * 0.1 }}
                  className={index === 0 ? "md:col-span-2 lg:col-span-2" : ""}
                >
                  <InterviewCard3D
                    type={interview}
                    isSelected={selectedType === interview.id}
                    onClick={() => setSelectedType(interview.id)}
                    category={activeCategory}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          {/* Selected Preview Panel */}
          <AnimatePresence>
            {selectedType && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="bg-card/50 border border-border rounded-2xl p-8 backdrop-blur-sm">
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div>
                      <h3 className="text-2xl font-bold mb-2 font-[var(--font-caveat)]">
                        Ready to begin?
                      </h3>
                      <p className="text-muted-foreground">
                        You've selected <span className="text-primary font-semibold">
                          {currentInterviews.find(i => i.id === selectedType)?.title}
                        </span>. 
                        This session will take approximately {currentInterviews.find(i => i.id === selectedType)?.duration}.
                      </p>
                    </div>
                    
                    <button
                      onClick={handleStartInterview}
                      disabled={loading}
                      className="relative px-8 py-4 bg-primary text-primary-foreground rounded-xl font-semibold overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed min-w-[200px]"
                    >
                      {loading ? (
                        <span className="flex items-center justify-center gap-2">
                          <motion.div
                            className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full"
                            animate={{ rotate: 360 }}
                            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                          />
                          Initializing...
                        </span>
                      ) : (
                        <span className="flex items-center justify-center gap-2 group-hover:gap-3 transition-all">
                          Start Interview
                          <Zap className="w-5 h-5" />
                        </span>
                      )}
                      
                      {/* Button glow effect */}
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Features Grid Section */}
      <section className="py-24 px-4 bg-muted/30 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-border to-transparent" />
        
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold font-[var(--font-caveat)] mb-4">
              Why Train With Us?
            </h2>
            <p className="text-muted-foreground">Level up your interview game with battle-tested features</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureItem 
              icon={Brain}
              title="AI Interviewer"
              description="Advanced conversational AI that adapts to your responses in real-time, providing a realistic interview experience."
              index={0}
            />
            <FeatureItem 
              icon={LineChart}
              title="Performance Analytics"
              description="Detailed feedback on your technical accuracy, communication clarity, and pacing with actionable improvement tips."
              index={1}
            />
            <FeatureItem 
              icon={Clock}
              title="Timed Pressure Mode"
              description="Simulate real interview conditions with countdown timers and pressure scenarios to build your nerves of steel."
              index={2}
            />
            <FeatureItem 
              icon={Target}
              title="Company-Specific Prep"
              description="Tailored question banks for FAANG, startups, and specific role requirements based on real interview experiences."
              index={3}
            />
            <FeatureItem 
              icon={Shield}
              title="Safe Practice Space"
              description="Make mistakes, learn, and retry without judgment. Your safe harbor before the real battle."
              index={4}
            />
            <FeatureItem 
              icon={Trophy}
              title="Progress Tracking"
              description="Earn badges, track streaks, and watch your confidence grow with detailed session histories."
              index={5}
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 px-4 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-4xl md:text-6xl font-bold font-[var(--font-caveat)] mb-6">
              Ready to Conquer Your Next Interview?
            </h2>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Join thousands of engineers who've landed their dream jobs through rigorous battlefield training.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                onClick={() => document.getElementById('arena')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-8 py-4 bg-primary text-primary-foreground rounded-full font-semibold text-lg hover:shadow-[0_0_30px_rgba(var(--primary),0.4)] transition-all hover:scale-105"
              >
                Start Free Trial
              </button>
              <button className="px-8 py-4 border border-border rounded-full font-semibold text-lg hover:bg-card transition-all">
                View Pricing
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-border">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 font-[var(--font-caveat)] text-2xl font-bold">
            <Target className="w-6 h-6 text-primary" />
            InterviewBattle
          </div>
          <p className="text-sm text-muted-foreground">
            © 2024 Interview Battlefield. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <a href="#" className="hover:text-primary transition-colors">Privacy</a>
            <a href="#" className="hover:text-primary transition-colors">Terms</a>
            <a href="#" className="hover:text-primary transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
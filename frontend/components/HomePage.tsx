import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  Mic, 
  MessageSquare, 
  TrendingUp, 
  ShieldCheck, 
  Zap, 
  ArrowRight, 
  Play, 
  CheckCircle2,
  Star,
  Menu,
  X
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// --- Utility ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Hooks ---
const useMousePosition = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const updateMousePosition = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', updateMousePosition);
    return () => window.removeEventListener('mousemove', updateMousePosition);
  }, []);

  return mousePosition;
};

// --- Components ---

// 1. Magnetic Button
const MagneticButton = ({ children, className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => {
  const ref = useRef<HTMLButtonElement>(null);
  
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const { left, top, width, height } = ref.current.getBoundingClientRect();
    const x = (e.clientX - left - width / 2) * 0.3;
    const y = (e.clientY - top - height / 2) * 0.3;
    ref.current.style.transform = `translate(${x}px, ${y}px)`;
  };

  const handleMouseLeave = () => {
    if (!ref.current) return;
    ref.current.style.transform = 'translate(0px, 0px)';
  };

  return (
    <button
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn("transition-transform duration-200 ease-out", className)}
      {...props}
    >
      {children}
    </button>
  );
};

// 2. 3D Tilt Card
const TiltCard = ({ children, className }: { children: React.ReactNode; className?: string }) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const { left, top, width, height } = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - left) / width;
    const y = (e.clientY - top) / height;
    
    const rotateX = (0.5 - y) * 20; // Max rotation deg
    const rotateY = (x - 0.5) * 20;

    cardRef.current.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg)`;
  };

  return (
    <div 
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn("transition-transform duration-100 ease-out transform-gpu", className)}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {children}
    </div>
  );
};

// 3. Animated Counter
const Counter = ({ value, label }: { value: string; label: string }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.fromTo(ref.current, 
      { textContent: 0 }, 
      { 
        textContent: parseInt(value), 
        duration: 2, 
        ease: "power2.out",
        snap: { textContent: 1 },
        scrollTrigger: { trigger: ref.current, start: "top 80%" }
      }
    );
  }, [value]);

  return (
    <div className="flex flex-col">
      <span ref={ref} className="text-5xl md:text-7xl font-bold tracking-tighter text-white mb-2">
        {value}
      </span>
      <span className="text-sm md:text-base text-zinc-400 uppercase tracking-widest font-medium">{label}</span>
    </div>
  );
};

// --- Main Page Component ---
export default function TalkSmithLanding() {
  const heroRef = useRef<HTMLDivElement>(null);
  const featuresRef = useRef<HTMLDivElement>(null);
  const demoRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const { x, y } = useMousePosition();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Register GSAP
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    // Cursor follower
    if (cursorRef.current) {
      gsap.to(cursorRef.current, {
        x: x - 16,
        y: y - 16,
        duration: 0.1,
        ease: "power2.out"
      });
    }

    // Hero Animation
    const ctx = gsap.context(() => {
      gsap.from(".hero-title", {
        y: 100,
        opacity: 0,
        duration: 1.5,
        ease: "power4.out",
        stagger: 0.1
      });
      
      gsap.from(".hero-subtitle", {
        y: 20,
        opacity: 0,
        duration: 1,
        delay: 0.5,
        ease: "power2.out"
      });

      gsap.from(".hero-cta", {
        y: 20,
        opacity: 0,
        duration: 1,
        delay: 0.8,
        ease: "power2.out"
      });

      // Parallax blobs
      gsap.to(".blob-1", {
        y: 200,
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 1
        }
      });
    });

    return () => ctx.revert();
  }, [x, y]);

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 selection:bg-indigo-500/30 overflow-x-hidden font-sans">
      {/* Custom Cursor */}
      <div 
        ref={cursorRef}
        className="fixed top-0 left-0 w-8 h-8 rounded-full border border-white/20 pointer-events-none z-[100] mix-blend-difference hidden md:block"
      />

      {/* Navigation */}


      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="fixed inset-0 bg-black z-40 flex flex-col items-center justify-center gap-8 text-2xl font-bold">
          <a href="#features" onClick={() => setIsMenuOpen(false)}>Features</a>
          <a href="#demo" onClick={() => setIsMenuOpen(false)}>Demo</a>
          <a href="#pricing" onClick={() => setIsMenuOpen(false)}>Pricing</a>
        </div>
      )}

      {/* --- HERO SECTION --- */}
      <section ref={heroRef} className="relative min-h-screen flex flex-col items-center justify-center pt-20 pb-32 px-4 overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 z-0 opacity-30">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-900 blur-[120px] blob-1" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-violet-900 blur-[120px]" />
          <div className="absolute top-[40%] left-[40%] w-[30%] h-[30%] rounded-full bg-blue-900 blur-[100px]" />
        </div>
        
        {/* Noise Texture Overlay */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none z-0" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}></div>

        <div className="relative z-10 max-w-5xl mx-auto text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-8 hero-subtitle">
            <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
            <span className="text-xs font-medium text-zinc-300">v2.0 Now with Live Coding Challenges</span>
          </div>

          <h1 className="text-6xl md:text-8xl lg:text-9xl font-bold tracking-tighter leading-[0.9] mb-8">
            <span className="block hero-title overflow-hidden">
              <span className="block bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60">Your Personal</span>
            </span>
            <span className="block hero-title overflow-hidden mt-2">
              <span className="block bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-400 animate-gradient-x">AI Interviewer</span>
            </span>
          </h1>

          <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto mb-12 leading-relaxed hero-subtitle">
            Stop rehearsing in the mirror. Practice with a hyper-realistic AI that adapts to your skill level, gives instant feedback, and prepares you for the toughest technical rounds.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 hero-cta w-full sm:w-auto">
            <MagneticButton className="w-full sm:w-auto px-8 py-4 bg-white text-black rounded-full font-bold text-lg hover:shadow-[0_0_40px_-10px_rgba(255,255,255,0.5)] transition-shadow flex items-center justify-center gap-2 group">
              Start Free Trial
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </MagneticButton>
            <MagneticButton className="w-full sm:w-auto px-8 py-4 bg-white/5 border border-white/10 text-white rounded-full font-bold text-lg hover:bg-white/10 transition-colors flex items-center justify-center gap-2 backdrop-blur-sm">
              <Play className="w-4 h-4 fill-current" />
              Watch Demo
            </MagneticButton>
          </div>
        </div>

        {/* Floating 3D Card Element */}
        <div className="absolute bottom-[-150px] md:bottom-[-100px] w-full flex justify-center z-20 px-4 pointer-events-none">
          <TiltCard className="pointer-events-auto w-full max-w-3xl">
            <div className="bg-zinc-900/80 backdrop-blur-xl border border-white/10 rounded-2xl p-1 shadow-2xl shadow-indigo-500/10 overflow-hidden relative group">
              {/* Fake Browser Bar */}
              <div className="bg-zinc-950/50 px-4 py-3 flex items-center gap-2 border-b border-white/5">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50"></div>
                </div>
                <div className="flex-1 text-center">
                  <div className="inline-block px-3 py-1 rounded-md bg-zinc-900 text-xs text-zinc-500 font-mono">talksmith.ai/session/live</div>
                </div>
              </div>
              
              {/* Fake Content */}
              <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-8 bg-gradient-to-br from-zinc-900 to-black">
                <div className="space-y-4">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center animate-pulse">
                      <Mic className="w-5 h-5 text-indigo-400" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">AI Interviewer</div>
                      <div className="text-xs text-emerald-400">Speaking...</div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="h-2 bg-zinc-800 rounded-full w-3/4"></div>
                    <div className="h-2 bg-zinc-800 rounded-full w-full"></div>
                    <div className="h-2 bg-zinc-800 rounded-full w-5/6"></div>
                  </div>
                </div>
                
                <div className="bg-zinc-950 rounded-xl p-4 border border-white/5 relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-2">
                      <div className="w-2 h-2 bg-red-500 rounded-full animate-ping"></div>
                   </div>
                   <div className="text-xs font-mono text-zinc-500 mb-2">LIVE TRANSCRIPT</div>
                   <p className="text-sm text-zinc-300 leading-relaxed">
                     "Can you walk me through how you would optimize a React component that is re-rendering too frequently? Consider using <span className="text-indigo-400">useMemo</span> or <span className="text-indigo-400">React.memo</span>..."
                   </p>
                   
                   {/* Waveform Visual */}
                   <div className="flex items-end gap-1 h-12 mt-4 opacity-50">
                      {[...Array(20)].map((_, i) => (
                        <div 
                          key={i} 
                          className="w-1 bg-indigo-500 rounded-full animate-pulse"
                          style={{ 
                            height: `${Math.random() * 100}%`, 
                            animationDuration: `${0.5 + Math.random() * 0.5}s` 
                          }}
                        ></div>
                      ))}
                   </div>
                </div>
              </div>
            </div>
          </TiltCard>
        </div>
      </section>

      {/* --- LOGOS / TRUST --- */}
      <section className="py-20 border-y border-white/5 bg-black/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-zinc-500 text-sm font-medium uppercase tracking-widest mb-10">Trusted by engineers at</p>
          <div className="flex flex-wrap justify-center gap-x-12 gap-y-8 opacity-40 grayscale">
             {/* Using text as fake logos for simplicity in single file */}
             {['Google', 'Meta', 'Amazon', 'Netflix', 'Spotify', 'Airbnb'].map((company) => (
               <span key={company} className="text-xl font-bold font-sans tracking-tight">{company}</span>
             ))}
          </div>
        </div>
      </section>

      {/* --- FEATURES SECTION (Non-Grid) --- */}
      <section id="features" ref={featuresRef} className="py-32 px-6 relative">
        <div className="max-w-7xl mx-auto">
          <div className="mb-24 md:flex justify-between items-end">
            <div className="max-w-2xl">
              <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">Practice doesn't make perfect.<br/><span className="text-zinc-500">Perfect practice does.</span></h2>
            </div>
            <p className="text-zinc-400 max-w-sm md:text-right">
              We simulate the pressure, the questions, and the feedback loop of a real FAANG interview.
            </p>
          </div>

          <div className="space-y-32">
            {/* Feature 1: Left Heavy */}
            <div className="flex flex-col md:flex-row gap-12 items-center">
              <div className="flex-1 relative">
                <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 blur-xl opacity-50 rounded-full"></div>
                <div className="bg-zinc-900 border border-white/10 rounded-2xl p-8 relative overflow-hidden aspect-video flex items-center justify-center group">
                   <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-20 group-hover:scale-105 transition-transform duration-700"></div>
                   <div className="relative z-10 bg-black/50 backdrop-blur-md p-6 rounded-xl border border-white/10">
                      <MessageSquare className="w-12 h-12 text-indigo-400 mb-4" />
                      <div className="text-lg font-bold">Contextual Follow-ups</div>
                      <div className="text-sm text-zinc-400">The AI digs deeper based on your answers.</div>
                   </div>
                </div>
              </div>
              <div className="flex-1 space-y-6">
                <div className="flex items-center gap-4 text-indigo-400 font-mono text-sm">
                  <span>01</span>
                  <div className="h-px w-12 bg-indigo-500/50"></div>
                </div>
                <h3 className="text-3xl font-bold">Dynamic Conversation Engine</h3>
                <p className="text-zinc-400 text-lg leading-relaxed">
                  Unlike static Q&A bots, TalkSmith uses a state-of-the-art LLM to conduct fluid conversations. It interrupts, asks for clarification, and challenges your assumptions just like a senior engineer would.
                </p>
                <ul className="space-y-3">
                  {['Real-time speech recognition', 'Sentiment analysis', 'Adaptive difficulty'].map((item) => (
                    <li key={item} className="flex items-center gap-3 text-zinc-300">
                      <CheckCircle2 className="w-5 h-5 text-indigo-500" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Feature 2: Right Heavy */}
            <div className="flex flex-col md:flex-row-reverse gap-12 items-center">
              <div className="flex-1 relative">
                <div className="absolute -inset-4 bg-gradient-to-l from-emerald-500/20 to-teal-500/20 blur-xl opacity-50 rounded-full"></div>
                <div className="bg-zinc-900 border border-white/10 rounded-2xl p-8 relative overflow-hidden aspect-video flex items-center justify-center group">
                   <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-20 group-hover:scale-105 transition-transform duration-700"></div>
                   <div className="relative z-10 grid grid-cols-2 gap-4">
                      <div className="bg-black/60 backdrop-blur p-4 rounded-lg border border-white/10">
                        <div className="text-3xl font-bold text-emerald-400">94%</div>
                        <div className="text-xs text-zinc-400">Confidence Score</div>
                      </div>
                      <div className="bg-black/60 backdrop-blur p-4 rounded-lg border border-white/10 mt-8">
                        <div className="text-3xl font-bold text-emerald-400">A+</div>
                        <div className="text-xs text-zinc-400">Communication</div>
                      </div>
                   </div>
                </div>
              </div>
              <div className="flex-1 space-y-6 md:text-right md:items-end flex flex-col">
                <div className="flex items-center gap-4 text-emerald-400 font-mono text-sm flex-row-reverse">
                  <span>02</span>
                  <div className="h-px w-12 bg-emerald-500/50"></div>
                </div>
                <h3 className="text-3xl font-bold">Actionable Analytics</h3>
                <p className="text-zinc-400 text-lg leading-relaxed">
                  Get a detailed breakdown of your performance. We analyze your "ums" and "ahs", technical accuracy, and communication clarity to give you a roadmap for improvement.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- STATS SECTION --- */}
      <section className="py-24 bg-zinc-900/30 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-24 divide-y md:divide-y-0 md:divide-x divide-white/10">
            <div className="pt-8 md:pt-0 md:pr-12">
              <Counter value="50000" label="Interviews Conducted" />
            </div>
            <div className="pt-8 md:pt-0 md:px-12">
              <Counter value="98" label="% Success Rate" />
            </div>
            <div className="pt-8 md:pt-0 md:pl-12">
              <Counter value="12" label="Avg. Hours to Mastery" />
            </div>
          </div>
        </div>
      </section>

      {/* --- TESTIMONIALS --- */}
      <section className="py-32 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-20 tracking-tight">Loved by Engineers</h2>
          
          <div className="relative">
            <div className="flex flex-col md:flex-row gap-6 justify-center items-stretch">
              {/* Card 1 */}
              <div className="bg-zinc-900 border border-white/10 p-8 rounded-2xl max-w-md flex flex-col justify-between hover:-translate-y-2 transition-transform duration-300">
                <div>
                  <div className="flex gap-1 mb-6">
                    {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-yellow-500 text-yellow-500" />)}
                  </div>
                  <p className="text-lg text-zinc-300 leading-relaxed mb-6">"I was terrified of system design interviews. After 5 sessions with TalkSmith, I walked into my Google interview and crushed it. The feedback was brutally honest and exactly what I needed."</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-zinc-700"></div>
                  <div>
                    <div className="font-bold text-white">Sarah Chen</div>
                    <div className="text-xs text-zinc-500">Software Engineer @ Google</div>
                  </div>
                </div>
              </div>

              {/* Card 2 (Offset) */}
              <div className="bg-zinc-900 border border-white/10 p-8 rounded-2xl max-w-md flex flex-col justify-between hover:-translate-y-2 transition-transform duration-300 md:mt-12">
                <div>
                  <div className="flex gap-1 mb-6">
                    {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-yellow-500 text-yellow-500" />)}
                  </div>
                  <p className="text-lg text-zinc-300 leading-relaxed mb-6">"The coding environment integration is seamless. It feels like talking to a real senior dev who is pair programming with you. Worth every penny."</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-zinc-700"></div>
                  <div>
                    <div className="font-bold text-white">Marcus Johnson</div>
                    <div className="text-xs text-zinc-500">Frontend Lead @ Spotify</div>
                  </div>
                </div>
              </div>

              {/* Card 3 */}
              <div className="bg-zinc-900 border border-white/10 p-8 rounded-2xl max-w-md flex flex-col justify-between hover:-translate-y-2 transition-transform duration-300">
                <div>
                  <div className="flex gap-1 mb-6">
                    {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-yellow-500 text-yellow-500" />)}
                  </div>
                  <p className="text-lg text-zinc-300 leading-relaxed mb-6">"I used to pay $200/hour for mock interviews. TalkSmith gives me unlimited practice for a fraction of the cost. Game changer."</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-zinc-700"></div>
                  <div>
                    <div className="font-bold text-white">Elena Rodriguez</div>
                    <div className="text-xs text-zinc-500">Full Stack Dev @ Airbnb</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- PRICING --- */}
      <section id="pricing" className="py-32 px-6 bg-[#020202]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">Simple Pricing</h2>
            <p className="text-zinc-400 text-lg">Invest in your career. Cancel anytime.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Basic */}
            <div className="p-8 rounded-3xl bg-zinc-900/50 border border-white/10 flex flex-col">
              <h3 className="text-xl font-medium text-zinc-300 mb-2">Hobbyist</h3>
              <div className="text-4xl font-bold text-white mb-6">$0<span className="text-lg text-zinc-500 font-normal">/mo</span></div>
              <p className="text-zinc-400 mb-8">Perfect for casual practice and getting a feel for the platform.</p>
              <ul className="space-y-4 mb-8 flex-1">
                {['3 Interviews / month', 'Basic Feedback Report', 'Community Support'].map(f => (
                  <li key={f} className="flex items-center gap-3 text-zinc-300 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-zinc-500" /> {f}
                  </li>
                ))}
              </ul>
              <button className="w-full py-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold transition-colors">
                Get Started
              </button>
            </div>

            {/* Pro */}
            <div className="p-8 rounded-3xl bg-zinc-100 text-black flex flex-col relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-bl-xl">POPULAR</div>
              <h3 className="text-xl font-medium text-zinc-800 mb-2">Professional</h3>
              <div className="text-4xl font-bold text-black mb-6">$29<span className="text-lg text-zinc-500 font-normal">/mo</span></div>
              <p className="text-zinc-600 mb-8">For serious candidates targeting top-tier tech companies.</p>
              <ul className="space-y-4 mb-8 flex-1">
                {['Unlimited Interviews', 'Advanced Analytics', 'System Design Mode', 'Code Execution Environment', 'Priority Support'].map(f => (
                  <li key={f} className="flex items-center gap-3 text-zinc-800 text-sm font-medium">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600" /> {f}
                  </li>
                ))}
              </ul>
              <button className="w-full py-4 rounded-xl bg-black text-white hover:bg-zinc-800 font-bold transition-colors shadow-lg shadow-indigo-500/20">
                Start Pro Trial
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="py-12 border-t border-white/10 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
              <Mic className="w-3 h-3 text-black" />
            </div>
            <span className="font-bold tracking-tight">TalkSmith</span>
          </div>
          <div className="text-zinc-500 text-sm">
            © 2024 TalkSmith AI. All rights reserved.
          </div>
          <div className="flex gap-6 text-sm text-zinc-400">
            <a href="#" className="hover:text-white transition-colors">Twitter</a>
            <a href="#" className="hover:text-white transition-colors">LinkedIn</a>
            <a href="#" className="hover:text-white transition-colors">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
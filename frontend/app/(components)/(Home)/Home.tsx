import React, { useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import { motion, useScroll, useTransform } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import { 
  Bot, 
  Sparkles, 
  Zap, 
  BarChart3, 
  ShieldCheck, 
  ArrowRight, 
  Play, 
  Menu, 
  X,
  Globe,
  Cpu
} from 'lucide-react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// --- GSAP Registration ---
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

// --- 3D COMPONENT: The AI Core ---
// A procedural 3D visualization representing the AI network
const AICore = () => {
  const pointsRef = useRef<THREE.Points>(null);
  const linesRef = useRef<THREE.LineSegments>(null);

  // Create a sphere of particles
  const particleCount = 200;
  const positions = new Float32Array(particleCount * 3);
  
  for (let i = 0; i < particleCount; i++) {
    const r = 2;
    const theta = 2 * Math.PI * Math.random();
    const phi = Math.acos(2 * Math.random() - 1);
    
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
  }

  useFrame((state) => {
    if (pointsRef.current && linesRef.current) {
      pointsRef.current.rotation.y = state.clock.getElapsedTime() * 0.1;
      pointsRef.current.rotation.z = state.clock.getElapsedTime() * 0.05;
      linesRef.current.rotation.y = state.clock.getElapsedTime() * 0.1;
      linesRef.current.rotation.z = state.clock.getElapsedTime() * 0.05;
    }
  });

  return (
    <group>
      <points ref={pointsRef}>
        <bufferGeometry attach="geometry">
          <bufferAttribute
            attach="attributes-position"
            count={particleCount}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial 
          attach="material" 
          size={0.05} 
          color="#8b5cf6" 
          transparent 
          opacity={0.8} 
          sizeAttenuation 
        />
      </points>
      {/* Wireframe Sphere Overlay */}
      <mesh ref={linesRef as any}>
        <sphereGeometry args={[2.1, 16, 16]} />
        <meshBasicMaterial color="#4f46e5" wireframe transparent opacity={0.15} />
      </mesh>
    </group>
  );
};

// --- COMPONENT: Navbar ---
const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 border-b border-transparent ${scrolled ? 'bg-slate-950/80 backdrop-blur-md border-slate-800 py-4' : 'bg-transparent py-6'}`}>
      <div className="container mx-auto px-6 flex justify-between items-center">
        <div className="flex items-center gap-2 cursor-pointer group">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
            <Bot className="text-white w-6 h-6" />
          </div>
          <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            Nexus<span className="text-indigo-400">AI</span>
          </span>
        </div>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-8">
          {['Features', 'Process', 'Pricing', 'About'].map((item) => (
            <a 
              key={item} 
              href={`#${item.toLowerCase()}`} 
              className="text-sm font-medium text-slate-400 hover:text-white transition-colors relative group"
            >
              {item}
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-indigo-500 transition-all group-hover:w-full" />
            </a>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-4">
          <button className="text-sm font-medium text-slate-300 hover:text-white transition-colors">
            Log in
          </button>
          <button className="px-5 py-2.5 rounded-full bg-white text-slate-950 font-semibold text-sm hover:bg-indigo-50 transition-colors shadow-[0_0_20px_rgba(255,255,255,0.3)]">
            Get Started
          </button>
        </div>

        {/* Mobile Toggle */}
        <button className="md:hidden text-white" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-full left-0 w-full bg-slate-950 border-b border-slate-800 p-6 md:hidden flex flex-col gap-4"
        >
          {['Features', 'Process', 'Pricing', 'About'].map((item) => (
            <a key={item} href="#" className="text-lg font-medium text-slate-300">{item}</a>
          ))}
          <hr className="border-slate-800 my-2" />
          <button className="w-full py-3 rounded-lg bg-indigo-600 text-white font-bold">Get Started</button>
        </motion.div>
      )}
    </nav>
  );
};

// --- COMPONENT: Hero Section ---
const Hero = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".hero-text", {
        y: 100,
        opacity: 0,
        duration: 1.5,
        stagger: 0.2,
        ease: "power4.out",
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="relative min-h-screen flex items-center pt-20 overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-indigo-600/20 rounded-full blur-[120px] -z-10" />
      <div className="absolute bottom-0 right-0 w-[800px] h-[600px] bg-purple-600/10 rounded-full blur-[100px] -z-10" />

      <div className="container mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
        <div ref={textRef} className="space-y-8 z-10">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/50 border border-slate-700/50 backdrop-blur-sm"
          >
            <span className="flex h-2 w-2 rounded-full bg-green-400 animate-pulse"></span>
            <span className="text-sm font-medium text-slate-300">v2.0 is now live</span>
          </motion.div>

          <h1 className="text-5xl md:text-7xl font-bold leading-tight">
            <div className="hero-text overflow-hidden"><span className="block">Hire Smarter.</span></div>
            <div className="hero-text overflow-hidden"><span className="block bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-400 animate-gradient-x">Not Harder.</span></div>
          </h1>

          <p className="hero-text text-lg text-slate-400 max-w-lg leading-relaxed">
            The world's first emotionally intelligent AI interviewer. 
            Screen thousands of candidates instantly with human-like precision and zero bias.
          </p>

          <div className="hero-text flex flex-wrap gap-4">
            <button className="group px-8 py-4 rounded-full bg-indigo-600 text-white font-bold text-lg hover:bg-indigo-500 transition-all flex items-center gap-2 shadow-[0_0_30px_rgba(79,70,229,0.4)] hover:shadow-[0_0_50px_rgba(79,70,229,0.6)]">
              Start Free Trial
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="px-8 py-4 rounded-full bg-slate-800/50 border border-slate-700 text-white font-bold text-lg hover:bg-slate-800 transition-all flex items-center gap-2 backdrop-blur-sm">
              <Play className="w-5 h-5 fill-white" />
              Watch Demo
            </button>
          </div>

          <div className="hero-text pt-8 flex items-center gap-4 text-sm text-slate-500">
            <div className="flex -space-x-3">
              {[1,2,3,4].map(i => (
                <div key={i} className="w-10 h-10 rounded-full border-2 border-slate-950 bg-slate-800 flex items-center justify-center text-xs text-white font-bold">
                  U{i}
                </div>
              ))}
            </div>
            <p>Trusted by 500+ HR Teams</p>
          </div>
        </div>

        {/* 3D Canvas Area */}
        <div className="h-[500px] w-full relative hidden lg:block">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-slate-950 z-10 pointer-events-none" />
          <Canvas camera={{ position: [0, 0, 6], fov: 45 }}>
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} color="#8b5cf6" intensity={2} />
            <AICore />
          </Canvas>
        </div>
      </div>
    </section>
  );
};

// --- COMPONENT: Feature Card ---
const FeatureCard = ({ icon: Icon, title, desc, delay }: any) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      className="p-8 rounded-3xl bg-slate-900/40 border border-slate-800 hover:border-indigo-500/50 transition-colors group hover:bg-slate-900/60 backdrop-blur-sm"
    >
      <div className="w-14 h-14 rounded-2xl bg-slate-800 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 group-hover:bg-indigo-600/20">
        <Icon className="w-7 h-7 text-indigo-400 group-hover:text-indigo-300" />
      </div>
      <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
      <p className="text-slate-400 leading-relaxed">{desc}</p>
    </motion.div>
  );
};

// --- MAIN PAGE ---
export default function LandingPage() {
  const { scrollYProgress } = useScroll();
  const scaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-indigo-500/30 font-sans">
      <Head>
        <title>NexusAI | The Future of Hiring</title>
        <meta name="description" content="AI-powered interview platform" />
      </Head>

      {/* Progress Bar */}
      <motion.div 
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 to-purple-500 origin-left z-[60]"
        style={{ scaleX }}
      />

      <Navbar />

      <main>
        <Hero />

        {/* Features Grid */}
        <section id="features" className="py-32 relative">
          <div className="container mx-auto px-6">
            <div className="text-center max-w-3xl mx-auto mb-20">
              <h2 className="text-4xl md:text-5xl font-bold mb-6">Why choose <span className="text-indigo-400">NexusAI</span>?</h2>
              <p className="text-xl text-slate-400">Stop sorting resumes. Start hiring superstars with our advanced neural network analysis.</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <FeatureCard 
                icon={Sparkles} 
                title="Sentiment Analysis" 
                desc="Detects soft skills, confidence levels, and cultural fit through voice and facial recognition."
                delay={0.1}
              />
              <FeatureCard 
                icon={Zap} 
                title="Instant Scheduling" 
                desc="AI coordinates with candidate calendars to book interviews instantly, eliminating back-and-forth emails."
                delay={0.2}
              />
              <FeatureCard 
                icon={BarChart3} 
                title="Deep Analytics" 
                desc="Get detailed breakdowns of candidate performance compared to top performers in your company."
                delay={0.3}
              />
              <FeatureCard 
                icon={ShieldCheck} 
                title="Bias Prevention" 
                desc="Our algorithms are audited to ensure fair, unbiased evaluation based solely on merit."
                delay={0.4}
              />
              <FeatureCard 
                icon={Globe} 
                title="Global Scale" 
                desc="Interview candidates in 40+ languages with real-time translation and localization."
                delay={0.5}
              />
              <FeatureCard 
                icon={Cpu} 
                title="Custom AI Training" 
                desc="Train the AI model on your company's specific job descriptions and success metrics."
                delay={0.6}
              />
            </div>
          </div>
        </section>

        {/* Interactive Demo Section */}
        <section className="py-32 bg-slate-900/30 border-y border-slate-800 overflow-hidden">
          <div className="container mx-auto px-6">
            <div className="flex flex-col lg:flex-row items-center gap-16">
              <div className="lg:w-1/2">
                <div className="inline-block px-4 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-sm font-semibold mb-6 border border-indigo-500/20">
                  Live Demo
                </div>
                <h2 className="text-4xl font-bold mb-6">See the magic happen.</h2>
                <p className="text-lg text-slate-400 mb-8">
                  Watch how our AI conducts a natural, flowing conversation while simultaneously analyzing thousands of data points to generate a compatibility score.
                </p>
                <ul className="space-y-4">
                  {['Real-time transcription', 'Emotion recognition mapping', 'Automated technical assessment'].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-slate-300">
                      <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-green-400" />
                      </div>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              
              {/* Mockup UI */}
              <div className="lg:w-1/2 w-full">
                <div className="relative rounded-2xl overflow-hidden border border-slate-700 bg-slate-950 shadow-2xl shadow-indigo-500/10">
                  <div className="h-8 bg-slate-900 flex items-center px-4 gap-2 border-b border-slate-800">
                    <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50" />
                    <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50" />
                  </div>
                  <div className="p-6 grid gap-4">
                    <div className="flex gap-4 items-start">
                      <div className="w-10 h-10 rounded-full bg-indigo-600 flex-shrink-0 flex items-center justify-center">
                        <Bot size={20} className="text-white" />
                      </div>
                      <div className="bg-slate-800/50 p-4 rounded-2xl rounded-tl-none text-sm text-slate-300 border border-slate-700/50">
                        Hello Sarah. Can you describe a challenging project you led recently?
                      </div>
                    </div>
                    <div className="flex gap-4 items-start flex-row-reverse">
                      <div className="w-10 h-10 rounded-full bg-slate-700 flex-shrink-0" />
                      <div className="bg-indigo-600/20 p-4 rounded-2xl rounded-tr-none text-sm text-indigo-100 border border-indigo-500/30">
                        Sure. I recently migrated our database...
                      </div>
                    </div>
                    {/* Live Analysis Overlay */}
                    <div className="mt-4 p-4 rounded-xl bg-slate-900 border border-slate-800">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Live Analysis</span>
                        <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs text-slate-400">
                          <span>Confidence</span>
                          <span className="text-white">92%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-500 w-[92%]" />
                        </div>
                        <div className="flex justify-between text-xs text-slate-400">
                          <span>Clarity</span>
                          <span className="text-white">88%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-purple-500 w-[88%]" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-32 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-indigo-900/20 to-slate-950" />
          <div className="container mx-auto px-6 relative z-10 text-center">
            <h2 className="text-5xl md:text-7xl font-bold mb-8 tracking-tight">Ready to transform hiring?</h2>
            <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto">
              Join the revolution. Reduce time-to-hire by 80% and find the perfect candidate today.
            </p>
            <button className="px-10 py-5 rounded-full bg-white text-slate-950 font-bold text-xl hover:scale-105 transition-transform shadow-[0_0_50px_rgba(255,255,255,0.2)]">
              Get Started Now
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-900 py-12">
        <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <Bot className="text-indigo-500" />
            <span className="text-xl font-bold text-white">NexusAI</span>
          </div>
          <div className="text-slate-500 text-sm">
            © 2026 NexusAI Inc. All rights reserved.
          </div>
          <div className="flex gap-6">
            {['Twitter', 'LinkedIn', 'GitHub'].map(social => (
              <a key={social} href="#" className="text-slate-500 hover:text-white transition-colors">{social}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
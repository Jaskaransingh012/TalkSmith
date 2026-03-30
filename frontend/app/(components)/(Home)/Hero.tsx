"use client";

import { useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight, Sparkles, Zap, Globe, Cpu, Github, Play, ChevronRight, Star, Layers, Code2, Palette } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Animated text component with character reveal
function AnimatedText({ text, className, delay = 0 }) {
  const containerRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (!containerRef.current) return;
    
    const chars = containerRef.current.querySelectorAll('.char');
    
    gsap.fromTo(chars, 
      { 
        y: 100, 
        opacity: 0,
        rotateX: -90
      },
      { 
        y: 0, 
        opacity: 1,
        rotateX: 0,
        duration: 1.2,
        ease: "power4.out",
        stagger: 0.02,
        delay: delay,
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 85%",
          once: true
        }
      }
    );
  }, [delay]);
  
  return (
    <div ref={containerRef} className={className}>
      {text.split('').map((char, i) => (
        <span 
          key={i} 
          className="char inline-block"
          style={{ display: char === ' ' ? 'inline' : 'inline-block' }}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </div>
  );
}

// Floating card component
function FloatingCard({ icon: Icon, title, delay, position }) {
  const cardRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (!cardRef.current) return;
    
    // Entrance animation
    gsap.fromTo(cardRef.current,
      { 
        x: position.x > 50 ? 100 : -100, 
        y: position.y > 50 ? 100 : -100,
        opacity: 0,
        scale: 0.8
      },
      {
        x: 0,
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 1,
        ease: "power3.out",
        delay: delay,
        scrollTrigger: {
          trigger: cardRef.current,
          start: "top 90%",
          once: true
        }
      }
    );
    
    // Continuous floating
    gsap.to(cardRef.current, {
      y: "+=15",
      duration: 2 + Math.random(),
      ease: "power1.inOut",
      yoyo: true,
      repeat: -1,
      delay: Math.random() * 2
    });
    
  }, [delay, position]);
  
  return (
    <div 
      ref={cardRef}
      className="absolute bg-white/80 backdrop-blur-md border border-gray-200/50 rounded-2xl p-4 shadow-xl hover:shadow-2xl transition-shadow duration-300 cursor-pointer group"
      style={{ 
        left: `${position.x}%`, 
        top: `${position.y}%`,
        transform: 'translate(-50%, -50%)'
      }}
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gray-900 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
          <Icon className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="text-sm font-semibold text-gray-900">{title}</div>
          <div className="text-xs text-gray-500">Premium UI</div>
        </div>
      </div>
    </div>
  );
}

// Magnetic button effect
function MagneticButton({ children, className, ...props }) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  
  useEffect(() => {
    const button = buttonRef.current;
    if (!button) return;
    
    const handleMouseMove = (e: MouseEvent) => {
      const rect = button.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      
      gsap.to(button, {
        x: x * 0.3,
        y: y * 0.3,
        duration: 0.3,
        ease: "power2.out"
      });
    };
    
    const handleMouseLeave = () => {
      gsap.to(button, {
        x: 0,
        y: 0,
        duration: 0.5,
        ease: "elastic.out(1, 0.3)"
      });
    };
    
    button.addEventListener('mousemove', handleMouseMove);
    button.addEventListener('mouseleave', handleMouseLeave);
    
    return () => {
      button.removeEventListener('mousemove', handleMouseMove);
      button.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);
  
  return (
    <Button ref={buttonRef} className={className} {...props}>
      {children}
    </Button>
  );
}

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const heroContentRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const ctx = gsap.context(() => {
      // Nav entrance
      gsap.fromTo(navRef.current,
        { y: -50, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: "power3.out" }
      );
      
      // Hero content stagger
      const tl = gsap.timeline({ delay: 0.3 });
      
      tl.fromTo(".hero-badge",
        { scale: 0, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.6, ease: "back.out(1.7)" }
      )
      .fromTo(".hero-title",
        { y: 80, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: "power4.out" },
        "-=0.3"
      )
      .fromTo(".hero-subtitle",
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" },
        "-=0.6"
      )
      .fromTo(".hero-buttons",
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" },
        "-=0.4"
      )
      .fromTo(".hero-stats",
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" },
        "-=0.3"
      );
      
      // Image reveal with mask
      gsap.fromTo(imageRef.current,
        { 
          clipPath: "circle(0% at 50% 50%)",
          opacity: 0 
        },
        { 
          clipPath: "circle(100% at 50% 50%)",
          opacity: 1,
          duration: 1.5,
          ease: "power3.inOut",
          delay: 0.5
        }
      );
      
      // Stats counter animation
      const counters = statsRef.current?.querySelectorAll('.counter');
      counters?.forEach((counter) => {
        const target = parseInt(counter.getAttribute('data-target') || '0');
        const suffix = counter.getAttribute('data-suffix') || '';
        
        gsap.fromTo(counter,
          { textContent: '0' },
          {
            textContent: target,
            duration: 2,
            ease: "power2.out",
            snap: { textContent: 1 },
            scrollTrigger: {
              trigger: counter,
              start: "top 85%",
              once: true
            },
            onUpdate: function() {
              counter.textContent = Math.floor(parseFloat(counter.textContent || '0')) + suffix;
            }
          }
        );
      });
      
      // Parallax on scroll
      gsap.to(".floating-card", {
        y: -50,
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 1
        }
      });
      
    }, containerRef);
    
    return () => ctx.revert();
  }, []);
  
  return (
    <div ref={containerRef} className="relative min-h-screen bg-gray-50 overflow-hidden">
      {/* Subtle background elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gray-200/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gray-300/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/3" />
        
        {/* Grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.02)_1px,transparent_1px)] bg-[size:60px_60px]" />
      </div>
      
      {/* Navigation */}
      
      
      {/* Main Hero Content */}
      <div className="relative z-10 pt-32 lg:pt-40 pb-20 px-6 lg:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Left Content */}
            <div ref={heroContentRef} className="space-y-8">
              {/* Badge */}
              <div className="hero-badge inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-full shadow-sm">
                <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-sm font-medium text-gray-600">v2.0 is now live</span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </div>
              
              {/* Main Title */}
              <div className="hero-title space-y-2">
                <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 leading-[1.1] tracking-tight">
                  Build faster.
                </h1>
                <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.1] tracking-tight">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-gray-400 via-gray-600 to-gray-400">
                    Ship better.
                  </span>
                </h1>
              </div>
              
              {/* Subtitle */}
              <p className="hero-subtitle text-lg sm:text-xl text-gray-600 max-w-lg leading-relaxed">
                A premium collection of animated, production-ready components. 
                Craft exceptional user interfaces without the complexity.
              </p>
              
              {/* CTA Buttons */}
              <div className="hero-buttons flex flex-wrap gap-4">
                <MagneticButton
                  size="lg"
                  className="bg-gray-900 text-white hover:bg-gray-800 rounded-full px-8 py-6 text-base shadow-lg hover:shadow-xl transition-all duration-300 group"
                >
                  <Link href="/docs" className="flex items-center gap-2">
                    <Zap className="w-5 h-5 group-hover:animate-pulse" />
                    Explore Components
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </MagneticButton>
                
                <MagneticButton
                  variant="outline"
                  size="lg"
                  className="border-gray-300 text-gray-700 hover:bg-gray-100 rounded-full px-8 py-6 text-base group"
                >
                  <Link href="/demo" className="flex items-center gap-2">
                    <Play className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    Watch Demo
                  </Link>
                </MagneticButton>
              </div>
              
              {/* Stats */}
              <div ref={statsRef} className="hero-stats pt-8 border-t border-gray-200">
                <div className="grid grid-cols-3 gap-8">
                  <div>
                    <div className="counter text-3xl font-bold text-gray-900" data-target="150" data-suffix="+">0+</div>
                    <div className="text-sm text-gray-500 mt-1">Components</div>
                  </div>
                  <div>
                    <div className="counter text-3xl font-bold text-gray-900" data-target="40" data-suffix="k+">0k+</div>
                    <div className="text-sm text-gray-500 mt-1">Developers</div>
                  </div>
                  <div>
                    <div className="counter text-3xl font-bold text-gray-900" data-target="99" data-suffix="%">0%</div>
                    <div className="text-sm text-gray-500 mt-1">Satisfaction</div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Right Content - Visual */}
            <div className="relative h-[500px] lg:h-[600px]">
              {/* Main Image/Visual Container */}
              <div 
                ref={imageRef}
                className="relative w-full h-full rounded-3xl overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 border border-gray-200 shadow-2xl"
              >
                {/* Placeholder for component preview */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center space-y-4">
                    <div className="w-24 h-24 mx-auto bg-gray-900 rounded-3xl flex items-center justify-center shadow-lg">
                      <Code2 className="w-12 h-12 text-white" />
                    </div>
                    <p className="text-gray-400 font-medium">Component Preview</p>
                  </div>
                </div>
                
                {/* Decorative elements inside */}
                <div className="absolute top-6 left-6 flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                </div>
              </div>
              
              {/* Floating Cards */}
              <FloatingCard 
                icon={Palette} 
                title="Beautiful UI" 
                delay={0.8}
                position={{ x: 10, y: 20 }}
              />
              <FloatingCard 
                icon={Zap} 
                title="Lightning Fast" 
                delay={1}
                position={{ x: 90, y: 30 }}
              />
              <FloatingCard 
                icon={Code2} 
                title="TypeScript" 
                delay={1.2}
                position={{ x: 85, y: 75 }}
              />
              <FloatingCard 
                icon={Globe} 
                title="Global CDN" 
                delay={1.4}
                position={{ x: 15, y: 80 }}
              />
            </div>
          </div>
        </div>
      </div>
      
      {/* Trusted By Section */}
      <div className="relative z-10 border-t border-gray-200 bg-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-12">
          <p className="text-center text-sm font-medium text-gray-400 mb-8 uppercase tracking-wider">
            Trusted by innovative teams
          </p>
          <div className="flex flex-wrap justify-center items-center gap-8 lg:gap-16 opacity-50">
            {["Vercel", "Stripe", "Linear", "Notion", "Figma", "Raycast"].map((company) => (
              <span key={company} className="text-xl font-bold text-gray-400 hover:text-gray-600 transition-colors cursor-default">
                {company}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
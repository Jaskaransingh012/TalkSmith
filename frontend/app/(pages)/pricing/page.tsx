"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion} from 'framer-motion'
import { 
  Check, 
  Zap, 
  Building2, 
  User, 
  ArrowRight, 
  Construction,
  Ruler,
  Grid3X3
} from "lucide-react";
import Link from "next/link";

gsap.registerPlugin(ScrollTrigger);

interface PricingTier {
  id: string;
  name: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  features: string[];
  highlighted?: boolean;
  technicalSpecs: string[];
}

const pricingTiers: PricingTier[] = [
  {
    id: "starter",
    name: "Starter",
    description: "Individual technical assessment",
    monthlyPrice: 29,
    yearlyPrice: 24,
    features: [
      "5 interviews per month",
      "Basic code evaluation",
      "Standard question library",
      "Email support",
      "Individual analytics"
    ],
    technicalSpecs: ["Single user license", "Standard API access", "Community support"],
    highlighted: false
  },
  {
    id: "professional",
    name: "Professional",
    description: "High-volume recruitment pipeline",
    monthlyPrice: 99,
    yearlyPrice: 79,
    features: [
      "Unlimited interviews",
      "Advanced AI evaluation",
      "Custom question sets",
      "Priority technical support",
      "Team collaboration tools",
      "Interview recordings",
      "Advanced analytics dashboard"
    ],
    technicalSpecs: ["Up to 10 team members", "Full API access", "Custom integrations", "SLA guarantee"],
    highlighted: true
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "Organizational intelligence layer",
    monthlyPrice: 299,
    yearlyPrice: 249,
    features: [
      "Everything in Professional",
      "Dedicated infrastructure",
      "Custom AI model training",
      "Advanced security & SSO",
      "White-label options",
      "Dedicated success manager",
      "On-premise deployment option"
    ],
    technicalSpecs: ["Unlimited seats", "Enterprise SLA", "Custom contracts", "24/7 phone support"],
    highlighted: false
  }
];

export default function PricingPage() {
  const [isYearly, setIsYearly] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const comparisonRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero text construction animation
      gsap.fromTo(".hero-line", 
        { width: 0, opacity: 0 },
        { 
          width: "100%", 
          opacity: 1, 
          duration: 1.2, 
          ease: "power3.inOut",
          stagger: 0.2
        }
      );

      gsap.fromTo(".hero-title", 
        { y: 30, opacity: 0 },
        { 
          y: 0, 
          opacity: 1, 
          duration: 0.8, 
          ease: "power2.out",
          stagger: 0.1,
          delay: 0.3
        }
      );

      // Pricing cards staggered reveal with draft lines
      const cards = gsap.utils.toArray<HTMLElement>(".pricing-card");
      cards.forEach((card, i) => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
            toggleActions: "play none none reverse"
          }
        });

        tl.fromTo(card,
          { y: 60, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, ease: "power2.out" }
        )
        .fromTo(card.querySelector(".card-border"),
          { scaleX: 0 },
          { scaleX: 1, duration: 0.6, ease: "power2.inOut" },
          "-=0.4"
        )
        .fromTo(card.querySelectorAll(".feature-item"),
          { x: -20, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.4, stagger: 0.05, ease: "power2.out" },
          "-=0.2"
        );
      });

      // Comparison table row reveals
      gsap.fromTo(".spec-row",
        { opacity: 0, x: -10 },
        {
          opacity: 1,
          x: 0,
          duration: 0.5,
          stagger: 0.05,
          ease: "power2.out",
          scrollTrigger: {
            trigger: comparisonRef.current,
            start: "top 80%"
          }
        }
      );

      // Technical drawing decorations
      gsap.to(".construction-line", {
        strokeDashoffset: 0,
        duration: 2,
        ease: "power2.inOut",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 80%",
          end: "bottom 20%",
          scrub: 1
        }
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="min-h-screen bg-white text-graphite-900 font-sans selection:bg-graphite-200 overflow-hidden">
      {/* Technical Grid Background */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.04]">
        <svg width="100%" height="100%" className="stroke-graphite-900">
          <defs>
            <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" strokeWidth="0.5"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Floating Technical Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <svg className="absolute top-20 left-10 w-32 h-32 text-graphite-200 opacity-30" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 2" />
          <line x1="50" y1="10" x2="50" y2="90" stroke="currentColor" strokeWidth="0.5" />
          <line x1="10" y1="50" x2="90" y2="50" stroke="currentColor" strokeWidth="0.5" />
        </svg>
        <svg className="absolute bottom-40 right-20 w-48 h-48 text-graphite-200 opacity-20" viewBox="0 0 100 100">
          <rect x="20" y="20" width="60" height="60" fill="none" stroke="currentColor" strokeWidth="0.5" />
          <rect x="30" y="30" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="0.5" />
        </svg>
      </div>


      {/* Hero Section */}
      <section ref={heroRef} className="pt-32 pb-20 px-6 relative">
        <div className="max-w-4xl mx-auto text-center relative">
          {/* Construction Lines */}
          <div className="absolute left-1/2 -translate-x-1/2 -top-10 w-px h-20 bg-gradient-to-b from-transparent to-graphite-300" />
          
          <div className="inline-flex items-center gap-2 px-3 py-1 border border-graphite-200 rounded-full mb-8 font-mono text-xs text-graphite-600">
            <Construction className="w-3 h-3" />
            <span>SYSTEM SPECIFICATIONS</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-sans text-graphite-900 mb-6 tracking-tight">
            <span className="hero-title inline-block">Technical</span>{" "}
            <span className="hero-title inline-block">Infrastructure</span>
          </h1>
          
          <div className="relative h-px w-32 mx-auto mb-6 bg-graphite-200">
            <div className="hero-line absolute inset-y-0 left-0 bg-graphite-800 w-full" />
          </div>

          <p className="text-lg text-graphite-600 max-w-2xl mx-auto leading-relaxed font-light">
            Choose your assessment architecture. All tiers include our core drafting engine 
            and precision evaluation algorithms.
          </p>
        </div>
      </section>

      {/* Toggle Section */}
      <section className="py-8 flex justify-center px-6">
        <div className="flex items-center gap-4 bg-graphite-50 p-1 rounded-sm border border-graphite-200">
          <button
            onClick={() => setIsYearly(false)}
            className={`px-6 py-2 text-sm font-mono transition-all duration-300 relative ${
              !isYearly ? "text-graphite-900" : "text-graphite-500 hover:text-graphite-700"
            }`}
          >
            {!isYearly && (
              <motion.span 
                layoutId="toggle"
                className="absolute inset-0 bg-white border border-graphite-300 shadow-sm rounded-sm"
              />
            )}
            <span className="relative z-10">MONTHLY</span>
          </button>
          <button
            onClick={() => setIsYearly(true)}
            className={`px-6 py-2 text-sm font-mono transition-all duration-300 relative ${
              isYearly ? "text-graphite-900" : "text-graphite-500 hover:text-graphite-700"
            }`}
          >
            {isYearly && (
              <span className="absolute inset-0 bg-white border border-graphite-300 shadow-sm rounded-sm" />
            )}
            <span className="relative z-10 flex items-center gap-2">
              YEARLY
              <span className="text-[10px] text-accent-600 bg-accent-100 px-1.5 py-0.5 rounded-full">
                -20%
              </span>
            </span>
          </button>
        </div>
      </section>

      {/* Pricing Cards */}
      <section ref={cardsRef} className="py-16 px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {pricingTiers.map((tier, index) => (
            <PricingCard 
              key={tier.id}
              tier={tier}
              isYearly={isYearly}
              index={index}
            />
          ))}
        </div>
      </section>

      {/* Technical Specifications */}
      <section ref={comparisonRef} className="py-24 px-6 bg-graphite-50/50 border-y border-graphite-200">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-4 mb-12">
            <Grid3X3 className="w-5 h-5 text-graphite-600" />
            <h2 className="text-2xl font-sans text-graphite-900">Technical Specifications</h2>
            <div className="flex-1 h-px bg-graphite-300" />
            <span className="text-xs font-mono text-graphite-500">REV 1.0</span>
          </div>

          <div className="border border-graphite-200 bg-white">
            <table className="w-full">
              <thead>
                <tr className="border-b border-graphite-200 bg-graphite-50/50">
                  <th className="text-left py-4 px-6 font-mono text-xs text-graphite-600 uppercase tracking-wider">Spec</th>
                  <th className="text-center py-4 px-6 font-mono text-xs text-graphite-600 uppercase tracking-wider">Starter</th>
                  <th className="text-center py-4 px-6 font-mono text-xs text-graphite-600 uppercase tracking-wider text-accent-600">Professional</th>
                  <th className="text-center py-4 px-6 font-mono text-xs text-graphite-600 uppercase tracking-wider">Enterprise</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Concurrent Interviews", "2", "10", "Unlimited"],
                  ["Response Time (AI)", "< 3s", "< 1s", "< 500ms"],
                  ["Data Retention", "30 days", "1 year", "Custom"],
                  ["API Requests", "1k/day", "Unlimited", "Unlimited"],
                  ["Support Response", "48h", "4h", "15min"],
                  ["Uptime SLA", "99%", "99.9%", "99.99%"],
                  ["Custom Model Training", "—", "—", "Included"],
                ].map(([spec, starter, pro, enterprise], i) => (
                  <tr key={spec} className="spec-row border-b border-graphite-100 last:border-0 hover:bg-graphite-50/50 transition-colors">
                    <td className="py-4 px-6 text-sm text-graphite-700 font-mono">{spec}</td>
                    <td className="py-4 px-6 text-center text-sm text-graphite-600 font-mono">{starter}</td>
                    <td className="py-4 px-6 text-center text-sm text-graphite-900 font-mono font-medium">{pro}</td>
                    <td className="py-4 px-6 text-center text-sm text-graphite-600 font-mono">{enterprise}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 relative overflow-hidden">
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 mb-6">
            <div className="w-12 h-px bg-graphite-300" />
            <span className="text-xs font-mono text-graphite-500 uppercase tracking-widest">Custom Architecture</span>
            <div className="w-12 h-px bg-graphite-300" />
          </div>
          
          <h2 className="text-4xl font-sans text-graphite-900 mb-6">Require bespoke specifications?</h2>
          <p className="text-graphite-600 mb-8 font-light">
            Our engineering team can construct custom evaluation pipelines for specialized requirements.
          </p>
          
          <button className="group relative inline-flex items-center gap-3 px-8 py-4 bg-graphite-900 text-white font-mono text-sm tracking-wider hover:bg-graphite-800 transition-all duration-300 overflow-hidden">
            <span className="relative z-10">Contact Engineering</span>
            <ArrowRight className="w-4 h-4 relative z-10 group-hover:translate-x-1 transition-transform" />
            <div className="absolute inset-0 bg-accent-600 transform scale-x-0 origin-left group-hover:scale-x-100 transition-transform duration-300" />
          </button>
        </div>

        {/* Background decoration */}
        <svg className="absolute inset-0 w-full h-full opacity-5 pointer-events-none">
          <pattern id="blueprint" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
            <circle cx="50" cy="50" r="20" fill="none" stroke="currentColor" strokeWidth="0.5" />
            <line x1="0" y1="50" x2="100" y2="50" stroke="currentColor" strokeWidth="0.5" strokeDasharray="4 4" />
            <line x1="50" y1="0" x2="50" y2="100" stroke="currentColor" strokeWidth="0.5" strokeDasharray="4 4" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#blueprint)" />
        </svg>
      </section>

      {/* Footer */}
      <footer className="border-t border-graphite-200 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Ruler className="w-4 h-4 text-graphite-400" />
            <span className="font-mono text-xs text-graphite-500">DRAFT.AI © 2024</span>
          </div>
          <div className="flex gap-6 text-xs font-mono text-graphite-500">
            <span className="hover:text-graphite-800 cursor-pointer">Documentation</span>
            <span className="hover:text-graphite-800 cursor-pointer">API Reference</span>
            <span className="hover:text-graphite-800 cursor-pointer">System Status</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Pricing Card Component
function PricingCard({ tier, isYearly, index }: { tier: PricingTier; isYearly: boolean; index: number }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const priceRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (priceRef.current) {
      gsap.to(priceRef.current, {
        y: -10,
        opacity: 0,
        duration: 0.2,
        onComplete: () => {
          gsap.fromTo(priceRef.current,
            { y: 10, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.3, ease: "power2.out" }
          );
        }
      });
    }
  }, [isYearly]);

  const handleMouseEnter = () => {
    if (!tier.highlighted) {
      gsap.to(cardRef.current, {
        y: -4,
        borderColor: "#6b7280",
        boxShadow: "0 10px 30px -10px rgba(0,0,0,0.1)",
        duration: 0.3,
        ease: "power2.out"
      });
    }
  };

  const handleMouseLeave = () => {
    if (!tier.highlighted) {
      gsap.to(cardRef.current, {
        y: 0,
        borderColor: "#e5e7eb",
        boxShadow: "0 0 0 0 rgba(0,0,0,0)",
        duration: 0.3,
        ease: "power2.out"
      });
    }
  };

  return (
    <div
      ref={cardRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`pricing-card relative bg-white border ${
        tier.highlighted ? "border-graphite-800" : "border-graphite-200"
      } p-8 flex flex-col ${tier.highlighted ? "md:-mt-4 md:mb-4 z-10" : ""}`}
    >
      {/* Highlighted Badge */}
      {tier.highlighted && (
        <div className="absolute -top-px left-1/2 -translate-x-1/2 px-4 py-1 bg-graphite-800 text-white text-[10px] font-mono uppercase tracking-widest">
          Recommended
        </div>
      )}

      {/* Card Border Animation Overlay */}
      <div className="card-border absolute inset-0 border border-graphite-400 pointer-events-none opacity-0 origin-left" />

      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          {tier.id === "starter" && <User className="w-4 h-4 text-graphite-500" />}
          {tier.id === "professional" && <Zap className="w-4 h-4 text-graphite-800" />}
          {tier.id === "enterprise" && <Building2 className="w-4 h-4 text-graphite-500" />}
          <h3 className="text-lg font-sans text-graphite-900">{tier.name}</h3>
        </div>
        <p className="text-sm text-graphite-500 font-light leading-relaxed">{tier.description}</p>
      </div>

      {/* Price */}
      <div className="mb-8 pb-8 border-b border-graphite-100">
        <div className="flex items-baseline gap-1">
          <span className="text-4xl font-sans text-graphite-900 tracking-tight">
            $<span ref={priceRef}>{isYearly ? tier.yearlyPrice : tier.monthlyPrice}</span>
          </span>
          <span className="text-sm text-graphite-500 font-mono">/mo</span>
        </div>
        {isYearly && (
          <div className="mt-2 text-xs text-graphite-500 font-mono">
            ${tier.yearlyPrice * 12} billed annually
          </div>
        )}
      </div>

      {/* Features */}
      <ul className="space-y-4 mb-8 flex-1">
        {tier.features.map((feature, i) => (
          <li key={i} className="feature-item flex items-start gap-3 text-sm text-graphite-700">
            <Check className="w-4 h-4 text-graphite-400 mt-0.5 flex-shrink-0" />
            <span className="leading-relaxed">{feature}</span>
          </li>
        ))}
      </ul>

      {/* CTA Button */}
      <button
        className={`group relative w-full py-3 text-sm font-mono tracking-wider transition-all duration-300 overflow-hidden ${
          tier.highlighted
            ? "bg-graphite-900 text-white hover:bg-graphite-800"
            : "border border-graphite-300 text-graphite-800 hover:border-graphite-800"
        }`}
      >
        <span className="relative z-10 flex items-center justify-center gap-2">
          {tier.id === "enterprise" ? "Contact Sales" : "Deploy System"}
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
        </span>
        {!tier.highlighted && (
          <div className="absolute inset-0 bg-graphite-50 transform scale-x-0 origin-left group-hover:scale-x-100 transition-transform duration-300 -z-0" />
        )}
      </button>

      {/* Technical Specs Footer */}
      <div className="mt-6 pt-6 border-t border-dashed border-graphite-200">
        <div className="text-[10px] font-mono text-graphite-400 uppercase tracking-wider mb-2">Specs</div>
        <div className="flex flex-wrap gap-2">
          {tier.technicalSpecs.map((spec) => (
            <span key={spec} className="text-[10px] px-2 py-1 bg-graphite-50 border border-graphite-200 text-graphite-600 font-mono">
              {spec}
            </span>
          ))}
        </div>
      </div>

      {/* Construction Corner Markers */}
      <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-graphite-400" />
      <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-graphite-400" />
      <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-graphite-400" />
      <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-graphite-400" />
    </div>
  );
}
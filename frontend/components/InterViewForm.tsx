// components/DraftedForm.tsx
"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';

const GraphiteLine = ({ className = "" }) => (
  <svg className={`absolute inset-0 w-full h-full overflow-visible ${className}`} preserveAspectRatio="none">
    <motion.path
      d="M 0 0 L 100 0"
      vectorEffect="non-scaling-stroke"
      stroke="currentColor"
      strokeWidth="1"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.8, ease: "easeInOut" }}
    />
  </svg>
);

const SectionHeader = ({ title, number }: { title: string, number: string }) => (
  <div className="relative mb-8 pt-4">
    <span className="text-[10px] font-mono text-gray-400 absolute -top-1 left-0 uppercase tracking-widest">
      Ref. {number} //
    </span>
    <h2 className="text-sm font-mono font-bold text-[#1e1e1e] uppercase tracking-tighter">
      {title}
    </h2>
    <div className="h-[1px] w-full bg-[#1e1e1e]/10 mt-2 relative">
      <motion.div 
        className="absolute left-0 top-0 h-full bg-[#1e1e1e]"
        initial={{ width: 0 }}
        whileInView={{ width: '100%' }}
        viewport={{ once: true }}
      />
    </div>
  </div>
);

export default function InterviewConfigForm() {
  const [focus, setFocus] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-white text-[#1e1e1e] font-mono p-8 md:p-24 selection:bg-violet-100">
      {/* Background Construction Marks */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03]">
        <div className="absolute top-10 left-10 text-xs text-black">+</div>
        <div className="absolute top-10 right-10 text-xs text-black">+</div>
        <div className="absolute bottom-10 left-10 text-xs text-black">+</div>
        <div className="absolute bottom-10 right-10 text-xs text-black">+</div>
        <div className="grid grid-cols-12 h-full w-full border-x border-[#1e1e1e]">
          {[...Array(11)].map((_, i) => (
            <div key={i} className="border-r border-[#1e1e1e] h-full" />
          ))}
        </div>
      </div>

      <main className="max-w-2xl mx-auto relative z-10">
        <header className="mb-16">
          <h1 className="text-2xl font-bold tracking-tighter uppercase italic">
            System_Configuration // <span className="text-[#8a8a8a]">Interview_Engine_V.04</span>
          </h1>
        </header>

        <form className="space-y-16">
          
          {/* Section 01: Skill Definition */}
          <section>
            <SectionHeader title="Skill Definition" number="01" />
            <div className="relative group">
              <input 
                type="text"
                placeholder="Define your primary skill"
                className="w-full bg-transparent py-4 text-xl outline-none placeholder:text-gray-300"
                onFocus={() => setFocus('skill')}
                onBlur={() => setFocus(null)}
              />
              <motion.div 
                className="absolute bottom-0 left-0 h-[2px] bg-[#1e1e1e]"
                animate={{ width: focus === 'skill' ? '100%' : '30%' }}
                transition={{ type: "spring", stiffness: 100, damping: 20 }}
              />
              {/* Subtle drafting cross at the end of the line */}
              <div className="absolute right-0 bottom-[-4px] text-[10px] text-gray-400">×</div>
            </div>
          </section>

          {/* Section 02: Supporting Skills */}
          <section>
            <SectionHeader title="Supporting Skills" number="02" />
            <div className="flex flex-wrap gap-3">
              {['System Architecture', 'Latency Opt', 'Distributed DB', 'API Design'].map((tag) => (
                <button 
                  key={tag}
                  type="button"
                  className="px-4 py-2 border border-[#1e1e1e] text-xs uppercase tracking-widest relative hover:bg-violet-50 transition-colors"
                >
                  <div className="absolute -top-1 -left-1 w-2 h-2 bg-white border-b border-r border-[#1e1e1e]" />
                  {tag}
                </button>
              ))}
            </div>
          </section>

          {/* Section 03: Experience Level */}
          <section>
            <SectionHeader title="Experience Level" number="03" />
            <div className="relative py-8">
              <div className="absolute top-1/2 left-0 w-full h-[1px] bg-[#8a8a8a]/30" />
              <div className="flex justify-between relative">
                {['Junior', 'Mid', 'Senior', 'Staff'].map((level) => (
                  <button key={level} type="button" className="group relative">
                    <div className="w-3 h-3 border border-[#1e1e1e] bg-white rotate-45 mb-4 group-hover:scale-125 transition-transform" />
                    <span className="text-[10px] absolute top-8 left-1/2 -translate-x-1/2 whitespace-nowrap opacity-60 group-hover:opacity-100">
                      {level}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Section 04: Interview Focus Grid */}
          <section>
            <SectionHeader title="Interview Focus" number="04" />
            <div className="grid grid-cols-2 gap-4">
              {['Behavioral', 'Technical', 'System Design', 'Live Coding'].map((item) => (
                <div key={item} className="p-6 border border-dashed border-[#8a8a8a] relative group cursor-pointer">
                  <div className="absolute top-0 left-0 w-2 h-[1px] bg-[#1e1e1e]" />
                  <div className="absolute top-0 left-0 w-[1px] h-2 bg-[#1e1e1e]" />
                  <span className="text-xs uppercase group-hover:text-violet-600">{item}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Section 05: Primary Action */}
          <div className="pt-12">
            <button className="w-full relative group py-6 border-2 border-[#1e1e1e] overflow-hidden">
              <motion.div 
                className="absolute inset-0 bg-[#1e1e1e]"
                initial={{ x: '-100%' }}
                whileHover={{ x: 0 }}
                transition={{ duration: 0.3, ease: "circOut" }}
              />
              <span className="relative z-10 text-[#1e1e1e] group-hover:text-white transition-colors uppercase tracking-[0.3em] font-bold">
                Initialize Interview
              </span>
              {/* Construction markers on button corners */}
              <div className="absolute top-1 left-1 text-[8px] opacity-20 group-hover:opacity-100 text-white">L-01</div>
              <div className="absolute bottom-1 right-1 text-[8px] opacity-20 group-hover:opacity-100 text-white">R-01</div>
            </button>
          </div>

        </form>
      </main>

      {/* Footer Meta */}
      <footer className="fixed bottom-8 right-8 text-[10px] text-gray-400 font-mono text-right">
        PRC_ID: 992-001<br />
        LOC: US-EAST-01
      </footer>
    </div>
  );
}
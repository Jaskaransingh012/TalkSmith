'use client'

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion } from 'framer-motion'

gsap.registerPlugin(ScrollTrigger)

const features = [
  {
    id: "01",
    title: "Train Like the Interview Is Real",
    desc: "Experience high-pressure AI interviews that adapt in real time — tone, difficulty, follow-ups — just like a real interviewer.",
    image: "/Real-interview.png",
    meta: "ADAPTIVE DIFFICULTY // LIVE"
  },
  {
    id: "02",
    title: "Role-Aware Intelligence",
    desc: "Frontend, Backend, Data, System Design — the AI understands the role, stack, and expectations before you even speak.",
    image: "https://cdn.cosmos.so/f827788c-038d-4257-8167-759e819f846d?format=jpeg",
    meta: "CONTEXT AWARE // FULL STACK"
  },
  {
    id: "03",
    title: "Instant Feedback. Brutally Honest.",
    desc: "Get structured feedback on confidence, clarity, correctness, hesitation, and communication — seconds after the interview ends.",
    image: "https://cdn.cosmos.so/20351bef-4a9c-4dcc-81d8-e59c84058944?format=jpeg",
    meta: "METRICS // POST-MORTEM"
  }
]

export default function HangingElasticShowcase() {
  const containerRef = useRef<HTMLDivElement>(null)
  const lineRefs = useRef<(HTMLDivElement | null)[]>([])
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])
  const connectorRefs = useRef<(HTMLDivElement | null)[]>([]) // New refs for the white circles
  
  // State for the dynamic SVG path
  const [svgPath, setSvgPath] = useState("")

  // 1. CALCULATE THE ZIGZAG PATH
  useEffect(() => {
    const calculatePath = () => {
      if (!containerRef.current || connectorRefs.current.length === 0) return

      const containerRect = containerRef.current.getBoundingClientRect()
      const scrollY = window.scrollY
      const containerTopAbsolute = containerRect.top + scrollY

      // Start the line at the top center of the container
      let path = `M ${containerRect.width / 2} 0` 

      // Loop through every connector node and draw a line to it
      connectorRefs.current.forEach((node) => {
        if (node) {
          const nodeRect = node.getBoundingClientRect()
          const nodeTopAbsolute = nodeRect.top + scrollY
          const nodeLeftAbsolute = nodeRect.left + window.scrollX

          // Calculate relative coordinates inside the container
          const relativeX = nodeLeftAbsolute - containerRect.left + (nodeRect.width / 2)
          const relativeY = nodeTopAbsolute - containerTopAbsolute + (nodeRect.height / 2)

          path += ` L ${relativeX} ${relativeY}`
        }
      })

      // Optional: Draw a line to bottom center to finish nicely
      path += ` L ${containerRect.width / 2} ${containerRect.height}`

      setSvgPath(path)
    }

    // Calculate initially and on resize
    calculatePath()
    window.addEventListener('resize', calculatePath)
    
    // Slight delay to ensure layout is settled before calculating
    const timeout = setTimeout(calculatePath, 100)

    return () => {
      window.removeEventListener('resize', calculatePath)
      clearTimeout(timeout)
    }
  }, [])

  // 2. ANIMATE EVERYTHING
  useEffect(() => {
    if (!containerRef.current) return

    // Animate the Zigzag Path (The "Draw" effect)
    const pathElement = containerRef.current.querySelector('.zigzag-path') as SVGPathElement
    
    if (pathElement) {
       // Get total length of the line for the dash-offset trick
       const length = pathElement.getTotalLength()
       
       gsap.set(pathElement, { 
         strokeDasharray: length, 
         strokeDashoffset: length 
       })

       gsap.to(pathElement, {
         strokeDashoffset: 0,
         ease: "none",
         scrollTrigger: {
           trigger: containerRef.current,
           start: "top 20%",
           end: "+=140%",
           scrub: true // Smooth scrubbing
         }
       })
    }

    // Per-Feature Animations (Ropes & Cards)
    features.forEach((_, i) => {
      const card = cardRefs.current[i]
      const line = lineRefs.current[i]
      
      if (!card || !line) return

      // Rope Tension
      gsap.fromTo(line,
        { height: 0, opacity: 0 },
        {
          height: '100px',
          opacity: 1,
          duration: 1,
          scrollTrigger: {
            trigger: card,
            start: 'top 85%',
            end: 'top 60%',
            scrub: true,
          }
        }
      )

      // Card Weight/Lag
      gsap.fromTo(card,
        { y: 50, opacity: 0, rotateX: 10 },
        {
          y: 0,
          opacity: 1,
          rotateX: 0,
          scrollTrigger: {
            trigger: card,
            start: 'top 85%',
            end: 'top 50%',
            scrub: 1,
          }
        }
      )
    })
  }, [svgPath]) // Re-run animation setup if path changes

  return (
    <section 
      ref={containerRef} 
      className="relative w-full py-32 px-6 md:px-12 bg-white rounded-3xl overflow-hidden border border-slate-100 min-h-screen"
    >
      {/* --- AMBIENT STRUCTURE LAYER --- */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.4]"
           style={{
             backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
             backgroundSize: '32px 32px'
           }}
      />
      
      <div className="absolute inset-0 bg-gradient-to-b from-white via-transparent to-white pointer-events-none" />

      {/* --- NEW: THE ZIGZAG SVG LAYER --- */}
      <svg className="absolute inset-0 w-full h-full z-0 pointer-events-none overflow-visible">
        <path
          d={svgPath}
          className="zigzag-path"
          fill="none"
          stroke="#cbd5e1" // Slate-300
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      
      {/* --- CONTENT LAYER --- */}
      <div className="max-w-6xl mx-auto relative z-10 flex flex-col gap-32">
        {features.map((item, i) => (
          <FeatureItem 
            key={i} 
            item={item} 
            index={i} 
            setLineRef={(el) => lineRefs.current[i] = el}
            setCardRef={(el) => cardRefs.current[i] = el}
            setConnectorRef={(el) => connectorRefs.current[i] = el} // Pass ref for calculation
          />
        ))}
      </div>
    </section>
  )
}

function FeatureItem({ item, index, setLineRef, setCardRef, setConnectorRef }: { 
  item: typeof features[0], 
  index: number,
  setLineRef: (el: HTMLDivElement | null) => void,
  setCardRef: (el: HTMLDivElement | null) => void,
  setConnectorRef: (el: HTMLDivElement | null) => void
}) {
  const isEven = index % 2 === 0
  
  return (
    <div className={`relative flex flex-col md:flex-row items-center gap-12 md:gap-24 ${isEven ? '' : 'md:flex-row-reverse'}`}>
      
      {/* TEXT BLOCK */}
      <div className="flex-1 space-y-6 relative">
        <div className="flex items-center gap-3 text-slate-400 font-mono text-xs tracking-widest uppercase">
          <span className="w-2 h-2 rounded-full bg-slate-300" />
          {item.id} — {item.meta}
        </div>
        <motion.h3 
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          viewport={{ once: true }}
          className="text-4xl md:text-5xl font-semibold text-slate-900 leading-[1.1] tracking-tight"
        >
          {item.title}
        </motion.h3>
        <motion.p 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          viewport={{ once: true }}
          className="text-lg text-slate-600 leading-relaxed font-normal max-w-md"
        >
          {item.desc}
        </motion.p>
      </div>

      {/* IMAGE BLOCK */}
      <div className="flex-1 relative flex justify-center w-full">
        
        {/* Rope Connector */}
        <div 
          ref={setLineRef}
          className="absolute -top-[100px] left-1/2 w-[2px] bg-slate-300 origin-top z-0 hidden md:block"
        />
        
        {/* THE CONNECTOR NODE (TARGET FOR ZIGZAG) */}
        <div 
          ref={setConnectorRef}
          className="absolute -top-3 left-1/2 -translate-x-1/2 w-4 h-4 bg-slate-900 border-4 border-slate-200 rounded-full z-20 shadow-sm hidden md:block" 
        />

        {/* Card */}
        <motion.div
          ref={setCardRef}
          whileHover={{ 
            y: 15, 
            scale: 1.02,
            rotateX: 2,
            transition: { type: "spring", stiffness: 300, damping: 15 } 
          }}
          className="relative group w-full max-w-lg aspect-[4/3] bg-white p-2 rounded-xl shadow-2xl shadow-slate-200/50 border border-slate-200 z-10 cursor-grab active:cursor-grabbing"
        >
           <span className="absolute top-2 left-2 w-2 h-2 border-t border-l border-slate-400" />
           <span className="absolute top-2 right-2 w-2 h-2 border-t border-r border-slate-400" />
           <span className="absolute bottom-2 left-2 w-2 h-2 border-b border-l border-slate-400" />
           <span className="absolute bottom-2 right-2 w-2 h-2 border-b border-r border-slate-400" />

          <div className="w-full h-full rounded-lg overflow-hidden relative bg-slate-100">
            <img
              src={item.image}
              alt={item.title}
              className="w-full h-full object-cover scale-105 group-hover:scale-110 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-slate-900/5 via-transparent to-white/20 pointer-events-none" />
          </div>
        </motion.div>
      </div>
    </div>
  )
}
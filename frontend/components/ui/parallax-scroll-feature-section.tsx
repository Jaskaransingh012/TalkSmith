'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion } from 'framer-motion'

gsap.registerPlugin(ScrollTrigger)

const features = [
  {
    title: "Train Like the Interview Is Real",
    desc: "Experience high-pressure AI interviews that adapt in real time — tone, difficulty, follow-ups — just like a real interviewer.",
    image: "/Real-interview.png"
  },
  {
    title: "Role-Aware Interview Intelligence",
    desc: "Frontend, Backend, Data, System Design — the AI understands the role, stack, and expectations before you even speak.",
    image: "https://cdn.cosmos.so/f827788c-038d-4257-8167-759e819f846d?format=jpeg"
  },
  {
    title: "Instant Feedback. Brutally Honest.",
    desc: "Get structured feedback on confidence, clarity, correctness, hesitation, and communication — seconds after the interview ends.",
    image: "https://cdn.cosmos.so/20351bef-4a9c-4dcc-81d8-e59c84058944?format=jpeg"
  }
]

export default function FuturisticScrollShowcase() {
  const sectionsRef = useRef<HTMLDivElement[]>([])

  useEffect(() => {
    sectionsRef.current.forEach((section, i) => {
      const image = section.querySelector('.feature-image')
      const content = section.querySelector('.feature-content')

      gsap.fromTo(
        image,
        { scale: 1.2, clipPath: 'inset(0 100% 0 0)' },
        {
          scale: 1,
          clipPath: 'inset(0 0% 0 0)',
          scrollTrigger: {
            trigger: section,
            start: 'top 70%',
            end: 'bottom 40%',
            scrub: true
          }
        }
      )

      gsap.fromTo(
        content,
        { y: 80, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          scrollTrigger: {
            trigger: section,
            start: 'top 75%',
            end: 'top 45%',
            scrub: true
          }
        }
      )
    })
  }, [])

  return (
    <section className="relative flex flex-col gap-[30vh] px-24 py-40 bg-white overflow-hidden rounded-3xl">
      
      {/* Subtle pencil-sketch ambient */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-50/40 via-transparent to-transparent pointer-events-none" />

      {features.map((item, i) => (
        <div
          key={i}
          ref={(el) => {
            if (el) sectionsRef.current[i] = el
          }}
          className="relative grid grid-cols-2 items-center gap-24"
        >
          {/* TEXT */}
          <motion.div
            whileHover={{ x: 8 }}
            className="feature-content space-y-6"
          >
            <h3 className="text-5xl font-semibold leading-[1.1] tracking-[-0.02em] text-slate-900">
              {item.title}
            </h3>

            <p className="text-slate-600 text-lg leading-relaxed max-w-md font-normal">
              {item.desc}
            </p>

            {/* Pencil stroke accent */}
            <div className="mt-8 h-px w-16 bg-slate-300" />
          </motion.div>

          {/* IMAGE */}
          <motion.div
            whileHover={{ scale: 1.04 }}
            className="relative feature-image rounded-lg overflow-hidden border border-slate-200"
          >
            <img
              src={item.image}
              alt=""
              className="w-full h-[420px] object-cover"
            />
          </motion.div>
        </div>
      ))}
    </section>
  )
}
'use client'

import { useRef, useEffect, useState } from "react"
import { motion, useScroll, useTransform, useSpring } from 'framer-motion'
import { 
  UserPlus, 
  Target, 
  Brain, 
  MessageSquare, 
  TrendingUp, 
  Award,
  CheckCircle2,
  ArrowRight
} from "lucide-react"
import { cn } from "@/lib/utils"
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

// Particle burst effect - same functionality, cleaner visual
const ParticleBurst = ({ active }: { active: boolean }) => (
  <div className="absolute inset-0 pointer-events-none">
    {active && [...Array(12)].map((_, i) => (
      <motion.div
        key={i}
        initial={{ scale: 0, x: 0, y: 0 }}
        animate={{
          scale: [0, 1, 0],
          x: Math.cos((i * 30) * Math.PI / 180) * 50,
          y: Math.sin((i * 30) * Math.PI / 180) * 50,
          opacity: [0, 1, 0],
        }}
        transition={{
          duration: 1.5,
          delay: i * 0.05,
          ease: "easeOut",
        }}
        className="absolute top-1/2 left-1/2 w-1.5 h-1.5 bg-neutral-400 rounded-full"
      />
    ))}
  </div>
)

// Subtle pulse ring - refined version
const PulseRing = ({ delay }: { delay: number }) => (
  <motion.div
    initial={{ scale: 1, opacity: 0.4 }}
    animate={{
      scale: [1, 2.5, 3],
      opacity: [0.4, 0.15, 0],
    }}
    transition={{
      duration: 2,
      delay: delay,
      repeat: Infinity,
      repeatDelay: 1,
    }}
    className="absolute inset-0 rounded-full border border-neutral-600"
  />
)

// Refined progress beam
const EnergyBeam = ({ progress }: { progress: number }) => (
  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0.5 h-full overflow-hidden">
    <motion.div
      className="absolute top-0 left-0 w-full bg-neutral-700"
      style={{
        height: `${progress * 100}%`,
      }}
    />
    {/* Subtle moving indicator */}
    {[...Array(3)].map((_, i) => (
      <motion.div
        key={i}
        className="absolute left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-neutral-500 rounded-full"
        animate={{
          y: ['0%', '100%'],
          opacity: [0, 0.6, 0],
        }}
        transition={{
          duration: 2,
          delay: i * 0.4,
          repeat: Infinity,
          ease: "linear",
        }}
      />
    ))}
  </div>
)

// Clean data flow lines
const DataFlow = ({ reverse = false }: { reverse?: boolean }) => (
  <div className={cn(
    "absolute top-1/2 w-32 h-px overflow-hidden opacity-20",
    reverse ? "right-full mr-8" : "left-full ml-8"
  )}>
    {[...Array(3)].map((_, i) => (
      <motion.div
        key={i}
        className="absolute top-0 h-full w-16 bg-gradient-to-r from-transparent via-neutral-400 to-transparent"
        initial={{ x: reverse ? '100%' : '-100%' }}
        animate={{ x: reverse ? '-100%' : '100%' }}
        transition={{
          duration: 2,
          delay: i * 0.6,
          repeat: Infinity,
          ease: "linear",
        }}
      />
    ))}
  </div>
)

export const ScrollTimeLine = () => {
  const [activeIndex, setActiveIndex] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const timelineRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  })

  const timelineProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
  })

  const timelineSteps = [
    {
      id: 1,
      title: "Create Your Profile",
      description: "Sign up and tell us about your career goals, target roles, and experience level. Our AI customizes your interview journey from day one.",
      icon: UserPlus,
      stats: "2 min setup",
      features: ["Quick registration", "Profile customization", "Goal setting"],
    },
    {
      id: 2,
      title: "Choose Your Path",
      description: "Select from 50+ role-specific interview tracks. Whether you're aiming for FAANG or startups, we've got you covered with tailored preparation.",
      icon: Target,
      stats: "50+ roles",
      features: ["Role selection", "Difficulty levels", "Company-specific prep"],
    },
    {
      id: 3,
      title: "AI Interview Sessions",
      description: "Practice with our advanced AI interviewer. Experience realistic conversations, technical challenges, and behavioral questions that adapt to your responses.",
      icon: Brain,
      stats: "Unlimited practice",
      features: ["Real-time adaptation", "Voice & text modes", "Stress simulation"],
    },
    {
      id: 4,
      title: "Instant Feedback",
      description: "Receive detailed analysis immediately after each session. Our AI evaluates your communication, technical accuracy, and problem-solving approach.",
      icon: MessageSquare,
      stats: "Real-time analysis",
      features: ["Performance scoring", "Improvement tips", "Video playback"],
    },
    {
      id: 5,
      title: "Track Progress",
      description: "Watch your skills improve with comprehensive analytics. Visualize your growth across all competencies and identify areas for focused practice.",
      icon: TrendingUp,
      stats: "Advanced analytics",
      features: ["Progress charts", "Skill radar", "Comparison metrics"],
    },
    {
      id: 6,
      title: "Land Your Dream Job",
      description: "Armed with confidence and proven skills, you're ready to ace real interviews. Join thousands who've succeeded with our platform.",
      icon: Award,
      stats: "94% success rate",
      features: ["Interview ready", "Confidence boost", "Career support"],
    },
  ]

  const stepRefs = timelineSteps.map(() => useRef<HTMLDivElement>(null))

  useEffect(() => {
    const unsubscribe = scrollYProgress.on("change", (latest) => {
      const newIndex = Math.min(
        Math.floor(latest * timelineSteps.length),
        timelineSteps.length - 1
      )
      setActiveIndex(newIndex)
    })

    return () => unsubscribe()
  }, [scrollYProgress, timelineSteps.length])

  useEffect(() => {
    stepRefs.forEach((ref, index) => {
      if (ref.current) {
        gsap.fromTo(
          ref.current,
          {
            opacity: 0.8,
            scale: 0.1,
          },
          {
            opacity: 1,
            scale: 1,
            scrollTrigger: {
              trigger: ref.current,
              start: 'top 60%',
              end: 'top 40%',
              scrub: 0.25,
              once: true
            }
          }
        )
      }
    })
  }, [])

  return (
    <div ref={containerRef} className="relative bg-white py-32 overflow-hidden">
      {/* Subtle background texture */}
      <div className="absolute inset-0 bg-gradient-to-b from-neutral-50 via-white to-neutral-50" />

      {/* Header Section */}
      <div className="relative z-10 text-center mb-32 px-6">
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          <h2 className="text-5xl md:text-7xl font-bold text-neutral-900 tracking-tight">
            Your Journey to Success
          </h2>
        </motion.div>
        
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="text-neutral-600 text-xl mt-6 max-w-3xl mx-auto leading-relaxed"
        >
          Follow the proven path from preparation to placement. Every step is designed to build your confidence and skills.
        </motion.p>
      </div>

      {/* Timeline Container */}
      <div ref={timelineRef} className="relative max-w-7xl mx-auto px-6">
        {/* Central timeline line */}
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-neutral-200 -translate-x-1/2 hidden md:block">
          <EnergyBeam progress={scrollYProgress.get()} />
        </div>

        {/* Timeline Steps */}
        <div className="space-y-32">
          {timelineSteps.map((step, index) => {
            const isLeft = index % 2 === 0
            const isActive = index <= activeIndex

            return (
              <motion.div
                key={step.id}
                ref={stepRefs[index]}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.8 }}
                className="relative"
              >
                {/* Desktop Layout */}
                <div className="hidden md:flex items-center justify-center">
                  {/* Left Content */}
                  <div className={cn(
                    "w-5/12 pr-16",
                    !isLeft && "opacity-0"
                  )}>
                    {isLeft && (
                      <ContentCard 
                        step={step} 
                        isActive={isActive} 
                        index={index}
                        isLeft={true}
                      />
                    )}
                  </div>

                  {/* Center Icon */}
                  <div className="relative z-10">
                    <TimelineIcon 
                      icon={step.icon} 
                      isActive={isActive}
                      index={index}
                    />
                  </div>

                  {/* Right Content */}
                  <div className={cn(
                    "w-5/12 pl-16",
                    isLeft && "opacity-0"
                  )}>
                    {!isLeft && (
                      <ContentCard 
                        step={step} 
                        isActive={isActive} 
                        index={index}
                        isLeft={false}
                      />
                    )}
                  </div>
                </div>

                {/* Mobile Layout */}
                <div className="md:hidden flex items-start gap-6">
                  <div className="relative flex-shrink-0">
                    <TimelineIcon 
                      icon={step.icon} 
                      isActive={isActive}
                      index={index}
                      isMobile
                    />
                    {index < timelineSteps.length - 1 && (
                      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-px h-32 bg-neutral-200" />
                    )}
                  </div>
                  <div className="flex-1 pt-2">
                    <ContentCard 
                      step={step} 
                      isActive={isActive} 
                      index={index}
                      isLeft={true}
                    />
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Progress Indicator */}
      {/* <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 bg-white/95 backdrop-blur-sm border border-neutral-200 rounded-full px-6 py-3 shadow-sm hidden md:flex items-center gap-4"
      >
        <div className="flex items-center gap-2">
          {timelineSteps.map((_, i) => (
            <div
              key={i}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                i <= activeIndex 
                  ? "bg-neutral-900 w-8" 
                  : "bg-neutral-300 w-1.5"
              )}
            />
          ))}
        </div>
        <div className="text-sm text-neutral-600 font-medium">
          {activeIndex + 1} / {timelineSteps.length}
        </div>
      </motion.div> */}
    </div>
  )
}

// Timeline Icon Component - Clean and minimal
const TimelineIcon = ({ 
  icon: Icon, 
  isActive, 
  index,
  isMobile = false
}: { 
  icon: any
  isActive: boolean
  index: number
  isMobile?: boolean
}) => (
  <motion.div
    initial={{ scale: 0 }}
    whileInView={{ scale: 1 }}
    transition={{ 
      type: "spring",
      stiffness: 200,
      delay: index * 0.1 
    }}
    className="relative"
  >
    {/* Subtle pulse rings */}
    {isActive && (
      <>
        <PulseRing delay={0} />
        <PulseRing delay={0.5} />
      </>
    )}

    {/* Particle burst */}
    <ParticleBurst active={isActive} />

    {/* Data flows */}
    {!isMobile && (
      <>
        <DataFlow reverse={index % 2 === 0} />
        <DataFlow reverse={index % 2 !== 0} />
      </>
    )}

    {/* Icon container */}
    <motion.div
      animate={{
        scale: isActive ? [1, 1.05, 1] : 1,
      }}
      transition={{
        duration: 2,
        repeat: isActive ? Infinity : 0,
      }}
      className="relative"
    >
      <div className={cn(
        "relative w-20 h-20 rounded-full flex items-center justify-center border-2 transition-all duration-500 bg-white",
        isActive 
          ? "border-neutral-900 shadow-md" 
          : "border-neutral-300 shadow-sm"
      )}>
        <Icon className={cn(
          "w-9 h-9 transition-colors duration-500",
          isActive ? "text-neutral-900" : "text-neutral-400"
        )} />
      </div>

      {/* Checkmark overlay */}
      {isActive && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="absolute -top-1 -right-1 w-7 h-7 bg-neutral-900 rounded-full flex items-center justify-center border-2 border-white shadow-sm"
        >
          <CheckCircle2 className="w-4 h-4 text-white" />
        </motion.div>
      )}
    </motion.div>
  </motion.div>
)

// Content Card Component - Premium and clean
const ContentCard = ({ 
  step, 
  isActive, 
  index,
  isLeft 
}: { 
  step: any
  isActive: boolean
  index: number
  isLeft: boolean
}) => (
  <motion.div
    initial={{ opacity: 0, x: isLeft ? -50 : 50 }}
    whileInView={{ opacity: 1, x: 0 }}
    transition={{ duration: 0.8, delay: index * 0.1 }}
    whileHover={{ scale: 1.02, y: -5 }}
    className="relative group"
  >
    {/* Card content */}
    <div className={cn(
      "relative bg-white rounded-xl p-8 border transition-all duration-500",
      isActive 
        ? "border-neutral-900 shadow-lg" 
        : "border-neutral-200 shadow-sm"
    )}>
      {/* Step number badge */}
      <motion.div
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        transition={{ type: "spring", delay: 0.3 }}
        className="absolute -top-3 -left-3"
      >
        <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm bg-neutral-900 text-white border-2 border-white shadow-sm">
          {step.id}
        </div>
      </motion.div>

      {/* Stats badge */}
      <div className="flex items-center justify-between mb-5">
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="px-3 py-1 rounded-full text-xs font-medium bg-neutral-100 text-neutral-700 border border-neutral-200"
        >
          {step.stats}
        </motion.div>
      </div>

      {/* Title */}
      <h3 className="text-2xl font-bold mb-3 text-neutral-900 tracking-tight">
        {step.title}
      </h3>

      {/* Description */}
      <p className="text-neutral-600 text-base leading-relaxed mb-6">
        {step.description}
      </p>

      {/* Features list */}
      <div className="space-y-2.5 mb-6">
        {step.features.map((feature: string, i: number) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 + i * 0.1 }}
            className="flex items-center gap-3 text-neutral-600 text-sm"
          >
            <div className="w-1 h-1 rounded-full bg-neutral-400" />
            {feature}
          </motion.div>
        ))}
      </div>

      {/* Action button */}
      <motion.button
        whileHover={{ scale: 1.05, x: 5 }}
        whileTap={{ scale: 0.95 }}
        className={cn(
          "flex items-center gap-2 text-sm font-medium transition-colors duration-300",
          isActive ? "text-neutral-900" : "text-neutral-500"
        )}
      >
        Learn more
        <ArrowRight className="w-4 h-4" />
      </motion.button>
    </div>
  </motion.div>
)

export default ScrollTimeLine
'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

export function SketchDivider() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const pathLength = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.5, 1], [0, 1, 0]);

  return (
    <div ref={ref} className="relative py-20 overflow-hidden">
      <motion.div
        className="absolute left-1/2 transform -translate-x-1/2 w-[90%] max-w-4xl"
        style={{ opacity }}
      >
        {/* Scribble line */}
        <svg
          width="100%"
          height="40"
          viewBox="0 0 800 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <motion.path
            d="M0,20 Q100,5 200,20 T400,20 Q500,35 600,20 T800,20"
            stroke="hsl(var(--border))"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="0 1"
            style={{ pathLength }}
          />
        </svg>
        
        {/* Dots and imperfections */}
        <motion.div
          className="absolute top-1/2 left-1/4 w-2 h-2 bg-border rounded-full"
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          transition={{ delay: 0.3 }}
        />
        <motion.div
          className="absolute top-1/2 left-3/4 w-1.5 h-1.5 bg-border rounded-full"
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          transition={{ delay: 0.5 }}
        />
      </motion.div>
    </div>
  );
}
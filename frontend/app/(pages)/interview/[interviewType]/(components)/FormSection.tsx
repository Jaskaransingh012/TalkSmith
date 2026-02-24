// components/FormSection.jsx
'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import type { ReactNode } from 'react';

interface FormSectionProps {
  title: string;
  children: ReactNode;
  delay?: number;
}

export default function FormSection({ title, children, delay = 0 }: FormSectionProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: delay * 0.1 }}
      className="relative mb-8"
    >
      <div 
        className="relative p-6"
        onMouseEnter={() => setIsFocused(true)}
        onMouseLeave={() => setIsFocused(false)}
      >
        {/* Section border with jitter effect */}
        <div className="absolute inset-0 border border-gray-300 pointer-events-none" />
        <motion.div
          className="absolute inset-0 border border-graphite pointer-events-none"
          initial={{ clipPath: 'inset(100% 0 0 0)' }}
          animate={{ 
            clipPath: isFocused ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)'
          }}
          transition={{ duration: 0.3 }}
        />
        
        {/* Title */}
        <h3 className="font-mono text-sm font-semibold text-graphite uppercase tracking-wider mb-4">
          {title}
        </h3>
        
        {/* Content */}
        {children}
      </div>
    </motion.div>
  );
}
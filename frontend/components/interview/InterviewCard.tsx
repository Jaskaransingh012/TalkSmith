'use client';

import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface InterviewCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  isSelected: boolean;
  onSelect: () => void;
  index: number;
}

export function InterviewCard({
  title,
  description,
  icon: Icon,
  difficulty,
  isSelected,
  onSelect,
  index,
}: InterviewCardProps) {
  const difficultyColors = {
    Easy: 'text-green-600 dark:text-green-400',
    Medium: 'text-amber-600 dark:text-amber-400',
    Hard: 'text-red-600 dark:text-red-400',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ 
        y: -8,
        rotateX: 2,
        rotateY: -1,
        transition: { type: 'spring', stiffness: 300 }
      }}
      whileTap={{ scale: 0.98 }}
      className="relative cursor-pointer"
      onClick={onSelect}
    >
      {/* Paper texture and shadow */}
      <div className="absolute inset-0 bg-paper rounded-xl shadow-[2px_3px_0_0_hsl(var(--border))] dark:shadow-[2px_3px_0_0_hsl(var(--border))]" />
      
      {/* Main card */}
      <motion.div
        className={cn(
          'relative p-6 bg-paper rounded-xl border-2 transition-all duration-300',
          'hand-drawn-border',
          isSelected 
            ? 'border-primary shadow-[4px_6px_0_0_hsl(var(--primary))]' 
            : 'border-border hover:shadow-[3px_5px_0_0_hsl(var(--border))]'
        )}
        style={{
          perspective: 1000,
        }}
        animate={{
          rotateX: isSelected ? 3 : 0,
          rotateY: isSelected ? -2 : 0,
          scale: isSelected ? 1.02 : 1,
        }}
      >
        {/* Hand-drawn corner marks */}
        <div className="absolute -top-2 -left-2 w-4 h-4 border-t-2 border-l-2 border-border rounded-tl" />
        <div className="absolute -top-2 -right-2 w-4 h-4 border-t-2 border-r-2 border-border rounded-tr" />
        <div className="absolute -bottom-2 -left-2 w-4 h-4 border-b-2 border-l-2 border-border rounded-bl" />
        <div className="absolute -bottom-2 -right-2 w-4 h-4 border-b-2 border-r-2 border-border rounded-br" />

        {/* Card content */}
        <div className="relative z-10">
          <div className="flex items-start justify-between mb-4">
            <div className="p-2 bg-background rounded-lg hand-drawn-border">
              <Icon className="w-6 h-6" />
            </div>
            <span className={cn(
              'text-sm font-medium px-2 py-1 rounded hand-drawn-border',
              difficultyColors[difficulty]
            )}>
              {difficulty}
            </span>
          </div>

          <h3 className="text-xl font-bold mb-2 font-[var(--font-caveat)] tracking-wide">
            {title}
          </h3>
          
          <p className="text-foreground/70 text-sm mb-4">
            {description}
          </p>

          {/* Selection indicator */}
          <motion.div
            className="w-full h-0.5 bg-primary rounded-full"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: isSelected ? 1 : 0 }}
            transition={{ duration: 0.3 }}
          />
        </div>

        {/* Pin effect */}
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <div className="w-6 h-6 bg-border rounded-full hand-drawn-border" />
          <div className="absolute top-1 left-1 w-4 h-4 bg-background rounded-full" />
        </div>
      </motion.div>
    </motion.div>
  );
}
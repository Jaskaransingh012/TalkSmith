'use client';

import { motion } from 'framer-motion';
import { Loader2Icon, Play } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StartButtonProps {
    loading:boolean
  isEnabled: boolean;
  onClick: () => void;
}

export function StartButton({ isEnabled, onClick,loading }: StartButtonProps) {
  return (
    <motion.button
      whileHover={isEnabled ? { 
        scale: 1.05,
        rotate: [0, -1, 1, -1, 0],
        transition: { rotate: { repeat: Infinity, duration: 0.5 } }
      } : {}}
      whileTap={isEnabled ? { scale: 0.95 } : {}}
      onClick={isEnabled ? onClick : undefined}
      className={cn(
        'relative px-8 py-4 text-lg font-medium transition-all duration-300',
        'hand-drawn-border',
        isEnabled 
          ? 'bg-primary text-white cursor-pointer hover:shadow-[3px_5px_0_0_hsl(var(--border))]'
          : 'bg-paper text-foreground/40 cursor-not-allowed'
      )}
      disabled={!isEnabled}
    >
      {/* Button imperfections */}
      <div className="absolute -top-1 -left-1 w-2 h-2 bg-border rounded-full" />
      <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-border rounded-full" />
      
      <span className="flex items-center gap-2">
        <motion.span
          animate={isEnabled ? {
            x: [0, 2, 0],
            transition: { repeat: Infinity, duration: 2 }
          } : {}}
        >
          <Play className="w-5 h-5" />
        </motion.span>
        {
            loading ? (
                <Loader2Icon className='animate-spin'/>
            ):
            (
                "Start Interview"
            )
        }
        
      </span>

      {/* Pencil scribble effect when enabled */}
      {isEnabled && (
        <motion.div
          className="absolute -inset-4 pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.5, 0] }}
          transition={{ repeat: Infinity, duration: 3 }}
        >
          <svg width="100%" height="100%" className="pencil-stroke">
            <path
              d="M0,50 Q100,30 200,50 T400,50"
              stroke="hsl(var(--border))"
              strokeWidth="1"
              fill="none"
            />
          </svg>
        </motion.div>
      )}
    </motion.button>
  );
}
'use client';

import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot,
  Zap,
  Eye,
  Headphones
} from 'lucide-react';

interface AiAvatarProps {
  isSpeaking: boolean;
  isListening: boolean;
  currentMessage?: string;
  status?: 'idle' | 'thinking' | 'speaking' | 'listening';
  showMessage?: boolean;
}

const AiAvatar: React.FC<AiAvatarProps> = ({
  isSpeaking,
  isListening,
  currentMessage,
  status = 'idle',
  showMessage = true
}) => {
  const [displayedText, setDisplayedText] = useState('');
  const [waveIntensity, setWaveIntensity] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  // Typing effect for messages
  useEffect(() => {
    if (!currentMessage) {
      setDisplayedText('');
      return;
    }

    setDisplayedText('');
    let index = 0;
    const interval = setInterval(() => {
      if (index < currentMessage.length) {
        setDisplayedText(currentMessage.slice(0, index + 1));
        index++;
      } else {
        clearInterval(interval);
      }
    }, 30);

    return () => clearInterval(interval);
  }, [currentMessage]);

  // Wave animation intensity based on speaking state
  useEffect(() => {
    if (isSpeaking) {
      setWaveIntensity(1);
    } else {
      setWaveIntensity(0);
    }
  }, [isSpeaking]);

  // Canvas-based hologram effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let time = 0;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw holographic rings
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      for (let i = 0; i < 3; i++) {
        const radius = 30 + i * 10 + Math.sin(time * 0.02 + i) * 3;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(99, 102, 241, ${0.3 - i * 0.1})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Draw energy pulses when speaking
      if (isSpeaking) {
        for (let i = 0; i < 8; i++) {
          const angle = (time * 0.05 + i * Math.PI / 4) % (Math.PI * 2);
          const pulseRadius = 40 + Math.sin(time * 0.1 + i) * 5;
          const x = centerX + Math.cos(angle) * pulseRadius;
          const y = centerY + Math.sin(angle) * pulseRadius;

          ctx.beginPath();
          ctx.arc(x, y, 2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(168, 85, 247, ${0.5 + Math.sin(time * 0.1 + i) * 0.3})`;
          ctx.fill();
        }
      }

      // Listening indicator
      if (isListening) {
        const listenerPulse = Math.sin(time * 0.1) * 5;
        ctx.beginPath();
        ctx.arc(centerX, centerY, 45 + listenerPulse, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(34, 197, 94, 0.4)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      time++;
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isSpeaking, isListening]);

  const getStatusColor = () => {
    switch (status) {
      case 'speaking': return 'from-indigo-500 to-purple-600';
      case 'listening': return 'from-emerald-500 to-cyan-600';
      case 'thinking': return 'from-amber-500 to-orange-600';
      default: return 'from-zinc-500 to-zinc-600';
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'speaking': return <Zap className="w-4 h-4 text-amber-400" />;
      case 'listening': return <Headphones className="w-4 h-4 text-emerald-400" />;
      case 'thinking': return <Bot className="w-4 h-4 text-amber-400" />;
      default: return <Eye className="w-4 h-4 text-zinc-400" />;
    }
  };

  return (
    <div className="relative flex flex-col items-center gap-4">
      {/* Avatar Container */}
      <motion.div
        className="relative"
        animate={isSpeaking ? {
          scale: [1, 1.02, 1],
          y: [0, -5, 0]
        } : {}}
        transition={isSpeaking ? {
          duration: 0.8,
          repeat: Infinity,
          ease: "easeInOut"
        } : {}}
      >
        {/* Outer glow ring */}
        <motion.div
          className={`absolute inset-0 rounded-full bg-gradient-to-br ${getStatusColor()} blur-xl opacity-40`}
          animate={isSpeaking ? {
            scale: [1, 1.2, 1],
            opacity: [0.4, 0.6, 0.4]
          } : isListening ? {
            scale: [1, 1.1, 1],
            opacity: [0.3, 0.5, 0.3]
          } : {}}
          transition={isSpeaking || isListening ? {
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut"
          } : {}}
        />

        {/* Holographic canvas */}
        <canvas
          ref={canvasRef}
          width={100}
          height={100}
          className="absolute inset-0 w-32 h-32 -translate-x-1/2 -translate-y-1/2 left-1/2 top-1/2 pointer-events-none"
        />

        {/* Main Avatar Circle */}
        <motion.div
          className={`
            relative w-32 h-32 rounded-full
            bg-gradient-to-br ${getStatusColor()}
            flex items-center justify-center
            shadow-2xl shadow-indigo-500/30
            border-2 border-white/20
            overflow-hidden
          `}
          whileHover={{ scale: 1.05 }}
        >
          {/* Inner glow */}
          <motion.div
            className="absolute inset-2 rounded-full bg-black/30"
            animate={isSpeaking ? {
              backgroundColor: ['rgba(0,0,0,0.3)', 'rgba(0,0,0,0.1)', 'rgba(0,0,0,0.3)']
            } : {}}
            transition={isSpeaking ? {
              duration: 0.5,
              repeat: Infinity
            } : {}}
          />

          {/* Avatar face */}
          <motion.div
            className="relative z-10 w-full h-full flex items-center justify-center"
            animate={isSpeaking ? {
              rotateY: [0, 15, -15, 0]
            } : {}}
            transition={isSpeaking ? {
              duration: 0.6,
              repeat: Infinity,
              ease: "easeInOut"
            } : {}}
            style={{ perspective: 1000 }}
          >
            {/* Eyes */}
            <div className="flex gap-4 items-center">
              <motion.div
                className="w-4 h-4 rounded-full bg-white/90 flex items-center justify-center"
                animate={isSpeaking ? {
                  scaleY: [1, 0.1, 1]
                } : isListening ? {
                  scaleY: [1, 0.8, 1]
                } : {}}
                transition={isSpeaking ? {
                  duration: 0.3,
                  repeat: Infinity,
                  repeatDelay: 0.2
                } : {}}
              >
                <motion.div
                  className="w-2 h-2 rounded-full bg-indigo-900"
                  animate={isListening ? {
                    x: [0, 2, -2, 0]
                  } : {}}
                  transition={isListening ? {
                    duration: 2,
                    repeat: Infinity
                  } : {}}
                />
              </motion.div>
              <motion.div
                className="w-4 h-4 rounded-full bg-white/90 flex items-center justify-center"
                animate={isSpeaking ? {
                  scaleY: [1, 0.1, 1]
                } : isListening ? {
                  scaleY: [1, 0.8, 1]
                } : {}}
                transition={isSpeaking ? {
                  duration: 0.3,
                  repeat: Infinity,
                  repeatDelay: 0.2
                } : {}}
              >
                <motion.div
                  className="w-2 h-2 rounded-full bg-indigo-900"
                  animate={isListening ? {
                    x: [0, -2, 2, 0]
                  } : {}}
                  transition={isListening ? {
                    duration: 2,
                    repeat: Infinity
                  } : {}}
                />
              </motion.div>
            </div>

            {/* Speaking mouth */}
            <motion.div
              className="absolute bottom-8 left-1/2 -translate-x-1/2 w-8 h-3 bg-gradient-to-r from-pink-400 to-rose-500 rounded-full"
              animate={isSpeaking ? {
                height: [4, 12, 4],
                width: [20, 32, 20]
              } : {
                height: 4,
                width: 20
              }}
              transition={isSpeaking ? {
                duration: 0.2,
                repeat: Infinity
              } : {}}
            />
          </motion.div>

          {/* Wave effects */}
          {isSpeaking && (
            <>
              {[...Array(3)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-indigo-400/30"
                  initial={{ width: 60, height: 60, opacity: 0.8 }}
                  animate={{
                    width: [60, 140],
                    height: [60, 140],
                    opacity: [0.6, 0]
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    delay: i * 0.4
                  }}
                />
              ))}
            </>
          )}
        </motion.div>

        {/* Status indicator */}
        <motion.div
          className={`
            absolute -bottom-2 -right-2 w-10 h-10 rounded-full
            bg-zinc-900 border-2 border-white/20
            flex items-center justify-center
            ${isSpeaking ? 'bg-emerald-500/20 border-emerald-500/50' : ''}
            ${isListening ? 'bg-amber-500/20 border-amber-500/50' : ''}
          `}
          animate={isSpeaking || isListening ? {
            scale: [1, 1.1, 1]
          } : {}}
          transition={isSpeaking || isListening ? {
            duration: 0.5,
            repeat: Infinity
          } : {}}
        >
          {getStatusIcon()}
        </motion.div>
      </motion.div>

      {/* Status Label */}
      <motion.div
        className="text-center"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-zinc-900/60 border border-white/10">
          <span className={`
            w-2 h-2 rounded-full
            ${status === 'speaking' ? 'bg-emerald-400 animate-pulse' : ''}
            ${status === 'listening' ? 'bg-amber-400 animate-pulse' : ''}
            ${status === 'thinking' ? 'bg-purple-400 animate-pulse' : ''}
            ${status === 'idle' ? 'bg-zinc-500' : ''}
          `} />
          <span className="text-xs font-mono text-zinc-300 uppercase tracking-wider">
            {status === 'speaking' ? 'Speaking' :
             status === 'listening' ? 'Listening' :
             status === 'thinking' ? 'Thinking' : 'Ready'}
          </span>
        </div>
      </motion.div>

      {/* Message Display */}
      <AnimatePresence>
        {showMessage && displayedText && (
          <motion.div
            initial={{ opacity: 0, y: 10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -10, height: 0 }}
            className="max-w-xs text-center"
          >
            <div className="px-4 py-3 rounded-xl bg-zinc-900/80 border border-indigo-500/30 backdrop-blur-sm">
              <p className="text-sm text-zinc-200 font-mono leading-relaxed">
                {displayedText}
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                  className="ml-1 text-indigo-400"
                >
                  |
                </motion.span>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AiAvatar;

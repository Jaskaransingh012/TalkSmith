// components/DifficultyScale.jsx
'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';

const difficultyLevels = [
  { value: 1, label: 'Intro', desc: 'Fundamental concepts' },
  { value: 2, label: 'Basic', desc: 'Standard problems' },
  { value: 3, label: 'Intermediate', desc: 'Real-world scenarios' },
  { value: 4, label: 'Advanced', desc: 'Complex challenges' },
  { value: 5, label: 'Expert', desc: 'Cutting-edge topics' },
];

export default function DifficultyScale({ value = 3, onChange }) {
  const [isDragging, setIsDragging] = useState(false);

  const handleClick = (level) => {
    onChange(level);
  };

  const handleDrag = (event, info) => {
    const sliderRect = event.currentTarget.getBoundingClientRect();
    const percentage = (info.point.x - sliderRect.left) / sliderRect.width;
    const newValue = Math.min(5, Math.max(1, Math.round(percentage * 5)));
    onChange(newValue);
  };

  return (
    <div className="space-y-8">
      {/* Scale track */}
      <div className="relative h-2">
        {/* Background track */}
        <div className="absolute inset-0 bg-gray-200" />
        
        {/* Filled track */}
        <motion.div
          className="absolute inset-y-0 left-0 bg-graphite"
          style={{ width: `${(value / 5) * 100}%` }}
          transition={{ type: 'spring', stiffness: 300 }}
        />
        
        {/* Notches */}
        <div className="absolute inset-0 flex justify-between">
          {difficultyLevels.map((level) => (
            <div
              key={level.value}
              className="relative w-0.5 h-2 bg-gray-400"
              style={{ marginLeft: `${(level.value - 1) * 25 - 0.5}%` }}
            />
          ))}
        </div>
        
        {/* Draggable slider */}
        <motion.div
          className="absolute top-1/2 w-8 h-8 -mt-4 -ml-4 cursor-pointer z-20"
          style={{ left: `${((value - 1) / 4) * 100}%` }}
          drag="x"
          dragConstraints={{ left: 0, right: '100%' }}
          dragElastic={0}
          dragMomentum={false}
          onDrag={handleDrag}
          onDragStart={() => setIsDragging(true)}
          onDragEnd={() => setIsDragging(false)}
          whileDrag={{ scale: 1.2 }}
        >
          <div className="relative w-full h-full">
            <motion.div
              className="absolute inset-0 border-2 border-graphite rounded-full bg-white"
              animate={isDragging ? { 
                scale: 1.2,
                boxShadow: '0 0 0 3px rgba(30, 30, 30, 0.1)'
              } : {}}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-graphite" />
            </div>
          </div>
        </motion.div>
      </div>
      
      {/* Labels */}
      <div className="flex justify-between">
        {difficultyLevels.map((level) => (
          <button
            key={level.value}
            type="button"
            onClick={() => handleClick(level.value)}
            className={`flex flex-col items-center text-center w-16 ${
              value === level.value ? 'text-graphite' : 'text-gray-600'
            }`}
          >
            <div className={`font-mono text-xs mb-1 ${
              value === level.value ? 'font-semibold' : ''
            }`}>
              {level.label}
            </div>
            <div className="text-[10px] text-gray-500 leading-tight">
              {level.desc}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
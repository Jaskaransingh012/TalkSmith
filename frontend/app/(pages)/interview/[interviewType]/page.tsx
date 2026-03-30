// app/page.js
'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import FormSection from './(components)/FormSection';


import DifficultyScale from './(components)/DifficultyScale';
import axios from 'axios';
import { useParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import { set } from 'mongoose';




export default function Home() {
  // State management
  const [primarySkill, setPrimarySkill] = useState('');
  const [supportingSkills, setSupportingSkills] = useState([]);
  const [experienceLevel, setExperienceLevel] = useState('mid');
  const [interviewFocus, setInterviewFocus] = useState(['algo', 'code']);
  const [difficulty, setDifficulty] = useState(3);
  const [context, setContext] = useState('');
  const [isInitializing, setIsInitializing] = useState(false);

  const router = useRouter();

  const interviewTitle = useParams().interviewType;


  const handleInitialize = async () => {
    try {
      setIsInitializing(true);
      // Simulate API call
      const interviewConfig = await axios.post('http://localhost:8080/api/interview/generate-interview', {
        skills: primarySkill,
        difficulty: difficulty,
        title: interviewTitle,
      })
      const data = interviewConfig.data;
      if (data.success) {
        const id = data.interview._id;
        router.push(`/interview/${interviewTitle}/${id}`);
        return;
      }
      alert("failed to generate interview");

    } catch (error) {
      console.error(error);
    alert("Error occurred");
    }finally{
      setIsInitializing(false);
    }

  };

  return (
    <main className="min-h-screen bg-white p-4 md:p-8">
      <div className="relative max-w-4xl mx-auto">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative text-center mb-12 pt-8 z-10"
        >
          <h1 className="font-mono text-3xl md:text-4xl font-bold text-graphite mb-3">
            AI Interview Configuration
          </h1>
          <div className="h-px w-48 mx-auto bg-gray-300" />
          <p className="mt-4 text-cool-gray text-sm font-sans">
            Precision configuration for AI-driven technical assessments
          </p>
        </motion.div>

        {/* Configuration Form */}
        <div className="relative z-10 space-y-2">
          {/* Skill Definition */}
          <FormSection title="Skill Definition" delay={1}>
            <div className="relative">
              <input
                type="text"
                value={primarySkill}
                onChange={(e) => setPrimarySkill(e.target.value)}
                placeholder="Define your primary skill"
                className="w-full px-0 py-3 font-mono text-lg bg-transparent border-b border-gray-300 focus:outline-none focus:border-graphite placeholder:text-gray-400 transition-colors"
              />
              <motion.div
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-graphite origin-left"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: primarySkill ? 1 : 0 }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </FormSection>


          {/* Experience Level */}


          {/* Interview Focus */}
          {/* Difficulty Calibration */}
          <FormSection title="Difficulty Calibration" delay={5}>
            <DifficultyScale
              value={difficulty}
              onChange={setDifficulty}
            />
          </FormSection>

          {/* Context / Weak Areas */}
          <FormSection title="Context / Weak Areas (Optional)" delay={6}>
            <div className="relative">
              <textarea
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder="Add any specific context, weak areas to focus on, or special considerations..."
                rows={3}
                className="w-full px-3 py-2 font-sans text-sm bg-transparent border border-gray-300 focus:outline-none focus:border-graphite placeholder:text-gray-400 resize-none transition-colors"
              />
              <motion.div
                className="absolute inset-0 border border-graphite pointer-events-none"
                initial={{ opacity: 0 }}
                animate={{ opacity: context ? 0.5 : 0 }}
                transition={{ duration: 0.2 }}
              />
            </div>
          </FormSection>

          {/* Primary Action */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="flex justify-center pt-8"
          >
            <motion.button
              onClick={handleInitialize}
              disabled={isInitializing}
              className={`relative px-12 py-4 font-mono text-sm font-medium border-2 border-graphite ${isInitializing ? 'opacity-75' : ''
                }`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              animate={isInitializing ? {
                boxShadow: '0 0 0 4px rgba(30, 30, 30, 0.1)'
              } : {}}
            >
              {/* Button border animation */}
              <motion.div
                className="absolute inset-0 border-2 border-graphite"
                initial={false}
                animate={isInitializing ? {
                  borderColor: ['#1e1e1e', '#6a6a8a', '#1e1e1e']
                } : {}}
                transition={isInitializing ? {
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "linear"
                } : {}}
              />

              <span className="relative">
                {isInitializing ? 'Initializing...' : 'Initialize Interview'}
              </span>

              {/* Loading indicator */}
              {isInitializing && (
                <motion.div
                  className="absolute -right-2 -top-2 w-4 h-4"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                  <div className="w-full h-full border-2 border-transparent border-t-graphite rounded-full" />
                </motion.div>
              )}
            </motion.button>
          </motion.div>
        </div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-16 pt-8 border-t border-gray-200 text-center"
        >
          <p className="font-mono text-xs text-cool-gray">
            AI Interview System v2.1 • Draft Configuration Interface
          </p>
        </motion.div>
      </div>
    </main>
  );
}
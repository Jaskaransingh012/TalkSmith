'use client';

import { InterviewCard } from './InterviewCard';
import { 
  Code2, 
  Cpu, 
  Palette, 
  Server, 
  Users,
  Brain,
  GitBranch,
  MessageSquare
} from 'lucide-react';

const interviewTypes = [
  {
    id: 'dsa',
    title: 'Algorithm Arena',
    description: 'Solve complex problems with optimal solutions under time pressure',
    icon: Code2,
    difficulty: 'Hard' as const,
  },
  {
    id: 'system-design',
    title: 'System Architecture',
    description: 'Design scalable systems for millions of users',
    icon: Cpu,
    difficulty: 'Hard' as const,
  },
  {
    id: 'frontend',
    title: 'UI Craftsmanship',
    description: 'Build responsive, accessible, and performant interfaces',
    icon: Palette,
    difficulty: 'Medium' as const,
  },
  {
    id: 'backend',
    title: 'Server Engineering',
    description: 'Design APIs, databases, and server infrastructure',
    icon: Server,
    difficulty: 'Medium' as const,
  },
  {
    id: 'behavioral',
    title: 'Team Dynamics',
    description: 'Navigate team scenarios and leadership challenges',
    icon: Users,
    difficulty: 'Easy' as const,
  },
  {
    id: 'machine-learning',
    title: 'AI & ML Concepts',
    description: 'Discuss models, algorithms, and real-world applications',
    icon: Brain,
    difficulty: 'Hard' as const,
  },
];

interface InterviewGridProps {
  selectedType: string | null;
  onSelectType: (type: string) => void;
}

export function InterviewGrid({ selectedType, onSelectType }: InterviewGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
      {interviewTypes.map((type, index) => (
        <InterviewCard
          key={type.id}
          {...type}
          index={index}
          isSelected={selectedType === type.id}
          onSelect={() => onSelectType(type.id)}
        />
      ))}
    </div>
  );
}
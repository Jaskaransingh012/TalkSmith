import React from 'react'

interface Question {
  questionId: string | null;
  questionText: string;
  type: 'coding' | 'conceptual' | 'behavioral';
  difficulty: 'easy' | 'medium' | 'hard';
  userAnswer: string;
  feedback: string;
  score: number | null;
  answeredAt: string | null;
  _id: string;
}

function CurrentQuestion({ question }: { question: Question }) {
  return (
    <div>
      <h3>{question.questionText}</h3>
      <p>Type: {question.type}</p>
      <p>Difficulty: {question.difficulty}</p>
    </div>
  )
}

export default CurrentQuestion
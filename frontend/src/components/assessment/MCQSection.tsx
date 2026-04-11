import React from 'react';
import type { McqQuestion } from '../../services/assessmentApi';

interface MCQSectionProps {
  questions: McqQuestion[];
  answers: Record<string, number>;
  onAnswer: (id: string, index: number) => void;
  currentIndex: number;
  onNavigate: (idx: number) => void;
}

export const MCQSection: React.FC<MCQSectionProps> = ({ questions, answers, onAnswer, currentIndex, onNavigate }) => {
  const q = questions[currentIndex];
  if (!q) return null;

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">MCQ {currentIndex + 1} / {questions.length}</h3>
        <div className="text-xs text-slate-500">{q.id}</div>
      </div>
      <p className="text-sm text-slate-700 mb-4">{q.question}</p>
      <div className="space-y-2">
        {q.options.map((opt, idx) => (
          <label key={idx} className="flex items-center gap-2 text-sm border rounded-lg px-3 py-2">
            <input
              type="radio"
              name={q.id}
              checked={answers[q.id] === idx}
              onChange={() => onAnswer(q.id, idx)}
            />
            {opt}
          </label>
        ))}
      </div>
      <div className="flex gap-2 mt-4">
        <button
          className="border rounded-lg px-3 py-2 text-sm"
          disabled={currentIndex === 0}
          onClick={() => onNavigate(currentIndex - 1)}
        >
          Previous
        </button>
        <button
          className="border rounded-lg px-3 py-2 text-sm"
          disabled={currentIndex === questions.length - 1}
          onClick={() => onNavigate(currentIndex + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
};

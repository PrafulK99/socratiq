import React from 'react';
import type { AssessmentTestMeta } from '../../services/assessmentApi';

interface AssessmentCardProps {
  test: AssessmentTestMeta;
  onStart: (id: string) => void;
}

export const AssessmentCard: React.FC<AssessmentCardProps> = ({ test, onStart }) => {
  return (
    <div className="border rounded-2xl p-5 shadow-sm bg-white flex flex-col gap-3">
      <div>
        <p className="text-xs uppercase tracking-widest text-slate-500">{test.domain} · {test.type}</p>
        <h3 className="text-lg font-semibold text-slate-900">{test.title}</h3>
        <p className="text-sm text-slate-600">{test.topic}</p>
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
        <div>MCQ Marks: {test.mcqMarks}</div>
        <div>Total Marks: {test.totalMarks}</div>
        <div>Coding: {test.codingMarks ? 'Yes' : 'No'}</div>
        <div>Time: {test.durationMinutes} min</div>
      </div>
      <button
        onClick={() => onStart(test.id)}
        className="mt-2 bg-black text-white rounded-lg py-2 text-sm font-semibold"
      >
        Start Test
      </button>
    </div>
  );
};

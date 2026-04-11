import React, { useState } from 'react';
import Editor from '@monaco-editor/react';
import type { CodingQuestion, CodeSubmitResult } from '../../services/assessmentApi';

interface CodingSectionProps {
  question: CodingQuestion;
  onSubmit: (code: string, language: string) => Promise<CodeSubmitResult>;
  locked?: boolean;
  timeLeft?: number;
}

function formatTime(seconds?: number) {
  if (seconds === undefined) return '';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const CodingSection: React.FC<CodingSectionProps> = ({ question, onSubmit, locked, timeLeft }) => {
  const [code, setCode] = useState(question.starterCode);
  const [language, setLanguage] = useState('java');
  const [result, setResult] = useState<CodeSubmitResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (locked) return;
    setLoading(true);
    try {
      const res = await onSubmit(code, language);
      setResult(res);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
      <div>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Coding Round</h3>
          {timeLeft !== undefined && (
            <span className="text-xs px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">Time Left: {formatTime(timeLeft)}</span>
          )}
        </div>
        <p className="text-sm text-slate-600">{question.title}</p>
        <p className="text-sm text-slate-600 mt-2">{question.statement}</p>
      </div>

      <div className="flex items-center gap-2">
        <label className="text-xs text-slate-500">Language</label>
        <select
          className="border rounded-lg px-2 py-1 text-sm"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          disabled={locked}
        >
          <option value="java">Java</option>
          <option value="javascript">JavaScript</option>
          <option value="pseudocode">Pseudocode</option>
        </select>
      </div>

      <Editor
        height="260px"
        defaultLanguage="java"
        value={code}
        onChange={(value) => setCode(value || '')}
        theme="vs-light"
        options={{ readOnly: !!locked }}
      />

      <div className="flex items-center gap-3">
        <button className="bg-black text-white px-4 py-2 rounded-lg text-sm" onClick={handleSubmit} disabled={loading || locked}>
          {locked ? 'Coding Locked' : loading ? 'Submitting...' : 'Submit Code'}
        </button>
        {result && (
          <p className="text-sm text-slate-600">Score: {result.score}% | Passed {result.passed}/{result.total}</p>
        )}
      </div>

      {result && (
        <div className="bg-slate-50 border rounded-lg p-3 text-sm">
          <p className="font-semibold mb-2">Feedback</p>
          <p className="text-slate-600 mb-2">{result.feedback}</p>
          <div className="space-y-1">
            {result.testCases.map((tc, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <span>{tc.input} ? {tc.expected}</span>
                <span className={tc.passed ? 'text-green-600' : 'text-red-600'}>{tc.passed ? 'Pass' : 'Fail'}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../lib/api';

interface Question {
  id: string;
  prompt: string;
  options: string[];
}

interface Topic {
  id: string;
  mode: 'dsa' | 'aptitude';
}

export function AssessmentPage() {
  const { topicId } = useParams();
  const navigate = useNavigate();
  const [unlocked, setUnlocked] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<'dsa' | 'aptitude'>('dsa');

  useEffect(() => {
    const load = async () => {
      if (!topicId) return;
      const topics = await apiFetch<{ topics: Topic[] }>('/topics');
      const topic = topics.topics.find((t) => t.id === topicId);
      if (topic) setMode(topic.mode);

      const unlock = await apiFetch<{ unlocked: boolean }>('/assessment/unlock-check', {
        method: 'POST',
        body: JSON.stringify({ topic: topicId }),
      });
      setUnlocked(unlock.unlocked);
      if (unlock.unlocked) {
        const q = await apiFetch<{ questions: Question[] }>(`/assessment/questions?topic=${topicId}`);
        setQuestions(q.questions);
      }
      setLoading(false);
    };
    load();
  }, [topicId]);

  const submit = async () => {
    if (!topicId) return;
    const result = await apiFetch('/assessment/submit', {
      method: 'POST',
      body: JSON.stringify({ topic: topicId, mode, answers }),
    });
    navigate('/results', { state: result });
  };

  if (loading) return <div className="p-8">Loading assessment...</div>;
  if (!unlocked) return <div className="p-8">Assessment locked. Complete a few guided practice steps first.</div>;

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold">Assessment</h1>
        {questions.map((q) => (
          <div key={q.id} className="bg-white rounded-xl p-4 shadow">
            <p className="font-semibold mb-3">{q.prompt}</p>
            <div className="space-y-2">
              {q.options.map((opt, idx) => (
                <label key={idx} className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name={q.id}
                    checked={answers[q.id] === idx}
                    onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                  />
                  {opt}
                </label>
              ))}
            </div>
          </div>
        ))}
        <button className="bg-black text-white px-4 py-2 rounded-lg" onClick={submit}>
          Submit
        </button>
      </div>
    </div>
  );
}

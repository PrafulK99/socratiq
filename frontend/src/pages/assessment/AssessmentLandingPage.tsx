import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AssessmentCard } from '../../components/assessment/AssessmentCard';
import { fetchAssessmentTests, type AssessmentTestMeta } from '../../services/assessmentApi';

export function AssessmentLandingPage() {
  const [tests, setTests] = useState<AssessmentTestMeta[]>([]);
  const [domain, setDomain] = useState<'DSA' | 'Aptitude' | 'Mixed'>('DSA');
  const [type, setType] = useState<'topic' | 'cumulative'>('topic');
  const navigate = useNavigate();

  useEffect(() => {
    fetchAssessmentTests().then((data) => setTests(data.tests));
  }, []);

  const filtered = useMemo(
    () => tests.filter((t) => t.domain === domain && t.type === type),
    [tests, domain, type]
  );

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <header>
          <h1 className="text-3xl font-bold">Assessments</h1>
          <p className="text-slate-600">Choose a domain and test type to begin.</p>
        </header>

        <div className="flex flex-wrap gap-2">
          {(['DSA', 'Aptitude', 'Mixed'] as const).map((d) => (
            <button
              key={d}
              className={`px-4 py-2 rounded-lg border ${domain === d ? 'bg-black text-white' : 'bg-white'}`}
              onClick={() => setDomain(d)}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          {(['topic', 'cumulative'] as const).map((t) => (
            <button
              key={t}
              className={`px-4 py-2 rounded-lg border ${type === t ? 'bg-black text-white' : 'bg-white'}`}
              onClick={() => setType(t)}
            >
              {t === 'topic' ? 'Topic-wise' : 'Cumulative'}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm text-sm text-slate-600">
          {type === 'topic'
            ? 'Topic-wise tests focus on a single concept and include MCQ + optional coding (DSA).'
            : 'Cumulative tests combine multiple topics and include MCQ + coding where applicable.'}
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {filtered.map((test) => (
            <AssessmentCard key={test.id} test={test} onStart={(id) => navigate(`/assessments/${id}`)} />
          ))}
        </div>
      </div>
    </div>
  );
}

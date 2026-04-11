import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { CodingSection } from '../../components/assessment/CodingSection';
import { MCQSection } from '../../components/assessment/MCQSection';
import { TestNavigator } from '../../components/assessment/TestNavigator';
import { fetchAssessmentTestDetail, submitCode, submitMcq, type AssessmentTestDetail, type McqSubmitResult, type CodeSubmitResult } from '../../services/assessmentApi';

const MCQ_TIME_SECONDS = 15 * 60;
const CODE_TIME_SECONDS = 30 * 60;

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function createSessionId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function AssessmentTestPage() {
  const { testId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [test, setTest] = useState<AssessmentTestDetail | null>(null);
  const [mcqQuestions, setMcqQuestions] = useState<AssessmentTestDetail['mcq']>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mcqResult, setMcqResult] = useState<McqSubmitResult | null>(null);
  const [codeResult, setCodeResult] = useState<CodeSubmitResult | null>(null);
  const [mcqTimeLeft, setMcqTimeLeft] = useState(MCQ_TIME_SECONDS);
  const [codeTimeLeft, setCodeTimeLeft] = useState(CODE_TIME_SECONDS);
  const [mcqLocked, setMcqLocked] = useState(false);
  const [codeLocked, setCodeLocked] = useState(false);
  const [sessionId, setSessionId] = useState<string>(() => createSessionId());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!testId) return;

    const newSessionId = createSessionId();
    setSessionId(newSessionId);
    setError(null);

    fetchAssessmentTestDetail(testId, newSessionId)
      .then((data) => {
        setTest(data);
        setMcqQuestions(data.mcq);
        setAnswers({});
        setCurrentIndex(0);
        setMcqResult(null);
        setCodeResult(null);
        setMcqTimeLeft(MCQ_TIME_SECONDS);
        setCodeTimeLeft(CODE_TIME_SECONDS);
        setMcqLocked(false);
        setCodeLocked(false);
      })
      .catch((err) => {
        setError(err?.message || 'Failed to load assessment');
      });
  }, [testId, location.search]);

  useEffect(() => {
    if (mcqLocked) return;
    const timer = setInterval(() => {
      setMcqTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setMcqLocked(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [mcqLocked]);

  useEffect(() => {
    if (codeLocked) return;
    const timer = setInterval(() => {
      setCodeTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setCodeLocked(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [codeLocked]);

  useEffect(() => {
    if (mcqLocked && !mcqResult && testId) {
      submitMcq(testId, answers).then(setMcqResult).catch(() => null);
    }
  }, [mcqLocked, mcqResult, testId, answers]);

  const handleAnswer = (id: string, index: number) => {
    if (mcqLocked) return;
    setAnswers((prev) => ({ ...prev, [id]: index }));
  };

  const submitMcqSection = async () => {
    if (!testId || mcqLocked) return;
    const result = await submitMcq(testId, answers);
    setMcqResult(result);
    setMcqLocked(true);
  };

  const submitCodeSection = async (code: string, language: string) => {
    if (!test?.coding || !testId || codeLocked) throw new Error('No coding question');
    const result = await submitCode(testId, test.coding.id, language, code);
    setCodeResult(result);
    return result;
  };

  const finalize = () => {
    navigate('/assessments/result', { state: { test, mcqResult, codeResult } });
  };

  const completedCount = useMemo(() => Object.keys(answers).length, [answers]);

  if (error) {
    return <div className="p-8 text-sm text-red-600">{error}</div>;
  }

  if (!test) return <div className="p-8">Loading test...</div>;

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="bg-white rounded-2xl p-6 shadow-sm">
          <h1 className="text-2xl font-bold">{test.title}</h1>
          <p className="text-sm text-slate-600">{test.domain} · {test.topic}</p>
          <div className="text-xs text-slate-500 mt-2">
            MCQ: {test.mcqMarks} marks · Coding: {test.codingMarks ? test.codingMarks : 'N/A'} · Total: {test.totalMarks}
          </div>
          <div className="mt-3 flex flex-wrap gap-3 text-xs">
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800">MCQ Timer: {formatTime(mcqTimeLeft)}</span>
            {test.coding && (
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">Coding Timer: {formatTime(codeTimeLeft)}</span>
            )}
            {test.attempt && (
              <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700">Attempts: {test.attempt.attempts}/{test.attempt.max}</span>
            )}
          </div>
        </header>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <MCQSection
              questions={mcqQuestions}
              answers={answers}
              onAnswer={handleAnswer}
              currentIndex={currentIndex}
              onNavigate={setCurrentIndex}
            />

            <div className="bg-white rounded-2xl p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-600">Answered {completedCount}/{mcqQuestions.length}</p>
                <button
                  className="bg-black text-white px-4 py-2 rounded-lg text-sm"
                  onClick={submitMcqSection}
                  disabled={mcqLocked}
                >
                  {mcqLocked ? 'MCQ Locked' : 'Submit MCQ Section'}
                </button>
              </div>
              {mcqResult && (
                <p className="text-sm text-slate-600 mt-2">MCQ Score: {mcqResult.score}/{mcqResult.maxScore} ({mcqResult.percentage}%)</p>
              )}
            </div>

            {test.coding && (
              <CodingSection question={test.coding} onSubmit={submitCodeSection} locked={codeLocked} timeLeft={codeTimeLeft} />
            )}

            <div className="flex justify-end">
              <button className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm" onClick={finalize}>
                Finish Test
              </button>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="bg-white rounded-2xl p-4 shadow-sm">
              <h3 className="text-sm font-semibold mb-3">Question Navigator</h3>
              <TestNavigator total={mcqQuestions.length} current={currentIndex} onJump={setCurrentIndex} />
            </div>
            {mcqResult && (
              <div className="bg-white rounded-2xl p-4 shadow-sm text-sm">
                <p className="font-semibold">MCQ Summary</p>
                <p>Score: {mcqResult.score}/{mcqResult.maxScore}</p>
              </div>
            )}
            {codeResult && (
              <div className="bg-white rounded-2xl p-4 shadow-sm text-sm">
                <p className="font-semibold">Coding Summary</p>
                <p>Score: {codeResult.score}%</p>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}

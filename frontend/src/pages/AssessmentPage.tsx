import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../lib/api';

interface Question {
  id: string;
  number: number;
  prompt: string;
  options: string[];
  type: 'mcq' | 'code';
}

interface Topic {
  id: string;
  mode: 'dsa' | 'aptitude';
  title: string;
}

interface AssessmentQuestionsResponse {}

interface AssessmentSubmitResponse {
  score: number;
  maxScore: number;
  percentage: number;
  results?: Array<{ id: string; correct: boolean }>;
}

type ViolationStage = 1 | 2 | 3 | null;

const PROCTORING_KEY = 'socratiq_proctoring';
const MAX_FULLSCREEN_VIOLATIONS = 3;
const VIOLATION_COOLDOWN_MS = 800;
const REDIRECT_DELAY_MS = 1600;

function createSessionId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function saveProctoringBlock(topicId: string, warnings: number) {
  if (!topicId) return;
  const raw = localStorage.getItem(PROCTORING_KEY);
  const current = raw ? (JSON.parse(raw) as Record<string, { reason: string; warnings: number; at: string }>) : {};
  current[topicId] = {
    reason: 'Assessment terminated: fullscreen was exited 3 times.',
    warnings,
    at: new Date().toISOString(),
  };
  localStorage.setItem(PROCTORING_KEY, JSON.stringify(current));
}

export function AssessmentPage() {
  const { topicId } = useParams();
  const navigate = useNavigate();

  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [topic, setTopic] = useState<Topic | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(15 * 60);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [attemptInfo, setAttemptInfo] = useState<{ attempts: number; remaining: number; allowed: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [assessmentStarted, setAssessmentStarted] = useState(false);
  const [fullscreenViolationCount, setFullscreenViolationCount] = useState(0);
  const [pendingFullscreenRestore, setPendingFullscreenRestore] = useState(false);
  const [assessmentBlocked, setAssessmentBlocked] = useState(false);
  const [violationStage, setViolationStage] = useState<ViolationStage>(null);
  const [isFullscreen, setIsFullscreen] = useState(!!document.fullscreenElement);
  const [allowExit, setAllowExit] = useState(false);
  const [fullscreenError, setFullscreenError] = useState<string | null>(null);

  const lastViolationAtRef = useRef(0);
  const redirectTimeoutRef = useRef<number | null>(null);

  const enterFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        return true;
      }
      await document.documentElement.requestFullscreen();
      return !!document.fullscreenElement;
    } catch {
      return false;
    }
  }, []);

  const exitFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // noop
    }
  }, []);

  const handleFinalViolation = useCallback(
    (count: number) => {
      setAssessmentBlocked(true);
      setPendingFullscreenRestore(false);
      setViolationStage(3);
      if (topicId) {
        saveProctoringBlock(topicId, count);
      }
      if (redirectTimeoutRef.current) {
        window.clearTimeout(redirectTimeoutRef.current);
      }
      redirectTimeoutRef.current = window.setTimeout(() => {
        navigate('/topics', { replace: true });
      }, REDIRECT_DELAY_MS);
    },
    [navigate, topicId]
  );

  const registerFullscreenViolation = useCallback(() => {
    if (!assessmentStarted || assessmentBlocked || allowExit) return;

    const now = Date.now();
    if (now - lastViolationAtRef.current < VIOLATION_COOLDOWN_MS) return;
    lastViolationAtRef.current = now;

    setFullscreenViolationCount((prev) => {
      const next = prev + 1;
      if (next >= MAX_FULLSCREEN_VIOLATIONS) {
        handleFinalViolation(next);
      } else {
        setPendingFullscreenRestore(true);
        setViolationStage(next as 1 | 2);
      }
      return next;
    });
  }, [allowExit, assessmentBlocked, assessmentStarted, handleFinalViolation]);

  useEffect(() => {
    const load = async () => {
      if (!topicId) return;
      setLoading(true);
      setError(null);

      try {
        const topicsData = await apiFetch<{ topics: Topic[] }>('/topics');
        const foundTopic = topicsData.topics.find((t) => t.id === topicId);
        if (foundTopic) {
          setTopic(foundTopic);
        } else {
          setTopic({ id: topicId, mode: 'dsa', title: 'Assessment' });
        }
      } catch {
        setTopic({ id: topicId, mode: 'dsa', title: 'Assessment' });
      }

      try {
        const sessionId = createSessionId();
        const data = await apiFetch<AssessmentQuestionsResponse>(
          `/assessment/questions?topic=${encodeURIComponent(topicId)}&sessionId=${encodeURIComponent(sessionId)}`
        );
        const mapped = data.questions.map((q, idx) => ({
          id: q.id,
          number: idx + 1,
          prompt: q.prompt,
          options: q.options,
          type: 'mcq' as const,
        }));

        setQuestions(mapped);
        setAttemptInfo(data.attempt || null);
        setAnswers({});
        setCurrentQuestionIdx(0);
        setTimeRemaining(15 * 60);
        setFullscreenViolationCount(0);
        setPendingFullscreenRestore(false);
        setAssessmentBlocked(false);
        setViolationStage(null);
        setAllowExit(false);
        setAssessmentStarted(false);
        setFullscreenError(null);
      } catch (err: any) {
        setError(err?.message || 'Failed to load assessment questions');
      } finally {
        setLoading(false);
      }
    };

    load();

    return () => {
      if (redirectTimeoutRef.current) {
        window.clearTimeout(redirectTimeoutRef.current);
      }
    };
  }, [topicId]);

  useEffect(() => {
    if (!assessmentStarted || allowExit || assessmentBlocked) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        registerFullscreenViolation();
      }
    };

    const handleBlur = () => {
      registerFullscreenViolation();
    };

    const handleFullscreenChange = () => {
      const active = !!document.fullscreenElement;
      setIsFullscreen(active);

      if (active) {
        setPendingFullscreenRestore(false);
        setViolationStage(null);
        setFullscreenError(null);
        return;
      }

      if (!allowExit) {
        registerFullscreenViolation();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [allowExit, assessmentBlocked, assessmentStarted, registerFullscreenViolation]);

  useEffect(() => {
    if (!assessmentStarted || assessmentBlocked || pendingFullscreenRestore) return;

    const timer = window.setInterval(() => {
      setTimeRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [assessmentBlocked, assessmentStarted, pendingFullscreenRestore]);

  const startAssessment = async () => {
    const ok = await enterFullscreen();
    if (!ok) {
      setFullscreenError('Fullscreen could not be enabled. Please click again and allow fullscreen.');
      return;
    }

    setFullscreenError(null);
    setAssessmentStarted(true);
    setIsFullscreen(true);
  };

  const restoreFullscreenWithGesture = async () => {
    const ok = await enterFullscreen();
    if (!ok) {
      setFullscreenError('Unable to restore fullscreen. Please try again.');
      return;
    }

    setFullscreenError(null);
    setPendingFullscreenRestore(false);
    setViolationStage(null);
    setIsFullscreen(true);
  };

  const currentQuestion = questions[currentQuestionIdx];
  const answeredCount = Object.keys(answers).length;
  const progressPercentage = questions.length
    ? Math.round(((currentQuestionIdx + 1) / questions.length) * 100)
    : 0;

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleSelectOption = (optionIdx: number) => {
    if (!currentQuestion || assessmentBlocked || pendingFullscreenRestore || !assessmentStarted) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIdx }));
  };

  const handlePrevious = () => {
    if (currentQuestionIdx > 0) setCurrentQuestionIdx(currentQuestionIdx - 1);
  };

  const handleNext = () => {
    if (currentQuestionIdx < questions.length - 1) setCurrentQuestionIdx(currentQuestionIdx + 1);
  };

  const handleSubmit = async () => {
    if (!topicId || assessmentBlocked) return;

    let submission: AssessmentSubmitResponse;
    try {
      submission = await apiFetch<AssessmentSubmitResponse>('/assessment/submit', {
        method: 'POST',
        body: JSON.stringify({ topic: topicId, answers }),
      });
    } catch (submitError: any) {
      setError(submitError?.message || 'Assessment submission failed. Please try again.');
      return;
    }

    setAllowExit(true);
    await exitFullscreen();

    if (topic?.mode === 'aptitude') {
      navigate('/results', {
        state: {
          topicId,
          mcqAnswers: answers,
          hasCodings: false,
          score: submission.score,
          maxScore: submission.maxScore,
          percentage: submission.percentage,
        },
      });
      return;
    }

    navigate(`/coding-test/${topicId}`, {
      state: {
        topicId,
        mcqAnswers: answers,
        score: submission.score,
        maxScore: submission.maxScore,
        percentage: submission.percentage,
      },
    });
  };

  const modalTitle =
    violationStage === 1
      ? 'Fullscreen mode is required during assessment'
      : violationStage === 2
        ? 'Second fullscreen violation detected'
        : 'Assessment ended due to repeated fullscreen violations';

  const modalDescription =
    violationStage === 1
      ? 'Please return to fullscreen to continue your test.'
      : violationStage === 2
        ? 'One final violation will end this assessment.'
        : 'You are being redirected to the topics page.';

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="text-white">Loading assessment...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="text-white text-sm">{error}</div>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="text-white text-sm">No questions available for this topic.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface relative">
      {!assessmentStarted && (
        <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-lg flex items-center justify-center p-6">
          <div className="max-w-xl w-full bg-black/70 border border-white/15 rounded-2xl p-6 text-white">
            <p className="text-[11px] uppercase tracking-[0.22em] text-white/70">Assessment Proctoring</p>
            <h2 className="text-2xl font-bold mt-2">Enter fullscreen to begin</h2>
            <p className="text-sm text-white/80 mt-3">
              This assessment runs in monitored fullscreen mode. Exiting fullscreen 3 times will terminate the attempt.
            </p>
            {fullscreenError && <p className="mt-3 text-xs text-red-300">{fullscreenError}</p>}
            <button
              type="button"
              onClick={startAssessment}
              className="mt-5 w-full rounded-xl bg-white text-black font-bold px-4 py-3 hover:bg-white/90 transition"
            >
              Start Assessment (Enter Fullscreen)
            </button>
          </div>
        </div>
      )}

      {(pendingFullscreenRestore || assessmentBlocked) && (
        <div className="fixed inset-0 z-[80] bg-black/85 backdrop-blur-md flex items-center justify-center p-6">
          <div className="max-w-xl w-full bg-black/75 border border-white/20 rounded-2xl p-6 text-white">
            <p className="text-[11px] uppercase tracking-[0.2em] text-white/70">Proctoring Alert</p>
            <h2 className="text-2xl font-bold mt-2">{modalTitle}</h2>
            <p className="text-sm text-white/80 mt-3">{modalDescription}</p>
            <p className="text-xs mt-3 text-white/70">
              Violations: {Math.min(fullscreenViolationCount, MAX_FULLSCREEN_VIOLATIONS)} / {MAX_FULLSCREEN_VIOLATIONS}
            </p>
            {fullscreenError && <p className="mt-3 text-xs text-red-300">{fullscreenError}</p>}

            {!assessmentBlocked && (
              <button
                type="button"
                onClick={restoreFullscreenWithGesture}
                className="mt-5 w-full rounded-xl bg-white text-black font-bold px-4 py-3 hover:bg-white/90 transition"
              >
                Return To Fullscreen
              </button>
            )}
          </div>
        </div>
      )}

      <header className="fixed top-0 w-full z-50 bg-black/60 backdrop-blur-2xl border-b border-white/5 flex justify-between items-center px-6 py-3">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 group cursor-pointer">
            <div className="w-7 h-7 bg-white flex items-center justify-center rounded-lg rotate-3 group-hover:rotate-0 transition-transform duration-500">
              <span className="text-black font-black text-sm">S</span>
            </div>
            <span className="text-lg font-extrabold tracking-tight text-white">SocratiqAI</span>
          </div>
          <div className="h-4 w-[1px] bg-white/10"></div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-on-surface-variant">
            {topic?.title || 'Assessment'}
          </span>
        </div>

        <div className="flex items-center gap-8">
          <button
            type="button"
            onClick={() => {
              if (isFullscreen && allowExit) {
                exitFullscreen();
              }
            }}
            disabled={!isFullscreen || !allowExit}
            className="px-3 py-1.5 rounded-full text-[10px] uppercase tracking-widest border border-white/10 text-white/80 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Exit Fullscreen
          </button>

          <div className="flex flex-col items-end gap-0.5">
            <span className="text-[9px] font-bold uppercase tracking-widest text-on-surface-variant">Time Remaining</span>
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-xs text-primary/60">schedule</span>
              <span className="text-white font-semibold text-base tabular-nums tracking-tight">{formatTime(timeRemaining)}</span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-0.5">
            <span className="text-[9px] font-bold uppercase tracking-widest text-on-surface-variant">Progress</span>
            <div className="flex items-center gap-3">
              <div className="w-32 h-1 bg-white/5 rounded-full overflow-hidden relative">
                <div
                  className="absolute inset-y-0 left-0 bg-primary rounded-full transition-all duration-300"
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>
              <span className="text-white font-bold text-xs">{progressPercentage}%</span>
            </div>
          </div>

          {attemptInfo && (
            <div className="flex flex-col items-end gap-0.5">
              <span className="text-[9px] font-bold uppercase tracking-widest text-on-surface-variant">Attempts</span>
              <span className="text-white font-semibold text-sm">{attemptInfo.attempts}/3</span>
            </div>
          )}
        </div>
      </header>

      <main className="min-h-screen pt-24 pb-32 px-6 flex flex-col items-center justify-start max-w-6xl mx-auto">
        <div className="w-full flex flex-col lg:flex-row gap-8 items-start">
          <div className="flex-1 w-full space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="h-px w-6 bg-primary/20"></span>
                <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-on-surface-variant/80">
                  Module {String(currentQuestion.number).padStart(2, '0')}: Assessment
                </span>
              </div>
              <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white leading-[1]">
                Algorithm
                <br />
                <span className="text-white/40">Efficiency</span>
              </h1>
            </div>

            <div
              className="p-7 md:p-8 rounded-2xl relative overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
              }}
            >
              <div className="flex items-center gap-3 mb-6">
                <span className="px-2 py-1 bg-white/10 rounded-md border border-white/10 text-white font-bold text-xs tracking-widest">
                  Q{currentQuestion.number}
                </span>
                <span className="text-on-surface-variant text-[10px] font-bold uppercase tracking-widest">Multiple Choice</span>
              </div>

              <p className="text-xl md:text-2xl font-medium leading-[1.4] text-white mb-6 tracking-tight">{currentQuestion.prompt}</p>

              <div className="grid grid-cols-1 gap-3">
                {currentQuestion.options.map((option, idx) => {
                  const isSelected = answers[currentQuestion.id] === idx;
                  const optionLabel = String.fromCharCode(65 + idx);
                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectOption(idx)}
                      disabled={assessmentBlocked || pendingFullscreenRestore || !assessmentStarted}
                      className={`flex items-center justify-between p-4 rounded-lg text-left transition-all duration-300 ${
                        isSelected
                          ? 'bg-white text-black shadow-2xl ring-4 ring-white/10'
                          : 'bg-white/[0.03] hover:bg-white/[0.06] border border-white/5'
                      } ${(assessmentBlocked || pendingFullscreenRestore || !assessmentStarted) ? 'opacity-60 cursor-not-allowed' : ''}`}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${
                            isSelected ? 'bg-black/10 text-black' : 'bg-white/5 border border-white/10 text-white/30'
                          }`}
                        >
                          {optionLabel}
                        </div>
                        <span className={`text-sm font-medium ${isSelected ? 'font-bold' : 'text-on-surface/90'}`}>{option}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <aside className="w-full lg:w-72 lg:sticky lg:top-24 space-y-4">
            <div
              className="p-6 rounded-2xl border-white/10"
              style={{
                background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }}
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-[9px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">Question Map</h3>
                <div className="px-2 py-1 rounded-md bg-white/5 border border-white/5">
                  <span className="text-white font-bold text-xs">
                    {answeredCount} <span className="text-white/30">/ {questions.length}</span>
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {questions.map((q, idx) => {
                  const isAnswered = answers[q.id] !== undefined;
                  const isCurrent = idx === currentQuestionIdx;
                  return (
                    <button
                      key={q.number}
                      onClick={() => setCurrentQuestionIdx(idx)}
                      disabled={assessmentBlocked || pendingFullscreenRestore || !assessmentStarted}
                      className={`aspect-square flex items-center justify-center rounded-lg text-xs font-black transition-all ${
                        isCurrent
                          ? 'bg-white text-black'
                          : isAnswered
                            ? 'bg-white/10 border border-white/5 text-white/40'
                            : 'text-white/60 border border-white/10'
                      } ${(assessmentBlocked || pendingFullscreenRestore || !assessmentStarted) ? 'opacity-60 cursor-not-allowed' : ''}`}
                    >
                      {q.number}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </main>

      <footer className="fixed bottom-0 flex justify-between items-center px-6 py-4 w-full z-50 bg-black/60 backdrop-blur-2xl border-t border-white/5">
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevious}
            disabled={currentQuestionIdx === 0 || assessmentBlocked || pendingFullscreenRestore || !assessmentStarted}
            className="px-4 py-2 rounded-lg border border-white/5 bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed text-white/80 text-xs"
          >
            Prev
          </button>
          <button
            onClick={handleNext}
            disabled={currentQuestionIdx === questions.length - 1 || assessmentBlocked || pendingFullscreenRestore || !assessmentStarted}
            className="px-4 py-2 rounded-lg border border-white/5 bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed text-white/80 text-xs"
          >
            Next
          </button>
        </div>

        <button
          onClick={handleSubmit}
          disabled={assessmentBlocked || pendingFullscreenRestore || !assessmentStarted}
          className="bg-white text-black px-6 py-2.5 rounded-lg font-black transition-all text-xs disabled:opacity-60 disabled:cursor-not-allowed"
        >
          Submit
        </button>
      </footer>
    </div>
  );
}




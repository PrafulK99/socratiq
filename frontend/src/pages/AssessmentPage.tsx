import { useEffect, useState } from 'react';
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

const MOCK_QUESTIONS: Question[] = [
  {
    id: 'q1',
    number: 1,
    prompt: 'What is the time complexity of binary search?',
    options: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'],
    type: 'mcq',
  },
  {
    id: 'q2',
    number: 2,
    prompt: 'Which data structure is LIFO?',
    options: ['Queue', 'Stack', 'LinkedList', 'Array'],
    type: 'mcq',
  },
  {
    id: 'q3',
    number: 3,
    prompt: 'In a sorted array of 1,000 elements, what is the maximum number of comparisons a binary search algorithm will perform?',
    options: ['512 Comparisons', '10 Comparisons', '1,000 Comparisons', 'Log(1,000) × 2 Comparisons'],
    type: 'mcq',
  },
  {
    id: 'q4',
    number: 4,
    prompt: 'What is the space complexity of merge sort?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    type: 'mcq',
  },
  {
    id: 'q5',
    number: 5,
    prompt: 'How many edges does a complete binary tree with 7 nodes have?',
    options: ['6', '7', '14', '21'],
    type: 'mcq',
  },
  {
    id: 'q6',
    number: 6,
    prompt: 'What is the height of a balanced BST with 15 nodes?',
    options: ['3', '4', '5', '7'],
    type: 'mcq',
  },
  {
    id: 'q7',
    number: 7,
    prompt: 'Which sorting algorithm has the best worst-case time complexity?',
    options: ['Quicksort', 'Mergesort', 'Heapsort', 'Bubblesort'],
    type: 'mcq',
  },
  {
    id: 'q8',
    number: 8,
    prompt: 'What is the minimum depth of a tree with n nodes?',
    options: ['log(n)', 'n', 'n/2', '1'],
    type: 'mcq',
  },
  {
    id: 'q9',
    number: 9,
    prompt: 'In a graph, what is a cycle?',
    options: ['A path that starts and ends at the same vertex', 'A closed loop', 'A node with no edges', 'All of the above'],
    type: 'mcq',
  },
  {
    id: 'q10',
    number: 10,
    prompt: 'What is the time complexity of finding the minimum element in a min-heap?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    type: 'mcq',
  },
];

export function AssessmentPage() {
  const { topicId } = useParams();
  const navigate = useNavigate();
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [topic, setTopic] = useState<Topic | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(15 * 60); // 15 minutes in seconds

  useEffect(() => {
    const load = async () => {
      if (!topicId) return;
      try {
        const topicsData = await apiFetch<{ topics: Topic[] }>('/topics');
        const foundTopic = topicsData.topics.find((t) => t.id === topicId);
        if (foundTopic) {
          setTopic(foundTopic);
        }
      } catch {
        // Use mock topic if API fails
        setTopic({ id: topicId, mode: 'dsa', title: 'Module 04: Sequence Assessment' });
      }
      setLoading(false);
    };
    load();
  }, [topicId]);

  // Timer logic
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const currentQuestion = MOCK_QUESTIONS[currentQuestionIdx];
  const answeredCount = Object.keys(answers).length;
  const progressPercentage = Math.round(((currentQuestionIdx + 1) / MOCK_QUESTIONS.length) * 100);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleSelectOption = (optionIdx: number) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIdx }));
  };

  const handlePrevious = () => {
    if (currentQuestionIdx > 0) setCurrentQuestionIdx(currentQuestionIdx - 1);
  };

  const handleNext = () => {
    if (currentQuestionIdx < MOCK_QUESTIONS.length - 1) setCurrentQuestionIdx(currentQuestionIdx + 1);
  };

  const handleSubmit = async () => {
    if (!topicId) return;
    try {
      await apiFetch('/assessment/submit', {
        method: 'POST',
        body: JSON.stringify({ topic: topicId, answers }),
      });
    } catch {
      console.log('MCQ submission recorded');
    }
    // Navigate to coding test instead of results
    navigate(`/coding-test/${topicId}`, {
      state: { topicId, mcqAnswers: answers },
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="text-white">Loading assessment...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      {/* Top Navigation */}
      <header className="fixed top-0 w-full z-50 bg-black/60 backdrop-blur-2xl border-b border-white/5 flex justify-between items-center px-6 py-3">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 group cursor-pointer">
            <div className="w-7 h-7 bg-white flex items-center justify-center rounded-lg rotate-3 group-hover:rotate-0 transition-transform duration-500">
              <span className="text-black font-black text-sm">S</span>
            </div>
            <span className="text-lg font-extrabold tracking-tight text-white">SocraticAI</span>
          </div>
          <div className="h-4 w-[1px] bg-white/10"></div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-on-surface-variant">
            {topic?.title || 'Assessment'}
          </span>
        </div>
        <div className="flex items-center gap-8">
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
                  style={{ width: `${progressPercentage}%`, boxShadow: '0 0 25px rgba(255, 255, 255, 0.15)' }}
                ></div>
              </div>
              <span className="text-white font-bold text-xs">{progressPercentage}%</span>
            </div>
          </div>
        </div>
      </header>

      <main className="min-h-screen pt-24 pb-32 px-6 flex flex-col items-center justify-start max-w-6xl mx-auto">
        <div className="w-full flex flex-col lg:flex-row gap-8 items-start">
          {/* Assessment Canvas */}
          <div className="flex-1 w-full space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="h-px w-6 bg-primary/20"></span>
                <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-on-surface-variant/80">
                  Module {String(currentQuestion.number).padStart(2, '0')}: Assessment
                </span>
              </div>
              <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white leading-[1]">
                Algorithm<br />
                <span className="text-white/40">Efficiency</span>
              </h1>
            </div>

            {/* Question Card */}
            <div
              className="p-7 md:p-8 rounded-2xl relative overflow-hidden group"
              style={{
                background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
              }}
            >
              <div className="absolute -top-24 -right-24 w-64 h-64 bg-white/5 blur-[120px] rounded-full group-hover:bg-white/10 transition-colors duration-1000"></div>
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <span className="px-2 py-1 bg-white/10 rounded-md border border-white/10 text-white font-bold text-xs tracking-widest">
                    Q{currentQuestion.number}
                  </span>
                  <span className="text-on-surface-variant text-[10px] font-bold uppercase tracking-widest">
                    Multiple Choice
                  </span>
                </div>
                <p className="text-xl md:text-2xl font-medium leading-[1.4] text-white mb-6 tracking-tight">
                  {currentQuestion.prompt}
                </p>
                <div className="grid grid-cols-1 gap-3">
                  {currentQuestion.options.map((option, idx) => {
                    const isSelected = answers[currentQuestion.id] === idx;
                    const optionLabel = String.fromCharCode(65 + idx);
                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelectOption(idx)}
                        className={`flex items-center justify-between p-4 rounded-lg text-left transition-all duration-300 ${
                          isSelected
                            ? 'bg-white text-black shadow-2xl ring-4 ring-white/10'
                            : 'bg-white/[0.03] hover:bg-white/[0.06] border border-white/5'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${
                              isSelected
                                ? 'bg-black/10 text-black'
                                : 'bg-white/5 border border-white/10 text-white/30 group-hover:text-white group-hover:border-white/30'
                            }`}
                          >
                            {optionLabel}
                          </div>
                          <span className={`text-sm font-medium ${isSelected ? 'font-bold' : 'text-on-surface/90'}`}>
                            {option}
                          </span>
                        </div>
                        {isSelected && (
                          <div className="flex items-center justify-center w-6 h-6 rounded-full bg-black/5">
                            <span className="material-symbols-outlined text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>
                              check_circle
                            </span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Question Status Grid Sidebar */}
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
                    {answeredCount} <span className="text-white/30">/ {MOCK_QUESTIONS.length}</span>
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {MOCK_QUESTIONS.map((q, idx) => {
                  const isAnswered = answers[q.id] !== undefined;
                  const isCurrent = idx === currentQuestionIdx;
                  return (
                    <button
                      key={q.number}
                      onClick={() => setCurrentQuestionIdx(idx)}
                      className={`aspect-square flex items-center justify-center rounded-lg text-xs font-black transition-all ${
                        isCurrent
                          ? 'bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.3)] transform scale-105 z-10 ring-2 ring-white/20'
                          : isAnswered
                            ? 'bg-white/10 border border-white/5 text-white/40 cursor-default hover:bg-white/20'
                            : 'flex items-center justify-center rounded-lg text-white/60 text-[9px] font-bold border border-white/10 hover:border-white/30'
                      }`}
                    >
                      {q.number}
                    </button>
                  );
                })}
              </div>
              <div className="mt-6 pt-5 border-t border-white/5 space-y-3">
                <div className="flex items-center gap-3 text-[9px] font-bold uppercase tracking-widest text-on-surface-variant/70">
                  <span className="w-1 h-1 rounded-full bg-white" style={{ boxShadow: '0 0 25px rgba(255, 255, 255, 0.15)' }}></span>
                  <span>Active</span>
                </div>
                <div className="flex items-center gap-3 text-[9px] font-bold uppercase tracking-widest text-on-surface-variant/70">
                  <span className="w-1 h-1 rounded-full bg-white/20"></span>
                  <span>Done</span>
                </div>
                <div className="flex items-center gap-3 text-[9px] font-bold uppercase tracking-widest text-on-surface-variant/70">
                  <span className="w-1 border-white/30 border h-1 rounded-full"></span>
                  <span>Pending</span>
                </div>
              </div>
            </div>

            {/* Auxiliary Visual */}
            <div className="relative h-28 w-full rounded-2xl overflow-hidden border border-white/10 group">
              <img
                alt="assessment contextual graphic"
                className="w-full h-full object-cover transition-transform duration-[3s] group-hover:scale-110"
                src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=500&h=200&fit=crop"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
              <div className="absolute bottom-2 left-3">
                <span className="text-[8px] font-bold uppercase tracking-widest text-white/60">Metadata</span>
                <p className="text-[9px] text-white/30">ID: {Math.random().toString(36).substring(7).toUpperCase()}</p>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Footer */}
      <footer className="fixed bottom-0 flex justify-between items-center px-6 py-4 w-full z-50 bg-black/60 backdrop-blur-2xl border-t border-white/5">
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevious}
            disabled={currentQuestionIdx === 0}
            className="px-4 py-2 rounded-lg border border-white/5 bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed text-white/50 hover:text-white transition-all flex items-center gap-2 group text-xs"
          >
            <span className="material-symbols-outlined text-sm transition-transform group-hover:-translate-x-1">
              arrow_back
            </span>
            <span className="font-bold uppercase tracking-widest hidden sm:inline">Prev</span>
          </button>
          <button
            onClick={handleNext}
            disabled={currentQuestionIdx === MOCK_QUESTIONS.length - 1}
            className="px-4 py-2 rounded-lg border border-white/5 bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed text-white/50 hover:text-white transition-all flex items-center gap-2 group text-xs"
          >
            <span className="font-bold uppercase tracking-widest hidden sm:inline">Next</span>
            <span className="material-symbols-outlined text-sm transition-transform group-hover:translate-x-1">
              arrow_forward
            </span>
          </button>
        </div>
        <div className="hidden lg:block">
          <span className="text-[8px] font-bold uppercase tracking-[0.3em] text-white/20">Secured Socratic Protocol</span>
        </div>
        <div>
          <button
            onClick={handleSubmit}
            className="bg-white text-black px-6 py-2.5 rounded-lg font-black active:scale-95 transition-all shadow-2xl flex items-center gap-2 group text-xs"
          >
            <span className="uppercase tracking-widest hidden sm:inline">Submit</span>
            <span className="material-symbols-outlined text-sm transition-transform group-hover:translate-x-1">
              send
            </span>
          </button>
        </div>
      </footer>
    </div>
  );
}

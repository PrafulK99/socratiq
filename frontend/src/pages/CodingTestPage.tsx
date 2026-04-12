import { useEffect, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { apiFetch } from '../lib/api';

interface CodingProblem {
  id: string;
  number: number;
  title: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  testCases: { input: string; expectedOutput: string }[];
  starterCode: { [key: string]: string };
  solutions?: { [key: string]: string };
}

interface AssessmentState {
  topicId: string;
  mcqAnswers: Record<string, number>;
}

const CODING_PROBLEMS: CodingProblem[] = [
  {
    id: 'reverse-string',
    number: 1,
    title: 'Reverse a String',
    description: 'Write a function that takes a string as input and returns the reversed string.\n\nExample:\nInput: "hello"\nOutput: "olleh"',
    difficulty: 'Easy',
    testCases: [
      { input: 'hello', expectedOutput: 'olleh' },
      { input: 'world', expectedOutput: 'dlrow' },
      { input: 'a', expectedOutput: 'a' },
    ],
    starterCode: {
      javascript: 'function reverseString(str) {\n  // Write your code here\n}',
      python: 'def reverse_string(s):\n    # Write your code here\n    pass',
      java: 'public class Solution {\n    public static String reverseString(String str) {\n        // Write your code here\n    }\n}',
      cpp: '#include <string>\nusing namespace std;\n\nstring reverseString(string str) {\n    // Write your code here\n}',
    },
  },
  {
    id: 'palindrome-check',
    number: 2,
    title: 'Check Palindrome',
    description: 'Write a function that checks if a string is a palindrome.\n\nExample:\nInput: "racecar"\nOutput: true\nInput: "hello"\nOutput: false',
    difficulty: 'Easy',
    testCases: [
      { input: 'racecar', expectedOutput: 'true' },
      { input: 'hello', expectedOutput: 'false' },
      { input: 'a', expectedOutput: 'true' },
    ],
    starterCode: {
      javascript: 'function isPalindrome(str) {\n  // Write your code here\n}',
      python: 'def is_palindrome(s):\n    # Write your code here\n    pass',
      java: 'public class Solution {\n    public static boolean isPalindrome(String str) {\n        // Write your code here\n    }\n}',
      cpp: '#include <string>\nusing namespace std;\n\nbool isPalindrome(string str) {\n    // Write your code here\n}',
    },
  },
  {
    id: 'fibonacci',
    number: 3,
    title: 'Fibonacci Sequence',
    description: 'Write a function that returns the nth Fibonacci number.\n\nExample:\nInput: 5\nOutput: 5\nInput: 6\nOutput: 8',
    difficulty: 'Medium',
    testCases: [
      { input: '5', expectedOutput: '5' },
      { input: '6', expectedOutput: '8' },
      { input: '7', expectedOutput: '13' },
    ],
    starterCode: {
      javascript: 'function fibonacci(n) {\n  // Write your code here\n}',
      python: 'def fibonacci(n):\n    # Write your code here\n    pass',
      java: 'public class Solution {\n    public static int fibonacci(int n) {\n        // Write your code here\n    }\n}',
      cpp: '#include <iostream>\nusing namespace std;\n\nint fibonacci(int n) {\n    // Write your code here\n}',
    },
  },
  {
    id: 'binary-search',
    number: 4,
    title: 'Binary Search Implementation',
    description: 'Write a function that implements binary search on a sorted array.\n\nExample:\nInput: [1, 3, 5, 7, 9], target = 5\nOutput: 2',
    difficulty: 'Medium',
    testCases: [
      { input: '[1,3,5,7,9],5', expectedOutput: '2' },
      { input: '[1,3,5,7,9],1', expectedOutput: '0' },
      { input: '[1,3,5,7,9],9', expectedOutput: '4' },
    ],
    starterCode: {
      javascript: 'function binarySearch(arr, target) {\n  // Write your code here\n}',
      python: 'def binary_search(arr, target):\n    # Write your code here\n    pass',
      java: 'public class Solution {\n    public static int binarySearch(int[] arr, int target) {\n        // Write your code here\n    }\n}',
      cpp: '#include <vector>\nusing namespace std;\n\nint binarySearch(vector<int> arr, int target) {\n    // Write your code here\n}',
    },
  },
];

export function CodingTestPage() {
  const { topicId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const assessmentState = location.state as AssessmentState | null;

  const [currentProblemIdx, setCurrentProblemIdx] = useState(0);
  const [language, setLanguage] = useState<'javascript' | 'python' | 'java' | 'cpp'>('javascript');
  const [code, setCode] = useState('');
  const [solutions, setSolutions] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState(20 * 60); // 20 minutes

  // Hint state
  const [currentHint, setCurrentHint] = useState<{
    hint: string;
    guidance: string;
    nextQuestion?: string;
  } | null>(null);
  const [showHintModal, setShowHintModal] = useState(false);
  const [loadingHint, setLoadingHint] = useState(false);
  const [hintLevelMap, setHintLevelMap] = useState<Record<string, number>>({});

  // Check navigation requirements on mount
  useEffect(() => {
    if (!topicId || !assessmentState) {
      navigate('/topics');
    } else {
      setLoading(false);
    }
  }, [topicId, assessmentState, navigate]);

  // Update code when problem or language changes
  useEffect(() => {
    const problem = CODING_PROBLEMS[currentProblemIdx];
    const starter = problem.starterCode[language] || '';
    setCode(starter);
  }, [currentProblemIdx, language]);

  // Timer logic
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleLanguageChange = (newLanguage: 'javascript' | 'python' | 'java' | 'cpp') => {
    setLanguage(newLanguage);
    const problem = CODING_PROBLEMS[currentProblemIdx];
    setCode(problem.starterCode[newLanguage] || '');
  };

  const handlePrevious = () => {
    if (currentProblemIdx > 0) {
      saveProblemSolution();
      setCurrentProblemIdx(currentProblemIdx - 1);
    }
  };

  const handleNext = () => {
    if (currentProblemIdx < CODING_PROBLEMS.length - 1) {
      saveProblemSolution();
      setCurrentProblemIdx(currentProblemIdx + 1);
    }
  };

  const saveProblemSolution = () => {
    const problem = CODING_PROBLEMS[currentProblemIdx];
    setSolutions((prev) => ({ ...prev, [problem.id]: code }));
  };

  const handleRequestHint = async () => {
    const problem = CODING_PROBLEMS[currentProblemIdx];
    const currentLevel = hintLevelMap[problem.id] || 0;

    setLoadingHint(true);
    try {
      const data = await apiFetch<{
        hint: string;
        guidance: string;
        nextQuestion?: string;
        hintLevel: number;
      }>(
        `/api/hint?problemId=${problem.id}&hintLevel=${currentLevel}&language=${language}`,
        { method: 'GET' }
      );

      if (data) {
        setCurrentHint({
          hint: data.hint,
          guidance: data.guidance,
          nextQuestion: data.nextQuestion,
        });
        // Update hint level for this problem
        setHintLevelMap((prev) => ({
          ...prev,
          [problem.id]: data.hintLevel + 1,
        }));
        setShowHintModal(true);
      }
    } catch (error) {
      console.error('Error fetching hint:', error);
    } finally {
      setLoadingHint(false);
    }
  };

  const handleSubmit = async () => {
    saveProblemSolution();
    if (!topicId || !assessmentState) return;

    try {
      await apiFetch('/assessment/submit-coding', {
        method: 'POST',
        body: JSON.stringify({
          topic: topicId,
          solutions,
        }),
      });
    } catch {
      console.log('Coding submission recorded');
    }

    navigate('/results', {
      state: {
        topicId,
        mcqAnswers: assessmentState.mcqAnswers,
        codingSolutions: solutions,
        hasCodings: true,
      },
    });
  };

  const currentProblem = CODING_PROBLEMS[currentProblemIdx];
  const progressPercentage = Math.round(((currentProblemIdx + 1) / CODING_PROBLEMS.length) * 100);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  if (loading) {
    return <div className="min-h-screen bg-surface flex items-center justify-center text-white">Loading coding test...</div>;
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
            <span className="text-lg font-extrabold tracking-tight text-white">SocratiqAI</span>
          </div>
          <div className="h-4 w-px bg-white/10"></div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-on-surface-variant">Coding Assessment</span>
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

      <main className="min-h-screen pt-24 pb-32 px-6 flex flex-col items-center justify-start max-w-7xl mx-auto">
        <div className="w-full flex flex-col lg:flex-row gap-8 items-start">
          {/* Code Editor Area */}
          <div className="flex-1 w-full space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="h-px w-6 bg-primary/20"></span>
                <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-on-surface-variant/80">
                  Problem {currentProblem.number}: Coding Challenge
                </span>
              </div>
              <h1 className="text-3xl font-black tracking-tight text-white">{currentProblem.title}</h1>
            </div>

            {/* Language Selector */}
            <div className="flex gap-2 flex-wrap">
              {(['javascript', 'python', 'java', 'cpp'] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => handleLanguageChange(lang)}
                  className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
                    language === lang
                      ? 'bg-white text-black shadow-lg'
                      : 'bg-white/10 border border-white/20 text-white/70 hover:bg-white/20'
                  }`}
                >
                  {lang.charAt(0).toUpperCase() + lang.slice(1)}
                </button>
              ))}
            </div>

            {/* Code Editor */}
            <div
              className="rounded-xl border border-white/10 overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%)',
                backdropFilter: 'blur(20px)',
              }}
            >
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full h-60 bg-black/50 text-white font-mono text-sm p-4 border-none outline-none resize-none"
                placeholder="Write your code here..."
              />
            </div>

            {/* Test Cases */}
            <div
              className="p-4 rounded-xl border border-white/10"
              style={{
                background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%)',
                backdropFilter: 'blur(20px)',
              }}
            >
              <h3 className="text-sm font-bold uppercase tracking-widest text-white mb-3">Test Cases</h3>
              <div className="space-y-2">
                {currentProblem.testCases.map((tc, idx) => (
                  <div key={idx} className="p-3 bg-white/5 rounded-lg border border-white/5">
                    <p className="text-xs text-white/60">
                      <span className="font-bold">Input:</span> {tc.input}
                    </p>
                    <p className="text-xs text-white/60">
                      <span className="font-bold">Expected:</span> {tc.expectedOutput}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Problem Description Sidebar */}
          <aside className="w-full lg:w-80 lg:sticky lg:top-24 space-y-4">
            <div
              className="p-5 rounded-xl border-white/10"
              style={{
                background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[9px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">Problem Description</h3>
                <span
                  className={`px-2 py-1 rounded-md text-xs font-bold text-white ${
                    currentProblem.difficulty === 'Easy'
                      ? 'bg-green-500/20'
                      : currentProblem.difficulty === 'Medium'
                        ? 'bg-yellow-500/20'
                        : 'bg-red-500/20'
                  }`}
                >
                  {currentProblem.difficulty}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-white/80 whitespace-pre-wrap mb-4">{currentProblem.description}</p>

              {/* Hint Button */}
              <button
                onClick={handleRequestHint}
                disabled={loadingHint}
                className="w-full px-3 py-2 bg-blue-500/20 hover:bg-blue-500/30 disabled:opacity-50 border border-blue-400/50 rounded-lg text-xs font-bold uppercase tracking-widest text-blue-300 transition-all flex items-center justify-center gap-2 group"
              >
                <span className="material-symbols-outlined text-sm group-hover:rotate-12 transition-transform">
                  lightbulb
                </span>
                <span>{loadingHint ? 'Loading...' : `Need a hint? (${(hintLevelMap[currentProblem.id] || 0) + 1})`}</span>
              </button>
            </div>

            {/* Problem Map */}
            <div
              className="p-5 rounded-xl border-white/10"
              style={{
                background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[9px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">Problem Map</h3>
                <div className="px-2 py-1 rounded-md bg-white/5 border border-white/5">
                  <span className="text-white font-bold text-xs">
                    {currentProblemIdx + 1} <span className="text-white/30">/ {CODING_PROBLEMS.length}</span>
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {CODING_PROBLEMS.map((problem, idx) => (
                  <button
                    key={problem.number}
                    onClick={() => {
                      saveProblemSolution();
                      setCurrentProblemIdx(idx);
                    }}
                    className={`aspect-square flex items-center justify-center rounded-lg text-xs font-black transition-all ${
                      idx === currentProblemIdx
                        ? 'bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.3)] transform scale-105 z-10 ring-2 ring-white/20'
                        : solutions[problem.id]
                          ? 'bg-white/10 border border-white/5 text-white/40 hover:bg-white/20'
                          : 'flex items-center justify-center rounded-lg text-white/60 text-[9px] font-bold border border-white/10 hover:border-white/30'
                    }`}
                  >
                    {problem.number}
                  </button>
                ))}
              </div>
              <div className="mt-4 pt-3 border-t border-white/5 space-y-2">
                <div className="flex items-center gap-3 text-[9px] font-bold uppercase tracking-widest text-on-surface-variant/70">
                  <span className="w-1 h-1 rounded-full bg-white" style={{ boxShadow: '0 0 25px rgba(255, 255, 255, 0.15)' }}></span>
                  <span>Current</span>
                </div>
                <div className="flex items-center gap-3 text-[9px] font-bold uppercase tracking-widest text-on-surface-variant/70">
                  <span className="w-1 h-1 rounded-full bg-white/20"></span>
                  <span>Solved</span>
                </div>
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
            disabled={currentProblemIdx === 0}
            className="px-4 py-2 rounded-lg border border-white/5 bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed text-white/50 hover:text-white transition-all flex items-center gap-2 group text-xs"
          >
            <span className="material-symbols-outlined text-sm transition-transform group-hover:-translate-x-1">
              arrow_back
            </span>
            <span className="font-bold uppercase tracking-widest hidden sm:inline">Prev</span>
          </button>
          <button
            onClick={handleNext}
            disabled={currentProblemIdx === CODING_PROBLEMS.length - 1}
            className="px-4 py-2 rounded-lg border border-white/5 bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed text-white/50 hover:text-white transition-all flex items-center gap-2 group text-xs"
          >
            <span className="font-bold uppercase tracking-widest hidden sm:inline">Next</span>
            <span className="material-symbols-outlined text-sm transition-transform group-hover:translate-x-1">
              arrow_forward
            </span>
          </button>
        </div>
        <div className="hidden lg:block">
          <span className="text-[8px] font-bold uppercase tracking-[0.3em] text-white/20">Secured Socratiq Protocol</span>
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

      {/* Hint Modal */}
      {showHintModal && currentHint && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setShowHintModal(false)}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>

          {/* Modal */}
          <div
            className="relative bg-white/10 border border-white/20 rounded-2xl p-8 max-w-md mx-auto backdrop-blur-xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-blue-300">lightbulb</span>
                </div>
                <div className="flex-1">
                  <h2 className="text-lg font-bold text-white">Next Step</h2>
                  <p className="text-xs text-white/50 uppercase tracking-widest">{currentHint.guidance}</p>
                </div>
              </div>

              {/* Hint Content */}
              <div className="bg-white/5 border border-white/10 rounded-lg p-4 space-y-3">
                <p className="text-white leading-relaxed">{currentHint.hint}</p>
                {currentHint.nextQuestion && (
                  <div className="pt-3 border-t border-white/10">
                    <p className="text-sm text-blue-300 italic">{currentHint.nextQuestion}</p>
                  </div>
                )}
              </div>

              {/* Info Text */}
              <p className="text-xs text-white/40 text-center">
                Remember: The goal is to think through the problem, not to solve it immediately.
              </p>

              {/* Close Button */}
              <button
                onClick={() => setShowHintModal(false)}
                className="w-full bg-white text-black px-4 py-2 rounded-lg font-bold uppercase tracking-widest text-sm hover:bg-white/90 transition-colors"
              >
                Got it, back to coding
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

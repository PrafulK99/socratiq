import { useLocation, Link, useNavigate } from 'react-router-dom';
import type { AssessmentTestDetail, McqSubmitResult, CodeSubmitResult } from '../../services/assessmentApi';

interface ResultState {
  test: AssessmentTestDetail;
  mcqResult?: McqSubmitResult | null;
  codeResult?: CodeSubmitResult | null;
}

export function AssessmentResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as ResultState | null;

  if (!state?.test) {
    return <div className="p-8">No assessment results to display.</div>;
  }

  const totalMcq = state.mcqResult?.maxScore || 0;
  const mcqScore = state.mcqResult?.score || 0;
  const codeScore = state.codeResult?.score || 0;

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <header>
          <h1 className="text-3xl font-bold">Assessment Results</h1>
          <p className="text-slate-600">{state.test.title}</p>
        </header>

        <div className="grid md:grid-cols-3 gap-4">
          <div className="rounded-2xl p-4 shadow bg-emerald-50 border border-emerald-200">
            <p className="text-sm text-emerald-600">MCQ Score</p>
            <p className="text-2xl font-bold text-emerald-700">{mcqScore}/{totalMcq}</p>
          </div>
          <div className="rounded-2xl p-4 shadow bg-indigo-50 border border-indigo-200">
            <p className="text-sm text-indigo-600">Coding Score</p>
            <p className="text-2xl font-bold text-indigo-700">{state.test.coding ? `${codeScore}%` : 'N/A'}</p>
          </div>
          <div className="rounded-2xl p-4 shadow bg-amber-50 border border-amber-200">
            <p className="text-sm text-amber-700">Total Marks</p>
            <p className="text-2xl font-bold text-amber-800">{state.test.totalMarks}</p>
          </div>
        </div>

        <div className="bg-slate-50 rounded-2xl p-4 shadow">
          <p className="text-sm text-slate-600">Want to try again with shuffled questions?</p>
          <div className="mt-3 flex gap-2">
            <button
              className="bg-black text-white px-4 py-2 rounded-lg"
              onClick={() => navigate(`/assessments/${state.test.id}?retake=1`)}
            >
              Retake Test
            </button>
            <Link className="bg-white border px-4 py-2 rounded-lg" to="/assessments">
              Back to Assessments
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

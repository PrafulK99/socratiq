import { useLocation, Link } from 'react-router-dom';

interface ResultState {
  score: number;
  maxScore: number;
  percentage: number;
}

export function ResultsPage() {
  const location = useLocation();
  const state = location.state as ResultState | null;

  if (!state) return <div className="p-8">No results to show.</div>;

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-xl mx-auto bg-slate-50 rounded-2xl p-6 shadow">
        <h1 className="text-2xl font-bold mb-2">Assessment Results</h1>
        <p className="text-lg">Score: {state.score}/{state.maxScore}</p>
        <p className="text-lg">Accuracy: {state.percentage}%</p>
        <Link className="inline-block mt-4 bg-black text-white px-4 py-2 rounded-lg" to="/student">
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}

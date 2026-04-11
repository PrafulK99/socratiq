import { useEffect, useRef, useState } from 'react';

type SortStep = {
  array: number[];
  highlights: { indices: number[]; type: 'compare' | 'merge' | 'sorted' | 'pivot' }[];
  message: string;
  phase: string;
  depth: number;
};

function buildMergeSortSteps(initial: number[]): SortStep[] {
  const steps: SortStep[] = [];
  const arr = [...initial];

  function merge(arr: number[], left: number, mid: number, right: number, depth: number) {
    const L = arr.slice(left, mid + 1);
    const R = arr.slice(mid + 1, right + 1);
    let i = 0;
    let j = 0;
    let k = left;

    steps.push({
      array: [...arr],
      highlights: [{ indices: Array.from({ length: right - left + 1 }, (_, x) => left + x), type: 'pivot' }],
      message: `Merging [${left}..${mid}] and [${mid + 1}..${right}]`,
      phase: 'merge',
      depth,
    });

    while (i < L.length && j < R.length) {
      steps.push({
        array: [...arr],
        highlights: [{ indices: [left + i, mid + 1 + j], type: 'compare' }],
        message: `Compare ${L[i]} vs ${R[j]} → pick ${Math.min(L[i], R[j])}`,
        phase: 'compare',
        depth,
      });
      if (L[i] <= R[j]) arr[k++] = L[i++];
      else arr[k++] = R[j++];
      steps.push({
        array: [...arr],
        highlights: [{ indices: Array.from({ length: k - left }, (_, x) => left + x), type: 'merge' }],
        message: `Placed ${arr[k - 1]} at index ${k - 1}`,
        phase: 'place',
        depth,
      });
    }
    while (i < L.length) {
      arr[k++] = L[i++];
    }
    while (j < R.length) {
      arr[k++] = R[j++];
    }
    steps.push({
      array: [...arr],
      highlights: [{ indices: Array.from({ length: right - left + 1 }, (_, x) => left + x), type: 'sorted' }],
      message: `Merged → [${arr.slice(left, right + 1).join(', ')}]`,
      phase: 'merged',
      depth,
    });
  }

  function mergeSort(arr: number[], left: number, right: number, depth: number) {
    if (left >= right) return;
    const mid = Math.floor((left + right) / 2);
    steps.push({
      array: [...arr],
      highlights: [{ indices: Array.from({ length: right - left + 1 }, (_, x) => left + x), type: 'pivot' }],
      message: `Split [${left}..${right}] → [${left}..${mid}] | [${mid + 1}..${right}]`,
      phase: 'split',
      depth,
    });
    mergeSort(arr, left, mid, depth + 1);
    mergeSort(arr, mid + 1, right, depth + 1);
    merge(arr, left, mid, right, depth);
  }

  mergeSort(arr, 0, arr.length - 1, 0);
  steps.push({
    array: [...arr],
    highlights: [{ indices: Array.from({ length: arr.length }, (_, i) => i), type: 'sorted' }],
    message: '✓ Array fully sorted!',
    phase: 'done',
    depth: 0,
  });

  return steps;
}

const INITIAL = [38, 27, 43, 3, 9, 82, 10];

export function MergeSortVisualizer() {
  const [steps] = useState(() => buildMergeSortSteps(INITIAL));
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const intRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (playing) {
      intRef.current = setInterval(() => {
        setStep((p) => {
          if (p >= steps.length - 1) {
            setPlaying(false);
            return p;
          }
          return p + 1;
        });
      }, 700);
    }
    return () => {
      if (intRef.current) clearInterval(intRef.current);
      intRef.current = null;
    };
  }, [playing, steps.length]);

  const cur = steps[step];

  function getBarStyle(i: number) {
    for (const h of cur.highlights) {
      if (h.indices.includes(i)) return h.type;
    }
    return 'neutral';
  }

  const maxVal = Math.max(...INITIAL);

  const phaseColors: Record<string, string> = {
    split: '#f59e0b',
    compare: '#60a5fa',
    place: '#c084fc',
    merge: '#c084fc',
    merged: '#34d399',
    done: '#4ade80',
    neutral: '#374151',
  };

  return (
    <div className="ms-root">
      <style>{`
        .ms-root { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace; background: #0c0c0f; border-radius: 16px; padding: 28px 24px; color: #e2e8f0; min-height: 340px; border: 1px solid #1f2937; }
        .ms-title { font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase; color: #f59e0b; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; }
        .ms-title::before { content: ''; width: 6px; height: 6px; background: #f59e0b; border-radius: 50%; }
        .ms-bars { display: flex; gap: 8px; align-items: flex-end; height: 130px; justify-content: center; margin-bottom: 16px; }
        .ms-bar-col { display: flex; flex-direction: column; align-items: center; gap: 5px; flex: 1; max-width: 64px; }
        .ms-bar { width: 100%; border-radius: 4px 4px 0 0; transition: all 0.35s cubic-bezier(0.34,1.56,0.64,1); }
        .ms-bar.neutral { background: #1f2937; }
        .ms-bar.compare { background: #1d4ed8; box-shadow: 0 0 12px #60a5fa60; }
        .ms-bar.merge { background: #7c3aed; box-shadow: 0 0 12px #c084fc60; }
        .ms-bar.pivot { background: #92400e; box-shadow: 0 0 8px #f59e0b40; }
        .ms-bar.sorted { background: #059669; box-shadow: 0 0 16px #34d39960; }
        .ms-bval { font-size: 12px; font-weight: 700; transition: color 0.3s; }
        .ms-bval.neutral { color: #374151; }
        .ms-bval.compare { color: #60a5fa; }
        .ms-bval.merge { color: #c084fc; }
        .ms-bval.pivot { color: #f59e0b; }
        .ms-bval.sorted { color: #4ade80; }
        .ms-message { text-align: center; font-size: 12px; color: #6b7280; min-height: 20px; margin-bottom: 20px; }
        .ms-legend { display: flex; gap: 12px; justify-content: center; margin-bottom: 16px; flex-wrap: wrap; }
        .ms-leg { font-size: 10px; display: flex; align-items: center; gap: 5px; color: #475569; }
        .ms-leg-dot { width: 8px; height: 8px; border-radius: 2px; }
        .ms-controls { display: flex; gap: 8px; justify-content: center; align-items: center; }
        .ms-btn { padding: 7px 18px; border-radius: 8px; border: 1px solid #1f2937; background: #111; color: #6b7280; font-family: inherit; font-size: 11px; cursor: pointer; transition: all 0.2s; text-transform: uppercase; letter-spacing: 0.08em; }
        .ms-btn:hover:not(:disabled) { border-color: #f59e0b60; color: #f59e0b; }
        .ms-btn.primary { background: #451a03; border-color: #f59e0b; color: #f59e0b; }
        .ms-btn:disabled { opacity: 0.3; cursor: not-allowed; }
        .ms-sc { font-size: 10px; color: #374151; letter-spacing: 0.08em; }
        .ms-footer { display: flex; gap: 12px; justify-content: center; margin-top: 20px; padding-top: 16px; border-top: 1px solid #1f2937; flex-wrap: wrap; }
        .ms-chip { font-size: 10px; padding: 3px 10px; border-radius: 20px; background: #111; border: 1px solid #1f2937; color: #475569; }
        .ms-chip span { color: #f59e0b; }
        .ms-progress-bar { height: 2px; background: #1f2937; border-radius: 1px; margin-bottom: 20px; }
        .ms-progress-fill { height: 100%; background: #f59e0b; border-radius: 1px; transition: width 0.3s; }
      `}</style>

      <div className="ms-title">Merge Sort</div>

      <div className="ms-progress-bar">
        <div className="ms-progress-fill" style={{ width: `${(step / (steps.length - 1)) * 100}%` }} />
      </div>

      <div className="ms-legend">
        {[
          ['#92400e', 'split'],
          ['#1d4ed8', 'compare'],
          ['#7c3aed', 'merge'],
          ['#059669', 'merged'],
        ].map(([c, l]) => (
          <div key={l} className="ms-leg">
            <div className="ms-leg-dot" style={{ background: c }} />
            {l}
          </div>
        ))}
      </div>

      <div className="ms-bars">
        {cur.array.map((val, i) => {
          const bs = getBarStyle(i);
          const h = 20 + (val / maxVal) * 80;
          return (
            <div key={i} className="ms-bar-col">
              <div className={`ms-bval ${bs}`}>{val}</div>
              <div className={`ms-bar ${bs}`} style={{ height: `${h}%` }} />
            </div>
          );
        })}
      </div>

      <div className="ms-message" style={{ color: phaseColors[cur.phase] || '#6b7280' }}>
        {cur.message}
      </div>

      <div className="ms-controls">
        <button className="ms-btn" disabled={step === 0} onClick={() => { setPlaying(false); setStep(0); }} type="button">
          ↺
        </button>
        <button className="ms-btn" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))} type="button">
          ‹ Prev
        </button>
        <button className="ms-btn primary" onClick={() => setPlaying((p) => !p)} type="button">
          {playing ? 'Pause' : 'Play'}
        </button>
        <button
          className="ms-btn"
          disabled={step >= steps.length - 1}
          onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))}
          type="button"
        >
          Next ›
        </button>
        <span className="ms-sc">
          {step + 1}/{steps.length}
        </span>
      </div>

      <div className="ms-footer">
        <span className="ms-chip">
          Time <span>O(n log n)</span>
        </span>
        <span className="ms-chip">
          Space <span>O(n)</span>
        </span>
        <span className="ms-chip">
          Stable <span>Yes</span>
        </span>
      </div>
    </div>
  );
}


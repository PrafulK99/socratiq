import { useEffect, useRef, useState } from 'react';

const ARRAY = [2, 1, 5, 1, 3, 2, 6, 4, 1, 3];

type Step = {
  left: number;
  right: number;
  windowSum: number;
  maxSum: number;
  maxStart: number;
  message: string;
  isMax: boolean;
};

function buildSteps(arr: number[], k: number): Step[] {
  const steps: Step[] = [];
  let windowSum = 0;
  let maxSum = -Infinity;
  let maxStart = 0;

  for (let i = 0; i < k; i++) windowSum += arr[i];
  maxSum = windowSum;
  steps.push({
    left: 0,
    right: k - 1,
    windowSum,
    maxSum,
    maxStart: 0,
    message: `Initial window [0..${k - 1}] = ${windowSum}`,
    isMax: true,
  });

  for (let i = k; i < arr.length; i++) {
    windowSum += arr[i] - arr[i - k];
    const left = i - k + 1;
    const isMax = windowSum > maxSum;
    if (isMax) {
      maxSum = windowSum;
      maxStart = left;
    }
    steps.push({
      left,
      right: i,
      windowSum,
      maxSum,
      maxStart,
      message: isMax
        ? `New max! Window [${left}..${i}] = ${windowSum}`
        : `Window [${left}..${i}] = ${windowSum}, max still ${maxSum}`,
      isMax,
    });
  }
  return steps;
}

export function SlidingWindowVisualizer() {
  const KS = [2, 3, 4];
  const [k, setK] = useState(3);
  const [steps, setSteps] = useState(() => buildSteps(ARRAY, 3));
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const intRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setSteps(buildSteps(ARRAY, k));
    setStep(0);
    setPlaying(false);
  }, [k]);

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
      }, 800);
    }
    return () => {
      if (intRef.current) clearInterval(intRef.current);
      intRef.current = null;
    };
  }, [playing, steps.length]);

  const cur = steps[step] || steps[0];

  function getCellStyle(i: number) {
    const inWindow = i >= cur.left && i <= cur.right;
    const inMaxWindow = i >= cur.maxStart && i <= cur.maxStart + k - 1;
    if (inWindow && cur.isMax) return 'max-window';
    if (inWindow) return 'window';
    if (inMaxWindow) return 'max-prev';
    return 'neutral';
  }

  return (
    <div className="sw-root">
      <style>{`
        .sw-root {
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
          background: #0f0a1e;
          border-radius: 16px;
          padding: 28px 24px;
          color: #e2e8f0;
          min-height: 340px;
          border: 1px solid #1e1635;
        }
        .sw-title { font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase; color: #a78bfa; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; }
        .sw-title::before { content: ''; width: 6px; height: 6px; background: #a78bfa; border-radius: 50%; }
        .sw-k-row { display: flex; gap: 8px; margin-bottom: 24px; align-items: center; flex-wrap: wrap; }
        .sw-k-label { font-size: 11px; color: #475569; text-transform: uppercase; letter-spacing: 0.1em; }
        .sw-kbtn { padding: 4px 14px; border-radius: 6px; border: 1px solid #1e1635; background: #160d2b; color: #6b7280; font-family: inherit; font-size: 12px; cursor: pointer; transition: all 0.2s; }
        .sw-kbtn.active { background: #2d1a5e; border-color: #a78bfa; color: #a78bfa; }
        .sw-kbtn:hover { border-color: #a78bfa80; color: #a78bfa; }
        .sw-bars { display: flex; gap: 6px; align-items: flex-end; height: 120px; justify-content: center; margin-bottom: 12px; }
        .sw-bar-col { display: flex; flex-direction: column; align-items: center; gap: 4px; flex: 1; max-width: 52px; }
        .sw-bar { width: 100%; border-radius: 4px 4px 0 0; transition: all 0.35s cubic-bezier(0.34,1.56,0.64,1); }
        .sw-bar.neutral { background: #1e1635; }
        .sw-bar.window { background: #4c3a8a; box-shadow: 0 0 8px #a78bfa40; }
        .sw-bar.max-window { background: #a78bfa; box-shadow: 0 0 16px #a78bfa80; }
        .sw-bar.max-prev { background: #2d1a5e; border: 1px solid #a78bfa40; }
        .sw-val { font-size: 11px; font-weight: 700; transition: color 0.3s; }
        .sw-val.neutral { color: #2d1a5e; }
        .sw-val.window { color: #a78bfa; }
        .sw-val.max-window { color: #fff; }
        .sw-val.max-prev { color: #7c3aed80; }
        .sw-val-idx { font-size: 9px; color: #2d1a5e; }
        .sw-bracket { display: flex; gap: 6px; justify-content: center; margin-bottom: 6px; }
        .sw-bracket-slot { flex: 1; max-width: 52px; height: 4px; border-radius: 2px; transition: all 0.3s; }
        .sw-stats { display: flex; gap: 12px; justify-content: center; margin: 16px 0; flex-wrap: wrap; }
        .sw-stat { padding: 10px 20px; border-radius: 10px; border: 1px solid; text-align: center; transition: all 0.3s; min-width: 140px; }
        .sw-stat-label { font-size: 9px; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 4px; }
        .sw-stat-val { font-size: 20px; font-weight: 700; }
        .sw-message { text-align: center; font-size: 12px; color: #6b7280; min-height: 20px; margin-bottom: 18px; transition: color 0.3s; }
        .sw-controls { display: flex; gap: 8px; justify-content: center; align-items: center; }
        .sw-btn { padding: 7px 18px; border-radius: 8px; border: 1px solid #1e1635; background: #160d2b; color: #6b7280; font-family: inherit; font-size: 11px; cursor: pointer; transition: all 0.2s; text-transform: uppercase; letter-spacing: 0.08em; }
        .sw-btn:hover:not(:disabled) { border-color: #a78bfa60; color: #a78bfa; }
        .sw-btn.primary { background: #2d1a5e; border-color: #a78bfa; color: #a78bfa; }
        .sw-btn:disabled { opacity: 0.3; cursor: not-allowed; }
        .sw-sc { font-size: 10px; color: #2d1a5e; letter-spacing: 0.08em; }
        .sw-footer { display: flex; gap: 12px; justify-content: center; margin-top: 20px; padding-top: 16px; border-top: 1px solid #1e1635; flex-wrap: wrap; }
        .sw-chip { font-size: 10px; padding: 3px 10px; border-radius: 20px; background: #160d2b; border: 1px solid #1e1635; color: #475569; }
        .sw-chip span { color: #a78bfa; }
      `}</style>

      <div className="sw-title">Sliding Window</div>

      <div className="sw-k-row">
        <span className="sw-k-label">Window size k →</span>
        {KS.map((n) => (
          <button
            key={n}
            className={`sw-kbtn ${n === k ? 'active' : ''}`}
            onClick={() => setK(n)}
            type="button"
          >
            k = {n}
          </button>
        ))}
      </div>

      <div className="sw-bracket">
        {ARRAY.map((_, i) => {
          const inWin = i >= cur.left && i <= cur.right;
          return (
            <div
              key={i}
              className="sw-bracket-slot"
              style={{ background: inWin ? (cur.isMax ? '#a78bfa' : '#4c3a8a') : 'transparent' }}
            />
          );
        })}
      </div>

      <div className="sw-bars">
        {ARRAY.map((val, i) => {
          const cs = getCellStyle(i);
          const h = 20 + (val / 6) * 80;
          return (
            <div key={i} className="sw-bar-col">
              <div className={`sw-val ${cs}`}>{val}</div>
              <div className={`sw-bar ${cs}`} style={{ height: `${h}%` }} />
              <div className="sw-val-idx">{i}</div>
            </div>
          );
        })}
      </div>

      <div className="sw-stats">
        <div className="sw-stat" style={{ borderColor: '#4c3a8a', background: '#2d1a5e20' }}>
          <div className="sw-stat-label" style={{ color: '#7c3aed' }}>
            Current
          </div>
          <div className="sw-stat-val" style={{ color: '#a78bfa' }}>
            {cur.windowSum}
          </div>
        </div>
        <div
          className="sw-stat"
          style={{
            borderColor: cur.isMax ? '#a78bfa' : '#4c3a8a',
            background: cur.isMax ? '#2d1a5e40' : '#160d2b',
          }}
        >
          <div className="sw-stat-label" style={{ color: '#a78bfa' }}>
            Max Sum
          </div>
          <div className="sw-stat-val" style={{ color: cur.isMax ? '#fff' : '#a78bfa' }}>
            {cur.maxSum}
          </div>
        </div>
      </div>

      <div className="sw-message" style={{ color: cur.isMax ? '#a78bfa' : '#6b7280' }}>
        {cur.message}
      </div>

      <div className="sw-controls">
        <button className="sw-btn" disabled={step === 0} onClick={() => { setPlaying(false); setStep(0); }} type="button">
          ↺
        </button>
        <button className="sw-btn" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))} type="button">
          ‹ Prev
        </button>
        <button className="sw-btn primary" onClick={() => setPlaying((p) => !p)} type="button">
          {playing ? 'Pause' : 'Play'}
        </button>
        <button
          className="sw-btn"
          disabled={step >= steps.length - 1}
          onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))}
          type="button"
        >
          Next ›
        </button>
        <span className="sw-sc">
          {step + 1}/{steps.length}
        </span>
      </div>

      <div className="sw-footer">
        <span className="sw-chip">
          Time <span>O(n)</span>
        </span>
        <span className="sw-chip">
          Space <span>O(1)</span>
        </span>
        <span className="sw-chip">
          Goal <span>Max subarray of size k</span>
        </span>
      </div>
    </div>
  );
}


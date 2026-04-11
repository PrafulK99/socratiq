import { useEffect, useRef, useState } from 'react';

const ARRAY = [1, 3, 5, 7, 9, 11, 15, 18, 22, 26];

type Step = {
  left: number;
  right: number;
  sum: number;
  status: 'searching' | 'found' | 'low' | 'high';
  message: string;
};

function buildSteps(arr: number[], target: number): Step[] {
  const steps: Step[] = [];
  let left = 0;
  let right = arr.length - 1;
  while (left < right) {
    const sum = arr[left] + arr[right];
    if (sum === target) {
      steps.push({
        left,
        right,
        sum,
        status: 'found',
        message: `✓ Found! ${arr[left]} + ${arr[right]} = ${target}`,
      });
      break;
    } else if (sum < target) {
      steps.push({
        left,
        right,
        sum,
        status: 'low',
        message: `${arr[left]} + ${arr[right]} = ${sum} < ${target} → move left →`,
      });
      left++;
    } else {
      steps.push({
        left,
        right,
        sum,
        status: 'high',
        message: `${arr[left]} + ${arr[right]} = ${sum} > ${target} → ← move right`,
      });
      right--;
    }
  }
  if (!steps.length || steps[steps.length - 1].status !== 'found') {
    steps.push({
      left,
      right,
      sum: arr[left] + arr[right],
      status: 'searching',
      message: `No pair sums to ${target}`,
    });
  }
  return steps;
}

export function TwoPointersVisualizer() {
  const TARGETS = [20, 26, 33, 40, 48];
  const [target, setTarget] = useState(26);
  const [steps, setSteps] = useState(() => buildSteps(ARRAY, 26));
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const intRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setSteps(buildSteps(ARRAY, target));
    setStep(0);
    setPlaying(false);
  }, [target]);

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
      }, 900);
    }
    return () => {
      if (intRef.current) clearInterval(intRef.current);
      intRef.current = null;
    };
  }, [playing, steps.length]);

  const cur = steps[step] || steps[0];

  const statusColor: Record<Step['status'], string> = {
    found: '#4ade80',
    low: '#60a5fa',
    high: '#f87171',
    searching: '#f59e0b',
  };
  const accent = statusColor[cur.status];

  return (
    <div className="tp-root">
      <style>{`
        .tp-root {
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
          background: #0d1117;
          border-radius: 16px;
          padding: 28px 24px;
          color: #e2e8f0;
          min-height: 340px;
          border: 1px solid #21262d;
        }
        .tp-title { font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase; color: #60a5fa; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; }
        .tp-title::before { content: ''; width: 6px; height: 6px; background: #60a5fa; border-radius: 50%; }
        .tp-targets { display: flex; gap: 8px; margin-bottom: 24px; align-items: center; flex-wrap: wrap; }
        .tp-target-label { font-size: 11px; color: #475569; text-transform: uppercase; letter-spacing: 0.1em; }
        .tp-tbtn { padding: 4px 12px; border-radius: 6px; border: 1px solid #21262d; background: #161b22; color: #8b949e; font-family: inherit; font-size: 12px; cursor: pointer; transition: all 0.2s; }
        .tp-tbtn.active { background: #1d3a5f; border-color: #60a5fa; color: #60a5fa; }
        .tp-tbtn:hover { border-color: #60a5fa80; color: #60a5fa; }
        .tp-array-wrap { position: relative; margin-bottom: 36px; }
        .tp-array { display: flex; gap: 8px; justify-content: center; }
        .tp-cell {
          width: 48px; height: 48px; border-radius: 10px; border: 1.5px solid #21262d;
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          font-size: 14px; font-weight: 700; transition: all 0.35s cubic-bezier(0.34,1.56,0.64,1);
          position: relative; flex-shrink: 0;
        }
        .tp-cell.neutral { background: #161b22; color: #30363d; border-color: #21262d; }
        .tp-cell.active-l { background: #1d3a5f; border-color: #60a5fa; color: #60a5fa; box-shadow: 0 0 12px #60a5fa40; }
        .tp-cell.active-r { background: #3d1a1a; border-color: #f87171; color: #f87171; box-shadow: 0 0 12px #f8717140; }
        .tp-cell.found { background: #1a3d1a; border-color: #4ade80; color: #4ade80; box-shadow: 0 0 20px #4ade8060; animation: tp-pop 0.4s ease; }
        @keyframes tp-pop { 0% { transform: scale(1.3); } 100% { transform: scale(1); } }
        .tp-cell-idx { font-size: 9px; color: #30363d; font-weight: 400; }
        .tp-pointer { display: flex; gap: 8px; justify-content: center; margin-bottom: 10px; }
        .tp-ptr-slot { width: 48px; display: flex; flex-direction: column; align-items: center; gap: 2px; flex-shrink: 0; }
        .tp-ptr-label { font-size: 9px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; }
        .tp-ptr-arrow { font-size: 14px; line-height: 1; }
        .tp-sum-display { text-align: center; margin-bottom: 18px; font-size: 13px; }
        .tp-sum-box {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 8px 20px; border-radius: 10px;
          border: 1px solid; transition: all 0.3s;
          font-size: 13px; font-weight: 700;
        }
        .tp-message { text-align: center; font-size: 12px; color: #8b949e; min-height: 20px; margin-bottom: 20px; transition: color 0.3s; }
        .tp-controls { display: flex; gap: 8px; justify-content: center; align-items: center; }
        .tp-btn { padding: 7px 18px; border-radius: 8px; border: 1px solid #21262d; background: #161b22; color: #8b949e; font-family: inherit; font-size: 11px; cursor: pointer; transition: all 0.2s; text-transform: uppercase; letter-spacing: 0.08em; }
        .tp-btn:hover:not(:disabled) { border-color: #60a5fa60; color: #60a5fa; }
        .tp-btn.primary { background: #1d3a5f; border-color: #60a5fa; color: #60a5fa; }
        .tp-btn:disabled { opacity: 0.3; cursor: not-allowed; }
        .tp-step { font-size: 10px; color: #30363d; letter-spacing: 0.08em; }
        .tp-footer { display: flex; gap: 12px; justify-content: center; margin-top: 20px; padding-top: 16px; border-top: 1px solid #21262d; }
        .tp-chip { font-size: 10px; padding: 3px 10px; border-radius: 20px; background: #161b22; border: 1px solid #21262d; color: #475569; }
        .tp-chip span { color: #60a5fa; }
      `}</style>

      <div className="tp-title">Two Pointers</div>

      <div className="tp-targets">
        <span className="tp-target-label">Target →</span>
        {TARGETS.map((t) => (
          <button
            key={t}
            className={`tp-tbtn ${t === target ? 'active' : ''}`}
            onClick={() => setTarget(t)}
            type="button"
          >
            {t}
          </button>
        ))}
      </div>

      <div className="tp-pointer">
        {ARRAY.map((_, i) => (
          <div key={i} className="tp-ptr-slot">
            {i === cur.left && i !== cur.right && (
              <>
                <span className="tp-ptr-label" style={{ color: '#60a5fa' }}>
                  L
                </span>
                <span className="tp-ptr-arrow" style={{ color: '#60a5fa' }}>
                  ↓
                </span>
              </>
            )}
            {i === cur.right && i !== cur.left && (
              <>
                <span className="tp-ptr-label" style={{ color: '#f87171' }}>
                  R
                </span>
                <span className="tp-ptr-arrow" style={{ color: '#f87171' }}>
                  ↓
                </span>
              </>
            )}
            {i === cur.left && i === cur.right && (
              <>
                <span className="tp-ptr-label" style={{ color: '#4ade80' }}>
                  L=R
                </span>
                <span className="tp-ptr-arrow" style={{ color: '#4ade80' }}>
                  ↓
                </span>
              </>
            )}
          </div>
        ))}
      </div>

      <div className="tp-array-wrap">
        <div className="tp-array">
          {ARRAY.map((val, i) => {
            let cls = 'neutral';
            if (cur.status === 'found' && (i === cur.left || i === cur.right)) cls = 'found';
            else if (i === cur.left) cls = 'active-l';
            else if (i === cur.right) cls = 'active-r';
            return (
              <div key={i} className={`tp-cell ${cls}`}>
                {val}
                <span className="tp-cell-idx">{i}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="tp-sum-display">
        {cur.left < ARRAY.length && cur.right >= 0 && (
          <div
            className="tp-sum-box"
            style={{ borderColor: `${accent}60`, color: accent, background: `${accent}10` }}
          >
            <span style={{ color: '#60a5fa' }}>{ARRAY[cur.left]}</span>
            <span style={{ color: '#475569' }}>+</span>
            <span style={{ color: '#f87171' }}>{ARRAY[cur.right]}</span>
            <span style={{ color: '#475569' }}>=</span>
            <span>{cur.sum}</span>
          </div>
        )}
      </div>

      <div className="tp-message" style={{ color: accent }}>
        {cur.message}
      </div>

      <div className="tp-controls">
        <button className="tp-btn" disabled={step === 0} onClick={() => { setPlaying(false); setStep(0); }} type="button">
          ↺
        </button>
        <button className="tp-btn" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))} type="button">
          ‹ Prev
        </button>
        <button className="tp-btn primary" onClick={() => setPlaying((p) => !p)} type="button">
          {playing ? 'Pause' : 'Play'}
        </button>
        <button
          className="tp-btn"
          disabled={step >= steps.length - 1}
          onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))}
          type="button"
        >
          Next ›
        </button>
        <span className="tp-step">
          {step + 1}/{steps.length}
        </span>
      </div>

      <div className="tp-footer">
        <span className="tp-chip">
          Time <span>O(n)</span>
        </span>
        <span className="tp-chip">
          Space <span>O(1)</span>
        </span>
        <span className="tp-chip">
          Pattern <span>Sorted Array</span>
        </span>
      </div>
    </div>
  );
}


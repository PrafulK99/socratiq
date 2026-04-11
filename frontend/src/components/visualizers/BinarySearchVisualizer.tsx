import { useEffect, useRef, useState } from 'react';

const ARRAY = [2, 5, 8, 12, 16, 23, 38, 45, 56, 72, 91];

type StepState = {
  low: number;
  high: number;
  mid: number;
  found: boolean;
  eliminated: number[];
  message: string;
};

function buildSteps(arr: number[], target: number): StepState[] {
  const steps: StepState[] = [];
  let low = 0;
  let high = arr.length - 1;
  const eliminated: number[] = [];

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    steps.push({
      low,
      high,
      mid,
      found: arr[mid] === target,
      eliminated: [...eliminated],
      message:
        arr[mid] === target
          ? `Found ${target} at index ${mid}!`
          : arr[mid] < target
            ? `${arr[mid]} < ${target} → search right half`
            : `${arr[mid]} > ${target} → search left half`,
    });
    if (arr[mid] === target) break;
    if (arr[mid] < target) {
      for (let i = low; i <= mid; i++) eliminated.push(i);
      low = mid + 1;
    } else {
      for (let i = mid; i <= high; i++) eliminated.push(i);
      high = mid - 1;
    }
  }

  if (steps.length && !steps[steps.length - 1].found) {
    steps.push({
      low,
      high,
      mid: -1,
      found: false,
      eliminated: [...eliminated],
      message: `${target} not found in array`,
    });
  }
  return steps;
}

export function BinarySearchVisualizer() {
  const [target, setTarget] = useState(38);
  const [steps, setSteps] = useState(() => buildSteps(ARRAY, 38));
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const s = buildSteps(ARRAY, target);
    setSteps(s);
    setStep(0);
    setPlaying(false);
  }, [target]);

  useEffect(() => {
    if (playing) {
      intervalRef.current = setInterval(() => {
        setStep((prev) => {
          if (prev >= steps.length - 1) {
            setPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 900);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = null;
    };
  }, [playing, steps.length]);

  const cur = steps[step] || steps[0];

  function getBarStyle(i: number) {
    if (cur.found && i === cur.mid) return 'found';
    if (i === cur.mid) return 'mid';
    if (cur.eliminated.includes(i)) return 'elim';
    if (i >= cur.low && i <= cur.high) return 'active';
    return 'inactive';
  }

  const targets = [2, 16, 38, 56, 72, 91, 99];

  return (
    <div className="bs-root">
      <style>{`
        .bs-root {
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
          background: #0a0e1a;
          border-radius: 16px;
          padding: 28px 24px;
          color: #e2e8f0;
          min-height: 340px;
          user-select: none;
          border: 1px solid #1e293b;
        }
        .bs-title {
          font-size: 11px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #4ade80;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .bs-title::before {
          content: '';
          width: 6px; height: 6px;
          background: #4ade80;
          border-radius: 50%;
          display: inline-block;
        }
        .bs-target-row {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 24px;
          flex-wrap: wrap;
        }
        .bs-target-label {
          font-size: 11px;
          color: #64748b;
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }
        .bs-target-btn {
          padding: 4px 12px;
          border-radius: 6px;
          border: 1px solid #1e293b;
          background: #111827;
          color: #94a3b8;
          font-family: inherit;
          font-size: 12px;
          cursor: pointer;
          transition: all 0.2s;
        }
        .bs-target-btn.active {
          background: #4ade8020;
          border-color: #4ade80;
          color: #4ade80;
        }
        .bs-target-btn:hover { border-color: #4ade8060; color: #4ade80; }
        .bs-bars {
          display: flex;
          align-items: flex-end;
          gap: 6px;
          margin-bottom: 20px;
          height: 120px;
          justify-content: center;
        }
        .bs-bar-wrap {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 5px;
          flex: 1;
          max-width: 60px;
        }
        .bs-bar {
          width: 100%;
          border-radius: 4px 4px 0 0;
          transition: all 0.4s cubic-bezier(0.34,1.56,0.64,1);
          position: relative;
        }
        .bs-bar.inactive { background: #1e293b; opacity: 0.4; }
        .bs-bar.elim { background: #1e293b; opacity: 0.2; }
        .bs-bar.active { background: #334155; }
        .bs-bar.mid { background: #f59e0b; box-shadow: 0 0 12px #f59e0b80; }
        .bs-bar.found { background: #4ade80; box-shadow: 0 0 20px #4ade8080; animation: bs-pop 0.4s ease; }
        @keyframes bs-pop {
          0% { transform: scaleY(1.3); }
          100% { transform: scaleY(1); }
        }
        .bs-val {
          font-size: 10px;
          text-align: center;
          transition: color 0.3s;
        }
        .bs-val.inactive, .bs-val.elim { color: #334155; }
        .bs-val.active { color: #64748b; }
        .bs-val.mid { color: #f59e0b; font-weight: 700; }
        .bs-val.found { color: #4ade80; font-weight: 700; }
        .bs-idx { font-size: 9px; color: #334155; }
        .bs-label-wrap {
          flex: 1;
          max-width: 60px;
          display: flex;
          justify-content: center;
        }
        .bs-label {
          font-size: 9px;
          letter-spacing: 0.05em;
          padding: 2px 4px;
          border-radius: 3px;
          text-transform: uppercase;
          font-weight: 700;
        }
        .bs-label.low { background: #1e3a5f; color: #60a5fa; }
        .bs-label.mid { background: #3d2b00; color: #f59e0b; }
        .bs-label.high { background: #1a2e1a; color: #4ade80; }
        .bs-message {
          text-align: center;
          font-size: 12px;
          color: #94a3b8;
          min-height: 20px;
          margin-bottom: 20px;
          transition: all 0.3s;
          letter-spacing: 0.02em;
        }
        .bs-message.found { color: #4ade80; }
        .bs-controls {
          display: flex;
          gap: 8px;
          justify-content: center;
          align-items: center;
        }
        .bs-btn {
          padding: 7px 18px;
          border-radius: 8px;
          border: 1px solid #1e293b;
          background: #111827;
          color: #94a3b8;
          font-family: inherit;
          font-size: 11px;
          letter-spacing: 0.08em;
          cursor: pointer;
          transition: all 0.2s;
          text-transform: uppercase;
        }
        .bs-btn:hover:not(:disabled) { border-color: #4ade8060; color: #4ade80; }
        .bs-btn.primary { background: #4ade8015; border-color: #4ade80; color: #4ade80; }
        .bs-btn:disabled { opacity: 0.3; cursor: not-allowed; }
        .bs-step-counter {
          font-size: 10px;
          color: #475569;
          letter-spacing: 0.1em;
        }
        .bs-complexity {
          display: flex;
          gap: 16px;
          margin-top: 20px;
          padding-top: 16px;
          border-top: 1px solid #1e293b;
          justify-content: center;
        }
        .bs-chip {
          font-size: 10px;
          padding: 3px 10px;
          border-radius: 20px;
          background: #111827;
          border: 1px solid #1e293b;
          color: #475569;
          letter-spacing: 0.05em;
        }
        .bs-chip span { color: #4ade80; }
      `}</style>

      <div className="bs-title">Binary Search</div>

      <div className="bs-target-row">
        <span className="bs-target-label">Target →</span>
        {targets.map((t) => (
          <button
            key={t}
            className={`bs-target-btn ${t === target ? 'active' : ''}`}
            onClick={() => setTarget(t)}
            type="button"
          >
            {t}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginBottom: 6 }}>
        {ARRAY.map((_, i) => (
          <div key={i} className="bs-label-wrap">
            {i === cur.low && i !== cur.mid && <span className="bs-label low">L</span>}
            {i === cur.high && i !== cur.mid && <span className="bs-label high">H</span>}
            {i === cur.mid && !cur.found && <span className="bs-label mid">M</span>}
            {i === cur.mid && cur.found && (
              <span className="bs-label mid" style={{ background: '#1a3d1a', color: '#4ade80' }}>
                ✓
              </span>
            )}
            {(i !== cur.low || i === cur.mid) && (i !== cur.high || i === cur.mid) && i !== cur.mid && (
              <span style={{ width: 10, display: 'inline-block' }} />
            )}
          </div>
        ))}
      </div>

      <div className="bs-bars">
        {ARRAY.map((val, i) => {
          const style = getBarStyle(i);
          const heightPct = 30 + (val / 91) * 70;
          return (
            <div key={i} className="bs-bar-wrap">
              <div className={`bs-val ${style}`}>{val}</div>
              <div className={`bs-bar ${style}`} style={{ height: `${heightPct}%` }} />
              <div className="bs-idx">{i}</div>
            </div>
          );
        })}
      </div>

      <div className={`bs-message ${cur.found ? 'found' : ''}`}>{cur.message}</div>

      <div className="bs-controls">
        <button className="bs-btn" disabled={step === 0} onClick={() => { setPlaying(false); setStep(0); }} type="button">
          ↺
        </button>
        <button className="bs-btn" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))} type="button">
          ‹ Prev
        </button>
        <button className="bs-btn primary" onClick={() => setPlaying((p) => !p)} type="button">
          {playing ? 'Pause' : 'Play'}
        </button>
        <button
          className="bs-btn"
          disabled={step >= steps.length - 1}
          onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))}
          type="button"
        >
          Next ›
        </button>
        <span className="bs-step-counter">
          {step + 1}/{steps.length}
        </span>
      </div>

      <div className="bs-complexity">
        <span className="bs-chip">
          Time <span>O(log n)</span>
        </span>
        <span className="bs-chip">
          Space <span>O(1)</span>
        </span>
        <span className="bs-chip">
          Array size <span>{ARRAY.length}</span>
        </span>
      </div>
    </div>
  );
}


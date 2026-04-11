import { useState } from "react";

type ProblemType = "find-percent" | "find-value" | "percent-change" | "reverse";

const PROBLEMS: Record<ProblemType, {
  label: string;
  description: string;
  inputs: { id: string; label: string; default: number }[];
  solve: (vals: number[]) => { steps: { text: string; formula: string; highlight?: boolean }[]; answer: string };
}> = {
  "find-percent": {
    label: "Find X% of Y",
    description: "What is X% of Y?",
    inputs: [{ id: "x", label: "Percentage (X%)", default: 25 }, { id: "y", label: "Whole value (Y)", default: 200 }],
    solve: ([x, y]) => ({
      steps: [
        { text: "Convert percentage to decimal", formula: `${x}% = ${x}/100 = ${(x/100).toFixed(2)}` },
        { text: "Multiply by the whole value", formula: `${(x/100).toFixed(2)} × ${y} = ${(x/100)*y}`, highlight: true },
      ],
      answer: `${x}% of ${y} = ${(x / 100) * y}`,
    }),
  },
  "find-value": {
    label: "What % is X of Y?",
    description: "X is what percent of Y?",
    inputs: [{ id: "x", label: "Part (X)", default: 45 }, { id: "y", label: "Whole (Y)", default: 180 }],
    solve: ([x, y]) => ({
      steps: [
        { text: "Divide part by whole", formula: `${x} ÷ ${y} = ${(x/y).toFixed(4)}` },
        { text: "Multiply by 100", formula: `${(x/y).toFixed(4)} × 100 = ${((x/y)*100).toFixed(2)}%`, highlight: true },
      ],
      answer: `${x} is ${((x / y) * 100).toFixed(2)}% of ${y}`,
    }),
  },
  "percent-change": {
    label: "% Change",
    description: "% increase or decrease from old to new",
    inputs: [{ id: "old", label: "Old value", default: 80 }, { id: "new", label: "New value", default: 100 }],
    solve: ([old_, new_]) => {
      const diff = new_ - old_;
      const pct = ((diff / old_) * 100).toFixed(2);
      return {
        steps: [
          { text: "Find the difference", formula: `${new_} − ${old_} = ${diff}` },
          { text: "Divide by original value", formula: `${diff} ÷ ${old_} = ${(diff/old_).toFixed(4)}` },
          { text: "Multiply by 100", formula: `${(diff/old_).toFixed(4)} × 100 = ${pct}%`, highlight: true },
        ],
        answer: `${diff >= 0 ? "Increase" : "Decrease"} of ${Math.abs(Number(pct))}%`,
      };
    },
  },
  "reverse": {
    label: "Reverse %",
    description: "X is P% of what number?",
    inputs: [{ id: "x", label: "Known value (X)", default: 60 }, { id: "p", label: "Percentage (P%)", default: 30 }],
    solve: ([x, p]) => ({
      steps: [
        { text: "Set up equation: X = P% × Whole", formula: `${x} = (${p}/100) × Whole` },
        { text: "Solve for Whole", formula: `Whole = ${x} × (100/${p}) = ${x * (100/p)}`, highlight: true },
      ],
      answer: `Whole number = ${x * (100 / p)}`,
    }),
  },
};

export default function PercentagesVisualizer() {
  const [type, setType] = useState<ProblemType>("find-percent");
  const prob = PROBLEMS[type];
  const [values, setValues] = useState<number[]>(prob.inputs.map(i => i.default));
  const [solved, setSolved] = useState(false);

  function handleTypeChange(t: ProblemType) {
    setType(t);
    setValues(PROBLEMS[t].inputs.map(i => i.default));
    setSolved(false);
  }

  const result = prob.solve(values);

  // Pie chart for find-percent type
  const [x, y] = values;
  const pct = type === "find-percent" ? Math.min(100, x) : type === "find-value" ? Math.min(100, (x/y)*100) : 0;
  const showPie = type === "find-percent" || type === "find-value";

  const r = 45, cx = 60, cy = 60;
  const angle = (pct / 100) * 2 * Math.PI - Math.PI / 2;
  const largeArc = pct > 50 ? 1 : 0;
  const sx = cx + r * Math.cos(-Math.PI / 2);
  const sy = cy + r * Math.sin(-Math.PI / 2);
  const ex = cx + r * Math.cos(angle);
  const ey = cy + r * Math.sin(angle);
  const slicePath = pct >= 100
    ? `M ${cx},${cy} m -${r},0 a ${r},${r} 0 1,0 ${r*2},0 a ${r},${r} 0 1,0 -${r*2},0`
    : `M ${cx},${cy} L ${sx},${sy} A ${r},${r} 0 ${largeArc},1 ${ex},${ey} Z`;

  return (
    <div className="pct-root">
      <style>{`
        .pct-root { font-family: 'JetBrains Mono', monospace; background: #0a0f1e; border-radius: 16px; padding: 28px 24px; color: #e2e8f0; min-height: 380px; }
        .pct-title { font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase; color: #fb923c; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; }
        .pct-title::before { content: ''; width: 6px; height: 6px; background: #fb923c; border-radius: 50%; }
        .pct-types { display: flex; gap: 6px; margin-bottom: 24px; flex-wrap: wrap; }
        .pct-tbtn { padding: 6px 12px; border-radius: 8px; border: 1px solid #1e293b; background: #111827; color: #475569; font-family: inherit; font-size: 10px; cursor: pointer; transition: all 0.2s; letter-spacing: 0.06em; text-transform: uppercase; }
        .pct-tbtn.active { background: #3d1c08; border-color: #fb923c; color: #fb923c; }
        .pct-tbtn:hover { border-color: #fb923c80; color: #fb923c; }
        .pct-body { display: flex; gap: 20px; align-items: flex-start; margin-bottom: 20px; flex-wrap: wrap; }
        .pct-inputs { flex: 1; min-width: 180px; }
        .pct-input-group { margin-bottom: 14px; }
        .pct-input-label { font-size: 10px; color: #475569; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 6px; }
        .pct-input { width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid #1e293b; background: #111827; color: #e2e8f0; font-family: inherit; font-size: 14px; font-weight: 700; outline: none; transition: border-color 0.2s; box-sizing: border-box; }
        .pct-input:focus { border-color: #fb923c; }
        .pct-solve-btn { width: 100%; padding: 9px; border-radius: 8px; border: 1px solid #fb923c; background: #3d1c08; color: #fb923c; font-family: inherit; font-size: 11px; cursor: pointer; text-transform: uppercase; letter-spacing: 0.1em; transition: all 0.2s; margin-top: 4px; }
        .pct-solve-btn:hover { background: #fb923c; color: #000; }
        .pct-visual { display: flex; align-items: center; justify-content: center; }
        .pct-steps { width: 100%; }
        .pct-step { padding: 10px 14px; border-radius: 8px; border: 1px solid #1e293b; background: #111827; margin-bottom: 8px; transition: all 0.3s; }
        .pct-step.highlight { border-color: #fb923c; background: #3d1c0820; }
        .pct-step-text { font-size: 10px; color: #475569; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 4px; }
        .pct-step-formula { font-size: 13px; color: #cbd5e1; font-weight: 700; }
        .pct-step.highlight .pct-step-formula { color: #fb923c; }
        .pct-answer { padding: 14px 18px; border-radius: 10px; border: 1px solid #fb923c; background: #3d1c0830; text-align: center; margin-top: 8px; }
        .pct-answer-label { font-size: 10px; color: #fb923c; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 4px; }
        .pct-answer-val { font-size: 16px; font-weight: 700; color: #fff; }
        .pct-desc { font-size: 12px; color: #475569; margin-bottom: 16px; letter-spacing: 0.02em; }
      `}</style>

      <div className="pct-title">Percentages</div>

      <div className="pct-types">
        {(Object.keys(PROBLEMS) as ProblemType[]).map(t => (
          <button key={t} className={`pct-tbtn ${t === type ? "active" : ""}`} onClick={() => handleTypeChange(t)}>
            {PROBLEMS[t].label}
          </button>
        ))}
      </div>

      <div className="pct-desc">{prob.description}</div>

      <div className="pct-body">
        <div className="pct-inputs">
          {prob.inputs.map((inp, idx) => (
            <div key={inp.id} className="pct-input-group">
              <div className="pct-input-label">{inp.label}</div>
              <input
                className="pct-input"
                type="number"
                value={values[idx]}
                onChange={e => { const v = [...values]; v[idx] = Number(e.target.value); setValues(v); setSolved(false); }}
              />
            </div>
          ))}
          <button className="pct-solve-btn" onClick={() => setSolved(true)}>→ Solve Step by Step</button>
        </div>

        {showPie && (
          <div className="pct-visual">
            <svg width="120" height="120" viewBox="0 0 120 120">
              <circle cx={cx} cy={cy} r={r} fill="#1e293b" />
              {pct > 0 && <path d={slicePath} fill="#fb923c" opacity="0.9" />}
              <circle cx={cx} cy={cy} r={r} fill="none" stroke="#334155" strokeWidth="1.5" />
              <text x={cx} y={cy + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill="#fb923c" fontFamily="monospace">
                {pct.toFixed(1)}%
              </text>
            </svg>
          </div>
        )}
      </div>

      {solved && (
        <div className="pct-steps">
          {result.steps.map((s, i) => (
            <div key={i} className={`pct-step ${s.highlight ? "highlight" : ""}`}>
              <div className="pct-step-text">Step {i + 1}: {s.text}</div>
              <div className="pct-step-formula">{s.formula}</div>
            </div>
          ))}
          <div className="pct-answer">
            <div className="pct-answer-label">Answer</div>
            <div className="pct-answer-val">{result.answer}</div>
          </div>
        </div>
      )}
    </div>
  );
}

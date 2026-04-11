import { useState } from "react";

type TWMode = "single" | "together" | "pipe";

export default function TimeWorkVisualizer() {
  const [mode, setMode] = useState<TWMode>("together");
  const [aRate, setARate] = useState(6);
  const [bRate, setBRate] = useState(12);
  const [cFill, setCFill] = useState(3);
  const [cDrain, setCDrain] = useState(6);
  const [solved, setSolved] = useState(false);
  const [simStep, setSimStep] = useState(0);

  function solveTogether() {
    const combined = 1/aRate + 1/bRate;
    const days = 1 / combined;
    const steps = [
      { text: "A's rate (work per day)", formula: `1/${aRate} of work per day`, highlight: false },
      { text: "B's rate (work per day)", formula: `1/${bRate} of work per day`, highlight: false },
      { text: "Combined rate", formula: `1/${aRate} + 1/${bRate} = ${(combined).toFixed(4)}`, highlight: false },
      { text: "Days to complete together", formula: `1 ÷ ${combined.toFixed(4)} = ${days.toFixed(2)} days`, highlight: true },
    ];
    return { steps, answer: `Together: ${days.toFixed(2)} days` };
  }

  function solvePipe() {
    const net = 1/cFill - 1/cDrain;
    if (net <= 0) return { steps: [{ text: "Tank cannot fill", formula: "Drain rate ≥ Fill rate", highlight: true }], answer: "Tank never fills!" };
    const time = 1 / net;
    return {
      steps: [
        { text: "Fill pipe rate", formula: `1 tank per ${cFill} hrs = 1/${cFill} per hour`, highlight: false },
        { text: "Drain pipe rate", formula: `1 tank per ${cDrain} hrs = 1/${cDrain} per hour`, highlight: false },
        { text: "Net filling rate", formula: `1/${cFill} − 1/${cDrain} = ${net.toFixed(4)} per hour`, highlight: false },
        { text: "Time to fill the tank", formula: `1 ÷ ${net.toFixed(4)} = ${time.toFixed(2)} hours`, highlight: true },
      ],
      answer: `Tank fills in ${time.toFixed(2)} hours`,
    };
  }

  const result = mode === "together" ? solveTogether() : mode === "pipe" ? solvePipe() : null;

  return (
    <div className="tw-root">
      <style>{`
        .tw-root { font-family: 'JetBrains Mono', monospace; background: #080e1a; border-radius: 16px; padding: 28px 24px; color: #e2e8f0; min-height: 380px; }
        .tw-title { font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase; color: #34d399; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; }
        .tw-title::before { content: ''; width: 6px; height: 6px; background: #34d399; border-radius: 50%; }
        .tw-modes { display: flex; gap: 6px; margin-bottom: 24px; flex-wrap: wrap; }
        .tw-mbtn { padding: 6px 14px; border-radius: 8px; border: 1px solid #0f2a1a; background: #0a1a10; color: #475569; font-family: inherit; font-size: 10px; cursor: pointer; transition: all 0.2s; text-transform: uppercase; letter-spacing: 0.08em; }
        .tw-mbtn.active { background: #0a2e1a; border-color: #34d399; color: #34d399; }
        .tw-mbtn:hover { border-color: #34d39980; color: #34d399; }
        .tw-form { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 20px; }
        .tw-field { }
        .tw-field-label { font-size: 10px; color: #475569; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 6px; }
        .tw-field-input { width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid #0f2a1a; background: #0a1a10; color: #e2e8f0; font-family: inherit; font-size: 14px; font-weight: 700; outline: none; transition: border-color 0.2s; box-sizing: border-box; }
        .tw-field-input:focus { border-color: #34d399; }
        .tw-solve-btn { grid-column: 1 / -1; padding: 9px; border-radius: 8px; border: 1px solid #34d399; background: #0a2e1a; color: #34d399; font-family: inherit; font-size: 11px; cursor: pointer; text-transform: uppercase; letter-spacing: 0.1em; transition: all 0.2s; }
        .tw-solve-btn:hover { background: #34d399; color: #000; }
        .tw-step { padding: 10px 14px; border-radius: 8px; border: 1px solid #0f2a1a; background: #0a1a10; margin-bottom: 8px; }
        .tw-step.highlight { border-color: #34d399; background: #0a2e1a30; }
        .tw-step-text { font-size: 10px; color: #475569; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 4px; }
        .tw-step-formula { font-size: 13px; font-weight: 700; color: #cbd5e1; }
        .tw-step.highlight .tw-step-formula { color: #34d399; }
        .tw-answer { padding: 14px 18px; border-radius: 10px; border: 1px solid #34d399; background: #0a2e1a40; text-align: center; margin-top: 8px; }
        .tw-answer-label { font-size: 10px; color: #34d399; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 4px; }
        .tw-answer-val { font-size: 16px; font-weight: 700; color: #fff; }
        .tw-sim { margin-bottom: 20px; }
        .tw-sim-label { font-size: 10px; color: #475569; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 10px; }
        .tw-day-slider { display: flex; gap: 8px; align-items: center; margin-top: 12px; }
        .tw-day-input { flex: 1; accent-color: #34d399; }
        .tw-day-val { font-size: 11px; color: #34d399; min-width: 60px; }
        .tw-bar-row { margin-bottom: 8px; }
        .tw-bar-label { font-size: 10px; margin-bottom: 4px; }
        .tw-bar-bg { height: 10px; background: #0f2a1a; border-radius: 5px; overflow: hidden; }
        .tw-bar-fill { height: 100%; border-radius: 5px; transition: width 0.5s ease; }
      `}</style>

      <div className="tw-title">Time & Work</div>

      <div className="tw-modes">
        {([["together", "Work Together"], ["pipe", "Pipes & Cisterns"]] as [TWMode, string][]).map(([m, l]) => (
          <button key={m} className={`tw-mbtn ${m === mode ? "active" : ""}`} onClick={() => { setMode(m); setSolved(false); setSimStep(0); }}>{l}</button>
        ))}
      </div>

      {mode === "together" && (
        <>
          <div className="tw-form">
            <div className="tw-field">
              <div className="tw-field-label">A completes in (days)</div>
              <input className="tw-field-input" type="number" value={aRate} onChange={e => { setARate(Number(e.target.value)); setSolved(false); }} />
            </div>
            <div className="tw-field">
              <div className="tw-field-label">B completes in (days)</div>
              <input className="tw-field-input" type="number" value={bRate} onChange={e => { setBRate(Number(e.target.value)); setSolved(false); }} />
            </div>
            <button className="tw-solve-btn" onClick={() => { setSolved(true); }}>→ Solve</button>
          </div>

          <div className="tw-sim">
            <div className="tw-sim-label">Work progress simulation</div>
            <div className="tw-day-slider">
              <span style={{ fontSize: 10, color: "#475569" }}>Day</span>
              <input className="tw-day-input" type="range" min={0} max={Math.max(aRate, bRate)} value={simStep} onChange={e => setSimStep(Number(e.target.value))} />
              <span className="tw-day-val">{simStep} / {Math.max(aRate, bRate)}</span>
            </div>
            {[["A", "#34d399", aRate], ["B", "#60a5fa", bRate], ["Together", "#f59e0b", 1/(1/aRate + 1/bRate)]].map(([name, color, days]) => {
              const pct = Math.min(100, (simStep / Number(days)) * 100);
              return (
                <div key={String(name)} className="tw-bar-row">
                  <div className="tw-bar-label" style={{ color: String(color) }}>{String(name)} — {pct >= 100 ? "✓ Done" : `${pct.toFixed(0)}%`}</div>
                  <div className="tw-bar-bg"><div className="tw-bar-fill" style={{ width: `${pct}%`, background: String(color) }} /></div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {mode === "pipe" && (
        <div className="tw-form">
          <div className="tw-field">
            <div className="tw-field-label">Fill pipe (hours to fill)</div>
            <input className="tw-field-input" type="number" value={cFill} onChange={e => { setCFill(Number(e.target.value)); setSolved(false); }} />
          </div>
          <div className="tw-field">
            <div className="tw-field-label">Drain pipe (hours to empty)</div>
            <input className="tw-field-input" type="number" value={cDrain} onChange={e => { setCDrain(Number(e.target.value)); setSolved(false); }} />
          </div>
          <button className="tw-solve-btn" onClick={() => setSolved(true)}>→ Solve</button>
        </div>
      )}

      {solved && result && (
        <div>
          {result.steps.map((s, i) => (
            <div key={i} className={`tw-step ${s.highlight ? "highlight" : ""}`}>
              <div className="tw-step-text">Step {i + 1}: {s.text}</div>
              <div className="tw-step-formula">{s.formula}</div>
            </div>
          ))}
          <div className="tw-answer">
            <div className="tw-answer-label">Answer</div>
            <div className="tw-answer-val">{result.answer}</div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState } from "react";

type PLMode = "basic" | "discount" | "successive";

export default function ProfitLossVisualizer() {
  const [mode, setMode] = useState<PLMode>("basic");
  const [cp, setCp] = useState(500);
  const [sp, setSp] = useState(650);
  const [mp, setMp] = useState(800);
  const [discount, setDiscount] = useState(15);
  const [r1, setR1] = useState(20);
  const [r2, setR2] = useState(-10);
  const [solved, setSolved] = useState(false);

  function solveBasic() {
    const diff = sp - cp;
    const pct = ((diff / cp) * 100).toFixed(2);
    const isProfit = diff >= 0;
    return {
      type: isProfit ? "profit" : "loss",
      steps: [
        { text: "Cost Price", formula: `CP = ₹${cp}`, highlight: false },
        { text: "Selling Price", formula: `SP = ₹${sp}`, highlight: false },
        { text: isProfit ? "Profit" : "Loss", formula: `${isProfit ? "SP − CP" : "CP − SP"} = ₹${Math.abs(diff)}`, highlight: false },
        { text: `${isProfit ? "Profit" : "Loss"} %`, formula: `(${Math.abs(diff)} / ${cp}) × 100 = ${Math.abs(Number(pct))}%`, highlight: true },
      ],
      answer: `${isProfit ? "Profit" : "Loss"} of ₹${Math.abs(diff)} (${Math.abs(Number(pct))}%)`,
      pct: Number(pct),
    };
  }

  function solveDiscount() {
    const actualSP = mp * (1 - discount / 100);
    const profit = actualSP - cp;
    const profitPct = ((profit / cp) * 100).toFixed(2);
    return {
      type: profit >= 0 ? "profit" : "loss",
      steps: [
        { text: "Marked Price", formula: `MP = ₹${mp}`, highlight: false },
        { text: "Discount", formula: `${discount}% on ₹${mp} = ₹${(mp * discount / 100).toFixed(2)}`, highlight: false },
        { text: "Actual Selling Price", formula: `MP × (1 − ${discount}/100) = ₹${actualSP.toFixed(2)}`, highlight: false },
        { text: "Profit / Loss on CP", formula: `SP − CP = ₹${profit.toFixed(2)} (${profitPct}%)`, highlight: true },
      ],
      answer: `${profit >= 0 ? "Net Profit" : "Net Loss"} of ₹${Math.abs(profit).toFixed(2)} (${Math.abs(Number(profitPct))}%)`,
      pct: Number(profitPct),
    };
  }

  function solveSuccessive() {
    const f1 = 1 + r1 / 100;
    const f2 = 1 + r2 / 100;
    const net = (f1 * f2 - 1) * 100;
    return {
      type: net >= 0 ? "profit" : "loss",
      steps: [
        { text: "First change factor", formula: `1 + ${r1}/100 = ${f1.toFixed(3)}`, highlight: false },
        { text: "Second change factor", formula: `1 + (${r2})/100 = ${f2.toFixed(3)}`, highlight: false },
        { text: "Combined factor", formula: `${f1.toFixed(3)} × ${f2.toFixed(3)} = ${(f1*f2).toFixed(4)}`, highlight: false },
        { text: "Net % change", formula: `(${(f1*f2).toFixed(4)} − 1) × 100 = ${net.toFixed(2)}%`, highlight: true },
      ],
      answer: `Net ${net >= 0 ? "Profit" : "Loss"} of ${Math.abs(net).toFixed(2)}%`,
      pct: net,
    };
  }

  const result = solved ? (mode === "basic" ? solveBasic() : mode === "discount" ? solveDiscount() : solveSuccessive()) : null;

  function getBarData() {
    if (mode === "basic") return { cpW: 100, spW: Math.min(200, (sp/cp)*100), label: `CP: ₹${cp}`, label2: `SP: ₹${sp}` };
    if (mode === "discount") return { cpW: 100, spW: Math.min(200, (mp*(1-discount/100)/cp)*100), label: `CP: ₹${cp}`, label2: `SP: ₹${(mp*(1-discount/100)).toFixed(0)}` };
    return { cpW: 100, spW: Math.min(200, (1 + r1/100) * (1 + r2/100) * 100), label: `Start: 100`, label2: `End: ${((1+r1/100)*(1+r2/100)*100).toFixed(1)}` };
  }
  const bar = getBarData();
  const isProfit = bar.spW >= bar.cpW;

  return (
    <div className="pl-root">
      <style>{`
        .pl-root { font-family: 'JetBrains Mono', monospace; background: #100a0a; border-radius: 16px; padding: 28px 24px; color: #e2e8f0; min-height: 380px; }
        .pl-title { font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase; color: #f87171; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; }
        .pl-title::before { content: ''; width: 6px; height: 6px; background: #f87171; border-radius: 50%; }
        .pl-modes { display: flex; gap: 6px; margin-bottom: 24px; flex-wrap: wrap; }
        .pl-mbtn { padding: 6px 14px; border-radius: 8px; border: 1px solid #2a1010; background: #1a0a0a; color: #475569; font-family: inherit; font-size: 10px; cursor: pointer; transition: all 0.2s; text-transform: uppercase; letter-spacing: 0.08em; }
        .pl-mbtn.active { background: #3d1010; border-color: #f87171; color: #f87171; }
        .pl-mbtn:hover { border-color: #f8717180; color: #f87171; }
        .pl-form { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 20px; }
        .pl-field-label { font-size: 10px; color: #475569; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 6px; }
        .pl-input { width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid #2a1010; background: #1a0a0a; color: #e2e8f0; font-family: inherit; font-size: 14px; font-weight: 700; outline: none; box-sizing: border-box; transition: border-color 0.2s; }
        .pl-input:focus { border-color: #f87171; }
        .pl-solve-btn { grid-column: 1 / -1; padding: 9px; border-radius: 8px; border: 1px solid #f87171; background: #3d1010; color: #f87171; font-family: inherit; font-size: 11px; cursor: pointer; text-transform: uppercase; letter-spacing: 0.1em; transition: all 0.2s; }
        .pl-solve-btn:hover { background: #f87171; color: #000; }
        .pl-visual { margin-bottom: 20px; }
        .pl-vis-label { font-size: 10px; color: #475569; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 8px; }
        .pl-bar-wrap { display: flex; flex-direction: column; gap: 6px; }
        .pl-bar-row { display: flex; align-items: center; gap: 8px; }
        .pl-bar-name { font-size: 10px; color: #475569; width: 80px; flex-shrink: 0; }
        .pl-bar-bg { flex: 1; height: 12px; background: #2a1010; border-radius: 6px; overflow: visible; position: relative; }
        .pl-bar-fill { height: 100%; border-radius: 6px; transition: width 0.6s ease; position: relative; }
        .pl-bar-val { font-size: 10px; color: #6b7280; margin-left: 8px; flex-shrink: 0; }
        .pl-diff-label { font-size: 11px; margin-top: 8px; padding: 6px 12px; border-radius: 6px; display: inline-block; }
        .pl-step { padding: 10px 14px; border-radius: 8px; border: 1px solid #2a1010; background: #1a0a0a; margin-bottom: 8px; }
        .pl-step.highlight { border-color: #f87171; background: #3d101020; }
        .pl-step-text { font-size: 10px; color: #475569; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 4px; }
        .pl-step-formula { font-size: 13px; font-weight: 700; color: #cbd5e1; }
        .pl-step.highlight .pl-step-formula { color: #f87171; }
        .pl-answer { padding: 14px 18px; border-radius: 10px; border: 1px solid; text-align: center; margin-top: 8px; }
        .pl-answer-label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 4px; }
        .pl-answer-val { font-size: 16px; font-weight: 700; color: #fff; }
      `}</style>

      <div className="pl-title">Profit & Loss</div>

      <div className="pl-modes">
        {([["basic", "Basic P&L"], ["discount", "With Discount"], ["successive", "Successive %"]] as [PLMode, string][]).map(([m, l]) => (
          <button key={m} className={`pl-mbtn ${m === mode ? "active" : ""}`} onClick={() => { setMode(m); setSolved(false); }}>{l}</button>
        ))}
      </div>

      <div className="pl-visual">
        <div className="pl-vis-label">Price comparison</div>
        <div className="pl-bar-wrap">
          <div className="pl-bar-row">
            <span className="pl-bar-name">{bar.label}</span>
            <div className="pl-bar-bg">
              <div className="pl-bar-fill" style={{ width: `${bar.cpW}%`, background: "#475569" }} />
            </div>
          </div>
          <div className="pl-bar-row">
            <span className="pl-bar-name">{bar.label2}</span>
            <div className="pl-bar-bg">
              <div className="pl-bar-fill" style={{ width: `${bar.spW}%`, background: isProfit ? "#4ade80" : "#f87171" }} />
            </div>
          </div>
        </div>
        <div className="pl-diff-label" style={{ background: isProfit ? "#0a2e1a" : "#3d1010", border: `1px solid ${isProfit ? "#4ade80" : "#f87171"}40`, color: isProfit ? "#4ade80" : "#f87171" }}>
          {isProfit ? "▲ Profit" : "▼ Loss"} scenario
        </div>
      </div>

      <div className="pl-form">
        {mode === "basic" && (<>
          <div><div className="pl-field-label">Cost Price (CP) ₹</div><input className="pl-input" type="number" value={cp} onChange={e => { setCp(Number(e.target.value)); setSolved(false); }} /></div>
          <div><div className="pl-field-label">Selling Price (SP) ₹</div><input className="pl-input" type="number" value={sp} onChange={e => { setSp(Number(e.target.value)); setSolved(false); }} /></div>
        </>)}
        {mode === "discount" && (<>
          <div><div className="pl-field-label">Cost Price (CP) ₹</div><input className="pl-input" type="number" value={cp} onChange={e => { setCp(Number(e.target.value)); setSolved(false); }} /></div>
          <div><div className="pl-field-label">Marked Price (MP) ₹</div><input className="pl-input" type="number" value={mp} onChange={e => { setMp(Number(e.target.value)); setSolved(false); }} /></div>
          <div><div className="pl-field-label">Discount %</div><input className="pl-input" type="number" value={discount} onChange={e => { setDiscount(Number(e.target.value)); setSolved(false); }} /></div>
        </>)}
        {mode === "successive" && (<>
          <div><div className="pl-field-label">First change %</div><input className="pl-input" type="number" value={r1} onChange={e => { setR1(Number(e.target.value)); setSolved(false); }} /></div>
          <div><div className="pl-field-label">Second change %</div><input className="pl-input" type="number" value={r2} onChange={e => { setR2(Number(e.target.value)); setSolved(false); }} /></div>
        </>)}
        <button className="pl-solve-btn" onClick={() => setSolved(true)}>→ Solve Step by Step</button>
      </div>

      {result && (
        <div>
          {result.steps.map((s, i) => (
            <div key={i} className={`pl-step ${s.highlight ? "highlight" : ""}`}>
              <div className="pl-step-text">Step {i + 1}: {s.text}</div>
              <div className="pl-step-formula">{s.formula}</div>
            </div>
          ))}
          <div className="pl-answer" style={{ borderColor: result.type === "profit" ? "#4ade80" : "#f87171", background: result.type === "profit" ? "#0a2e1a40" : "#3d101040" }}>
            <div className="pl-answer-label" style={{ color: result.type === "profit" ? "#4ade80" : "#f87171" }}>{result.type === "profit" ? "✓ Profit" : "✗ Loss"}</div>
            <div className="pl-answer-val">{result.answer}</div>
          </div>
        </div>
      )}
    </div>
  );
}

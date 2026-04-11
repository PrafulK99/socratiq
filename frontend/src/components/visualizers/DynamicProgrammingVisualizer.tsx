import { useState, useRef, useEffect, useMemo } from "react";

// DP Table for Coin Change problem
type DPStep = {
  table: number[];
  current: number;
  coinUsed: number;
  prev: number;
  message: string;
  phase: "init" | "fill" | "done";
};

function buildCoinSteps(coins: number[], amount: number): DPStep[] {
  const steps: DPStep[] = [];
  const dp = Array(amount + 1).fill(Infinity);
  dp[0] = 0;

  steps.push({ table: [...dp], current: 0, coinUsed: -1, prev: -1, message: `dp[0] = 0 (base case: 0 coins to make amount 0)`, phase: "init" });

  for (let amt = 1; amt <= amount; amt++) {
    for (const coin of coins) {
      if (coin <= amt && dp[amt - coin] + 1 < dp[amt]) {
        dp[amt] = dp[amt - coin] + 1;
        steps.push({
          table: [...dp], current: amt, coinUsed: coin, prev: amt - coin,
          message: `dp[${amt}] = dp[${amt - coin}] + 1 = ${dp[amt]} (using coin ${coin})`,
          phase: "fill",
        });
      }
    }
    if (dp[amt] === Infinity) {
      steps.push({ table: [...dp], current: amt, coinUsed: -1, prev: -1, message: `dp[${amt}] = ∞ (cannot make ${amt})`, phase: "fill" });
    }
  }

  steps.push({ table: [...dp], current: amount, coinUsed: -1, prev: -1, message: `Min coins to make ${amount} = ${dp[amount] === Infinity ? "impossible" : dp[amount]}`, phase: "done" });
  return steps;
}

const AMOUNTS = [7, 9, 11, 15];
const COINS = [1, 3, 4];

export default function DPVisualizer() {
  const [amount, setAmount] = useState(9);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const intRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const steps = useMemo(() => buildCoinSteps(COINS, amount), [amount]);
  
  useEffect(() => {
    // When amount changes, reset playback state
    return () => {
      // Cleanup: stop any ongoing playback
      if (intRef.current) clearInterval(intRef.current);
    };
  }, [amount]);

  useEffect(() => {
    // Reset step/playing independently
    setStep(0);
    setPlaying(false);
  }, [steps]);

  useEffect(() => {
    if (playing) {
      intRef.current = setInterval(() => {
        setStep(p => { if (p >= steps.length - 1) { setPlaying(false); return p; } return p + 1; });
      }, 700);
    }
    return () => { if (intRef.current) clearInterval(intRef.current); };
  }, [playing, steps.length]);

  const cur = steps[step];

  function cellStyle(i: number) {
    if (cur.phase === "done" && i <= amount) return "done";
    if (i === cur.current) return "current";
    if (i === cur.prev) return "prev";
    if (cur.table[i] < Infinity && i < cur.current) return "filled";
    return "empty";
  }

  return (
    <div className="dp-root">
      <style>{`
        .dp-root { font-family: 'JetBrains Mono', monospace; background: #0a1628; border-radius: 16px; padding: 28px 24px; color: #e2e8f0; min-height: 380px; }
        .dp-title { font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase; color: #38bdf8; margin-bottom: 8px; display: flex; align-items: center; gap: 8px; }
        .dp-title::before { content: ''; width: 6px; height: 6px; background: #38bdf8; border-radius: 50%; }
        .dp-subtitle { font-size: 11px; color: #334155; margin-bottom: 20px; }
        .dp-coins { display: flex; gap: 8px; margin-bottom: 20px; align-items: center; flex-wrap: wrap; }
        .dp-coin-badge { padding: 5px 12px; border-radius: 8px; background: #0f2744; border: 1px solid #1e3a5f; color: #38bdf8; font-size: 12px; font-weight: 700; }
        .dp-amounts { display: flex; gap: 8px; margin-bottom: 24px; align-items: center; flex-wrap: wrap; }
        .dp-amt-label { font-size: 11px; color: #475569; text-transform: uppercase; letter-spacing: 0.1em; }
        .dp-abtn { padding: 4px 12px; border-radius: 6px; border: 1px solid #1e3a5f; background: #0a1628; color: #475569; font-family: inherit; font-size: 12px; cursor: pointer; transition: all 0.2s; }
        .dp-abtn.active { background: #0f2744; border-color: #38bdf8; color: #38bdf8; }
        .dp-abtn:hover { border-color: #38bdf880; color: #38bdf8; }
        .dp-table-wrap { overflow-x: auto; margin-bottom: 20px; }
        .dp-table { display: flex; gap: 6px; min-width: max-content; padding: 4px 0; }
        .dp-cell { display: flex; flex-direction: column; align-items: center; gap: 4px; }
        .dp-cell-idx { font-size: 9px; color: #334155; }
        .dp-cell-box {
          width: 42px; height: 42px; border-radius: 8px; border: 1.5px solid;
          display: flex; align-items: center; justify-content: center;
          font-size: 13px; font-weight: 700;
          transition: all 0.35s cubic-bezier(0.34,1.56,0.64,1);
        }
        .dp-cell-box.empty { border-color: #1e3a5f; background: #0a1628; color: #1e3a5f; }
        .dp-cell-box.filled { border-color: #1e3a5f; background: #0f2744; color: #38bdf8; }
        .dp-cell-box.current { border-color: #38bdf8; background: #0f2744; color: #fff; box-shadow: 0 0 16px #38bdf860; animation: dp-pop 0.3s ease; }
        .dp-cell-box.prev { border-color: #f59e0b; background: #3d2b00; color: #f59e0b; box-shadow: 0 0 8px #f59e0b40; }
        .dp-cell-box.done { border-color: #38bdf850; background: #0f2744; color: #38bdf8; }
        .dp-cell-box.done.target { border-color: #4ade80; background: #0a2e1a; color: #4ade80; box-shadow: 0 0 20px #4ade8060; }
        @keyframes dp-pop { 0% { transform: scale(1.2); } 100% { transform: scale(1); } }
        .dp-arrow { text-align: center; margin-bottom: 12px; font-size: 11px; color: #475569; transition: color 0.3s; }
        .dp-coin-used { display: inline-block; padding: 3px 10px; border-radius: 6px; background: #3d2b00; border: 1px solid #f59e0b; color: #f59e0b; font-size: 11px; margin-left: 6px; }
        .dp-message { text-align: center; font-size: 12px; min-height: 20px; margin-bottom: 20px; transition: color 0.3s; padding: 10px 16px; border-radius: 8px; background: #0a1628; border: 1px solid #1e3a5f; }
        .dp-controls { display: flex; gap: 8px; justify-content: center; align-items: center; }
        .dp-btn { padding: 7px 18px; border-radius: 8px; border: 1px solid #1e3a5f; background: #0a1628; color: #475569; font-family: inherit; font-size: 11px; cursor: pointer; transition: all 0.2s; text-transform: uppercase; letter-spacing: 0.08em; }
        .dp-btn:hover:not(:disabled) { border-color: #38bdf860; color: #38bdf8; }
        .dp-btn.primary { background: #0f2744; border-color: #38bdf8; color: #38bdf8; }
        .dp-btn:disabled { opacity: 0.3; cursor: not-allowed; }
        .dp-sc { font-size: 10px; color: #334155; letter-spacing: 0.08em; }
        .dp-footer { display: flex; gap: 12px; justify-content: center; margin-top: 20px; padding-top: 16px; border-top: 1px solid #1e3a5f; }
        .dp-chip { font-size: 10px; padding: 3px 10px; border-radius: 20px; background: #0a1628; border: 1px solid #1e3a5f; color: #475569; }
        .dp-chip span { color: #38bdf8; }
        .dp-progress { height: 2px; background: #1e3a5f; border-radius: 1px; margin-bottom: 20px; }
        .dp-progress-fill { height: 100%; background: #38bdf8; border-radius: 1px; transition: width 0.3s; }
      `}</style>

      <div className="dp-title">Dynamic Programming</div>
      <div className="dp-subtitle">Coin Change — Minimum coins to make amount</div>

      <div className="dp-coins">
        <span style={{ fontSize: 11, color: "#475569" }}>Coins:</span>
        {COINS.map(c => <span key={c} className="dp-coin-badge">{c}</span>)}
      </div>

      <div className="dp-amounts">
        <span className="dp-amt-label">Amount →</span>
        {AMOUNTS.map(a => (
          <button key={a} className={`dp-abtn ${a === amount ? "active" : ""}`} onClick={() => setAmount(a)}>{a}</button>
        ))}
      </div>

      <div className="dp-progress">
        <div className="dp-progress-fill" style={{ width: `${(step / (steps.length - 1)) * 100}%` }} />
      </div>

      <div className="dp-table-wrap">
        <div className="dp-table">
          {Array.from({ length: amount + 1 }, (_, i) => {
            const boxCls = cellStyle(i);
            const isTarget = i === amount && cur.phase === "done";
            return (
              <div key={i} className="dp-cell">
                <div className={`dp-cell-box ${boxCls} ${isTarget ? "target" : ""}`}>
                  {cur.table[i] === Infinity ? "∞" : cur.table[i]}
                </div>
                <div className="dp-cell-idx">{i}</div>
              </div>
            );
          })}
        </div>
      </div>

      {cur.coinUsed !== -1 && (
        <div className="dp-arrow">
          Using coin <span className="dp-coin-used">{cur.coinUsed}</span>
          {" "}→ dp[{cur.prev}] + 1
        </div>
      )}

      <div className="dp-message" style={{ color: cur.phase === "done" ? "#4ade80" : cur.phase === "init" ? "#38bdf8" : "#94a3b8" }}>
        {cur.message}
      </div>

      <div className="dp-controls">
        <button className="dp-btn" disabled={step === 0} onClick={() => { setPlaying(false); setStep(0); }}>↺</button>
        <button className="dp-btn" disabled={step === 0} onClick={() => setStep(s => Math.max(0, s - 1))}>‹ Prev</button>
        <button className="dp-btn primary" onClick={() => setPlaying(p => !p)}>{playing ? "⏸ Pause" : "▶ Play"}</button>
        <button className="dp-btn" disabled={step >= steps.length - 1} onClick={() => setStep(s => Math.min(steps.length - 1, s + 1))}>Next ›</button>
        <span className="dp-sc">{step + 1}/{steps.length}</span>
      </div>

      <div className="dp-footer">
        <span className="dp-chip">Time <span>O(amount × coins)</span></span>
        <span className="dp-chip">Space <span>O(amount)</span></span>
        <span className="dp-chip">Type <span>Bottom-up DP</span></span>
      </div>
    </div>
  );
}

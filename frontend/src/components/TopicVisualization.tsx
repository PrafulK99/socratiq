import type { TopicMeta } from '../lib/topicCatalog';
import type { ReactNode } from 'react';

function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase tracking-widest font-bold text-neutral-300">
      {children}
    </span>
  );
}

export function TopicVisualization({ meta }: { meta: TopicMeta }) {
  switch (meta.key) {
    case 'dynamic-programming':
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Chip>Overlapping</Chip>
            <Chip>Memoize</Chip>
          </div>
          <div className="grid grid-cols-6 gap-2">
            {Array.from({ length: 18 }).map((_, i) => (
              <div
                key={i}
                className={[
                  'h-8 rounded-xl border',
                  [2, 3, 8, 9, 14, 15].includes(i)
                    ? 'bg-white text-black border-white'
                    : 'bg-neutral-800 border-white/15',
                ].join(' ')}
                title={[2, 3, 8, 9, 14, 15].includes(i) ? 'cached subproblem' : undefined}
              />
            ))}
          </div>
          <div className="text-xs text-neutral-400">Cache results so repeated subproblems are computed once.</div>
        </div>
      );

    case 'percentages':
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Chip>Part</Chip>
            <Chip>Whole</Chip>
          </div>
          <div className="flex items-center gap-4">
            <div
              className="h-20 w-20 rounded-full border border-white/10"
              style={{
                background: 'conic-gradient(#ffffff 0deg 144deg, rgba(255,255,255,0.08) 144deg 360deg)',
              }}
              title="40%"
            />
            <div className="space-y-1">
              <div className="text-sm font-bold text-white">40%</div>
              <div className="text-xs text-neutral-400">40 out of 100 (or 2/5)</div>
            </div>
          </div>
        </div>
      );

    case 'time-work':
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Chip>Rate</Chip>
            <Chip>Combined Work</Chip>
          </div>
          <div className="rounded-2xl bg-neutral-900 border border-white/10 p-4">
            <div className="flex items-center justify-between text-xs text-neutral-400 mb-3">
              <span>A does 1 job in 6 days</span>
              <span>B does 1 job in 12 days</span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full w-[66%] bg-white rounded-full" />
            </div>
            <div className="mt-2 text-xs text-neutral-400">Add rates: 1/6 + 1/12 = 1/4 → finish in 4 days.</div>
          </div>
        </div>
      );

    case 'profit-loss':
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Chip>Cost Price</Chip>
            <Chip>Selling Price</Chip>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-neutral-900 border border-white/10 p-4">
              <div className="text-[10px] text-neutral-500 uppercase tracking-widest font-bold mb-1">CP</div>
              <div className="text-xl font-black text-white">₹100</div>
            </div>
            <div className="rounded-2xl bg-white text-black p-4">
              <div className="text-[10px] text-black/60 uppercase tracking-widest font-bold mb-1">SP</div>
              <div className="text-xl font-black">₹120</div>
            </div>
          </div>
          <div className="text-xs text-neutral-400">Profit = SP − CP; Profit% = (Profit/CP) × 100.</div>
        </div>
      );
  }
}

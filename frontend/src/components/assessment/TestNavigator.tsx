import React from 'react';

interface TestNavigatorProps {
  total: number;
  current: number;
  onJump: (idx: number) => void;
}

export const TestNavigator: React.FC<TestNavigatorProps> = ({ total, current, onJump }) => {
  return (
    <div className="flex flex-wrap gap-2">
      {Array.from({ length: total }).map((_, idx) => (
        <button
          key={idx}
          onClick={() => onJump(idx)}
          className={`w-8 h-8 rounded-full text-xs ${idx === current ? 'bg-black text-white' : 'bg-slate-100 text-slate-700'}`}
        >
          {idx + 1}
        </button>
      ))}
    </div>
  );
};

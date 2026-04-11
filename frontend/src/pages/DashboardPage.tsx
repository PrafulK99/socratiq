import React from 'react';
import {
  mockWeakAreas,
  mockStrengths,
  mockAccuracyData,
  mockUserStats,
} from '../mockData';
import type { PageType } from '../types';

interface DashboardPageProps {
  isPro?: boolean;
  onNavigate?: (page: PageType) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  isPro = false,
  onNavigate,
}) => {
  return (
    <div className="max-w-7xl mx-auto space-y-10">
      {/* Welcome Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6 pt-4">
        <div>
          <h2 className="text-4xl font-['Manrope'] font-extrabold text-indigo-900 tracking-tight mb-3">
            Learning Progress
          </h2>
          <p className="text-on-surface-variant font-medium text-base">
            Your cognitive growth over the last 30 days is{' '}
            <span className="text-secondary font-bold bg-secondary-container/20 px-2 py-1 rounded-lg">
              +12.4%
            </span>
          </p>
        </div>
        <div className="flex gap-3">
          <div className="bg-white px-4 py-2.5 rounded-full shadow-sm flex items-center gap-2 border border-primary/10">
            <span className="w-2 h-2 rounded-full bg-secondary"></span>
            <span className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">
              Active Journey
            </span>
          </div>
        </div>
      </section>

      {/* Bento Stats Grid */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Attempts Card */}
        <div className="md:col-span-4 bg-white rounded-2xl p-8 relative overflow-hidden group border border-primary/5 shadow-md hover:shadow-lg transition-all duration-300">
          <div className="relative z-10">
            <div className="inline-block mb-6 p-4 bg-gradient-to-br from-indigo-100 to-indigo-50 rounded-2xl">
              <span className="text-3xl">📊</span>
            </div>
            <h3 className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-2">
              Attempts Count
            </h3>
            <p className="text-5xl font-['Manrope'] font-extrabold text-indigo-900 mb-4">
              {mockUserStats.attempts}
            </p>
            <div className="flex items-center gap-2 text-xs font-bold text-secondary bg-secondary-container/30 w-fit px-3.5 py-2 rounded-full border border-secondary/20">
              📈
              <span>Top 5% of Students</span>
            </div>
          </div>
          <div className="absolute -right-16 -bottom-16 w-40 h-40 bg-indigo-100/40 rounded-full blur-3xl group-hover:bg-indigo-100/60 transition-all duration-500"></div>
        </div>

        {/* Thinking Score (Locked/Pro) */}
        <div className="md:col-span-8 bg-white rounded-2xl p-8 relative overflow-hidden shadow-md border border-primary/5 transition-all duration-300 hover:shadow-lg">
          {!isPro ? (
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/80 to-white/80 backdrop-blur-sm z-10 flex items-center justify-center flex-col text-center p-8 border-2 border-indigo-200/40">
              <div className="bg-gradient-to-r from-indigo-900 to-indigo-700 text-white px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest mb-4 flex items-center gap-2 justify-center">
                🏆 PRO EXCLUSIVE
              </div>
              <h3 className="text-2xl font-['Manrope'] font-extrabold text-indigo-900 mb-3">
                Thinking Score
              </h3>
              <p className="text-on-surface-variant max-w-xs text-sm mb-6 leading-relaxed">
                Gain deep psychological insights into your problem-solving patterns and cognitive biases.
              </p>
              <button
                onClick={() => onNavigate?.('pricing')}
                className="bg-gradient-to-r from-primary to-indigo-700 text-white px-7 py-3 rounded-xl font-bold text-sm shadow-lg shadow-primary/30 active:scale-95 transition-all hover:shadow-xl hover:scale-105"
              >
                Unlock Analytics
              </button>
            </div>
          ) : (
            <div className="relative z-10">
              <div className="mb-6">
                <span className="bg-gradient-to-r from-indigo-900 to-indigo-700 text-white px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest inline-flex items-center gap-2">
                  🧠 PRO EXCLUSIVE
                </span>
              </div>
              <h3 className="text-2xl font-['Manrope'] font-extrabold text-indigo-900 mb-6">
                Thinking Score Analysis
              </h3>
              <div className="flex gap-12 items-end">
                <div className="flex-1">
                  <p className="text-xs font-bold text-slate-500 uppercase mb-3 tracking-wider">
                    Pattern Recognition
                  </p>
                  <p className="text-4xl font-['Manrope'] font-black text-indigo-900">88</p>
                  <div className="h-1.5 bg-slate-200 rounded-full mt-3 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-secondary to-teal-400 w-[88%] rounded-full"></div>
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-xs font-bold text-slate-500 uppercase mb-3 tracking-wider">
                    Deductive Logic
                  </p>
                  <p className="text-4xl font-['Manrope'] font-black text-indigo-900">94</p>
                  <div className="h-1.5 bg-slate-200 rounded-full mt-3 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-secondary to-teal-400 w-[94%] rounded-full"></div>
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-xs font-bold text-slate-500 uppercase mb-3 tracking-wider">
                    Spatial Reasoning
                  </p>
                  <p className="text-4xl font-['Manrope'] font-black text-indigo-900">72</p>
                  <div className="h-1.5 bg-slate-200 rounded-full mt-3 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-secondary to-teal-400 w-[72%] rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Insights & Chart Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Data Visualization: Accuracy */}
        <div className="bg-white rounded-2xl p-8 shadow-md border border-primary/5 hover:shadow-lg transition-all duration-300">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-['Manrope'] font-bold text-indigo-900">
                Subject Accuracy
              </h3>
              <p className="text-xs text-on-surface-variant mt-1">Monthly performance</p>
            </div>
            <div className="flex gap-2">
              <button className="px-3 py-1.5 rounded-lg text-[10px] font-bold bg-amber-100 text-amber-800 hover:bg-amber-200 transition">
                WEEKLY
              </button>
              <button className="px-3 py-1.5 rounded-lg text-[10px] font-bold bg-primary text-white hover:bg-indigo-700 transition shadow-sm shadow-primary/30">
                MONTHLY
              </button>
            </div>
          </div>
          <div className="h-64 flex items-end justify-between gap-5 px-2">
            {mockAccuracyData.map((item) => (
              <div key={item.topic} className="flex-1 flex flex-col items-center gap-3 group">
                <div className="w-full relative flex items-end h-full">
                  <div className="w-full bg-amber-100 rounded-t-xl relative flex items-end h-full transition-all duration-300">
                    <div
                      className="w-full bg-gradient-to-t from-primary to-indigo-500 rounded-t-xl relative z-10 transition-all duration-300 group-hover:shadow-lg group-hover:shadow-primary/40"
                      style={{ height: `${item.accuracy}%` }}
                    >
                      <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-indigo-900 text-white text-[11px] font-bold px-2.5 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-lg">
                        {item.accuracy}%
                      </div>
                    </div>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wide">
                  {item.topic.slice(0, 4)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Learning Insights: Two Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Weak Areas */}
          <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-2xl p-6 border-2 border-red-200/40 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-red-200/30 rounded-lg">
                <span className="text-lg">⚠️</span>
              </div>
              <h3 className="text-sm font-black text-red-900 uppercase tracking-widest">
                Weak Areas
              </h3>
            </div>
            <ul className="space-y-3">
              {mockWeakAreas.slice(0, 3).map((area) => (
                <li key={area.id} className="flex items-center justify-between p-3.5 bg-white rounded-lg shadow-sm border border-red-100/50 hover:shadow-md transition">
                  <div>
                    <span className="font-semibold text-indigo-900 text-sm">{area.name}</span>
                    <div className="h-1 bg-red-200 rounded-full mt-1.5 w-20" style={{ width: `${area.percentage}%`, backgroundColor: area.percentage < 40 ? '#ef4444' : area.percentage < 60 ? '#f59e0b' : '#3b82f6' }}></div>
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap ml-2 ${
                    area.percentage < 40 ? 'bg-red-200 text-red-900' : area.percentage < 60 ? 'bg-yellow-200 text-yellow-900' : 'bg-blue-200 text-blue-900'
                  }`}>
                    {area.percentage}%
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Strengths */}
          <div className="bg-gradient-to-br from-green-50 to-teal-50 rounded-2xl p-6 border-2 border-secondary/20 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-secondary/30 rounded-lg">
                <span className="text-lg">⭐</span>
              </div>
              <h3 className="text-sm font-black text-secondary uppercase tracking-widest">
                Strengths
              </h3>
            </div>
            <ul className="space-y-3">
              {mockStrengths.slice(0, 3).map((strength) => (
                <li key={strength.id} className="flex items-center justify-between p-3.5 bg-white rounded-lg shadow-sm border border-secondary/20 hover:shadow-md transition">
                  <div className="flex-1">
                    <span className="font-semibold text-indigo-900 text-sm">{strength.name}</span>
                    <div className="h-1 bg-gray-200 rounded-full mt-1.5 w-full">
                      <div className="h-full bg-gradient-to-r from-secondary to-teal-400 rounded-full" style={{ width: `${strength.percentage}%` }}></div>
                    </div>
                  </div>
                  <span className="text-secondary text-lg ml-2">✨</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Bottom CTA Section */}
      <section className="bg-gradient-to-br from-indigo-900 via-primary to-indigo-800 rounded-3xl p-12 text-center relative overflow-hidden shadow-lg border border-indigo-700/20">
        <div className="absolute top-0 left-0 w-full h-full opacity-5 bg-no-repeat bg-center"></div>
        <div className="relative z-10">
          <h3 className="text-3xl font-['Manrope'] font-bold text-white mb-3">
            Ready to dive back into learning?
          </h3>
          <p className="text-indigo-100 mb-8 max-w-lg mx-auto text-base leading-relaxed">
            Continue your tailored geometry course where you left off. You're only 3 modules away from achieving your 'Polymath' badge.
          </p>
          <button className="bg-secondary-container text-on-secondary-container px-8 py-4 rounded-xl font-extrabold shadow-lg shadow-secondary-container/30 hover:scale-105 transition-all active:scale-95 border border-secondary-fixed/30">
            Resume Learning Session
          </button>
        </div>
        
        {/* Decorative circles */}
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -ml-16 -mb-16"></div>
      </section>
    </div>
  );
};

import React from 'react';
import { pricingPlans } from '../mockData';
import type { PageType } from '../types';

interface PricingPageProps {
  onNavigate?: (page: PageType) => void;
  onSetPro?: (value: boolean) => void;
}

export const PricingPage: React.FC<PricingPageProps> = ({
  onNavigate,
  onSetPro,
}) => {
  return (
    <div className="min-h-screen pt-20 pb-32 px-6 overflow-hidden relative bg-amber-50">
      {/* Abstract Background Elements */}
      <div className="absolute top-0 right-0 -z-10 w-1/2 h-1/2 bg-indigo-200/20 blur-[120px] rounded-full transform translate-x-1/4 -translate-y-1/4"></div>
      <div className="absolute bottom-0 left-0 -z-10 w-1/2 h-1/2 bg-teal-200/15 blur-[120px] rounded-full transform -translate-x-1/4 translate-y-1/4"></div>

      <div className="max-w-6xl mx-auto">
        {/* Hero Header */}
        <div className="text-center mb-24 space-y-4">
          <span className="font-['Manrope'] text-xs tracking-[0.15em] uppercase text-primary font-bold">
            Invest in your intellect
          </span>
          <h1 className="font-['Manrope'] text-5xl md:text-6xl font-extrabold text-indigo-900 tracking-tight leading-tight">
            Choose Your <br /> Path to Mastery
          </h1>
          <p className="font-['Inter'] text-slate-600 max-w-xl mx-auto text-lg leading-relaxed">
            Whether you're just starting your inquiry or scaling your research studio, we have a
            plan that fits your ambition.
          </p>
        </div>

        {/* Asymmetric Pricing Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch mb-40">
          {/* Free Plan Card */}
          <div className="md:col-span-5 flex flex-col justify-between p-10 bg-white rounded-2xl border border-amber-200/40 transition-all duration-300 hover:shadow-lg shadow-md group">
            <div>
              <div className="mb-8 pb-8 border-b border-amber-100/50">
                <h2 className="font-['Manrope'] text-2xl font-bold text-indigo-900 mb-2">
                  {pricingPlans[0].name} Plan
                </h2>
                <p className="text-slate-600 text-sm font-medium">{pricingPlans[0].description}</p>
              </div>
              <div className="flex items-baseline gap-1 mb-10 mt-8">
                <span className="text-5xl font-extrabold text-indigo-900">$0</span>
                <span className="text-slate-600 font-medium">/mo</span>
              </div>

              <ul className="space-y-4 mb-12">
                {pricingPlans[0].features.map((feature, index) => (
                  <li key={index} className="flex items-center gap-3 text-slate-700">
                    <span className="text-green-500 text-xl font-bold">✓</span>
                    <span className="font-medium">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              onClick={() => onNavigate?.('dashboard')}
              className="w-full py-4 rounded-xl font-['Manrope'] font-bold text-white bg-gradient-to-r from-indigo-600 to-indigo-700 hover:shadow-lg transition-all duration-300 active:scale-95 border border-indigo-700/50"
            >
              Get Started
            </button>
          </div>

          {/* Pro Plan Card (Recommended) */}
          <div className="md:col-span-7 relative overflow-hidden rounded-2xl p-10 flex flex-col justify-between text-white shadow-xl group bg-gradient-to-br from-indigo-600 via-indigo-700 to-indigo-800 border border-indigo-500/30">
            {/* Subtle Glow Effect */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/15 blur-[80px] -mr-32 -mt-32 group-hover:bg-white/25 transition-all"></div>

            <div className="relative z-10">
              <div className="flex justify-between items-start mb-8 pb-8 border-b border-white/20">
                <div>
                  <h2 className="font-['Manrope'] text-3xl font-extrabold mb-2">
                    {pricingPlans[1].name} Plan
                  </h2>
                  <p className="text-indigo-100 text-sm font-medium">{pricingPlans[1].description}</p>
                </div>
                <span className="bg-gradient-to-r from-amber-300 to-orange-300 text-indigo-900 text-[10px] uppercase font-black tracking-widest px-4 py-1.5 rounded-full shadow-md">
                  Recommended
                </span>
              </div>

              <div className="flex items-baseline gap-1 mb-10 mt-8">
                <span className="text-5xl font-black">$19</span>
                <span className="text-indigo-200 font-medium">/mo</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 mb-12">
                {pricingPlans[1].features.map((feature, index) => (
                  <li key={index} className="flex items-center gap-3 list-none">
                    <span className="text-yellow-300 text-xl font-bold">✓</span>
                    <span className="font-medium text-white">{feature}</span>
                  </li>
                ))}
              </div>
            </div>

            <button
              onClick={() => {
                onSetPro?.(true);
                onNavigate?.('dashboard');
              }}
              className="relative z-10 w-full py-5 rounded-xl font-['Manrope'] font-extrabold text-indigo-900 bg-white hover:bg-amber-50 transition-all duration-300 transform group-hover:scale-[1.02] active:scale-95 shadow-lg border border-white/50"
            >
              Upgrade to Pro
            </button>
          </div>
        </div>

        {/* Value Propositions / Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-40">
          <div className="bg-white rounded-2xl p-8 space-y-4 border border-amber-200/30 hover:shadow-lg transition-all">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center text-2xl shadow-md">
              ⚡
            </div>
            <h3 className="font-['Manrope'] text-xl font-bold text-indigo-900">Immediate Insights</h3>
            <p className="text-slate-600 text-sm leading-relaxed font-medium">
              Socratiq processes your complex queries in milliseconds, providing structured paths
              for deep exploration.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 space-y-4 border border-amber-200/30 hover:shadow-lg transition-all">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-green-100 to-teal-100 flex items-center justify-center text-2xl shadow-md">
              🌳
            </div>
            <h3 className="font-['Manrope'] text-xl font-bold text-indigo-900">Knowledge Mapping</h3>
            <p className="text-slate-600 text-sm leading-relaxed font-medium">
              Visualize the connection between concepts with our proprietary Thinking Score and
              Map integration.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 space-y-4 border border-amber-200/30 hover:shadow-lg transition-all">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-red-100 to-pink-100 flex items-center justify-center text-2xl shadow-md">
              🔒
            </div>
            <h3 className="font-['Manrope'] text-xl font-bold text-indigo-900">Studio Privacy</h3>
            <p className="text-slate-600 text-sm leading-relaxed font-medium">
              Your research is your own. We offer industry-leading encryption for all professional
              studio accounts.
            </p>
          </div>
        </div>

        {/* Custom Plan CTA */}
        <div className="p-12 bg-white rounded-2xl flex flex-col md:flex-row items-center justify-between gap-8 border border-amber-200/40 shadow-lg">
          <div>
            <h3 className="font-['Manrope'] text-2xl font-bold text-indigo-900 mb-2">
              Need a custom plan?
            </h3>
            <p className="text-slate-600 font-medium">
              We offer enterprise solutions for universities and research institutions.
            </p>
          </div>
          <a
            href="#"
            className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-xl font-['Manrope'] font-bold hover:shadow-lg transition-all active:scale-95 whitespace-nowrap border border-indigo-700/50"
          >
            Contact Sales
          </a>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-12 border-t border-amber-200/40 bg-white/50 text-center mt-20 rounded-t-3xl">
        <p className="font-['Manrope'] text-sm text-slate-600 font-medium">
          © 2024 Socratiq. The Enlightened Studio.
        </p>
      </footer>
    </div>
  );
};


import React from 'react';
import { ProductVerdict, HealthRating } from '../types';

interface ResultViewProps {
  verdict: ProductVerdict;
  onReset: () => void;
}

export const ResultView: React.FC<ResultViewProps> = ({ verdict, onReset }) => {
  const getRatingMeta = (rating: HealthRating) => {
    switch (rating) {
      case HealthRating.MINIMALLY_PROCESSED: 
        return { color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100', label: 'Close to Nature', icon: 'fa-seedling' };
      case HealthRating.BALANCED: 
        return { color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-100', label: 'Balanced Choice', icon: 'fa-scale-balanced' };
      case HealthRating.MODERATELY_PROCESSED: 
        return { color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-100', label: 'Common Processed', icon: 'fa-box-open' };
      case HealthRating.HIGHLY_PROCESSED: 
        return { color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-100', label: 'Highly Refined', icon: 'fa-factory' };
      default: 
        return { color: 'text-gray-600', bg: 'bg-gray-50', border: 'border-gray-100', label: 'Analysis Complete', icon: 'fa-check' };
    }
  };

  const meta = getRatingMeta(verdict.overallRating);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 flex flex-col gap-6 pb-16">
      {/* 1. The Verdict Card */}
      <section className={`${meta.bg} ${meta.border} border-2 rounded-[2.5rem] p-8 text-center relative overflow-hidden`}>
        <div className="relative z-10">
          <div className={`${meta.color} mb-4 flex justify-center`}>
            <div className="w-12 h-12 rounded-2xl bg-white/50 backdrop-blur shadow-sm flex items-center justify-center">
              <i className={`fa-solid ${meta.icon} text-xl`}></i>
            </div>
          </div>
          <p className={`${meta.color} text-[10px] font-black uppercase tracking-[0.3em] mb-2`}>
            {meta.label}
          </p>
          <h2 className="text-2xl font-bold text-gray-900 leading-tight">
            {verdict.bottomLine}
          </h2>
        </div>
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-white/20 rounded-full -mr-12 -mt-12 blur-2xl"></div>
      </section>

      {/* 2. Key Insights - The "Conversation" */}
      <div className="space-y-4">
        {verdict.whatMatters.map((item, idx) => (
          <div key={idx} className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <h4 className="font-bold text-gray-900 text-sm mb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
              {item.point}
            </h4>
            <p className="text-slate-600 text-sm leading-relaxed">
              {item.explanation}
            </p>
          </div>
        ))}
      </div>

      {/* 3. Nuance Corner - Stylized Sidebar */}
      <section className="px-2">
        <div className="border-l-2 border-slate-200 pl-6 py-2">
          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
            <i className="fa-solid fa-circle-info"></i>
            A note on nuance
          </h3>
          <p className="text-sm text-slate-500 leading-relaxed italic font-medium">
            "{verdict.uncertainties}"
          </p>
        </div>
      </section>

      {/* 4. Contextual Wisdom */}
      <section className="bg-slate-900 rounded-[2rem] p-7 text-white shadow-2xl shadow-slate-200">
        <div className="flex items-center gap-2 mb-3 text-slate-400">
          <i className="fa-solid fa-lightbulb text-xs"></i>
          <span className="text-[9px] font-black uppercase tracking-widest">Co-pilot Context</span>
        </div>
        <p className="text-lg font-medium leading-snug">
          {verdict.contextualAdvice}
        </p>
      </section>

      {/* Trust Footer */}
      <div className="text-center py-4">
        <p className="text-[10px] text-slate-400 font-medium mb-8">
           <i className="fa-solid fa-shield-heart mr-1"></i>
           This is about clarity, not judgment. You're in control.
        </p>
        
        <button 
          onClick={onReset}
          className="w-full py-5 bg-white border-2 border-slate-100 text-gray-900 font-bold rounded-3xl hover:bg-slate-50 transition-all active:scale-95 flex items-center justify-center gap-2"
        >
          <i className="fa-solid fa-barcode-read opacity-40"></i>
          New Scan
        </button>
      </div>
    </div>
  );
};

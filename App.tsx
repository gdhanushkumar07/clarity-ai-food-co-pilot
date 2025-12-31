
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { CameraScanner } from './components/CameraScanner';
import { ResultView } from './components/ResultView';
import { analyzeIngredientImage } from './services/geminiService';
import { AppState } from './types';

const LOADING_STEPS = [
  "Reading the fine print...",
  "Identifying key ingredients...",
  "Filtering out the noise...",
  "Assessing processing levels...",
  "Contextualizing for you...",
  "Synthesizing the bottom line..."
];

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    view: 'HOME',
    imageData: null,
    analysis: null,
    loading: false,
    error: null,
  });

  const [loadingStepIdx, setLoadingStepIdx] = useState(0);

  useEffect(() => {
    let interval: number;
    if (state.loading) {
      interval = window.setInterval(() => {
        setLoadingStepIdx((prev) => (prev + 1) % LOADING_STEPS.length);
      }, 1800);
    } else {
      setLoadingStepIdx(0);
    }
    return () => clearInterval(interval);
  }, [state.loading]);

  const handleStartScan = () => {
    setState(prev => ({ ...prev, view: 'SCANNING', error: null }));
  };

  const handleCapture = async (base64: string) => {
    setState(prev => ({ ...prev, view: 'RESULTS', imageData: base64, loading: true, error: null }));
    
    try {
      const result = await analyzeIngredientImage(base64);
      setState(prev => ({ ...prev, analysis: result, loading: false }));
    } catch (err: any) {
      setState(prev => ({ ...prev, loading: false, error: err.message || "I couldn't quite read that label. Could you try a clearer shot?" }));
    }
  };

  const handleReset = () => {
    setState({
      view: 'HOME',
      imageData: null,
      analysis: null,
      loading: false,
      error: null,
    });
  };

  return (
    <Layout>
      {state.view === 'HOME' && (
        <div className="flex flex-col items-center justify-center pt-12 text-center animate-in fade-in zoom-in-95 duration-500">
          <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center mb-8 relative rotate-3">
            <i className="fa-solid fa-sparkles text-2xl text-indigo-500"></i>
            <div className="absolute -bottom-2 -left-2 w-8 h-8 bg-blue-100/50 rounded-full blur-xl"></div>
          </div>
          
          <h2 className="text-4xl font-bold text-gray-900 mb-4 leading-tight tracking-tight">
            Clear the air <br/>on your food.
          </h2>
          <p className="text-gray-500 mb-10 max-w-[280px] leading-relaxed text-sm">
            Labels are designed to be confusing. I'm here to translate the jargon into human sense.
          </p>

          <button 
            onClick={handleStartScan}
            className="w-full py-5 bg-indigo-600 text-white font-bold rounded-[2rem] shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95 flex items-center justify-center gap-3 mb-12"
          >
            <i className="fa-solid fa-camera-viewfinder"></i>
            Scan a Label
          </button>
          
          <div className="bg-slate-50 rounded-3xl p-6 text-left border border-slate-100 w-full mb-8">
            <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-2">Pro-Pilot Insight</p>
            <p className="text-xs text-slate-600 leading-relaxed italic">
              "Most ingredient lists look complex by design. Usually, only 2-3 things actually matter for your long-term health."
            </p>
          </div>

          <p className="text-[10px] text-gray-400 font-bold tracking-[0.15em] uppercase flex items-center gap-2">
            <span className="w-8 h-px bg-gray-200"></span>
            Non-Judgmental Guidance
            <span className="w-8 h-px bg-gray-200"></span>
          </p>
        </div>
      )}

      {state.view === 'SCANNING' && (
        <CameraScanner 
          onCapture={handleCapture} 
          onCancel={() => setState(prev => ({ ...prev, view: 'HOME' }))} 
        />
      )}

      {state.view === 'RESULTS' && (
        <div className="py-2">
          {state.loading ? (
            <div className="flex flex-col items-center justify-center pt-24 text-center">
              <div className="relative mb-12">
                <div className="w-16 h-16 border-[3px] border-slate-100 border-t-indigo-500 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                   <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></div>
                </div>
              </div>
              <h2 className="text-lg font-semibold text-gray-900 mb-2 transition-all duration-500">
                {LOADING_STEPS[loadingStepIdx]}
              </h2>
              <p className="text-gray-400 text-xs tracking-wide">Clarity is processing...</p>
            </div>
          ) : state.error ? (
            <div className="flex flex-col items-center justify-center pt-16 text-center">
              <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mb-6">
                 <i className="fa-solid fa-face-frown text-2xl"></i>
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Snapshot was a bit blurry</h2>
              <p className="text-gray-500 mb-8 max-w-[250px] mx-auto text-sm">{state.error}</p>
              <button 
                onClick={handleReset}
                className="px-8 py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-100"
              >
                Let's Try Again
              </button>
            </div>
          ) : state.analysis ? (
            <ResultView verdict={state.analysis} onReset={handleReset} />
          ) : null}
        </div>
      )}
    </Layout>
  );
};

export default App;

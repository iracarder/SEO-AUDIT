import React, { useState } from 'react';
import { LayoutDashboard, Sparkles } from 'lucide-react';
import AuditForm from './components/AuditForm';
import AuditReport from './components/AuditReport';
import { analyzeWebsite } from './services/geminiService';
import { AuditResult, LoadingState } from './types';

const App: React.FC = () => {
  const [loadingState, setLoadingState] = useState<LoadingState>(LoadingState.IDLE);
  const [result, setResult] = useState<AuditResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAudit = async (url: string, imageBase64: string | null) => {
    setLoadingState(LoadingState.ANALYZING);
    setError(null);
    setResult(null);

    try {
      const data = await analyzeWebsite(url, imageBase64);
      setResult(data);
      setLoadingState(LoadingState.COMPLETE);
    } catch (err) {
      console.error(err);
      setError("Не удалось провести аудит. Проверьте API ключ или попробуйте позже.");
      setLoadingState(LoadingState.ERROR);
    }
  };

  const handleReset = () => {
    setResult(null);
    setLoadingState(LoadingState.IDLE);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-50 selection:bg-cyan-500/30 selection:text-cyan-200">
      
      {/* Background Gradients */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-900/20 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-cyan-900/20 rounded-full blur-[100px]"></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8">
        
        {/* Header */}
        <header className="flex items-center justify-between mb-16 py-4">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={handleReset}>
            <div className="p-2 bg-gradient-to-tr from-cyan-500 to-blue-600 rounded-lg shadow-lg shadow-cyan-500/20">
              <LayoutDashboard className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              WebAuditor<span className="text-cyan-400">.AI</span>
            </h1>
          </div>
          <div className="hidden md:flex items-center space-x-6 text-sm font-medium text-slate-400">
             <span className="hover:text-cyan-400 transition-colors cursor-pointer">Как это работает?</span>
             <a href="https://ai.google.dev" target="_blank" rel="noreferrer" className="hover:text-cyan-400 transition-colors">Powered by Gemini</a>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex flex-col items-center justify-center min-h-[60vh]">
          
          {loadingState === LoadingState.IDLE && (
            <div className="w-full animate-fade-in text-center space-y-8 mb-12">
              <div className="space-y-4 max-w-2xl mx-auto">
                <div className="inline-flex items-center px-3 py-1 rounded-full bg-cyan-950/50 border border-cyan-800 text-cyan-400 text-xs font-semibold tracking-wide uppercase mb-4">
                  <Sparkles className="w-3 h-3 mr-1" />
                  Gemini 2.5 Flash Enhanced
                </div>
                <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
                  Аудит вашего сайта за <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">секунды</span>
                </h2>
                <p className="text-lg text-slate-400 max-w-xl mx-auto">
                  Получите комплексный анализ SEO, UI/UX и производительности с помощью искусственного интеллекта. Просто укажите ссылку.
                </p>
              </div>
              <AuditForm onAudit={handleAudit} isLoading={false} />
            </div>
          )}

          {loadingState === LoadingState.ANALYZING && (
            <div className="text-center space-y-8 animate-pulse">
               <div className="relative w-24 h-24 mx-auto">
                  <div className="absolute inset-0 border-4 border-slate-700 rounded-full"></div>
                  <div className="absolute inset-0 border-t-4 border-cyan-500 rounded-full animate-spin"></div>
                  <div className="absolute inset-4 bg-slate-800 rounded-full flex items-center justify-center">
                    <Sparkles className="h-8 w-8 text-cyan-400" />
                  </div>
               </div>
               <div>
                 <h3 className="text-xl font-bold text-white mb-2">Анализируем сайт...</h3>
                 <p className="text-slate-400">ИИ изучает структуру, дизайн и SEO показатели.</p>
               </div>
            </div>
          )}

          {loadingState === LoadingState.ERROR && (
            <div className="max-w-md mx-auto text-center space-y-6">
              <div className="p-4 bg-red-900/20 border border-red-500/50 rounded-xl text-red-200">
                {error}
              </div>
              <button 
                onClick={() => setLoadingState(LoadingState.IDLE)}
                className="px-6 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-white font-medium transition-colors"
              >
                Попробовать снова
              </button>
            </div>
          )}

          {result && (
             <div className="w-full">
                <div className="flex justify-end mb-6">
                  <button 
                    onClick={handleReset}
                    className="text-sm text-slate-400 hover:text-white flex items-center gap-2 transition-colors"
                  >
                    ← Проверить другой сайт
                  </button>
                </div>
                <AuditReport result={result} />
             </div>
          )}

        </main>

        <footer className="mt-20 py-8 border-t border-slate-800 text-center text-slate-500 text-sm">
          <p>© {new Date().getFullYear()} WebAuditor AI. Built with React & Google Gemini.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
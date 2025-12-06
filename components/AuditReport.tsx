import React from 'react';
import ReactMarkdown from 'react-markdown';
import { AuditResult } from '../types';
import ScoreChart from './ScoreChart';
import { CheckCircle2, AlertTriangle, Info, ExternalLink } from 'lucide-react';

interface AuditReportProps {
  result: AuditResult;
}

const AuditReport: React.FC<AuditReportProps> = ({ result }) => {
  return (
    <div className="w-full max-w-5xl mx-auto animate-fade-in-up">
      {/* Header Summary Card */}
      <div className="bg-slate-800 rounded-3xl p-8 mb-8 border border-slate-700 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        
        <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
          <div className="flex-shrink-0">
             <ScoreChart score={result.overallScore} />
          </div>
          <div className="flex-grow text-center md:text-left">
            <h2 className="text-2xl font-bold text-white mb-4">Результат аудита</h2>
            <div className="prose prose-invert prose-sm max-w-none text-slate-300">
               <ReactMarkdown>{result.summary}</ReactMarkdown>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Detailed Sections */}
        <div className="lg:col-span-2 space-y-6">
          {result.sections.map((section, idx) => {
            if (section.title.toLowerCase().includes('резюме') || section.title.toLowerCase().includes('summary')) return null; // Skip summary as it's shown above

            let Icon = Info;
            let colorClass = "text-blue-400";
            let bgClass = "bg-blue-400/10 border-blue-400/20";

            if (section.title.toLowerCase().includes('seo')) {
              Icon = GlobeIcon;
              colorClass = "text-purple-400";
              bgClass = "bg-purple-400/10 border-purple-400/20";
            } else if (section.title.toLowerCase().includes('ui') || section.title.toLowerCase().includes('дизайн')) {
              Icon = PaletteIcon;
              colorClass = "text-pink-400";
              bgClass = "bg-pink-400/10 border-pink-400/20";
            } else if (section.title.toLowerCase().includes('тех') || section.title.toLowerCase().includes('производительность')) {
              Icon = ZapIcon;
              colorClass = "text-amber-400";
              bgClass = "bg-amber-400/10 border-amber-400/20";
            } else if (section.title.toLowerCase().includes('чек-лист') || section.title.toLowerCase().includes('план')) {
              Icon = CheckListIcon;
              colorClass = "text-green-400";
              bgClass = "bg-green-400/10 border-green-400/20";
            }

            return (
              <div key={idx} className={`rounded-2xl p-6 border ${bgClass} transition-all hover:shadow-lg hover:shadow-${colorClass.split('-')[1]}-500/5`}>
                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-2 rounded-lg bg-slate-900/50 ${colorClass}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-100">{section.title}</h3>
                </div>
                <div className="prose prose-invert prose-slate max-w-none">
                  <ReactMarkdown 
                     components={{
                       ul: ({node, ...props}) => <ul className="space-y-2 my-2" {...props} />,
                       li: ({node, ...props}) => (
                         <li className="flex items-start gap-2" {...props}>
                           <span className={`mt-1.5 h-1.5 w-1.5 rounded-full flex-shrink-0 ${colorClass.replace('text', 'bg')}`} />
                           <span>{props.children}</span>
                         </li>
                       ),
                       strong: ({node, ...props}) => <span className={`font-semibold ${colorClass}`} {...props} />
                     }}
                  >
                    {section.content}
                  </ReactMarkdown>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Grounding / Info */}
        <div className="space-y-6">
          <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700 sticky top-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <ExternalLink className="h-5 w-5 text-cyan-400" />
              <span>Источники данных</span>
            </h3>
            {result.groundingUrls.length > 0 ? (
              <ul className="space-y-3">
                {result.groundingUrls.map((url, i) => (
                  <li key={i} className="text-sm">
                    <a 
                      href={url.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="block p-3 rounded-lg bg-slate-900/50 hover:bg-slate-700 transition-colors border border-slate-700/50 group"
                    >
                      <div className="font-medium text-cyan-400 mb-1 group-hover:text-cyan-300 truncate">{url.title}</div>
                      <div className="text-slate-500 text-xs truncate">{url.uri}</div>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-slate-500 text-sm italic p-4 text-center bg-slate-900/50 rounded-lg">
                ИИ использовал внутренние знания и анализ скриншота для формирования этого отчета.
              </div>
            )}
            
            <div className="mt-6 pt-6 border-t border-slate-700">
               <div className="flex items-start gap-3 p-3 bg-yellow-900/20 border border-yellow-700/30 rounded-lg">
                  <AlertTriangle className="h-5 w-5 text-yellow-500 flex-shrink-0" />
                  <p className="text-xs text-yellow-200/80">
                    Этот отчет сгенерирован ИИ. Оценки и рекомендации являются приблизительными и не заменяют профессиональный ручной аудит.
                  </p>
               </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

// Helper Icons
const GlobeIcon = (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>;
const PaletteIcon = (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19l7-7 3 3-7 7-3-3z"></path><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"></path><path d="M2 2l7.586 7.586"></path><circle cx="11" cy="11" r="2"></circle></svg>;
const ZapIcon = (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>;
const CheckListIcon = (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>;

export default AuditReport;
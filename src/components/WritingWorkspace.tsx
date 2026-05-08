import { useState } from 'react';
import { writingHints, writingPrompts } from '../data/mockData';
import { FileText, Info, Send, Loader2, Target } from 'lucide-react';
import { analyzeEssay } from '../services/geminiService';
import Markdown from 'react-markdown';

export function WritingWorkspace() {
  const [text, setText] = useState("");
  const [selectedPrompt, setSelectedPrompt] = useState(writingPrompts[0]);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const wordCount = text.trim() === "" ? 0 : text.trim().split(/\s+/).length;

  const handleGetFeedback = async () => {
    if (wordCount === 0) return;
    setIsSynthesizing(true);
    setFeedback(null);
    try {
      const result = await analyzeEssay(selectedPrompt, text);
      setFeedback(result);
    } catch (error) {
      console.error(error);
      setFeedback("Sorry, I couldn't generate feedback at this time.");
    } finally {
      setIsSynthesizing(false);
    }
  };

  return (
    <div className="w-full h-full flex flex-col">
      <div className="mb-8 border-b border-slate-100 pb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 mb-1">Writing Workspace</h2>
          <p className="text-slate-500 font-medium text-sm">Academic essay drafting tool.</p>
        </div>
        <div className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-sm">
          <FileText className="w-4 h-4 text-blue-600" />
          <span className="font-bold text-slate-700 text-sm">{wordCount}</span>
          <span className="text-slate-500 text-sm font-medium">words</span>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-stretch w-full min-h-[500px]">
        
        {/* Editor Area */}
        <div className="flex-1 flex flex-col gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Select Essay Topic:</label>
              <div className="relative">
                <Target className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <select 
                  value={selectedPrompt}
                  onChange={(e) => setSelectedPrompt(e.target.value)}
                  className="w-full pl-10 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
                >
                  {writingPrompts.map((p, i) => (
                    <option key={i} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex-1 w-full flex flex-col rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 border border-slate-200 transition-shadow min-h-[300px]">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Start drafting your essay here..."
                className="flex-1 w-full p-6 text-base md:text-lg font-medium leading-relaxed bg-slate-50 outline-none resize-vertical placeholder:text-slate-400 text-slate-800 min-h-[300px]"
                spellCheck="false"
              />
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleGetFeedback}
                disabled={isSynthesizing || wordCount === 0}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold transition-colors shadow-sm"
              >
                {isSynthesizing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                Get AI Feedback
              </button>
            </div>
          </div>

          {/* Feedback Area */}
          {feedback && (
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 shadow-sm mb-6">
              <h3 className="text-lg font-bold text-blue-900 mb-4 flex items-center gap-2">
                <Info className="w-5 h-5 text-blue-600" /> AI Feedback
              </h3>
              <div className="prose prose-slate prose-blue max-w-none prose-p:leading-relaxed prose-li:text-slate-700">
                <Markdown>{feedback}</Markdown>
              </div>
            </div>
          )}
        </div>

        {/* Hints Sidebar */}
        <div className="w-full lg:w-[350px] shrink-0 bg-slate-50 rounded-2xl border border-slate-200 p-6 flex flex-col self-start overflow-y-auto max-h-[800px]">
          <div className="flex items-center gap-2 mb-6">
            <Info className="w-5 h-5 text-blue-600" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">Structure Guide</h3>
          </div>
          
          <div className="space-y-6">
            {writingHints.map((hint, idx) => (
              <div key={idx} className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
                <h4 className="font-bold text-slate-800 mb-3 text-sm">{hint.section}</h4>
                <ul className="space-y-3">
                  {hint.tips.map((tip, tIdx) => {
                    const isDo = tip.startsWith("DO:");
                    const isDont = tip.startsWith("DON'T:");
                    return (
                    <li key={tIdx} className="text-sm flex items-start">
                      <span className={`w-1.5 h-1.5 rounded-full mt-1.5 mr-2 shrink-0 ${isDo ? 'bg-emerald-500' : isDont ? 'bg-red-500' : 'bg-blue-500'}`}></span>
                      <span className={`font-medium leading-relaxed ${isDo ? 'text-emerald-700' : isDont ? 'text-red-700' : 'text-slate-600'}`}>
                        {isDo || isDont ? tip.split(':')[1].trim() : tip}
                      </span>
                    </li>
                  )})}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

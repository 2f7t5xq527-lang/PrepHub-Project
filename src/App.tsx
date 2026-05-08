import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Analytics } from '@vercel/analytics/react';
import { Dashboard } from './components/Dashboard';
import { GrammarHub } from './components/GrammarHub';
import { VocabularyFlashcards } from './components/VocabularyFlashcards';
import { SpeakingEngine } from './components/SpeakingEngine';
import { WritingWorkspace } from './components/WritingWorkspace';
import { ProgressTracker } from './components/ProgressTracker';
import { GraduationCap, LayoutDashboard } from 'lucide-react';

export default function App() {
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [timeTracker, setTimeTracker] = useState<Record<string, number>>({
    grammar: 0,
    vocabulary: 0,
    speaking: 0,
    writing: 0,
  });

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (activeModule) {
      interval = setInterval(() => {
        setTimeTracker(prev => ({
          ...prev,
          [activeModule]: (prev[activeModule] || 0) + 1
        }));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeModule]);

  return (
    <>
      <Analytics />
      <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => setActiveModule(null)}
          >
            <div className="bg-blue-600 text-white p-2 rounded-lg group-hover:bg-blue-700 transition-colors">
              <GraduationCap className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">PrepHub</h1>
            <span className="hidden sm:inline-block ml-2 px-2 py-0.5 bg-blue-50 text-blue-700 text-xs font-semibold rounded-full border border-blue-100">
              B1/B2 Pro
            </span>
          </div>
          
          <div className="flex items-center gap-4">
            {activeModule && (
              <button 
                onClick={() => setActiveModule(null)}
                className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600 transition-colors"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
              </button>
            )}
            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-semibold text-sm border border-slate-300">
              O
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <main className="flex-1 max-w-7xl mx-auto px-6 py-8 flex flex-col xl:flex-row gap-8 w-full">
        {/* Main Content Area */}
        <div className="flex-1 w-full flex flex-col">
          <AnimatePresence mode="wait">
            {!activeModule ? (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="w-full"
              >
                <Dashboard onSelectModule={setActiveModule} />
              </motion.div>
            ) : (
              <motion.div
                key={activeModule}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="w-full bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8"
              >
                {activeModule === 'grammar' && <GrammarHub />}
                {activeModule === 'vocabulary' && <VocabularyFlashcards />}
                {activeModule === 'speaking' && <SpeakingEngine />}
                {activeModule === 'writing' && <WritingWorkspace />}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Sidebar */}
        <div className="w-full xl:w-80 shrink-0">
          <div className="sticky top-24">
            <ProgressTracker timeTracker={timeTracker} />
          </div>
        </div>
      </main>
    </div>
    </>
  );
}

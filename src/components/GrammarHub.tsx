import { useState } from 'react';
import { grammarTopics } from '../data/mockData';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, XCircle } from 'lucide-react';

export function GrammarHub() {
  const [activeQuiz, setActiveQuiz] = useState<string | null>(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);

  const activeTopic = grammarTopics.find(t => t.id === activeQuiz);

  const startQuiz = (id: string) => {
    setActiveQuiz(id);
    setCurrentQuestionIdx(0);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setScore(0);
  };

  const handleAnswer = (optionIdx: number) => {
    if (isAnswered) return;
    setSelectedAnswer(optionIdx);
    setIsAnswered(true);
    if (activeTopic?.questions[currentQuestionIdx].answer === optionIdx) {
      setScore(s => s + 1);
    }
  };

  const nextQuestion = () => {
    if (!activeTopic) return;
    if (currentQuestionIdx < activeTopic.questions.length - 1) {
      setCurrentQuestionIdx(curr => curr + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      setIsAnswered(true);
    }
  };

  if (activeQuiz && activeTopic) {
    const question = activeTopic.questions[currentQuestionIdx];
    const isFinished = isAnswered && currentQuestionIdx === activeTopic.questions.length - 1;

    return (
      <div className="w-full">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{activeTopic.title}</h2>
          <span className="px-3 py-1 bg-blue-50 text-blue-700 text-sm font-semibold rounded-full border border-blue-100">
            {activeTopic.level} Level
          </span>
        </div>
        
        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-8">
          <div 
            className="h-full bg-blue-600 transition-all duration-300" 
            style={{ width: `${((currentQuestionIdx + (isFinished ? 1 : 0)) / activeTopic.questions.length) * 100}%` }}
          />
        </div>

        {!isFinished || !isAnswered ? (
          <motion.div
            key={currentQuestionIdx}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <p className="text-xl font-medium text-slate-800 leading-relaxed mb-8">
              {question.question}
            </p>
            
            <div className="space-y-3">
              {question.options.map((opt, idx) => {
                let btnColor = "border-slate-200 hover:border-blue-400 bg-white hover:bg-slate-50";
                if (isAnswered) {
                  if (idx === question.answer) btnColor = "bg-green-50 border-green-500 text-green-900";
                  else if (idx === selectedAnswer) btnColor = "bg-red-50 border-red-400 text-red-900";
                  else btnColor = "opacity-50 border-slate-200 bg-white";
                }

                return (
                  <button
                    key={idx}
                    onClick={() => handleAnswer(idx)}
                    disabled={isAnswered}
                    className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between ${btnColor} shadow-sm`}
                  >
                    <span className="font-medium">{opt}</span>
                    {isAnswered && idx === question.answer && <CheckCircle2 className="w-5 h-5 text-green-600" />}
                    {isAnswered && idx === selectedAnswer && idx !== question.answer && <XCircle className="w-5 h-5 text-red-500" />}
                  </button>
                )
              })}
            </div>

            <AnimatePresence>
              {isAnswered && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="pt-6 flex justify-end"
                >
                  <button
                    onClick={nextQuestion}
                    className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors shadow-sm"
                  >
                    {currentQuestionIdx === activeTopic.questions.length - 1 ? 'See Results' : 'Continue'}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            <h3 className="text-3xl font-bold text-slate-800 mb-2">Quiz Completed!</h3>
            <p className="text-slate-500 mb-8">You scored {score} out of {activeTopic.questions.length}</p>
            <button
              onClick={() => setActiveQuiz(null)}
              className="bg-slate-100 text-slate-700 px-6 py-3 rounded-xl font-semibold hover:bg-slate-200 transition-colors"
            >
              Return to Grammar Catalog
            </button>
          </motion.div>
        )}
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Grammar Catalog</h2>
        <p className="text-slate-500 font-medium tracking-wide">Select a structural topic to commence assessment.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {grammarTopics.map((topic) => (
          <button
            key={topic.id}
            onClick={() => startQuiz(topic.id)}
            className="flex flex-col p-6 bg-white border border-slate-200 rounded-2xl hover:border-blue-400 hover:shadow-md transition-all text-left group"
          >
            <div className="flex justify-between w-full mb-4">
              <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded-md">
                {topic.level}
              </span>
              <span className="text-xs font-semibold text-slate-400">
                {topic.questions.length} Items
              </span>
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">{topic.title}</h3>
            <div className="mt-4 text-blue-600 text-sm font-semibold flex items-center">
              Start Quiz <span className="ml-1 transform group-hover:translate-x-1 transition-transform">→</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

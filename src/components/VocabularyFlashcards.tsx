import React, { useState } from 'react';
import { vocabularyList } from '../data/mockData';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, CornerRightUp, Volume2 } from 'lucide-react';

export function VocabularyFlashcards() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const nextCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % vocabularyList.length);
    }, 150);
  };

  const prevCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + vocabularyList.length) % vocabularyList.length);
    }, 150);
  };

  const word = vocabularyList[currentIndex];

  const playAudio = (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(word.word);
      utterance.lang = 'en-US';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      <div className="w-full mb-8 text-center">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Vocabulary Builder</h2>
        <div className="text-sm font-semibold text-slate-400">
          Card {currentIndex + 1} of {vocabularyList.length}
        </div>
      </div>

      <div 
        className="relative w-full aspect-[4/3] max-w-md cursor-pointer perspective-[1200px] mb-8"
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6, type: "spring", stiffness: 100, damping: 20 }}
          style={{ transformStyle: "preserve-3d" }}
          className="w-full h-full relative"
        >
          {/* Front */}
          <div 
            style={{ backfaceVisibility: "hidden" }}
            className="absolute inset-0 bg-white border border-slate-200 rounded-3xl p-8 flex flex-col items-center justify-center shadow-sm"
          >
            <div className="absolute top-6 left-6 text-xs uppercase tracking-widest text-slate-400 font-bold flex items-center justify-between w-[calc(100%-3rem)]">
              <span>Term</span>
              <button 
                onClick={playAudio} 
                className="p-2 -mr-2 bg-blue-50 hover:bg-blue-100 rounded-full text-blue-600 transition-colors"
                title="Listen to pronunciation"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
            
            <h3 className="text-4xl sm:text-5xl font-bold text-slate-800 tracking-tight">{word.word}</h3>
            
            <div className="absolute bottom-6 font-sans text-xs uppercase tracking-widest font-bold text-slate-400 flex items-center gap-2">
              <CornerRightUp className="w-4 h-4" /> Tap to flip
            </div>
          </div>

          {/* Back */}
          <div 
            style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
            className="absolute inset-0 bg-blue-600 text-white rounded-3xl p-8 flex flex-col items-center justify-center text-center shadow-md border border-blue-700"
          >
            <div className="absolute top-6 left-6 text-xs uppercase tracking-widest text-blue-200 font-bold">Definition</div>
            
            <h4 className="text-xl sm:text-2xl mb-6 font-semibold max-w-sm">{word.meaning}</h4>
            <div className="w-12 h-1 bg-blue-400 rounded-full mb-6"></div>
            <p className="text-base sm:text-lg text-blue-100 font-medium max-w-sm italic">"{word.example}"</p>
          </div>
        </motion.div>
      </div>

      <div className="flex items-center gap-6">
        <button 
          onClick={prevCard}
          className="w-12 h-12 bg-white border border-slate-200 rounded-full flex items-center justify-center hover:bg-slate-50 text-slate-600 transition-colors shadow-sm"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <button 
          onClick={() => setIsFlipped(!isFlipped)}
          className="px-6 py-3 bg-blue-50 text-blue-700 font-semibold rounded-full hover:bg-blue-100 transition-colors border border-blue-200"
        >
          Translate Card
        </button>
        <button 
          onClick={nextCard}
          className="w-12 h-12 bg-white border border-slate-200 rounded-full flex items-center justify-center hover:bg-slate-50 text-slate-600 transition-colors shadow-sm"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

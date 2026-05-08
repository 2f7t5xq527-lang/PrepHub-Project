import { motion } from 'motion/react';
import { BookOpen, Mic, PenLine, TextQuote } from 'lucide-react';

interface DashboardProps {
  onSelectModule: (moduleId: string) => void;
}

export function Dashboard({ onSelectModule }: DashboardProps) {
  const cards = [
    {
      id: 'grammar',
      title: 'Grammar Details',
      description: 'Master B1 & B2 tense structures, conditionals, and advanced modals.',
      icon: <TextQuote className="w-6 h-6 text-blue-600" />,
    },
    {
      id: 'vocabulary',
      title: 'Vocabulary Builder',
      description: 'Expand your academic and daily vocabulary with interactive flashcards.',
      icon: <BookOpen className="w-6 h-6 text-blue-600" />,
    },
    {
      id: 'speaking',
      title: 'Speaking Engine',
      description: 'Generate academic discussion topics and structured response phrases.',
      icon: <Mic className="w-6 h-6 text-blue-600" />,
    },
    {
      id: 'writing',
      title: 'Writing Workspace',
      description: 'Draft essays with guided structural hints and real-time word counting.',
      icon: <PenLine className="w-6 h-6 text-blue-600" />,
    }
  ];

  return (
    <div className="w-full">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Welcome back, Student</h2>
        <p className="text-slate-500 font-medium tracking-wide">Continue your B1/B2 English mastery journey.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cards.map((card, index) => (
          <motion.button
            key={card.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            onClick={() => onSelectModule(card.id)}
            className="flex flex-col items-start p-6 bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-300 transition-all text-left group"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              {card.icon}
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">{card.title}</h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              {card.description}
            </p>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

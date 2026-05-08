import { Clock } from 'lucide-react';

export function ProgressTracker({ timeTracker }: { timeTracker: Record<string, number> }) {
  const modules = [
    { id: 'grammar', label: 'Grammar Details' },
    { id: 'vocabulary', label: 'Vocabulary Builder' },
    { id: 'speaking', label: 'Speaking Engine' },
    { id: 'writing', label: 'Writing Workspace' },
  ];

  const totalSeconds = Object.values(timeTracker).reduce((acc, curr) => acc + curr, 0);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-bold text-slate-800 tracking-tight">Today's Progress</h3>
        <Clock className="w-5 h-5 text-slate-400" />
      </div>
      
      <div className="space-y-6">
        {modules.map((mod) => {
          const seconds = timeTracker[mod.id] || 0;
          const percentage = totalSeconds > 0 ? (seconds / totalSeconds) * 100 : 0;
          
          return (
            <div key={mod.id}>
              <div className="flex justify-between text-sm mb-2 font-medium text-slate-700">
                <span>{mod.label}</span>
                <span className="text-slate-500">{formatTime(seconds)}</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-600 transition-all duration-1000 ease-out rounded-full" 
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
      
      <div className="mt-8 pt-4 border-t border-slate-100 flex justify-between items-center">
        <span className="text-sm font-semibold text-slate-500">Total Duration</span>
        <span className="text-lg font-bold text-blue-600">{formatTime(totalSeconds)}</span>
      </div>
    </div>
  );
}

import { motion } from 'framer-motion';
import { useStore } from '../store';

function getPhaseMessage(progress: number): string {
  if (progress < 30) return 'Initializing thermal grid...';
  if (progress < 60) return 'Computing airflow distribution...';
  if (progress < 90) return 'Calculating temperature fields...';
  return 'Finalizing results...';
}

export function SimulationProgress() {
  const simStatus = useStore(s => s.simStatus);
  const simProgress = useStore(s => s.simProgress);

  if (simStatus !== 'running') return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed right-4 top-16 w-[300px] bg-surface border border-brand/40 rounded-xl z-50 p-4 shadow-2xl"
      style={{ boxShadow: '0 0 30px rgba(0, 102, 255, 0.15)' }}
    >
      <div className="flex items-center gap-2 mb-3">
        <div className="w-2 h-2 rounded-full bg-brand animate-pulse" />
        <span className="text-sm font-semibold text-gray-100">Running Simulation...</span>
      </div>

      <div className="mb-2">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-gray-400">{getPhaseMessage(simProgress)}</span>
          <span className="text-brand font-medium">{Math.round(simProgress)}%</span>
        </div>
        <div className="h-2 bg-surface2 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-brand rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${simProgress}%` }}
            transition={{ duration: 0.1 }}
          />
        </div>
      </div>

      <div className="flex items-center gap-2 mt-3">
        {['Thermal', 'Airflow', 'Temps', 'Results'].map((phase, i) => {
          const threshold = i * 25;
          const done = simProgress >= threshold + 25;
          const active = simProgress >= threshold && simProgress < threshold + 25;
          return (
            <div key={phase} className="flex-1 text-center">
              <div className={`text-xs mb-0.5 ${done ? 'text-good' : active ? 'text-brand' : 'text-gray-600'}`}>
                {done ? '✓' : active ? '◈' : '○'}
              </div>
              <div className={`text-xs ${done ? 'text-good' : active ? 'text-brand' : 'text-gray-600'}`}>
                {phase}
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

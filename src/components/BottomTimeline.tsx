import { motion } from 'framer-motion';
import { useStore } from '../store';
import type { ScenarioId } from '../types';

const TIMELINE_NODES: { id: ScenarioId; label: string; date: string }[] = [
  { id: 'baseline', label: 'Baseline', date: 'Apr 2024' },
  { id: 'scenario30', label: '30-Day', date: 'May 2024' },
  { id: 'scenario60', label: '60-Day', date: 'Jun 2024' },
];

const MOCK_USERS = [
  { name: 'You', initials: 'A', online: true, color: '#0066FF' },
  { name: 'Chen', initials: 'C', online: true, color: '#00D4AA' },
  { name: 'Maria', initials: 'M', online: false, color: '#FFA726' },
];

export function BottomTimeline() {
  const activeScenarioId = useStore(s => s.activeScenarioId);
  const setActiveScenario = useStore(s => s.setActiveScenario);

  return (
    <div className="fixed bottom-0 left-0 right-0 h-20 bg-surface border-t border-surface2 z-40 flex items-center px-6 gap-8">
      {/* Timeline */}
      <div className="flex-1 flex items-center justify-center gap-0 max-w-xl mx-auto">
        {TIMELINE_NODES.map((node, idx) => {
          const isActive = node.id === activeScenarioId;
          return (
            <div key={node.id} className="flex items-center">
              {/* Connector line (before node) */}
              {idx > 0 && (
                <div className={`h-px w-16 transition-colors duration-300 ${
                  TIMELINE_NODES.findIndex(n => n.id === activeScenarioId) >= idx
                    ? 'bg-brand'
                    : 'bg-surface2'
                }`} />
              )}

              {/* Node */}
              <button
                onClick={() => setActiveScenario(node.id)}
                className="flex flex-col items-center gap-1 group"
              >
                <div className="relative">
                  <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                    isActive
                      ? 'bg-brand border-brand'
                      : 'bg-navy border-surface2 group-hover:border-brand/50'
                  }`}>
                    {isActive ? (
                      <motion.div
                        layoutId="timeline-indicator"
                        className="w-3 h-3 rounded-full bg-white"
                      />
                    ) : (
                      <div className="w-2 h-2 rounded-full bg-gray-600 group-hover:bg-gray-400 transition-colors" />
                    )}
                  </div>
                  {isActive && (
                    <div className="absolute inset-0 rounded-full border-2 border-brand animate-ping opacity-30" />
                  )}
                </div>
                <div className="text-center">
                  <div className={`text-xs font-medium transition-colors ${isActive ? 'text-brand' : 'text-gray-400 group-hover:text-gray-200'}`}>
                    {node.label}
                  </div>
                  <div className="text-xs text-gray-600">{node.date}</div>
                </div>
              </button>
            </div>
          );
        })}
      </div>

      {/* Active users */}
      <div className="flex items-center gap-3">
        <span className="text-xs text-gray-500">Active now</span>
        <div className="flex items-center gap-2">
          {MOCK_USERS.map(user => (
            <div key={user.name} className="flex items-center gap-1.5" title={user.name}>
              <div className="relative">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                  style={{ backgroundColor: user.color }}
                >
                  {user.initials}
                </div>
                <div className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border border-surface ${
                  user.online ? 'bg-good' : 'bg-gray-600'
                }`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

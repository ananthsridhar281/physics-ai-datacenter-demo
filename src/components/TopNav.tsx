import { Zap, Monitor, LayoutDashboard } from 'lucide-react';
import { useStore } from '../store';

const SCENARIO_LABELS: Record<string, string> = {
  baseline: 'Baseline — Today',
  scenario30: '30-Day Forecast — May 2024',
  scenario60: '60-Day Forecast — June 2024',
};

export function TopNav() {
  const viewMode = useStore(s => s.viewMode);
  const setViewMode = useStore(s => s.setViewMode);
  const activeScenarioId = useStore(s => s.activeScenarioId);
  const simStatus = useStore(s => s.simStatus);

  return (
    <div className="fixed top-0 left-0 right-0 h-12 bg-surface border-b border-surface2 z-50 flex items-center px-4 gap-4">
      {/* Logo */}
      <div className="flex items-center gap-2 min-w-fit">
        <Zap size={18} className="text-brand" fill="#0066FF" />
        <span className="font-semibold text-sm text-brand">Physics AI</span>
        <span className="text-surface2 text-sm">|</span>
        <span className="text-xs text-gray-400">Data Center Digital Twin</span>
      </div>

      {/* Scenario badge — centered */}
      <div className="flex-1 flex justify-center">
        <div className="px-3 py-1 bg-surface2 rounded-full text-xs font-medium text-gray-300 border border-surface2">
          {SCENARIO_LABELS[activeScenarioId] ?? activeScenarioId}
        </div>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-3 min-w-fit">
        {/* View toggle */}
        <div className="flex bg-navy rounded-md border border-surface2 overflow-hidden">
          <button
            onClick={() => setViewMode('3d')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors ${
              viewMode === '3d' ? 'bg-brand text-white' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Monitor size={12} />
            3D View
          </button>
          <button
            onClick={() => setViewMode('dashboard')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors ${
              viewMode === 'dashboard' ? 'bg-brand text-white' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <LayoutDashboard size={12} />
            Dashboard
          </button>
        </div>

        {/* Sim status pill */}
        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
          simStatus === 'running'
            ? 'bg-amber-900/30 text-warn border-warn/40 animate-pulse'
            : simStatus === 'done'
            ? 'bg-green-900/30 text-good border-good/40'
            : 'bg-surface2 text-gray-500 border-surface2'
        }`}>
          <div className={`w-1.5 h-1.5 rounded-full ${
            simStatus === 'running' ? 'bg-warn animate-ping' :
            simStatus === 'done' ? 'bg-good' : 'bg-gray-600'
          }`} />
          {simStatus === 'running' ? 'Simulating...' : simStatus === 'done' ? 'Sim Complete' : 'Idle'}
        </div>

        {/* User avatar */}
        <div className="w-7 h-7 rounded-full bg-brand flex items-center justify-center text-xs font-bold text-white">
          A
        </div>
      </div>
    </div>
  );
}

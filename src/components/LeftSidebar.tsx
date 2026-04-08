import { useState } from 'react';
import { Calendar, GitBranch, Settings, CheckCircle, AlertTriangle, XCircle, Clock } from 'lucide-react';
import { useStore } from '../store';
import type { ScenarioId } from '../types';

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  pending: { label: 'Pending', className: 'bg-yellow-900/40 text-warn border-warn/30' },
  approved: { label: 'Approved', className: 'bg-blue-900/40 text-brand border-brand/30' },
  scheduled: { label: 'Scheduled', className: 'bg-green-900/40 text-good border-good/30' },
  deployed: { label: 'Deployed', className: 'bg-surface2 text-gray-400 border-surface2' },
};

const VALIDATION_ICON: Record<string, React.ReactNode> = {
  ok: <CheckCircle size={12} className="text-good" />,
  warning: <AlertTriangle size={12} className="text-warn" />,
  error: <XCircle size={12} className="text-danger" />,
  none: <Clock size={12} className="text-gray-500" />,
};

export function LeftSidebar() {
  const [activeTab, setActiveTab] = useState<'scenarios' | 'changes' | 'controls'>('scenarios');
  const activeScenarioId = useStore(s => s.activeScenarioId);
  const setActiveScenario = useStore(s => s.setActiveScenario);
  const scenarios = useStore(s => s.scenarios);
  const changeRequests = useStore(s => s.changeRequests);
  const openValidationDialog = useStore(s => s.openValidationDialog);
  const thermalOverlayOn = useStore(s => s.thermalOverlayOn);
  const airflowOn = useStore(s => s.airflowOn);
  const toggleThermalOverlay = useStore(s => s.toggleThermalOverlay);
  const toggleAirflow = useStore(s => s.toggleAirflow);
  const startSimulation = useStore(s => s.startSimulation);
  const setCameraPreset = useStore(s => s.setCameraPreset);
  const cameraPreset = useStore(s => s.cameraPreset);

  return (
    <div className="fixed left-0 top-12 bottom-20 w-[280px] bg-surface border-r border-surface2 z-40 flex flex-col">
      {/* Tab bar */}
      <div className="flex border-b border-surface2">
        <button
          onClick={() => setActiveTab('scenarios')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium transition-colors ${
            activeTab === 'scenarios' ? 'text-brand border-b-2 border-brand' : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          <GitBranch size={12} />
          Scenarios
        </button>
        <button
          onClick={() => setActiveTab('changes')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium transition-colors ${
            activeTab === 'changes' ? 'text-brand border-b-2 border-brand' : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          <Calendar size={12} />
          Changes
        </button>
        <button
          onClick={() => setActiveTab('controls')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium transition-colors ${
            activeTab === 'controls' ? 'text-brand border-b-2 border-brand' : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          <Settings size={12} />
          Controls
        </button>
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {activeTab === 'scenarios' && (
          <>
            <p className="text-xs text-gray-500 mb-3 uppercase tracking-wider">Time Scenarios</p>
            {(Object.values(scenarios) as typeof scenarios[ScenarioId][]).map(scenario => {
              const isActive = scenario.id === activeScenarioId;
              const changesCount = scenario.pendingChanges.length;
              return (
                <button
                  key={scenario.id}
                  onClick={() => setActiveScenario(scenario.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-all ${
                    isActive
                      ? 'bg-brand/10 border-brand/50 border-l-2 border-l-brand'
                      : 'bg-navy border-surface2 hover:bg-surface2 border-l-2 border-l-transparent'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-sm font-medium ${isActive ? 'text-brand' : 'text-gray-200'}`}>
                      {scenario.label}
                    </span>
                    {isActive && (
                      <span className="text-xs bg-brand/20 text-brand px-1.5 py-0.5 rounded">Active</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mb-2">{scenario.date}</p>
                  <p className="text-xs text-gray-400">{scenario.description}</p>
                  {changesCount > 0 && (
                    <div className="mt-2 text-xs text-warn flex items-center gap-1">
                      <AlertTriangle size={10} />
                      {changesCount} change{changesCount > 1 ? 's' : ''} applied
                    </div>
                  )}
                </button>
              );
            })}
          </>
        )}

        {activeTab === 'changes' && (
          <>
            <p className="text-xs text-gray-500 mb-3 uppercase tracking-wider">Change Requests</p>
            {changeRequests.map(cr => {
              const badge = STATUS_BADGE[cr.status];
              return (
                <div key={cr.id} className="p-3 bg-navy rounded-lg border border-surface2">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <span className="text-xs font-mono text-gray-500">{cr.id}</span>
                    <div className="flex items-center gap-1">
                      {VALIDATION_ICON[cr.validationStatus]}
                    </div>
                  </div>
                  <p className="text-xs text-gray-200 font-medium mb-2 leading-tight">{cr.title}</p>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${badge.className}`}>
                      {badge.label}
                    </span>
                    <span className="text-xs text-gray-500">{cr.scheduledDate}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">{cr.cabinetId}</span>
                    <button
                      onClick={() => openValidationDialog(cr.id)}
                      className="text-xs text-brand hover:text-blue-300 border border-brand/30 px-2 py-0.5 rounded transition-colors"
                    >
                      Validate
                    </button>
                  </div>
                </div>
              );
            })}
          </>
        )}

        {activeTab === 'controls' && (
          <>
            <p className="text-xs text-gray-500 mb-3 uppercase tracking-wider">Visualization</p>

            {/* Toggle buttons */}
            <button
              onClick={toggleThermalOverlay}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border text-sm font-medium transition-all ${
                thermalOverlayOn
                  ? 'bg-orange-900/30 border-orange-500/50 text-orange-300'
                  : 'bg-navy border-surface2 text-gray-400 hover:border-surface2 hover:text-gray-200'
              }`}
            >
              <span className="text-lg">🌡️</span>
              <span>Thermal Overlay</span>
              <span className={`ml-auto text-xs px-2 py-0.5 rounded-full ${thermalOverlayOn ? 'bg-orange-500/30 text-orange-300' : 'bg-surface2 text-gray-500'}`}>
                {thermalOverlayOn ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              onClick={toggleAirflow}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border text-sm font-medium transition-all ${
                airflowOn
                  ? 'bg-cyan-900/30 border-cyan-500/50 text-cyan-300'
                  : 'bg-navy border-surface2 text-gray-400 hover:border-surface2 hover:text-gray-200'
              }`}
            >
              <span className="text-lg">💨</span>
              <span>Airflow</span>
              <span className={`ml-auto text-xs px-2 py-0.5 rounded-full ${airflowOn ? 'bg-cyan-500/30 text-cyan-300' : 'bg-surface2 text-gray-500'}`}>
                {airflowOn ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              onClick={startSimulation}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border border-brand/40 bg-brand/10 text-brand text-sm font-medium hover:bg-brand/20 transition-all"
            >
              <span>▶</span>
              <span>Run Simulation</span>
            </button>

            <div className="border-t border-surface2 pt-3 mt-1">
              <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">Camera</p>
              {(['overview', 'row', 'cabinet'] as const).map(preset => (
                <button
                  key={preset}
                  onClick={() => setCameraPreset(preset)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium mb-1 transition-all ${
                    cameraPreset === preset
                      ? 'bg-brand/10 text-brand border border-brand/30'
                      : 'text-gray-400 hover:text-gray-200 hover:bg-surface2'
                  }`}
                >
                  {preset === 'overview' ? '🔭 Overview' : preset === 'row' ? '📐 Row View' : '🎯 Cabinet View'}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

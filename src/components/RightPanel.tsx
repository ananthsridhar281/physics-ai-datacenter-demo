import { X, Thermometer, Zap, Wind, Server, Focus } from 'lucide-react';
import { RadialBarChart, RadialBar, ResponsiveContainer, Tooltip } from 'recharts';
import { useStore } from '../store';
import type { Cabinet } from '../types';

function StatusBadge({ status }: { status: Cabinet['status'] }) {
  const cfg = {
    GREEN: 'bg-green-900/40 text-good border-good/30',
    AMBER: 'bg-yellow-900/40 text-warn border-warn/30',
    RED: 'bg-red-900/40 text-danger border-danger/30',
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${cfg[status]}`}>
      {status}
    </span>
  );
}

function MetricBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="mb-3">
      <div className="flex justify-between text-xs mb-1">
        <span className="text-gray-400">{label}</span>
        <span className="text-gray-200 font-medium">{value.toFixed(1)} / {max} kW</span>
      </div>
      <div className="h-1.5 bg-surface2 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

function RoomStats() {
  const cabinets = useStore(s => s.cabinets);

  const totalPower = cabinets.reduce((a, c) => a + c.powerKw, 0);
  const totalPowerCap = cabinets.reduce((a, c) => a + c.powerCapKw, 0);
  const totalCooling = cabinets.reduce((a, c) => a + c.coolingKw, 0);
  const totalCoolingCap = cabinets.reduce((a, c) => a + c.coolingCapKw, 0);
  const green = cabinets.filter(c => c.status === 'GREEN').length;
  const amber = cabinets.filter(c => c.status === 'AMBER').length;
  const red = cabinets.filter(c => c.status === 'RED').length;
  const pue = 1 + (totalCooling / Math.max(totalPower, 1)) * 0.3;

  const alerts = cabinets
    .filter(c => c.status !== 'GREEN')
    .slice(0, 5)
    .map(c => ({
      id: c.id,
      msg: c.status === 'RED'
        ? `${c.id}: Critical — ${c.powerKw.toFixed(1)}kW / ${c.powerCapKw}kW`
        : `${c.id}: High load — ${c.powerKw.toFixed(1)}kW`,
      status: c.status,
    }));

  return (
    <div className="p-3 space-y-4">
      <div>
        <p className="text-xs text-gray-500 uppercase tracking-wider mb-3">Room Overview</p>

        {/* KPI grid */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="bg-navy rounded-lg p-2.5 border border-surface2">
            <div className="flex items-center gap-1.5 mb-1">
              <Zap size={12} className="text-brand" />
              <span className="text-xs text-gray-500">Power</span>
            </div>
            <div className="text-lg font-bold text-gray-100">{totalPower.toFixed(0)}<span className="text-xs text-gray-500 ml-1">kW</span></div>
            <div className="text-xs text-gray-500">of {totalPowerCap.toFixed(0)} kW</div>
          </div>
          <div className="bg-navy rounded-lg p-2.5 border border-surface2">
            <div className="flex items-center gap-1.5 mb-1">
              <Wind size={12} className="text-teal" />
              <span className="text-xs text-gray-500">Cooling</span>
            </div>
            <div className="text-lg font-bold text-gray-100">{totalCooling.toFixed(0)}<span className="text-xs text-gray-500 ml-1">kW</span></div>
            <div className="text-xs text-gray-500">of {totalCoolingCap.toFixed(0)} kW</div>
          </div>
          <div className="bg-navy rounded-lg p-2.5 border border-surface2">
            <div className="flex items-center gap-1.5 mb-1">
              <Server size={12} className="text-warn" />
              <span className="text-xs text-gray-500">PUE</span>
            </div>
            <div className="text-lg font-bold text-gray-100">{pue.toFixed(2)}</div>
            <div className="text-xs text-gray-500">target &lt; 1.40</div>
          </div>
          <div className="bg-navy rounded-lg p-2.5 border border-surface2">
            <div className="flex items-center gap-1.5 mb-1">
              <Thermometer size={12} className="text-orange-400" />
              <span className="text-xs text-gray-500">Avg Temp</span>
            </div>
            <div className="text-lg font-bold text-gray-100">
              {(cabinets.reduce((a, c) => a + c.temperature, 0) / cabinets.length).toFixed(1)}
              <span className="text-xs text-gray-500 ml-1">°C</span>
            </div>
            <div className="text-xs text-gray-500">inlet</div>
          </div>
        </div>

        {/* Cabinet status */}
        <div className="bg-navy rounded-lg p-3 border border-surface2 mb-4">
          <p className="text-xs text-gray-500 mb-2">Cabinet Status (200 total)</p>
          <div className="flex gap-3">
            <div className="flex-1 text-center">
              <div className="text-xl font-bold text-good">{green}</div>
              <div className="text-xs text-gray-500">OK</div>
            </div>
            <div className="flex-1 text-center">
              <div className="text-xl font-bold text-warn">{amber}</div>
              <div className="text-xs text-gray-500">Warn</div>
            </div>
            <div className="flex-1 text-center">
              <div className="text-xl font-bold text-danger">{red}</div>
              <div className="text-xs text-gray-500">Critical</div>
            </div>
          </div>
        </div>
      </div>

      {/* Active alerts */}
      {alerts.length > 0 && (
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Active Alerts</p>
          <div className="space-y-1">
            {alerts.map(alert => (
              <div
                key={alert.id}
                className={`text-xs px-2.5 py-2 rounded border flex items-center gap-2 ${
                  alert.status === 'RED'
                    ? 'bg-red-900/20 border-danger/30 text-danger'
                    : 'bg-yellow-900/20 border-warn/30 text-warn'
                }`}
              >
                <div className="w-1.5 h-1.5 rounded-full bg-current flex-shrink-0" />
                {alert.msg}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function CabinetDetail({ cabinetId }: { cabinetId: string }) {
  const cabinets = useStore(s => s.cabinets);
  const changeRequests = useStore(s => s.changeRequests);
  const selectCabinet = useStore(s => s.selectCabinet);
  const setCameraPreset = useStore(s => s.setCameraPreset);

  const cab = cabinets.find(c => c.id === cabinetId);
  if (!cab) return null;

  const relatedChanges = changeRequests.filter(cr => cr.cabinetId === cabinetId);

  const radialData = [
    { name: 'Power', value: Math.round((cab.powerKw / cab.powerCapKw) * 100), fill: '#0066FF' },
    { name: 'Cooling', value: Math.round((cab.coolingKw / cab.coolingCapKw) * 100), fill: '#00D4AA' },
    { name: 'Space', value: Math.round((cab.usedU / cab.totalU) * 100), fill: '#FFA726' },
  ];

  return (
    <div className="p-3">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-base font-bold text-gray-100">{cab.id}</span>
            <StatusBadge status={cab.status} />
          </div>
          <div className="text-xs text-gray-500 mt-0.5">Row {cab.row} · Col {cab.col}</div>
        </div>
        <button
          onClick={() => selectCabinet(null)}
          className="p-1.5 hover:bg-surface2 rounded-lg transition-colors text-gray-500"
        >
          <X size={14} />
        </button>
      </div>

      {/* Temperature */}
      <div className="bg-navy rounded-lg p-2.5 border border-surface2 mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Thermometer size={14} className="text-orange-400" />
          <span className="text-xs text-gray-400">Inlet Temperature</span>
        </div>
        <span className={`text-sm font-bold ${
          cab.temperature > 27 ? 'text-danger' : cab.temperature > 24 ? 'text-warn' : 'text-good'
        }`}>
          {cab.temperature.toFixed(1)}°C
        </span>
      </div>

      {/* Radial chart */}
      <div className="bg-navy rounded-lg p-2 border border-surface2 mb-3">
        <p className="text-xs text-gray-500 mb-1 text-center">Utilization</p>
        <ResponsiveContainer width="100%" height={120}>
          <RadialBarChart
            cx="50%"
            cy="50%"
            innerRadius="20%"
            outerRadius="90%"
            data={radialData}
            startAngle={90}
            endAngle={-270}
          >
            <RadialBar dataKey="value" cornerRadius={4} background={{ fill: '#2A3150' }} />
            <Tooltip
              formatter={(v) => [`${v}%`]}
              contentStyle={{ background: '#1A1F35', border: '1px solid #2A3150', borderRadius: '6px', fontSize: '11px' }}
            />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="flex justify-around mt-1">
          {radialData.map(d => (
            <div key={d.name} className="text-center">
              <div className="text-xs font-bold" style={{ color: d.fill }}>{d.value}%</div>
              <div className="text-xs text-gray-500">{d.name}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Metrics */}
      <div className="bg-navy rounded-lg p-3 border border-surface2 mb-3">
        <MetricBar label="Power" value={cab.powerKw} max={cab.powerCapKw} color="#0066FF" />
        <MetricBar label="Cooling" value={cab.coolingKw} max={cab.coolingCapKw} color="#00D4AA" />
        <div className="mb-0">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-gray-400">Space</span>
            <span className="text-gray-200 font-medium">{cab.usedU}U / {cab.totalU}U</span>
          </div>
          <div className="h-1.5 bg-surface2 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${(cab.usedU / cab.totalU) * 100}%`, backgroundColor: '#FFA726' }}
            />
          </div>
        </div>
      </div>

      {/* Equipment */}
      <div className="bg-navy rounded-lg p-3 border border-surface2 mb-3">
        <p className="text-xs text-gray-500 mb-2">Installed Equipment ({cab.equipment.length} items)</p>
        <div className="flex flex-wrap gap-1">
          {cab.equipment.map((eq, i) => (
            <span key={i} className="text-xs bg-surface2 text-gray-400 px-2 py-0.5 rounded font-mono">{eq}</span>
          ))}
        </div>
      </div>

      {/* Related changes */}
      {relatedChanges.length > 0 && (
        <div className="bg-navy rounded-lg p-3 border border-surface2 mb-3">
          <p className="text-xs text-gray-500 mb-2">Related Changes</p>
          {relatedChanges.map(cr => (
            <div key={cr.id} className="text-xs text-gray-300 flex items-center justify-between py-1">
              <span className="font-mono text-gray-500">{cr.id}</span>
              <span className="text-gray-400 truncate mx-2 flex-1">{cr.title}</span>
            </div>
          ))}
        </div>
      )}

      {/* Focus camera */}
      <button
        onClick={() => setCameraPreset('cabinet', cabinetId)}
        className="w-full flex items-center justify-center gap-2 py-2 rounded-lg border border-brand/40 bg-brand/10 text-brand text-xs font-medium hover:bg-brand/20 transition-all"
      >
        <Focus size={12} />
        Focus Camera
      </button>
    </div>
  );
}

export function RightPanel() {
  const selectedCabinetId = useStore(s => s.selectedCabinetId);

  return (
    <div className="fixed right-0 top-12 bottom-20 w-[320px] bg-surface border-l border-surface2 z-40 overflow-y-auto">
      {selectedCabinetId ? (
        <CabinetDetail cabinetId={selectedCabinetId} />
      ) : (
        <RoomStats />
      )}
    </div>
  );
}

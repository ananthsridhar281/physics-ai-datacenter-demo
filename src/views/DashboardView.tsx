import { Zap, Wind, Server, Activity, AlertTriangle, Calendar } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { useStore } from '../store';
import { CabinetHeatmap } from '../components/charts/CabinetHeatmap';

function KpiCard({
  icon,
  label,
  value,
  unit,
  sub,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  unit: string;
  sub: string;
  color: string;
}) {
  return (
    <div className="bg-surface rounded-xl border border-surface2 p-4">
      <div className="flex items-center gap-2 mb-2">
        <div className="p-1.5 rounded-lg" style={{ backgroundColor: `${color}20` }}>
          {icon}
        </div>
        <span className="text-xs text-gray-500 uppercase tracking-wider">{label}</span>
      </div>
      <div className="text-2xl font-bold text-gray-100 mb-0.5">
        {value}<span className="text-sm text-gray-500 ml-1">{unit}</span>
      </div>
      <div className="text-xs text-gray-500">{sub}</div>
    </div>
  );
}

export function DashboardView() {
  const cabinets = useStore(s => s.cabinets);
  const changeRequests = useStore(s => s.changeRequests);

  const totalPower = cabinets.reduce((a, c) => a + c.powerKw, 0);
  const totalPowerCap = cabinets.reduce((a, c) => a + c.powerCapKw, 0);
  const totalCooling = cabinets.reduce((a, c) => a + c.coolingKw, 0);
  const totalCoolingCap = cabinets.reduce((a, c) => a + c.coolingCapKw, 0);
  const cabUtil = Math.round((cabinets.filter(c => c.status !== 'GREEN').length / cabinets.length) * 100);
  const pue = (1 + totalCooling / Math.max(totalPower, 1) * 0.3).toFixed(2);

  // Power by row
  const rowData = Array.from({ length: 10 }, (_, row) => {
    const rowCabs = cabinets.filter(c => c.row === row);
    const power = rowCabs.reduce((a, c) => a + c.powerKw, 0);
    const cap = rowCabs.reduce((a, c) => a + c.powerCapKw, 0);
    return { row: `R${row}`, power: Math.round(power), cap };
  });

  const alerts = cabinets.filter(c => c.status !== 'GREEN').slice(0, 8);
  const upcomingChanges = changeRequests
    .filter(cr => cr.status !== 'deployed')
    .slice(0, 5);

  return (
    <div className="absolute inset-0 top-12 bottom-20 left-[280px] right-[320px] overflow-y-auto bg-navy p-4">
      {/* KPI row */}
      <div className="grid grid-cols-4 gap-3 mb-4">
        <KpiCard
          icon={<Zap size={14} style={{ color: '#0066FF' }} />}
          label="Total Power"
          value={totalPower.toFixed(0)}
          unit="kW"
          sub={`of ${totalPowerCap.toFixed(0)} kW capacity`}
          color="#0066FF"
        />
        <KpiCard
          icon={<Wind size={14} style={{ color: '#00D4AA' }} />}
          label="Total Cooling"
          value={totalCooling.toFixed(0)}
          unit="kW"
          sub={`of ${totalCoolingCap.toFixed(0)} kW capacity`}
          color="#00D4AA"
        />
        <KpiCard
          icon={<Server size={14} style={{ color: '#FFA726' }} />}
          label="Cabinet Utilization"
          value={`${100 - cabUtil}`}
          unit="%"
          sub={`${cabinets.filter(c => c.status === 'GREEN').length} green, ${cabinets.filter(c => c.status === 'AMBER').length} amber, ${cabinets.filter(c => c.status === 'RED').length} red`}
          color="#FFA726"
        />
        <KpiCard
          icon={<Activity size={14} style={{ color: '#EF5350' }} />}
          label="PUE"
          value={pue}
          unit=""
          sub="target < 1.40"
          color="#EF5350"
        />
      </div>

      {/* Middle row: charts */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {/* Power by row chart */}
        <div className="bg-surface rounded-xl border border-surface2 p-4">
          <h3 className="text-sm font-semibold text-gray-200 mb-3">Power by Row (kW)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={rowData} margin={{ top: 4, right: 4, bottom: 4, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2A3150" />
              <XAxis dataKey="row" tick={{ fontSize: 11, fill: '#8B9EC4' }} />
              <YAxis tick={{ fontSize: 11, fill: '#8B9EC4' }} />
              <Tooltip
                contentStyle={{
                  background: '#1A1F35',
                  border: '1px solid #2A3150',
                  borderRadius: '6px',
                  fontSize: '11px',
                }}
                labelStyle={{ color: '#E8EAED' }}
              />
              <Bar dataKey="power" radius={[3, 3, 0, 0]}>
                {rowData.map((entry, index) => {
                  const ratio = entry.power / entry.cap;
                  const fill = ratio > 0.85 ? '#EF5350' : ratio > 0.70 ? '#FFA726' : '#0066FF';
                  return <Cell key={`cell-${index}`} fill={fill} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Cabinet heatmap */}
        <div className="bg-surface rounded-xl border border-surface2 p-4">
          <h3 className="text-sm font-semibold text-gray-200 mb-3">Cabinet Status Map</h3>
          <div className="overflow-auto">
            <CabinetHeatmap />
          </div>
          <div className="flex gap-4 mt-2">
            <div className="flex items-center gap-1.5 text-xs text-gray-400">
              <div className="w-3 h-3 rounded bg-good" /> Green
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-400">
              <div className="w-3 h-3 rounded bg-warn" /> Amber
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-400">
              <div className="w-3 h-3 rounded bg-danger" /> Red
            </div>
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-2 gap-3">
        {/* Active alerts */}
        <div className="bg-surface rounded-xl border border-surface2 p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={14} className="text-warn" />
            <h3 className="text-sm font-semibold text-gray-200">Active Alerts</h3>
            <span className="ml-auto text-xs bg-danger/20 text-danger px-2 py-0.5 rounded-full">
              {cabinets.filter(c => c.status === 'RED').length} critical
            </span>
          </div>
          <div className="space-y-1.5">
            {alerts.length === 0 ? (
              <p className="text-xs text-gray-500">No active alerts</p>
            ) : (
              alerts.map(cab => (
                <div
                  key={cab.id}
                  className={`flex items-center justify-between text-xs px-2.5 py-2 rounded-lg border ${
                    cab.status === 'RED'
                      ? 'bg-red-900/20 border-danger/20'
                      : 'bg-yellow-900/20 border-warn/20'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full ${cab.status === 'RED' ? 'bg-danger' : 'bg-warn'}`} />
                    <span className={cab.status === 'RED' ? 'text-danger' : 'text-warn'}>{cab.id}</span>
                  </div>
                  <span className="text-gray-400">
                    {cab.powerKw.toFixed(1)}kW · {cab.temperature.toFixed(1)}°C
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Upcoming changes */}
        <div className="bg-surface rounded-xl border border-surface2 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Calendar size={14} className="text-brand" />
            <h3 className="text-sm font-semibold text-gray-200">Upcoming Changes</h3>
          </div>
          <div className="space-y-2">
            {upcomingChanges.map(cr => (
              <div key={cr.id} className="flex items-start justify-between gap-3 p-2.5 rounded-lg bg-navy border border-surface2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-mono text-gray-500">{cr.id}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded border ${
                      cr.status === 'approved' ? 'bg-brand/20 text-brand border-brand/30' :
                      cr.status === 'pending' ? 'bg-warn/20 text-warn border-warn/30' :
                      cr.status === 'scheduled' ? 'bg-good/20 text-good border-good/30' :
                      'bg-surface2 text-gray-500 border-surface2'
                    }`}>
                      {cr.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-300 truncate">{cr.title}</p>
                  <p className="text-xs text-gray-500">{cr.cabinetId} · {cr.scheduledDate}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

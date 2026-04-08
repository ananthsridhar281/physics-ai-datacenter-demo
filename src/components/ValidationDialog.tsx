import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertTriangle, XCircle, X } from 'lucide-react';
import { useStore } from '../store';
import type { Cabinet, ChangeRequest, ValidationResult } from '../types';

function computeValidation(
  changeId: string,
  cabinets: Cabinet[],
  changeRequests: ChangeRequest[]
): ValidationResult {
  const cr = changeRequests.find(c => c.id === changeId);
  if (!cr) {
    return {
      power: 'GREEN', cooling: 'GREEN', space: 'GREEN', overall: 'GREEN',
      powerMarginKw: 10, coolingMarginKw: 5, spaceMarginU: 20,
      recommendations: [],
    };
  }

  const cab = cabinets.find(c => c.id === cr.cabinetId);
  if (!cab) {
    return {
      power: 'GREEN', cooling: 'GREEN', space: 'GREEN', overall: 'GREEN',
      powerMarginKw: 10, coolingMarginKw: 5, spaceMarginU: 20,
      recommendations: [],
    };
  }

  // Estimate additional load from change
  const POWER_PER_SKU: Record<string, number> = {
    DL380G9: 0.8,
    DL360G10: 0.8,
    R740: 0.75,
    VERSASTACK: 12,
    IBMZ: 20,
    NEXUS9K: 0.4,
    NETAPP_A800: 1.5,
    DL380G5: 1.0,
  };
  const HEAT_PER_SKU: Record<string, number> = {
    DL380G9: 0.45,
    DL360G10: 0.75,
    R740: 0.70,
    VERSASTACK: 11.5,
    IBMZ: 19.0,
    NEXUS9K: 0.38,
    NETAPP_A800: 1.4,
    DL380G5: 0.95,
  };
  const U_PER_SKU: Record<string, number> = {
    DL380G9: 2, DL360G10: 1, R740: 2, VERSASTACK: 42, IBMZ: 42, NEXUS9K: 1, NETAPP_A800: 4, DL380G5: 2,
  };

  const addPower = (POWER_PER_SKU[cr.equipmentSkuId] ?? 1) * cr.quantity;
  const addHeat = (HEAT_PER_SKU[cr.equipmentSkuId] ?? 0.5) * cr.quantity;
  const addU = (U_PER_SKU[cr.equipmentSkuId] ?? 2) * cr.quantity;

  const newPower = cab.powerKw + addPower;
  const newCooling = cab.coolingKw + addHeat;
  const newU = cab.usedU + addU;

  const powerMargin = cab.powerCapKw - newPower;
  const coolingMargin = cab.coolingCapKw - newCooling;
  const spaceMargin = cab.totalU - newU;

  const power: ValidationResult['power'] =
    powerMargin < 0 ? 'RED' : powerMargin < cab.powerCapKw * 0.15 ? 'AMBER' : 'GREEN';
  const cooling: ValidationResult['cooling'] =
    coolingMargin < 0 ? 'RED' : coolingMargin < cab.coolingCapKw * 0.15 ? 'AMBER' : 'GREEN';
  const space: ValidationResult['space'] =
    spaceMargin < 0 ? 'RED' : spaceMargin < 4 ? 'AMBER' : 'GREEN';

  const overallRanks = { RED: 2, AMBER: 1, GREEN: 0 };
  const maxRank = Math.max(overallRanks[power], overallRanks[cooling], overallRanks[space]);
  const overall = maxRank === 2 ? 'RED' : maxRank === 1 ? 'AMBER' : 'GREEN';

  const recommendations: string[] = [];
  if (power === 'RED') recommendations.push('Insufficient power capacity — consider decommissioning old servers first');
  if (power === 'AMBER') recommendations.push('Power headroom is tight — monitor closely after deployment');
  if (cooling === 'RED') recommendations.push('Cooling capacity exceeded — upgrade CRAC unit before install');
  if (cooling === 'AMBER') recommendations.push('Cooling near limit — verify CRAC performance');
  if (space === 'RED') recommendations.push('Not enough rack space — consolidate existing equipment');
  if (space === 'AMBER') recommendations.push('Limited rack space remaining after install');
  if (recommendations.length === 0) recommendations.push('All checks passed — safe to proceed');

  return {
    power, cooling, space, overall,
    powerMarginKw: Math.round(powerMargin * 10) / 10,
    coolingMarginKw: Math.round(coolingMargin * 10) / 10,
    spaceMarginU: spaceMargin,
    recommendations,
  };
}

const STATUS_CONFIG = {
  GREEN: {
    icon: <CheckCircle size={16} className="text-good" />,
    label: 'Pass',
    className: 'text-good bg-green-900/20 border-good/20',
  },
  AMBER: {
    icon: <AlertTriangle size={16} className="text-warn" />,
    label: 'Warning',
    className: 'text-warn bg-yellow-900/20 border-warn/20',
  },
  RED: {
    icon: <XCircle size={16} className="text-danger" />,
    label: 'Fail',
    className: 'text-danger bg-red-900/20 border-danger/20',
  },
};

export function ValidationDialog() {
  const showValidationDialog = useStore(s => s.showValidationDialog);
  const activeChangeRequestId = useStore(s => s.activeChangeRequestId);
  const closeValidationDialog = useStore(s => s.closeValidationDialog);
  const approveChange = useStore(s => s.approveChange);
  const cabinets = useStore(s => s.cabinets);
  const changeRequests = useStore(s => s.changeRequests);

  if (!showValidationDialog || !activeChangeRequestId) return null;

  const cr = changeRequests.find(c => c.id === activeChangeRequestId);
  const validation = computeValidation(activeChangeRequestId, cabinets, changeRequests);

  const checkRows = [
    {
      label: 'Power Capacity',
      status: validation.power,
      detail: `Margin: ${validation.powerMarginKw > 0 ? '+' : ''}${validation.powerMarginKw} kW`,
    },
    {
      label: 'Cooling Capacity',
      status: validation.cooling,
      detail: `Margin: ${validation.coolingMarginKw > 0 ? '+' : ''}${validation.coolingMarginKw} kW`,
    },
    {
      label: 'Rack Space',
      status: validation.space,
      detail: `Margin: ${validation.spaceMarginU > 0 ? '+' : ''}${validation.spaceMarginU} U`,
    },
  ];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center"
        onClick={closeValidationDialog}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="bg-surface border border-surface2 rounded-xl w-[480px] shadow-2xl"
          onClick={e => e.stopPropagation()}
          style={{ boxShadow: '0 0 60px rgba(0, 0, 0, 0.6)' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-surface2">
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className={`text-xs px-2 py-0.5 rounded-full border ${STATUS_CONFIG[validation.overall].className}`}>
                  {STATUS_CONFIG[validation.overall].label}
                </span>
              </div>
              <h2 className="text-base font-semibold text-gray-100">
                Deployment Validation
              </h2>
              <p className="text-xs text-gray-500 font-mono">{activeChangeRequestId}</p>
            </div>
            <button
              onClick={closeValidationDialog}
              className="p-1.5 hover:bg-surface2 rounded-lg text-gray-500 transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          {/* Change summary */}
          {cr && (
            <div className="px-5 py-3 border-b border-surface2 bg-navy/50">
              <p className="text-sm text-gray-200 font-medium">{cr.title}</p>
              <p className="text-xs text-gray-500 mt-0.5">
                {cr.quantity}× {cr.equipmentSkuId} → Cabinet {cr.cabinetId} · {cr.scheduledDate}
              </p>
            </div>
          )}

          {/* Check rows */}
          <div className="p-5 space-y-3">
            {checkRows.map((row, i) => {
              const cfg = STATUS_CONFIG[row.status];
              return (
                <motion.div
                  key={row.label}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.15, duration: 0.3 }}
                  className={`flex items-center justify-between p-3 rounded-lg border ${cfg.className}`}
                >
                  <div className="flex items-center gap-3">
                    {cfg.icon}
                    <span className="text-sm font-medium">{row.label}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-400">{row.detail}</span>
                    <span className="text-xs font-medium">{cfg.label}</span>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Recommendations */}
          {validation.recommendations.length > 0 && (
            <div className="px-5 pb-4">
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Recommendations</p>
              <div className="space-y-1.5">
                {validation.recommendations.map((rec, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + i * 0.1 }}
                    className="flex items-start gap-2 text-xs text-gray-300"
                  >
                    <span className="text-brand mt-0.5">→</span>
                    {rec}
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex gap-3 p-5 pt-2 border-t border-surface2">
            <button
              onClick={closeValidationDialog}
              className="flex-1 py-2 rounded-lg border border-surface2 text-gray-400 text-sm hover:bg-surface2 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => activeChangeRequestId && approveChange(activeChangeRequestId)}
              className="flex-1 py-2 rounded-lg border border-warn/40 bg-warn/10 text-warn text-sm hover:bg-warn/20 transition-colors"
            >
              Deploy Anyway
            </button>
            <button
              onClick={() => activeChangeRequestId && approveChange(activeChangeRequestId)}
              className="flex-1 py-2 rounded-lg bg-brand text-white text-sm font-medium hover:bg-blue-600 transition-colors"
            >
              Fix & Deploy
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

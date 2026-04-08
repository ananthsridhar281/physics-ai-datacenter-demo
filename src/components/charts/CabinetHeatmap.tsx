import { useState } from 'react';
import { useStore } from '../../store';
import { tempToColor } from '../../scene/utils';

const CELL_W = 20;
const CELL_H = 16;
const COLS = 20;
const ROWS = 10;
const PAD = 2;

const STATUS_COLORS = {
  GREEN: '#00C853',
  AMBER: '#FFA726',
  RED: '#EF5350',
};

export function CabinetHeatmap() {
  const cabinets = useStore(s => s.cabinets);
  const thermalOverlayOn = useStore(s => s.thermalOverlayOn);
  const selectedCabinetId = useStore(s => s.selectedCabinetId);
  const selectCabinet = useStore(s => s.selectCabinet);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const hoveredCab = cabinets.find(c => c.id === hoveredId);

  const svgWidth = COLS * (CELL_W + PAD) + PAD;
  const svgHeight = ROWS * (CELL_H + PAD) + PAD;

  return (
    <div className="relative">
      <svg
        width={svgWidth}
        height={svgHeight}
        style={{ display: 'block', cursor: 'pointer' }}
      >
        {cabinets.map(cab => {
          const cx = cab.col * (CELL_W + PAD) + PAD;
          const cy = cab.row * (CELL_H + PAD) + PAD;
          const isSelected = cab.id === selectedCabinetId;
          const isHovered = cab.id === hoveredId;

          let fill: string;
          if (thermalOverlayOn) {
            const [r, g, b] = tempToColor(cab.temperature);
            fill = `rgb(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)})`;
          } else {
            fill = STATUS_COLORS[cab.status];
          }

          return (
            <rect
              key={cab.id}
              x={cx}
              y={cy}
              width={CELL_W}
              height={CELL_H}
              rx={2}
              fill={fill}
              opacity={isHovered || isSelected ? 1 : 0.7}
              stroke={isSelected ? '#0066FF' : isHovered ? '#ffffff' : 'none'}
              strokeWidth={isSelected ? 2 : isHovered ? 1 : 0}
              onClick={() => selectCabinet(isSelected ? null : cab.id)}
              onMouseEnter={() => setHoveredId(cab.id)}
              onMouseLeave={() => setHoveredId(null)}
            />
          );
        })}
      </svg>

      {/* Tooltip */}
      {hoveredCab && (
        <div
          className="absolute bg-navy border border-surface2 rounded-lg p-2 text-xs pointer-events-none z-10"
          style={{
            left: hoveredCab.col * (CELL_W + PAD) + CELL_W + 4,
            top: hoveredCab.row * (CELL_H + PAD),
            minWidth: '120px',
          }}
        >
          <div className="font-bold text-gray-100 mb-0.5">{hoveredCab.id}</div>
          <div className="text-gray-400">{hoveredCab.powerKw.toFixed(1)} kW / {hoveredCab.powerCapKw} kW</div>
          <div className="text-gray-400">{hoveredCab.temperature.toFixed(1)}°C</div>
          <div className={`font-medium mt-0.5 ${
            hoveredCab.status === 'RED' ? 'text-danger' :
            hoveredCab.status === 'AMBER' ? 'text-warn' : 'text-good'
          }`}>{hoveredCab.status}</div>
        </div>
      )}
    </div>
  );
}

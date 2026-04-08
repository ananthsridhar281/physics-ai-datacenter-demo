import { Html } from '@react-three/drei';
import { useStore } from '../store';
import { thermalGradient } from '../theme';

export function ThermalLegend() {
  const thermalOverlayOn = useStore(s => s.thermalOverlayOn);

  if (!thermalOverlayOn) return null;

  const gradientStops = thermalGradient.map(s => s.hex).join(', ');

  return (
    <Html fullscreen>
      <div
        style={{
          position: 'absolute',
          bottom: '100px',
          right: '340px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: '4px',
          pointerEvents: 'none',
        }}
      >
        <div style={{ color: '#8B9EC4', fontSize: '10px', fontFamily: 'Inter, sans-serif', marginBottom: '2px' }}>
          INLET TEMP (°C)
        </div>
        <div style={{ display: 'flex', alignItems: 'stretch', gap: '6px' }}>
          {/* Labels */}
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            {[...thermalGradient].reverse().map(s => (
              <span key={s.t} style={{ color: '#E8EAED', fontSize: '10px', fontFamily: 'Inter, sans-serif' }}>
                {s.t}°
              </span>
            ))}
          </div>
          {/* Gradient bar */}
          <div
            style={{
              width: '14px',
              height: '120px',
              borderRadius: '4px',
              background: `linear-gradient(to bottom, #F44336, #FF9800, #FFEB3B, #4CAF50, #2196F3, #0D47A1)`,
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          />
        </div>
      </div>
    </Html>
  );
}

import { thermalGradient } from '../theme';

function hexToRgb(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  return [r, g, b];
}

export function tempToColor(temp: number): [number, number, number] {
  const stops = thermalGradient;

  if (temp <= stops[0].t) return hexToRgb(stops[0].hex);
  if (temp >= stops[stops.length - 1].t) return hexToRgb(stops[stops.length - 1].hex);

  for (let i = 0; i < stops.length - 1; i++) {
    const lo = stops[i];
    const hi = stops[i + 1];
    if (temp >= lo.t && temp <= hi.t) {
      const t = (temp - lo.t) / (hi.t - lo.t);
      const [r0, g0, b0] = hexToRgb(lo.hex);
      const [r1, g1, b1] = hexToRgb(hi.hex);
      return [r0 + (r1 - r0) * t, g0 + (g1 - g0) * t, b0 + (b1 - b0) * t];
    }
  }

  return hexToRgb(stops[stops.length - 1].hex);
}

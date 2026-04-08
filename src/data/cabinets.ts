import type { Cabinet } from '../types';

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function computeStatus(powerKw: number, powerCapKw: number): Cabinet['status'] {
  const ratio = powerKw / powerCapKw;
  if (ratio > 0.85) return 'RED';
  if (ratio > 0.70) return 'AMBER';
  return 'GREEN';
}

export function generateCabinets(): Cabinet[] {
  const rng = seededRandom(42);
  const cabinets: Cabinet[] = [];

  const ROWS = 10;
  const COLS = 20;

  // Layout: 4m row spacing, 1.2m cabinet spacing
  // Cold aisles between row pairs: (0,1), (2,3), (4,5), (6,7), (8,9)
  // Each pair shares a cold aisle in the middle
  // Row z positions: pairs separated by 4m, within pair 1.5m apart
  const rowZPositions: number[] = [];
  for (let r = 0; r < ROWS; r++) {
    const pairIndex = Math.floor(r / 2);
    const isSecond = r % 2 === 1;
    const pairBaseZ = pairIndex * 5.5 - 11; // center at 0
    rowZPositions[r] = isSecond ? pairBaseZ + 1.5 : pairBaseZ;
  }

  for (let row = 0; row < ROWS; row++) {
    const isHighDensity = row === 4 || row === 5;
    const powerCapKw = isHighDensity ? 20 : 10;
    const coolingCapKw = isHighDensity ? 18 : 9;

    for (let col = 0; col < COLS; col++) {
      const id = `R${row}C${col}`;
      const x = col * 1.2 - (COLS - 1) * 0.6; // centered around 0
      const z = rowZPositions[row];

      let powerKw: number;
      if (isHighDensity) {
        powerKw = 8 + rng() * 7; // 8-15kW
      } else {
        powerKw = 2 + rng() * 4; // 2-6kW
      }

      const coolingKw = powerKw * (0.8 + rng() * 0.3);
      const usedU = Math.floor(20 + rng() * 20);
      const totalU = 42;

      const status = computeStatus(powerKw, powerCapKw);

      // Temperature based on power density with noise
      const densityRatio = powerKw / powerCapKw;
      const baseTemp = 18 + densityRatio * 12;
      const noise = (rng() - 0.5) * 2; // ±1°C
      const temperature = Math.max(15, Math.min(35, baseTemp + noise));

      // Random equipment list (placeholder IDs)
      const numEquip = Math.floor(2 + rng() * 4);
      const equipment: string[] = [];
      const skus = ['DL360G10', 'DL380G9', 'R740', 'NEXUS9K'];
      for (let e = 0; e < numEquip; e++) {
        equipment.push(skus[Math.floor(rng() * skus.length)]);
      }

      cabinets.push({
        id,
        row,
        col,
        x,
        z,
        powerKw: Math.round(powerKw * 10) / 10,
        powerCapKw,
        coolingKw: Math.round(coolingKw * 10) / 10,
        coolingCapKw,
        usedU,
        totalU,
        status,
        temperature: Math.round(temperature * 10) / 10,
        equipment,
      });
    }
  }

  return cabinets;
}

export const CRAC_POSITIONS: { x: number; z: number; label: string }[] = [
  { x: -14, z: -14, label: 'CRAC-A' },
  { x: 14, z: -14, label: 'CRAC-B' },
  { x: -14, z: 14, label: 'CRAC-C' },
  { x: 14, z: 14, label: 'CRAC-D' },
];

import type { Scenario } from '../types';

export const SCENARIOS: Record<string, Scenario> = {
  baseline: {
    id: 'baseline',
    label: 'Baseline',
    description: 'Current data center state — all systems nominal',
    date: 'Today — April 2024',
    cabinetOverrides: {},
    pendingChanges: [],
  },
  scenario30: {
    id: 'scenario30',
    label: '30-Day Forecast',
    description: 'CHG0012345 deployed, server refresh CHG0012347 complete',
    date: 'May 2024',
    cabinetOverrides: {
      // CHG0012345 deployed: R3C10 power increases (4x DL380G9 = 4 * 0.8kW = 3.2kW additional)
      R3C10: {
        powerKw: 8.4,
        coolingKw: 7.1,
        usedU: 34,
        status: 'AMBER',
        temperature: 24.5,
      },
      // CHG0012347 deployed: R2C8 freed (decommission 6x DL380G5)
      R2C8: {
        powerKw: 1.2,
        coolingKw: 1.0,
        usedU: 10,
        status: 'GREEN',
        temperature: 19.5,
      },
      // CHG0012349 deployed: R1C3 gets storage arrays
      R1C3: {
        powerKw: 6.2,
        coolingKw: 5.5,
        usedU: 30,
        status: 'AMBER',
        temperature: 23.8,
      },
      // Other cabinets with higher loads
      R0C5: {
        powerKw: 7.8,
        coolingKw: 6.5,
        status: 'AMBER',
        temperature: 23.2,
      },
      R6C12: {
        powerKw: 8.9,
        coolingKw: 7.8,
        status: 'RED',
        temperature: 27.4,
      },
      R8C7: {
        powerKw: 7.6,
        coolingKw: 6.2,
        status: 'AMBER',
        temperature: 22.9,
      },
    },
    pendingChanges: ['CHG0012345', 'CHG0012347', 'CHG0012349'],
  },
  scenario60: {
    id: 'scenario60',
    label: '60-Day Forecast',
    description: 'CHG0012346 Versastack deployment causes row 4 thermal stress',
    date: 'June 2024',
    cabinetOverrides: {
      // All 30-day changes plus:
      R3C10: {
        powerKw: 8.4,
        coolingKw: 7.1,
        usedU: 34,
        status: 'AMBER',
        temperature: 24.5,
      },
      R2C8: {
        powerKw: 1.2,
        coolingKw: 1.0,
        usedU: 10,
        status: 'GREEN',
        temperature: 19.5,
      },
      R1C3: {
        powerKw: 6.2,
        coolingKw: 5.5,
        usedU: 30,
        status: 'AMBER',
        temperature: 23.8,
      },
      R0C5: {
        powerKw: 7.8,
        coolingKw: 6.5,
        status: 'AMBER',
        temperature: 23.2,
      },
      R6C12: {
        powerKw: 8.9,
        coolingKw: 7.8,
        status: 'RED',
        temperature: 27.4,
      },
      R8C7: {
        powerKw: 7.6,
        coolingKw: 6.2,
        status: 'AMBER',
        temperature: 22.9,
      },
      // CHG0012346: 5x VERSASTACK in row 4, cabinets R4C5-R4C9
      R4C5: {
        powerKw: 19.2,
        powerCapKw: 20,
        coolingKw: 17.5,
        coolingCapKw: 18,
        usedU: 42,
        status: 'RED',
        temperature: 31.8,
      },
      R4C6: {
        powerKw: 18.8,
        powerCapKw: 20,
        coolingKw: 17.0,
        coolingCapKw: 18,
        usedU: 42,
        status: 'RED',
        temperature: 30.9,
      },
      R4C7: {
        powerKw: 19.5,
        powerCapKw: 20,
        coolingKw: 17.8,
        coolingCapKw: 18,
        usedU: 42,
        status: 'RED',
        temperature: 32.1,
      },
      R4C8: {
        powerKw: 17.2,
        powerCapKw: 20,
        coolingKw: 15.5,
        coolingCapKw: 18,
        usedU: 42,
        status: 'AMBER',
        temperature: 28.7,
      },
      R4C9: {
        powerKw: 18.1,
        powerCapKw: 20,
        coolingKw: 16.4,
        coolingCapKw: 18,
        usedU: 42,
        status: 'RED',
        temperature: 29.8,
      },
      // Neighboring cabinets in row 5 affected by heat spillover
      R5C5: {
        powerKw: 16.8,
        powerCapKw: 20,
        coolingKw: 15.2,
        status: 'AMBER',
        temperature: 27.3,
      },
      R5C7: {
        powerKw: 17.4,
        powerCapKw: 20,
        coolingKw: 16.0,
        status: 'AMBER',
        temperature: 27.9,
      },
      // IBM Z frame deployment
      R5C15: {
        powerKw: 19.8,
        powerCapKw: 20,
        coolingKw: 18.2,
        coolingCapKw: 18,
        usedU: 42,
        status: 'RED',
        temperature: 32.5,
      },
    },
    pendingChanges: ['CHG0012345', 'CHG0012346', 'CHG0012347', 'CHG0012349', 'CHG0012350'],
  },
};

import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { Cabinet, ChangeRequest, Scenario, ScenarioId, SimStatus, ViewMode, CameraPreset } from '../types';
import { generateCabinets } from '../data/cabinets';
import { CHANGE_REQUESTS } from '../data/changeRequests';
import { SCENARIOS } from '../data/scenarios';

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function computeThermalTemperatures(cabinets: Cabinet[]): Record<string, number> {
  const temps: Record<string, number> = {};
  const cabinetMap = new Map(cabinets.map(c => [c.id, c]));

  cabinets.forEach(cab => {
    const rng = seededRandom(cab.id.charCodeAt(0) + cab.id.charCodeAt(1) * 31 + cab.col * 7);
    const baseTemp = 18 + (cab.powerKw / cab.powerCapKw) * 12;

    // Neighbor influence: check adjacent rows
    let neighborBonus = 0;
    const adjacentRows = [cab.row - 1, cab.row + 1];
    adjacentRows.forEach(adjRow => {
      const adjId = `R${adjRow}C${cab.col}`;
      const neighbor = cabinetMap.get(adjId);
      if (neighbor && neighbor.powerKw / neighbor.powerCapKw > 0.75) {
        neighborBonus += 1.0;
      }
    });

    const noise = (rng() - 0.5) * 2;
    temps[cab.id] = Math.max(15, Math.min(35, baseTemp + neighborBonus + noise));
  });

  return temps;
}

function applyScenario(baseCabinets: Cabinet[], scenario: Scenario): Cabinet[] {
  return baseCabinets.map(cab => {
    const override = scenario.cabinetOverrides[cab.id];
    if (!override) return cab;
    return { ...cab, ...override };
  });
}

const BASE_CABINETS = generateCabinets();

interface DataCenterStore {
  // Data
  cabinets: Cabinet[];
  scenarios: Record<ScenarioId, Scenario>;
  changeRequests: ChangeRequest[];

  // UI state
  activeScenarioId: ScenarioId;
  selectedCabinetId: string | null;
  viewMode: ViewMode;
  cameraPreset: CameraPreset;
  cameraTargetCabinet: string | null;
  thermalOverlayOn: boolean;
  airflowOn: boolean;
  simStatus: SimStatus;
  simProgress: number;
  showValidationDialog: boolean;
  activeChangeRequestId: string | null;

  // Actions
  setActiveScenario(id: ScenarioId): void;
  selectCabinet(id: string | null): void;
  setViewMode(mode: ViewMode): void;
  setCameraPreset(preset: CameraPreset, cabinetId?: string): void;
  toggleThermalOverlay(): void;
  toggleAirflow(): void;
  startSimulation(): void;
  openValidationDialog(changeId: string): void;
  closeValidationDialog(): void;
  approveChange(changeId: string): void;
}

export const useStore = create<DataCenterStore>()(
  immer((set, get) => ({
    // Initial data
    cabinets: BASE_CABINETS,
    scenarios: SCENARIOS as Record<ScenarioId, Scenario>,
    changeRequests: CHANGE_REQUESTS,

    // Initial UI state
    activeScenarioId: 'baseline',
    selectedCabinetId: null,
    viewMode: '3d',
    cameraPreset: 'overview',
    cameraTargetCabinet: null,
    thermalOverlayOn: false,
    airflowOn: false,
    simStatus: 'idle',
    simProgress: 0,
    showValidationDialog: false,
    activeChangeRequestId: null,

    // Actions
    setActiveScenario(id: ScenarioId) {
      const scenario = get().scenarios[id];
      const newCabinets = applyScenario(BASE_CABINETS, scenario);
      set(state => {
        state.activeScenarioId = id;
        state.cabinets = newCabinets;
        state.simStatus = 'idle';
        state.simProgress = 0;
      });
      if (get().thermalOverlayOn) {
        get().startSimulation();
      }
    },

    selectCabinet(id: string | null) {
      set(state => {
        state.selectedCabinetId = id;
      });
    },

    setViewMode(mode: ViewMode) {
      set(state => {
        state.viewMode = mode;
      });
    },

    setCameraPreset(preset: CameraPreset, cabinetId?: string) {
      set(state => {
        state.cameraPreset = preset;
        state.cameraTargetCabinet = cabinetId ?? null;
      });
    },

    toggleThermalOverlay() {
      const wasOn = get().thermalOverlayOn;
      set(state => {
        state.thermalOverlayOn = !wasOn;
      });
      if (!wasOn) {
        get().startSimulation();
      }
    },

    toggleAirflow() {
      set(state => {
        state.airflowOn = !state.airflowOn;
      });
    },

    startSimulation() {
      const { simStatus } = get();
      if (simStatus === 'running') return;

      set(state => {
        state.simStatus = 'running';
        state.simProgress = 0;
      });

      let progress = 0;
      const interval = setInterval(() => {
        progress += 2.5; // 2.5% per tick, ~40 ticks = 8 seconds at 200ms
        if (progress >= 100) {
          clearInterval(interval);
          const temps = computeThermalTemperatures(get().cabinets);
          set(state => {
            state.simProgress = 100;
            state.simStatus = 'done';
            state.cabinets = state.cabinets.map(cab => ({
              ...cab,
              temperature: Math.round((temps[cab.id] ?? cab.temperature) * 10) / 10,
            }));
          });
        } else {
          set(state => {
            state.simProgress = progress;
          });
        }
      }, 200);
    },

    openValidationDialog(changeId: string) {
      set(state => {
        state.activeChangeRequestId = changeId;
        state.showValidationDialog = true;
      });
    },

    closeValidationDialog() {
      set(state => {
        state.showValidationDialog = false;
        state.activeChangeRequestId = null;
      });
    },

    approveChange(changeId: string) {
      set(state => {
        const cr = state.changeRequests.find(c => c.id === changeId);
        if (cr) {
          cr.status = 'approved';
          cr.validationStatus = 'ok';
        }
        state.showValidationDialog = false;
        state.activeChangeRequestId = null;
      });
    },
  }))
);

export type TrafficLight = 'GREEN' | 'AMBER' | 'RED';
export type ViewMode = '3d' | 'dashboard';
export type CameraPreset = 'overview' | 'row' | 'cabinet';
export type SimStatus = 'idle' | 'running' | 'done';
export type ScenarioId = 'baseline' | 'scenario30' | 'scenario60';

export interface Cabinet {
  id: string;           // e.g. "R0C3"
  row: number;
  col: number;
  x: number;            // world X
  z: number;            // world Z
  powerKw: number;      // current load
  powerCapKw: number;   // max capacity
  coolingKw: number;    // cooling load
  coolingCapKw: number;
  usedU: number;
  totalU: number;
  status: TrafficLight;
  temperature: number;  // inlet temp °C
  equipment: string[];  // equipment IDs installed
}

export interface EquipmentSku {
  id: string;
  vendor: string;
  model: string;
  formFactor: string;
  heightU: number;
  powerW: number;
  heatLoadKw: number;
}

export interface ChangeRequest {
  id: string;           // e.g. "CHG0012345"
  title: string;
  cabinetId: string;
  equipmentSkuId: string;
  quantity: number;
  scheduledDate: string;
  status: 'pending' | 'approved' | 'scheduled' | 'deployed';
  validationStatus: 'none' | 'warning' | 'ok' | 'error';
  requestedBy: string;
}

export interface Scenario {
  id: ScenarioId;
  label: string;
  description: string;
  date: string;
  cabinetOverrides: Record<string, Partial<Cabinet>>;
  pendingChanges: string[]; // ChangeRequest IDs active in this scenario
}

export interface ValidationResult {
  power: TrafficLight;
  cooling: TrafficLight;
  space: TrafficLight;
  overall: TrafficLight;
  powerMarginKw: number;
  coolingMarginKw: number;
  spaceMarginU: number;
  recommendations: string[];
}

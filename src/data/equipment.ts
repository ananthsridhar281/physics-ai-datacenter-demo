import type { EquipmentSku } from '../types';

export const EQUIPMENT_LIBRARY: EquipmentSku[] = [
  {
    id: 'DL360G10',
    vendor: 'HPE',
    model: 'ProLiant DL360 Gen10',
    formFactor: '1U Rack',
    heightU: 1,
    powerW: 800,
    heatLoadKw: 0.75,
  },
  {
    id: 'DL380G9',
    vendor: 'HPE',
    model: 'ProLiant DL380 Gen9',
    formFactor: '2U Rack',
    heightU: 2,
    powerW: 800,
    heatLoadKw: 0.45,
  },
  {
    id: 'DL380G5',
    vendor: 'HPE',
    model: 'ProLiant DL380 Gen5',
    formFactor: '2U Rack',
    heightU: 2,
    powerW: 1000,
    heatLoadKw: 0.95,
  },
  {
    id: 'R740',
    vendor: 'Dell',
    model: 'PowerEdge R740',
    formFactor: '2U Rack',
    heightU: 2,
    powerW: 750,
    heatLoadKw: 0.70,
  },
  {
    id: 'VERSASTACK',
    vendor: 'IBM',
    model: 'Versastack',
    formFactor: 'Full Rack',
    heightU: 42,
    powerW: 12000,
    heatLoadKw: 11.5,
  },
  {
    id: 'IBMZ',
    vendor: 'IBM',
    model: 'Z-frame',
    formFactor: 'Full Frame',
    heightU: 42,
    powerW: 20000,
    heatLoadKw: 19.0,
  },
  {
    id: 'NEXUS9K',
    vendor: 'Cisco',
    model: 'Nexus 9K',
    formFactor: '1U Rack',
    heightU: 1,
    powerW: 400,
    heatLoadKw: 0.38,
  },
  {
    id: 'NETAPP_A800',
    vendor: 'NetApp',
    model: 'AFF A800',
    formFactor: '4U Rack',
    heightU: 4,
    powerW: 1500,
    heatLoadKw: 1.4,
  },
];

export function getEquipmentById(id: string): EquipmentSku | undefined {
  return EQUIPMENT_LIBRARY.find(e => e.id === id);
}

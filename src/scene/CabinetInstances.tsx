import { useRef, useEffect, useMemo } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../store';
import { tempToColor } from './utils';

const CABINET_W = 0.6;
const CABINET_H = 2.0;
const CABINET_D = 0.9;
const CABINET_Y = CABINET_H / 2;

const STATUS_COLORS: Record<string, THREE.Color> = {
  GREEN: new THREE.Color('#00C853'),
  AMBER: new THREE.Color('#FFA726'),
  RED: new THREE.Color('#EF5350'),
};

export function CabinetInstances() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const outlineMeshRef = useRef<THREE.InstancedMesh>(null);
  const cabinets = useStore(s => s.cabinets);
  const thermalOverlayOn = useStore(s => s.thermalOverlayOn);
  const selectedCabinetId = useStore(s => s.selectedCabinetId);
  const selectCabinet = useStore(s => s.selectCabinet);

  const count = cabinets.length;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);

  // Build index map for click handling
  const indexToId = useMemo(() => cabinets.map(c => c.id), [cabinets]);

  useEffect(() => {
    if (!meshRef.current || !outlineMeshRef.current) return;

    cabinets.forEach((cab, i) => {
      dummy.position.set(cab.x, CABINET_Y, cab.z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);

      // Color
      if (thermalOverlayOn) {
        const [r, g, b] = tempToColor(cab.temperature);
        color.setRGB(r, g, b);
      } else {
        color.copy(STATUS_COLORS[cab.status] ?? STATUS_COLORS.GREEN);
      }
      meshRef.current!.setColorAt(i, color);

      // Outline for selected
      const isSelected = cab.id === selectedCabinetId;
      dummy.position.set(cab.x, CABINET_Y, cab.z);
      dummy.scale.set(isSelected ? 1.08 : 0.001, isSelected ? 1.02 : 0.001, isSelected ? 1.08 : 0.001);
      dummy.updateMatrix();
      outlineMeshRef.current!.setMatrixAt(i, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
    outlineMeshRef.current.instanceMatrix.needsUpdate = true;
  }, [cabinets, thermalOverlayOn, selectedCabinetId, dummy, color]);

  // Subtle pulsing for RED cabinets
  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    cabinets.forEach((cab, i) => {
      if (cab.status === 'RED' && !thermalOverlayOn) {
        const pulse = 0.85 + Math.sin(t * 3 + i) * 0.15;
        meshRef.current!.getMatrixAt(i, dummy.matrix);
        dummy.position.set(cab.x, CABINET_Y, cab.z);
        dummy.scale.set(1, pulse, 1);
        dummy.updateMatrix();
        meshRef.current!.setMatrixAt(i, dummy.matrix);
      }
    });
    if (cabinets.some(c => c.status === 'RED') && !thermalOverlayOn) {
      meshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.instanceId !== undefined && indexToId[e.instanceId]) {
      selectCabinet(indexToId[e.instanceId]);
    }
  };

  return (
    <group>
      {/* Main instanced cabinet mesh */}
      <instancedMesh
        ref={meshRef}
        args={[undefined, undefined, count]}
        castShadow
        receiveShadow
        onClick={handleClick}
      >
        <boxGeometry args={[CABINET_W, CABINET_H, CABINET_D]} />
        <meshStandardMaterial roughness={0.4} metalness={0.6} />
      </instancedMesh>

      {/* Outline for selected cabinet */}
      <instancedMesh
        ref={outlineMeshRef}
        args={[undefined, undefined, count]}
      >
        <boxGeometry args={[CABINET_W, CABINET_H, CABINET_D]} />
        <meshBasicMaterial color="#0066FF" wireframe side={THREE.BackSide} />
      </instancedMesh>
    </group>
  );
}

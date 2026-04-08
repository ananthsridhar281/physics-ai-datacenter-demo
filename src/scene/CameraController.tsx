import { useEffect, useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../store';

const PRESETS: Record<string, [number, number, number]> = {
  overview: [0, 35, 55],
  row: [0, 8, 20],
};

const LOOK_AT = new THREE.Vector3(0, 0, 0);

export function CameraController() {
  const cameraPreset = useStore(s => s.cameraPreset);
  const cameraTargetCabinet = useStore(s => s.cameraTargetCabinet);
  const cabinets = useStore(s => s.cabinets);

  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(0, 35, 55));
  const lookAtTarget = useRef(new THREE.Vector3(0, 0, 0));

  useEffect(() => {
    if (cameraPreset === 'cabinet' && cameraTargetCabinet) {
      const cab = cabinets.find(c => c.id === cameraTargetCabinet);
      if (cab) {
        targetPos.current.set(cab.x + 3, 6, cab.z + 10);
        lookAtTarget.current.set(cab.x, 1, cab.z);
      }
    } else if (cameraPreset === 'row') {
      targetPos.current.set(0, 8, 20);
      lookAtTarget.current.set(0, 0, 0);
    } else {
      targetPos.current.set(0, 35, 55);
      lookAtTarget.current.set(0, 0, 0);
    }
  }, [cameraPreset, cameraTargetCabinet, cabinets]);

  useFrame(() => {
    camera.position.lerp(targetPos.current, 0.05);
    LOOK_AT.lerp(lookAtTarget.current, 0.05);
    camera.lookAt(LOOK_AT);
  });

  return null;
}

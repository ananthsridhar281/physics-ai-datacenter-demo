import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { FloorGrid } from './FloorGrid';
import { CabinetInstances } from './CabinetInstances';
import { CracUnits } from './CracUnits';
import { AirflowParticles } from './AirflowParticles';
import { ThermalLegend } from './ThermalLegend';
import { CameraController } from './CameraController';

export function DataCenterScene() {
  return (
    <Canvas
      shadows
      camera={{ position: [0, 35, 55], fov: 55 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
      style={{ width: '100%', height: '100%' }}
    >
      <color attach="background" args={['#0A0E1A']} />
      <fog attach="fog" args={['#0A0E1A', 80, 200]} />
      <ambientLight intensity={0.3} />
      <directionalLight
        position={[20, 40, 20]}
        intensity={1.5}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <pointLight position={[0, 8, 0]} intensity={0.5} color="#4488ff" />
      <pointLight position={[-20, 6, 0]} intensity={0.3} color="#0066FF" />
      <pointLight position={[20, 6, 0]} intensity={0.3} color="#0066FF" />

      <Suspense fallback={null}>
        <FloorGrid />
        <CabinetInstances />
        <CracUnits />
        <AirflowParticles />
      </Suspense>

      <OrbitControls
        enableDamping
        dampingFactor={0.05}
        maxPolarAngle={Math.PI / 2.1}
        minDistance={5}
        maxDistance={120}
      />
      <CameraController />
      <ThermalLegend />
    </Canvas>
  );
}

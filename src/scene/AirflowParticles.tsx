import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../store';

const PARTICLE_COUNT = 1500;

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function AirflowParticles() {
  const airflowOn = useStore(s => s.airflowOn);
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, velocities, phases } = useMemo(() => {
    const rng = seededRandom(12345);
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const velocities = new Float32Array(PARTICLE_COUNT * 3);
    const phases = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      positions[i * 3 + 0] = (rng() - 0.5) * 44;  // x: -22 to 22
      positions[i * 3 + 1] = rng() * 0.5;           // y: 0 to 0.5
      positions[i * 3 + 2] = (rng() - 0.5) * 22;   // z: -11 to 11

      velocities[i * 3 + 0] = (rng() - 0.5) * 0.005;
      velocities[i * 3 + 1] = 0.015 + rng() * 0.01;
      velocities[i * 3 + 2] = (rng() - 0.5) * 0.008;

      phases[i] = rng() * Math.PI * 2;
    }

    return { positions, velocities, phases };
  }, []);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Colors: cyan at bottom, orange at top
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      colors[i * 3 + 0] = 0;
      colors[i * 3 + 1] = 1;
      colors[i * 3 + 2] = 1;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [positions]);

  useFrame(({ clock }) => {
    if (!airflowOn || !pointsRef.current) return;

    const pos = pointsRef.current.geometry.attributes.position.array as Float32Array;
    const col = pointsRef.current.geometry.attributes.color.array as Float32Array;
    const t = clock.getElapsedTime();

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      pos[i * 3 + 0] += velocities[i * 3 + 0] + Math.sin(t * 0.5 + phases[i]) * 0.002;
      pos[i * 3 + 1] += velocities[i * 3 + 1];
      pos[i * 3 + 2] += velocities[i * 3 + 2];

      const y = pos[i * 3 + 1];

      // Reset when particle goes too high
      if (y > 3.5) {
        pos[i * 3 + 0] = (Math.random() - 0.5) * 44;
        pos[i * 3 + 1] = 0;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 22;
      }

      // Color: interpolate cyan (0,1,1) at y=0 → orange (1,0.4,0) at y=3
      const ratio = Math.min(y / 3, 1);
      col[i * 3 + 0] = ratio * 1.0;
      col[i * 3 + 1] = 1.0 - ratio * 0.6;
      col[i * 3 + 2] = 1.0 - ratio;
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true;
    pointsRef.current.geometry.attributes.color.needsUpdate = true;
  });

  if (!airflowOn) return null;

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={0.06}
        vertexColors
        transparent
        opacity={0.6}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

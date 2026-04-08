import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { CRAC_POSITIONS } from '../data/cabinets';

function CracUnit({ x, z, label }: { x: number; z: number; label: string }) {
  const fanRef = useRef<THREE.Mesh>(null);
  const streamRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (fanRef.current) {
      fanRef.current.rotation.z = clock.getElapsedTime() * 4;
    }
    if (streamRef.current) {
      const t = (clock.getElapsedTime() * 0.5) % 1;
      streamRef.current.scale.y = 0.5 + t * 2;
      streamRef.current.position.y = 2.5 + t * 1.5;
      const mat = streamRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.6 - t * 0.5;
    }
  });

  return (
    <group position={[x, 0, z]}>
      {/* Main body */}
      <mesh position={[0, 1.25, 0]} castShadow>
        <boxGeometry args={[1.5, 2.5, 0.6]} />
        <meshStandardMaterial color="#00D4AA" roughness={0.3} metalness={0.7} emissive="#004433" emissiveIntensity={0.3} />
      </mesh>

      {/* Fan circle */}
      <mesh ref={fanRef} position={[0, 1.5, 0.31]}>
        <torusGeometry args={[0.4, 0.05, 8, 16]} />
        <meshStandardMaterial color="#00FFCC" emissive="#00FFCC" emissiveIntensity={0.5} />
      </mesh>

      {/* Fan blades */}
      {[0, 1, 2, 3].map(i => (
        <mesh
          key={i}
          ref={i === 0 ? fanRef : undefined}
          position={[0, 1.5, 0.32]}
          rotation={[0, 0, (Math.PI / 2) * i]}
        >
          <boxGeometry args={[0.6, 0.06, 0.01]} />
          <meshStandardMaterial color="#00FFCC" emissive="#00FFCC" emissiveIntensity={0.3} />
        </mesh>
      ))}

      {/* Cold air stream */}
      <mesh ref={streamRef} position={[0, 3, 0]}>
        <cylinderGeometry args={[0.3, 0.5, 1, 8]} />
        <meshBasicMaterial color="#44AAFF" transparent opacity={0.4} />
      </mesh>

      {/* Label */}
      <Html position={[0, 3.2, 0]} center>
        <div style={{
          color: '#00D4AA',
          fontSize: '10px',
          fontWeight: 600,
          fontFamily: 'Inter, sans-serif',
          textAlign: 'center',
          background: 'rgba(10,14,26,0.8)',
          padding: '2px 6px',
          borderRadius: '3px',
          border: '1px solid #00D4AA',
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
        }}>
          {label}
        </div>
      </Html>
    </group>
  );
}

export function CracUnits() {
  return (
    <group>
      {CRAC_POSITIONS.map(pos => (
        <CracUnit key={pos.label} x={pos.x} z={pos.z} label={pos.label} />
      ))}
    </group>
  );
}

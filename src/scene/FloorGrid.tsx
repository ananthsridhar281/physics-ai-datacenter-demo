import { useMemo } from 'react';
import * as THREE from 'three';

export function FloorGrid() {
  const perforatedTiles = useMemo(() => {
    const tiles: { x: number; z: number }[] = [];
    // Cold aisles are between row pairs at z positions
    const coldAisleZs = [-10.25, -4.75, 0.75, 6.25, 11.75];
    for (const z of coldAisleZs) {
      for (let col = 0; col < 20; col++) {
        const x = col * 1.2 - 19 * 0.6;
        tiles.push({ x, z });
      }
    }
    return tiles;
  }, []);

  return (
    <group>
      {/* Main floor plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[48, 26]} />
        <meshStandardMaterial color="#1A1F35" roughness={0.8} metalness={0.1} />
      </mesh>

      {/* Grid helper */}
      <gridHelper
        args={[48, 48, '#2A3150', '#2A3150']}
        position={[0, 0.01, 0]}
      />

      {/* Perforated cold-aisle tiles */}
      {perforatedTiles.map((tile, i) => (
        <mesh key={i} position={[tile.x, 0.02, tile.z]} receiveShadow>
          <boxGeometry args={[1.1, 0.02, 0.6]} />
          <meshStandardMaterial
            color="#3A4870"
            transparent
            opacity={0.5}
            roughness={0.5}
          />
        </mesh>
      ))}

      {/* Room boundary walls (subtle) */}
      <mesh position={[0, 1.5, -14]} receiveShadow>
        <boxGeometry args={[50, 3, 0.1]} />
        <meshStandardMaterial color="#111827" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.5, 14]} receiveShadow>
        <boxGeometry args={[50, 3, 0.1]} />
        <meshStandardMaterial color="#111827" roughness={0.9} />
      </mesh>
      <mesh position={[-25, 1.5, 0]} receiveShadow>
        <boxGeometry args={[0.1, 3, 30]} />
        <meshStandardMaterial color="#111827" roughness={0.9} />
      </mesh>
      <mesh position={[25, 1.5, 0]} receiveShadow>
        <boxGeometry args={[0.1, 3, 30]} />
        <meshStandardMaterial color="#111827" roughness={0.9} />
      </mesh>
    </group>
  );
}

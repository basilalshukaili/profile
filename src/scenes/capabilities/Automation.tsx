import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";

type AutomationProps = {
  active: boolean;
  hovered: boolean;
  reduceMotion: boolean;
};

/**
 * Automation scene: a horizontal pipeline of 4 stations connected by tubes.
 * Small packets traverse the pipeline; on entering a station they flash amber
 * and the station rotates a bit faster. Hover speeds the whole flow up 1.5x.
 */
export default function AutomationScene({
  active,
  hovered,
  reduceMotion,
}: AutomationProps) {
  const groupRef = useRef<THREE.Group>(null);
  const stationGroupRef = useRef<THREE.Group>(null);
  const packetRefs = useRef<(THREE.Mesh | null)[]>([]);
  const stationMatRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  // 4 stations, evenly spaced along x.
  const stations = useMemo(() => {
    return [-1.5, -0.5, 0.5, 1.5].map((x, i) => ({
      x,
      key: `station-${i}`,
    }));
  }, []);

  // Path points the packets follow: x positions of stations, all at y = 0, z = 0.
  // We'll lerp between them, with a small arc lift between stations.
  const packetCount = 3;

  // Snapshot start times so packets stagger.
  const offsetRef = useRef<number[]>(
    Array.from({ length: packetCount }, (_, i) => (i / packetCount) * 3),
  );

  useFrame((state, delta) => {
    if (!active) return;
    const group = groupRef.current;
    if (!group) return;

    if (reduceMotion) {
      group.rotation.set(-0.1, 0.25, 0);
      // Position packets at static spots between stations.
      packetRefs.current.forEach((p, i) => {
        if (!p) return;
        const t = i / packetCount;
        const x = -1.5 + t * 3;
        p.position.set(x, 0, 0);
      });
      return;
    }

    // Subtle camera tilt.
    group.rotation.y = -0.25 + Math.sin(state.clock.elapsedTime * 0.2) * 0.08;
    group.rotation.x = -0.18;

    const speed = hovered ? 1.5 : 1.0;
    const cycle = 6.0; // seconds per full pipeline pass
    const t = state.clock.elapsedTime;

    // Stations rotate.
    const stationGroup = stationGroupRef.current;
    if (stationGroup) {
      stationGroup.children.forEach((child, i) => {
        child.rotation.x += delta * (0.4 + i * 0.05) * speed;
      });
    }

    // Packets traverse the pipeline.
    const startX = -1.8;
    const endX = 1.8;
    packetRefs.current.forEach((p, i) => {
      if (!p) return;
      const phase = ((t * speed) / cycle + offsetRef.current[i]!) % 1;
      const x = startX + phase * (endX - startX);

      // Vertical arc between stations to give the impression of "flowing".
      const segLen = 1.0; // distance between stations
      const localT = ((x - startX) % segLen) / segLen;
      const arcY = Math.sin(localT * Math.PI) * 0.06;
      p.position.set(x, arcY, 0);

      // Light up packet when near a station.
      const nearestDist = Math.min(
        ...stations.map((s) => Math.abs(s.x - x)),
      );
      const proximity = THREE.MathUtils.clamp(1 - nearestDist / 0.18, 0, 1);
      const mat = p.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = proximity * 1.6;

      // When packet is right at a station, flash that station's emissive.
      stations.forEach((s, si) => {
        const d = Math.abs(s.x - x);
        if (d < 0.15) {
          const sm = stationMatRefs.current[si];
          if (sm) {
            sm.emissiveIntensity = Math.max(
              sm.emissiveIntensity,
              (1 - d / 0.15) * 0.9,
            );
          }
        }
      });
    });

    // Decay station emissive.
    stationMatRefs.current.forEach((m) => {
      if (!m) return;
      m.emissiveIntensity *= 1 - Math.min(1, delta * 3.0);
    });
  });

  // Pipeline path as a single line.
  const pipelinePoints = useMemo(() => {
    return [
      new THREE.Vector3(-1.85, 0, 0),
      new THREE.Vector3(1.85, 0, 0),
    ];
  }, []);

  return (
    <group ref={groupRef} position={[0, 0, 0]} scale={1.05}>
      {/* The pipeline tube */}
      <Line
        points={pipelinePoints}
        color="#0A0A0B"
        lineWidth={1.2}
        transparent
        opacity={0.55}
      />

      {/* Stations */}
      <group ref={stationGroupRef}>
        {stations.map((s, i) => (
          <mesh key={s.key} position={[s.x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.22, 0.22, 0.18, 18, 1, false]} />
            <meshStandardMaterial
              ref={(m) => {
                stationMatRefs.current[i] = m;
              }}
              color="#0A0A0B"
              emissive="#F5B33D"
              emissiveIntensity={0}
              roughness={0.55}
              metalness={0.25}
            />
          </mesh>
        ))}
      </group>

      {/* Subtle ticks on the pipeline as visual reference */}
      {stations.map((s, i) => (
        <mesh key={`tick-${i}`} position={[s.x, 0, 0]}>
          <ringGeometry args={[0.27, 0.30, 24]} />
          <meshBasicMaterial color="#0A0A0B" transparent opacity={0.25} />
        </mesh>
      ))}

      {/* Packets */}
      {Array.from({ length: packetCount }).map((_, i) => (
        <mesh
          key={`packet-${i}`}
          ref={(m) => {
            packetRefs.current[i] = m;
          }}
        >
          <boxGeometry args={[0.13, 0.13, 0.13]} />
          <meshStandardMaterial
            color="#0A0A0B"
            emissive="#F5B33D"
            emissiveIntensity={0}
            roughness={0.4}
            metalness={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}

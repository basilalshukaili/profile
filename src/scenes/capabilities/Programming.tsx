import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Edges, MeshTransmissionMaterial } from "@react-three/drei";
import * as THREE from "three";

type ProgrammingProps = {
  active: boolean;
  hovered: boolean;
  reduceMotion: boolean;
  pointer: { x: number; y: number };
  hoverDriven: boolean;
};

/**
 * Programming scene: a glass cube containing a smaller cube made of 8 octants.
 * Idle: slow yaw rotation. On hover: octants split outward and a signal-coloured
 * accent edge pulses. Reduced motion: frozen pose with octants together.
 */
export default function ProgrammingScene({
  active,
  hovered,
  reduceMotion,
  pointer,
  hoverDriven,
}: ProgrammingProps) {
  const groupRef = useRef<THREE.Group>(null);
  const innerRef = useRef<THREE.Group>(null);
  const accentRef = useRef<THREE.LineSegments>(null);
  // Per-octant target/current offsets (lerped towards target each frame).
  const splitRef = useRef(0);

  // Eight unit-octant positions, each shifted into its corner of a unit cube.
  const octants = useMemo(() => {
    const out: { sign: [number, number, number]; key: string }[] = [];
    for (let x = 0; x < 2; x++) {
      for (let y = 0; y < 2; y++) {
        for (let z = 0; z < 2; z++) {
          const sx = x === 0 ? -1 : 1;
          const sy = y === 0 ? -1 : 1;
          const sz = z === 0 ? -1 : 1;
          out.push({ sign: [sx, sy, sz], key: `${sx}${sy}${sz}` });
        }
      }
    }
    return out;
  }, []);

  // Accent edge geometry: a single highlighted edge that pulses (one of the
  // top diagonals of the outer cube).
  const accentGeometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const positions = new Float32Array([
      -1, 1, -1, 1, 1, -1, 1, 1, -1, 1, 1, 1, 1, 1, 1, -1, 1, 1, -1, 1, 1, -1,
      1, -1,
    ]);
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return g;
  }, []);

  useFrame((state, delta) => {
    if (!active) return;
    const group = groupRef.current;
    const inner = innerRef.current;
    if (!group || !inner) return;

    if (reduceMotion) {
      group.rotation.set(-0.25, 0.45, 0);
      splitRef.current = 0;
      inner.children.forEach((child, i) => {
        const oct = octants[i];
        if (!oct) return;
        child.position.set(0, 0, 0);
        // Compress to a tiny offset so they read as a stacked structure.
        child.position.x = oct.sign[0] * 0.13;
        child.position.y = oct.sign[1] * 0.13;
        child.position.z = oct.sign[2] * 0.13;
      });
      return;
    }

    // Outer rotation: hover-driven if pointer over and not on touch, else idle yaw.
    if (hoverDriven) {
      const tx = pointer.y * 0.6;
      const ty = pointer.x * 0.8;
      group.rotation.x += (tx - group.rotation.x) * 0.08;
      group.rotation.y += (ty - group.rotation.y) * 0.08;
    } else {
      group.rotation.y += delta * 0.1;
      // Drift x slowly back to a neutral tilt.
      group.rotation.x += (-0.15 - group.rotation.x) * 0.04;
    }

    // Octant split target.
    const target = hovered ? 1 : 0;
    splitRef.current += (target - splitRef.current) * Math.min(1, delta * 4);

    const baseOffset = 0.13;
    const splitOffset = 0.32;
    const cur = baseOffset + splitRef.current * splitOffset;
    inner.children.forEach((child, i) => {
      const oct = octants[i];
      if (!oct) return;
      child.position.x = oct.sign[0] * cur;
      child.position.y = oct.sign[1] * cur;
      child.position.z = oct.sign[2] * cur;
      // Slight counter-rotation gives the structure life.
      child.rotation.y += delta * 0.15 * (1 + splitRef.current);
    });

    // Accent edge pulse.
    const accent = accentRef.current;
    if (accent) {
      const mat = accent.material as THREE.LineBasicMaterial;
      const t = state.clock.elapsedTime;
      mat.opacity = 0.55 + 0.35 * Math.sin(t * 2.4);
    }
  });

  return (
    <group ref={groupRef} scale={1.1}>
      {/* Outer transmission cube */}
      <mesh>
        <boxGeometry args={[2, 2, 2]} />
        <MeshTransmissionMaterial
          samples={6}
          resolution={256}
          transmission={1}
          roughness={0.12}
          thickness={0.6}
          ior={1.4}
          chromaticAberration={0.04}
          backside
          color="#F4EFE7"
        />
        <Edges color="#0A0A0B" lineWidth={1} threshold={1} />
      </mesh>

      {/* Pulsing accent edge in signal red */}
      <lineSegments ref={accentRef} geometry={accentGeometry}>
        <lineBasicMaterial color="#FF4B1F" transparent opacity={0.7} />
      </lineSegments>

      {/* Inner octants */}
      <group ref={innerRef}>
        {octants.map((o) => (
          <mesh key={o.key}>
            <boxGeometry args={[0.42, 0.42, 0.42]} />
            <meshStandardMaterial
              color="#0A0A0B"
              metalness={0.1}
              roughness={0.6}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

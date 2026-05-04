import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";

type AiProps = {
  active: boolean;
  hovered: boolean;
  reduceMotion: boolean;
};

type Node = {
  id: number;
  pos: THREE.Vector3;
  layer: 0 | 1 | 2;
};

type Edge = {
  from: number;
  to: number;
};

/**
 * AI scene: a small three-layer "neural net". Spikes propagate from random
 * input nodes through a connected hidden node to an output node, with the
 * touched nodes and edges flashing in glow green. Hover doubles spike rate.
 */
export default function AiScene({ active, hovered, reduceMotion }: AiProps) {
  const groupRef = useRef<THREE.Group>(null);

  // Build the static topology once.
  const { nodes, edges } = useMemo(() => {
    // 4 inputs, 5 hidden, 3 outputs => 12 nodes
    const n: Node[] = [];
    const layout = (count: number, z: number, layer: 0 | 1 | 2) => {
      const spread = count > 1 ? 1.6 : 0;
      for (let i = 0; i < count; i++) {
        const t = count === 1 ? 0.5 : i / (count - 1);
        const y = (t - 0.5) * spread;
        // Slight x jitter so it doesn't feel like a perfect column.
        const x = (i % 2 === 0 ? -0.05 : 0.05) + (layer - 1) * 1.4;
        n.push({ id: n.length, pos: new THREE.Vector3(x, y, z), layer });
      }
    };
    layout(4, 0.4, 0);
    layout(5, 0, 1);
    layout(3, -0.4, 2);

    // Sparse connections: each input -> 2 hidden, each hidden -> ~1.5 outputs.
    const inputs = n.filter((x) => x.layer === 0);
    const hidden = n.filter((x) => x.layer === 1);
    const outputs = n.filter((x) => x.layer === 2);
    const e: Edge[] = [];
    inputs.forEach((inp, i) => {
      const a = hidden[i % hidden.length];
      const b = hidden[(i + 2) % hidden.length];
      if (a) e.push({ from: inp.id, to: a.id });
      if (b && b !== a) e.push({ from: inp.id, to: b.id });
    });
    hidden.forEach((h, i) => {
      const a = outputs[i % outputs.length];
      e.push({ from: h.id, to: a.id });
      if (i % 2 === 0) {
        const b = outputs[(i + 1) % outputs.length];
        if (b !== a) e.push({ from: h.id, to: b.id });
      }
    });

    return { nodes: n, edges: e };
  }, []);

  // Refs for materials so we can mutate emissive intensity per frame without
  // triggering re-renders.
  const nodeMatRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const edgeOpacityRefs = useRef<number[]>(edges.map(() => 0.18));

  // Per-node activation level (0..1) decays each frame.
  const activations = useRef<number[]>(nodes.map(() => 0));
  const edgeActivations = useRef<number[]>(edges.map(() => 0));

  // Spike scheduler.
  const nextSpikeRef = useRef(0.4);
  const lastSpikeRef = useRef<{ at: number; chain: number[] } | null>(null);

  useFrame((state, delta) => {
    if (!active) return;
    const group = groupRef.current;
    if (!group) return;

    if (reduceMotion) {
      group.rotation.set(-0.05, 0.25, 0);
      // Light a static set of nodes faintly so it doesn't look dead.
      activations.current = nodes.map((n) =>
        n.layer === 1 ? 0.25 : 0.1,
      );
    } else {
      // Slow camera-y drift on the group itself.
      const t = state.clock.elapsedTime;
      group.rotation.y = Math.sin(t * (Math.PI / 8)) * 0.45;
      group.rotation.x = -0.05 + Math.sin(t * 0.15) * 0.05;

      // Spike scheduling.
      const interval = hovered ? 0.3 : 0.6;
      if (t >= nextSpikeRef.current) {
        const inputs = nodes.filter((n) => n.layer === 0);
        const start = inputs[Math.floor(Math.random() * inputs.length)];
        if (start) {
          // Find a hidden connected from start.
          const e1 = edges.find(
            (e) =>
              e.from === start.id &&
              nodes[e.to] !== undefined &&
              nodes[e.to]!.layer === 1,
          );
          const hid = e1 ? nodes[e1.to] : undefined;
          // Find an output connected from hid.
          const e2 =
            hid &&
            edges.find(
              (e) =>
                e.from === hid.id &&
                nodes[e.to] !== undefined &&
                nodes[e.to]!.layer === 2,
            );
          const out = e2 ? nodes[e2.to] : undefined;
          lastSpikeRef.current = {
            at: t,
            chain: [start.id, hid?.id ?? -1, out?.id ?? -1].filter(
              (id) => id >= 0,
            ),
          };
          // Fire input immediately.
          activations.current[start.id] = 1.5;
          // Schedule edges by index for brightening.
          if (e1) edgeActivations.current[edges.indexOf(e1)] = 1.0;
          if (e2) edgeActivations.current[edges.indexOf(e2)] = 1.0;
        }
        nextSpikeRef.current = t + interval;
      }

      // Propagate spike: light hidden after 0.12s, output after 0.24s.
      const spike = lastSpikeRef.current;
      if (spike) {
        const elapsed = t - spike.at;
        if (elapsed > 0.12 && spike.chain[1] !== undefined) {
          const id = spike.chain[1];
          if (activations.current[id] < 1.4) activations.current[id] = 1.5;
        }
        if (elapsed > 0.24 && spike.chain[2] !== undefined) {
          const id = spike.chain[2];
          if (activations.current[id] < 1.4) activations.current[id] = 1.5;
        }
      }

      // Decay all activations.
      const decay = 1 - Math.min(1, delta * 2.4);
      for (let i = 0; i < activations.current.length; i++) {
        activations.current[i]! *= decay;
      }
      const edgeDecay = 1 - Math.min(1, delta * 2.0);
      for (let i = 0; i < edgeActivations.current.length; i++) {
        edgeActivations.current[i]! *= edgeDecay;
      }
    }

    // Apply activations to materials.
    nodes.forEach((_, i) => {
      const mat = nodeMatRefs.current[i];
      if (!mat) return;
      const a = Math.min(1.5, activations.current[i] ?? 0);
      mat.emissiveIntensity = a;
    });

    // Edge opacities are read by the Line components below via the ref array,
    // and applied via React (cheap because we avoid the full graph mount).
    for (let i = 0; i < edges.length; i++) {
      const a = edgeActivations.current[i] ?? 0;
      edgeOpacityRefs.current[i] = 0.18 + a * 0.7;
    }
    // Trigger a manual material update on each line.
    lineRefs.current.forEach((line, i) => {
      if (!line) return;
      const mat = (line as unknown as { material?: THREE.Material & { opacity?: number } })
        .material;
      if (mat && "opacity" in mat) {
        (mat as { opacity: number }).opacity = edgeOpacityRefs.current[i] ?? 0.2;
      }
    });
  });

  // Refs for line meshes so we can mutate opacity in useFrame.
  const lineRefs = useRef<(THREE.Object3D | null)[]>([]);

  return (
    <group ref={groupRef}>
      {nodes.map((n, i) => (
        <mesh key={n.id} position={n.pos}>
          <sphereGeometry args={[0.11, 20, 20]} />
          <meshStandardMaterial
            ref={(m) => {
              nodeMatRefs.current[i] = m;
            }}
            color="#0A0A0B"
            emissive="#7CFFB2"
            emissiveIntensity={0}
            roughness={0.4}
            metalness={0.2}
          />
        </mesh>
      ))}
      {edges.map((e, i) => {
        const a = nodes[e.from];
        const b = nodes[e.to];
        if (!a || !b) return null;
        return (
          <Line
            key={`${e.from}-${e.to}`}
            ref={(o) => {
              lineRefs.current[i] = o as unknown as THREE.Object3D | null;
            }}
            points={[a.pos, b.pos]}
            color="#7CFFB2"
            lineWidth={1}
            transparent
            opacity={0.18}
          />
        );
      })}
    </group>
  );
}

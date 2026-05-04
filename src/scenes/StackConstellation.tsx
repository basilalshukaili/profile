import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Line, Text, Billboard } from "@react-three/drei";
import * as THREE from "three";
import { stackCategories } from "@/content/stack";

type ConstellationProps = {
  selected: string;
  reduceMotion: boolean;
};

type ChipNode = {
  key: string;
  text: string;
  categoryId: string;
  pos: THREE.Vector3;
  clusterCenter: THREE.Vector3;
};

type ClusterCenter = {
  id: string;
  pos: THREE.Vector3;
};

// Six octahedron vertices for cluster centers.
const CLUSTER_OFFSETS: [number, number, number][] = [
  [3.5, 0, 0],
  [-3.5, 0, 0],
  [0, 3.5, 0],
  [0, -3.5, 0],
  [0, 0, 3.5],
  [0, 0, -3.5],
];

// Deterministic hash from a string to [0,1).
function hash01(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  // Convert to [0,1)
  return ((h >>> 0) % 100000) / 100000;
}

// Fibonacci sphere distribution. Returns unit-vector for index i out of total.
function fibonacciSphere(i: number, total: number): THREE.Vector3 {
  const phi = Math.acos(1 - (2 * (i + 0.5)) / total);
  const theta = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5);
  const x = Math.sin(phi) * Math.cos(theta);
  const y = Math.sin(phi) * Math.sin(theta);
  const z = Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

// Theme colors as THREE.Color.
const COLOR_INK_900 = new THREE.Color("#0A0A0B");
const COLOR_INK_700 = new THREE.Color("#15140F");
const COLOR_INK_300 = new THREE.Color("#9A9994");
const COLOR_INK_100 = new THREE.Color("#E7E7E5");
const COLOR_SIGNAL = new THREE.Color("#FF4B1F");

/**
 * Build the deterministic node + cluster layout once. Each chip lives on a
 * fibonacci-sphere shell of radius 1.0 around its category cluster center,
 * with a tiny per-chip jitter seeded from the chip name.
 */
function buildLayout(): { nodes: ChipNode[]; clusters: ClusterCenter[] } {
  const clusters: ClusterCenter[] = stackCategories.map((cat, i) => {
    const offset = CLUSTER_OFFSETS[i] ?? [0, 0, 0];
    return {
      id: cat.id,
      pos: new THREE.Vector3(offset[0], offset[1], offset[2]),
    };
  });

  const nodes: ChipNode[] = [];
  stackCategories.forEach((cat, ci) => {
    const center = clusters[ci]!.pos;
    const total = cat.chips.length;
    cat.chips.forEach((chip, i) => {
      const dir = fibonacciSphere(i, total);
      // Per-chip deterministic jitter in [-0.1, 0.1] on each axis.
      const jx = (hash01(chip + "x") - 0.5) * 0.2;
      const jy = (hash01(chip + "y") - 0.5) * 0.2;
      const jz = (hash01(chip + "z") - 0.5) * 0.2;
      const pos = new THREE.Vector3(
        center.x + dir.x * 1.0 + jx,
        center.y + dir.y * 1.0 + jy,
        center.z + dir.z * 1.0 + jz,
      );
      nodes.push({
        key: `${cat.id}:${chip}`,
        text: chip,
        categoryId: cat.id,
        pos,
        clusterCenter: center,
      });
    });
  });

  return { nodes, clusters };
}

/**
 * Single node mesh + label. The mesh material color/scale is animated each
 * frame via useFrame lerp from the parent so we don't trigger React renders
 * on every state nudge.
 */
function ConstellationNode({
  node,
  selected,
  reduceMotion,
}: {
  node: ChipNode;
  selected: string;
  reduceMotion: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const textRef = useRef<THREE.Object3D>(null);
  const [hovered, setHovered] = useState(false);

  // Targets for color/scale based on selection + hover state.
  useFrame((_, delta) => {
    const mesh = meshRef.current;
    const mat = matRef.current;
    if (!mesh || !mat) return;

    const isAll = selected === "all";
    const isActive = isAll || selected === node.categoryId;
    const isFocused = !isAll && selected === node.categoryId;

    // Target color
    let targetColor: THREE.Color;
    if (isFocused) targetColor = COLOR_SIGNAL;
    else if (isActive) targetColor = COLOR_INK_900;
    else targetColor = COLOR_INK_300;

    // Target scale (smooth-lerped via attribute on mesh).
    const baseScale = isFocused ? 1.4 : 1.0;
    const hoverBoost = !reduceMotion && hovered ? 1.4 : 1.0;
    const targetScale = baseScale * hoverBoost;

    const k = Math.min(1, delta * 8);
    mat.color.lerp(targetColor, k);

    // Opacity dim for inactive (only when filter active).
    const targetOpacity = !isAll && !isActive ? 0.35 : 1.0;
    mat.opacity = mat.opacity + (targetOpacity - mat.opacity) * k;

    const cur = mesh.scale.x;
    const next = cur + (targetScale - cur) * k;
    mesh.scale.setScalar(next);

    // Label scale: slight pop on hover.
    if (textRef.current) {
      const tCur = textRef.current.scale.x;
      const tTarget = !reduceMotion && hovered ? 1.3 : 1.0;
      const tn = tCur + (tTarget - tCur) * k;
      textRef.current.scale.setScalar(tn);
    }
  });

  return (
    <group position={node.pos}>
      <mesh
        ref={meshRef}
        onPointerOver={(e) => {
          if (reduceMotion) return;
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          if (reduceMotion) return;
          setHovered(false);
          document.body.style.cursor = "";
        }}
      >
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshStandardMaterial
          ref={matRef}
          color={COLOR_INK_900}
          emissive={COLOR_SIGNAL}
          emissiveIntensity={0}
          roughness={0.4}
          metalness={0.1}
          transparent
          opacity={1}
        />
      </mesh>
      <Billboard
        position={[0, 0.18, 0]}
        follow
        lockX={false}
        lockY={false}
        lockZ={false}
      >
        <Text
          ref={textRef as React.MutableRefObject<THREE.Object3D | null>}
          fontSize={0.12}
          color="#15140F"
          anchorX="center"
          anchorY="middle"
          maxWidth={2}
        >
          {node.text}
        </Text>
      </Billboard>
    </group>
  );
}

/**
 * A single category-cluster line: from each chip in that category to the
 * cluster center. Color/opacity animated based on selection.
 */
function ClusterLines({
  cluster,
  nodes,
  selected,
}: {
  cluster: ClusterCenter;
  nodes: ChipNode[];
  selected: string;
}) {
  // Build a flat segment list: pairs of points, every 2 points = one segment.
  const segments = useMemo(() => {
    const out: [THREE.Vector3, THREE.Vector3][] = [];
    nodes.forEach((n) => {
      if (n.categoryId !== cluster.id) return;
      out.push([n.pos.clone(), cluster.pos.clone()]);
    });
    return out;
  }, [cluster, nodes]);

  const matRef = useRef<THREE.LineBasicMaterial | null>(null);

  // Build a single LineSegments geometry instead of N <Line> components.
  const geometry = useMemo(() => {
    const positions: number[] = [];
    segments.forEach(([a, b]) => {
      positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3),
    );
    return g;
  }, [segments]);

  useFrame((_, delta) => {
    const mat = matRef.current;
    if (!mat) return;
    const isAll = selected === "all";
    const isActive = isAll || selected === cluster.id;
    const isFocused = !isAll && selected === cluster.id;

    // Target color
    let targetColor: THREE.Color;
    let targetOpacity: number;
    if (isFocused) {
      targetColor = COLOR_SIGNAL;
      targetOpacity = 0.85;
    } else if (isActive) {
      targetColor = COLOR_INK_300;
      targetOpacity = 0.55;
    } else {
      targetColor = COLOR_INK_100;
      targetOpacity = 0.18;
    }
    const k = Math.min(1, delta * 8);
    mat.color.lerp(targetColor, k);
    mat.opacity = mat.opacity + (targetOpacity - mat.opacity) * k;
  });

  return (
    <lineSegments geometry={geometry}>
      <lineBasicMaterial
        ref={matRef}
        color={COLOR_INK_300}
        transparent
        opacity={0.55}
      />
    </lineSegments>
  );
}

/**
 * The skeleton between cluster centers (the octahedron edges).
 */
function ClusterSkeleton({ clusters }: { clusters: ClusterCenter[] }) {
  // Octahedron edges: each axis-vertex connects to the four perpendicular ones.
  // Indices: 0=+X 1=-X 2=+Y 3=-Y 4=+Z 5=-Z
  const skeletonPairs: [number, number][] = [
    [0, 2],
    [0, 3],
    [0, 4],
    [0, 5],
    [1, 2],
    [1, 3],
    [1, 4],
    [1, 5],
    [2, 4],
    [2, 5],
    [3, 4],
    [3, 5],
  ];

  const points = useMemo(() => {
    const out: THREE.Vector3[] = [];
    skeletonPairs.forEach(([a, b]) => {
      const ca = clusters[a];
      const cb = clusters[b];
      if (!ca || !cb) return;
      out.push(ca.pos, cb.pos);
    });
    return out;
  }, [clusters]);

  const geometry = useMemo(() => {
    const positions: number[] = [];
    points.forEach((p) => positions.push(p.x, p.y, p.z));
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3),
    );
    return g;
  }, [points]);

  return (
    <lineSegments geometry={geometry}>
      <lineBasicMaterial color="#9A9994" transparent opacity={0.18} />
    </lineSegments>
  );
}

/**
 * The graph group: nodes + per-cluster line bundles + skeleton.
 * Auto-rotates on Y when no user interaction with controls.
 */
function ConstellationGroup({ selected, reduceMotion }: ConstellationProps) {
  const groupRef = useRef<THREE.Group>(null);
  const interactingRef = useRef(false);
  const { layout } = useMemo(() => ({ layout: buildLayout() }), []);

  useFrame((_, delta) => {
    const g = groupRef.current;
    if (!g) return;
    if (reduceMotion) return;
    if (interactingRef.current) return;
    g.rotation.y += delta * 0.05;
  });

  // Wire OrbitControls events to pause autorotation on drag.
  const { gl } = useThree();
  useEffect(() => {
    const dom = gl.domElement;
    const onStart = () => {
      interactingRef.current = true;
    };
    const onEnd = () => {
      interactingRef.current = false;
    };
    dom.addEventListener("pointerdown", onStart);
    dom.addEventListener("pointerup", onEnd);
    dom.addEventListener("pointerleave", onEnd);
    return () => {
      dom.removeEventListener("pointerdown", onStart);
      dom.removeEventListener("pointerup", onEnd);
      dom.removeEventListener("pointerleave", onEnd);
    };
  }, [gl]);

  return (
    <group ref={groupRef}>
      <ClusterSkeleton clusters={layout.clusters} />
      {layout.clusters.map((c) => (
        <ClusterLines
          key={c.id}
          cluster={c}
          nodes={layout.nodes}
          selected={selected}
        />
      ))}
      {layout.nodes.map((n) => (
        <ConstellationNode
          key={n.key}
          node={n}
          selected={selected}
          reduceMotion={reduceMotion}
        />
      ))}
    </group>
  );
}

/**
 * Top-level scene contents. This is rendered _inside_ a parent <Canvas/> so
 * we can keep one Canvas in Stack.tsx and still split the scene declaration.
 */
export default function StackConstellation({
  selected,
  reduceMotion,
}: ConstellationProps) {
  return (
    <>
      <fog attach="fog" args={["#EFEAE2", 8, 22]} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[4, 6, 4]} intensity={0.6} />
      <OrbitControls
        enableDamping
        enablePan={false}
        minDistance={4}
        maxDistance={14}
        autoRotate={false}
      />
      <ConstellationGroup
        selected={selected}
        reduceMotion={reduceMotion}
      />
    </>
  );
}

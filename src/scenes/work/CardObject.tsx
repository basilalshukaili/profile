import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Edges, Text } from "@react-three/drei";
import * as THREE from "three";

import type { WorkItem } from "@/content/work";

/**
 * 3D representation of a single case study card.
 *
 * Layout in world space:
 * - Each card is a 1.6 × 1.0 × 0.04 slab arranged in a winding "alley"
 *   along -Z. Even-indexed cards lean right (and sit slightly to the
 *   right of the camera path), odd-indexed cards lean left.
 * - Text is mounted just in front of the card face so the camera reads
 *   it head-on as it flies past.
 * - When this card is the active index, the bone-coloured edge outline
 *   and an emissive rim mesh ramp up; otherwise they fade toward calm.
 */

export type CardObjectProps = {
  item: WorkItem;
  index: number;
  total: number;
  /** Mutable ref carrying the currently-active card index from the camera rig. */
  activeIndexRef: React.MutableRefObject<number>;
};

const CARD_WIDTH = 1.6;
const CARD_HEIGHT = 1.0;
const CARD_DEPTH = 0.04;
const TEXT_FACE_OFFSET = CARD_DEPTH / 2 + 0.005;

/** Stable z spacing between cards along the camera path. */
export const CARD_Z_SPACING = 6;

/** Slight x offset so the camera weaves between alternating cards. */
export const CARD_X_OFFSET = 0.6;

/** Slight rotation about Y so cards angle toward the flight path. */
const CARD_Y_TILT = 0.18;

/** Resolve the world-space center for a card index — shared with the camera rig. */
export function cardCenter(index: number) {
  const x = index % 2 === 0 ? CARD_X_OFFSET : -CARD_X_OFFSET;
  const z = -index * CARD_Z_SPACING;
  return { x, y: 0, z };
}

/** Soft surface color of the slab. */
const CARD_COLOR = "#0F0E0C";
const EDGE_COLOR = "#EFEAE2"; // bone
const SUBTLE_COLOR = "#C7C5BE"; // bone/60-ish for one-liner
const SIGNAL_COLOR = "#FF4B1F";

export default function CardObject({
  item,
  index,
  total,
  activeIndexRef,
}: CardObjectProps) {
  const groupRef = useRef<THREE.Group>(null);
  const rimRef = useRef<THREE.Mesh>(null);
  const rimMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const baseY = 0;

  const { x, z } = useMemo(() => cardCenter(index), [index]);
  const tiltY = index % 2 === 0 ? -CARD_Y_TILT : CARD_Y_TILT;

  // A slightly-larger backing plane that we tint with signal when active —
  // simulates a glowing rim without needing post-processing bloom.
  const rimGeometry = useMemo(
    () => new THREE.PlaneGeometry(CARD_WIDTH * 1.05, CARD_HEIGHT * 1.08),
    [],
  );

  useFrame((state) => {
    const group = groupRef.current;
    const rimMat = rimMatRef.current;
    if (!group) return;

    // Ambient bob — a touch of life.
    const t = state.clock.elapsedTime;
    group.position.y = baseY + Math.sin(t * 0.6 + index * 0.9) * 0.05;

    // Active glow — lerp the rim material opacity.
    if (rimMat) {
      const isActive = activeIndexRef.current === index;
      const target = isActive ? 0.55 : 0.0;
      rimMat.opacity = THREE.MathUtils.lerp(rimMat.opacity, target, 0.08);
    }
  });

  // Shared text position basis: just in front of the slab face.
  const faceZ = TEXT_FACE_OFFSET;
  // Text-line layout (top to bottom inside the card face).
  const codenameY = 0.28;
  const oneLinerY = 0.06;
  const metricY = -0.18;
  const tagsY = -0.42;

  const tagText = item.tags.join(" · ");

  return (
    <group
      ref={groupRef}
      position={[x, baseY, z]}
      rotation={[0, tiltY, 0]}
    >
      {/* Rim glow plane — sits behind the slab, tinted signal when active. */}
      <mesh
        ref={rimRef}
        geometry={rimGeometry}
        position={[0, 0, -CARD_DEPTH / 2 - 0.01]}
      >
        <meshBasicMaterial
          ref={rimMatRef}
          color={SIGNAL_COLOR}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>

      {/* Slab body */}
      <mesh castShadow={false} receiveShadow={false}>
        <boxGeometry args={[CARD_WIDTH, CARD_HEIGHT, CARD_DEPTH]} />
        <meshStandardMaterial
          color={CARD_COLOR}
          metalness={0.15}
          roughness={0.85}
        />
        <Edges threshold={15} color={EDGE_COLOR} />
      </mesh>

      {/* Index label, top-left of card face */}
      <Text
        position={[-CARD_WIDTH / 2 + 0.12, CARD_HEIGHT / 2 - 0.1, faceZ]}
        anchorX="left"
        anchorY="top"
        fontSize={0.06}
        color={SUBTLE_COLOR}
        letterSpacing={0.18}
        outlineWidth={0}
      >
        {`${item.index} / ${String(total).padStart(2, "0")}`}
      </Text>

      {/* Codename */}
      <Text
        position={[0, codenameY, faceZ]}
        anchorX="center"
        anchorY="middle"
        fontSize={0.18}
        color={EDGE_COLOR}
        maxWidth={CARD_WIDTH - 0.2}
        textAlign="center"
        letterSpacing={-0.02}
      >
        {item.codename}
      </Text>

      {/* One-liner */}
      <Text
        position={[0, oneLinerY, faceZ]}
        anchorX="center"
        anchorY="middle"
        fontSize={0.07}
        color={SUBTLE_COLOR}
        maxWidth={CARD_WIDTH - 0.25}
        textAlign="center"
        lineHeight={1.25}
      >
        {item.oneLiner}
      </Text>

      {/* Metric value */}
      <Text
        position={[0, metricY, faceZ]}
        anchorX="center"
        anchorY="middle"
        fontSize={0.22}
        color={SIGNAL_COLOR}
        letterSpacing={-0.02}
      >
        {item.metric.value}
      </Text>

      {/* Metric label */}
      <Text
        position={[0, metricY - 0.18, faceZ]}
        anchorX="center"
        anchorY="middle"
        fontSize={0.045}
        color={SUBTLE_COLOR}
        letterSpacing={0.18}
      >
        {item.metric.label.toUpperCase()}
      </Text>

      {/* Tags row */}
      <Text
        position={[0, tagsY, faceZ]}
        anchorX="center"
        anchorY="middle"
        fontSize={0.05}
        color={SUBTLE_COLOR}
        letterSpacing={0.18}
        maxWidth={CARD_WIDTH - 0.2}
        textAlign="center"
      >
        {tagText}
      </Text>
    </group>
  );
}

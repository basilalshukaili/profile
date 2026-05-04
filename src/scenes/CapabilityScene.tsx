import { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";

import { useIsAbove, usePrefersReducedMotion } from "@/lib/breakpoints";

import ProgrammingScene from "./capabilities/Programming";
import AiScene from "./capabilities/Ai";
import AutomationScene from "./capabilities/Automation";

export type CapabilityId = "programming" | "ai" | "automation";

type Props = {
  id: CapabilityId;
};

/**
 * Per-capability 3D canvas wrapper. Each card mounts its own Canvas, but we
 * pause work when the card is offscreen via an IntersectionObserver: scenes
 * early-return inside their useFrame when `active` is false. We use
 * frameloop="always" because the Drei MeshTransmissionMaterial is sensitive to
 * demand-mode buffer reuse — pausing inside scenes is simpler and works for
 * the autorotate / animated content here.
 *
 * Hover: when the pointer is over the card on a fine-pointer device, we
 * disable autorotate and pass normalized pointer coords to scenes that opt
 * into hover-driven rotation (Programming).
 */
export default function CapabilityScene({ id }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  const isMd = useIsAbove("md");
  const reduceMotion = usePrefersReducedMotion();

  // Pause / resume rendering work via IntersectionObserver on the wrapper.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry) setActive(entry.isIntersecting);
      },
      { threshold: 0.05 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isMd) return;
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1; // -1..1
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setPointer({ x, y: -y });
  };

  const handlePointerEnter = () => {
    if (!isMd) return;
    setHovered(true);
  };
  const handlePointerLeave = () => {
    setHovered(false);
    setPointer({ x: 0, y: 0 });
  };

  // On mobile we drop interactivity entirely: scene runs at idle and we don't
  // wire pointer handlers. Reduced-motion: scenes freeze themselves to a pose.
  const interactive = isMd && !reduceMotion;

  return (
    <div
      ref={wrapRef}
      className="absolute inset-0"
      onPointerMove={interactive ? handlePointerMove : undefined}
      onPointerEnter={interactive ? handlePointerEnter : undefined}
      onPointerLeave={interactive ? handlePointerLeave : undefined}
    >
      <Canvas
        dpr={[1, isMd ? 1.5 : 1]}
        camera={{ position: [0, 0, 5], fov: 35 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        frameloop="always"
        style={{ background: "transparent" }}
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 5, 5]} intensity={0.7} />
        {id === "programming" && (
          <ProgrammingScene
            active={active}
            hovered={hovered}
            reduceMotion={reduceMotion}
            pointer={pointer}
            hoverDriven={interactive && hovered}
          />
        )}
        {id === "ai" && (
          <AiScene
            active={active}
            hovered={interactive && hovered}
            reduceMotion={reduceMotion}
          />
        )}
        {id === "automation" && (
          <AutomationScene
            active={active}
            hovered={interactive && hovered}
            reduceMotion={reduceMotion}
          />
        )}
      </Canvas>
    </div>
  );
}

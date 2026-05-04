import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";

import SDFScene from "./SDFScene";

/**
 * Resolve mobile-ish viewport once at mount. We deliberately don't react to
 * resize: the DPR cap and march-step count should be stable for the life of
 * the canvas.
 */
function detectMobile(): boolean {
  if (typeof window === "undefined") return false;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const small = window.innerWidth < 768;
  return coarse || small;
}

/**
 * Hero scene shell. Mounts a single Canvas hosting a full-screen ray-marched
 * SDF blob (see SDFScene). The Canvas camera is nominal — the entire visual
 * is computed in the fragment shader against a clip-space quad — but we keep
 * the camera reasonable so any future R3F children would behave.
 *
 * Lazy-loaded by App.tsx via React.lazy; the outer wrapper matches the
 * Suspense fallback so there's no flash on hydration.
 */
export default function HeroScene() {
  const [ready, setReady] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(detectMobile());
    setReady(true);
  }, []);

  if (!ready) {
    return <div className="fixed inset-0 -z-10 bg-bone" aria-hidden />;
  }

  const dprMax = isMobile ? 1.5 : 2;

  return (
    <div
      className="fixed inset-0 -z-10 pointer-events-none"
      aria-hidden
      data-scene="hero"
    >
      <Canvas
        dpr={[1, dprMax]}
        camera={{ position: [0, 0, 1], fov: 45 }}
        gl={{
          antialias: false,
          alpha: false,
          powerPreference: "high-performance",
        }}
        frameloop="always"
      >
        <SDFScene mobile={isMobile} />
      </Canvas>
    </div>
  );
}

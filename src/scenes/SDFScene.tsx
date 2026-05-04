/// <reference types="vite-plugin-glsl/ext" />
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

import vertex from "./shaders/sdf.vert.glsl";
import fragment from "./shaders/sdf.frag.glsl";

type SDFSceneProps = {
  mobile: boolean;
};

/**
 * Full-screen ray-marched SDF scene. The plane geometry is a 2x2 quad in clip
 * space; the vertex shader is a passthrough so all the visual work happens in
 * the fragment shader. Uniforms are mutated each frame to avoid React state
 * churn.
 *
 * Reduced-motion: we let uTime advance for ~1.5s after mount so the blob
 * settles into a "breathing into a pose" before freezing. This avoids a
 * jarring static frame on entry while still respecting the user preference.
 */
export default function SDFScene({ mobile }: SDFSceneProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const { size } = useThree();

  // Snapshot prefers-reduced-motion once at mount. We don't react to changes
  // mid-session — the canvas is long-lived and re-mounting on a media query
  // change isn't worth the complexity.
  const reducedMotionRef = useRef(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    reducedMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
  }, []);

  // Track the moment the scene mounts so reduced-motion freezes against a
  // consistent starting time.
  const mountTimeRef = useRef<number>(0);
  const frozenTimeRef = useRef<number | null>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uResolution: { value: new THREE.Vector2(size.width, size.height) },
      uPixelRatio: {
        value: typeof window !== "undefined" ? window.devicePixelRatio : 1,
      },
      uMobile: { value: mobile ? 1 : 0 },
      uColorBase: { value: new THREE.Color("#EFEAE2") },
      uColorInk: { value: new THREE.Color("#0A0A0B") },
      uColorRim: { value: new THREE.Color("#FF4B1F") },
      uColorWarm: { value: new THREE.Color("#F5B33D") },
      uColorCool: { value: new THREE.Color("#7C8BFF") },
    }),
    // size intentionally omitted — we update via mutation in useFrame
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mobile],
  );

  useFrame((state) => {
    const mat = matRef.current;
    if (!mat) return;

    const elapsed = state.clock.elapsedTime;
    if (mountTimeRef.current === 0) {
      mountTimeRef.current = elapsed;
    }

    // Reduced motion: let the blob breathe for 1.5s, then freeze.
    if (reducedMotionRef.current) {
      const sinceMount = elapsed - mountTimeRef.current;
      if (sinceMount < 1.5) {
        mat.uniforms.uTime.value = elapsed;
      } else {
        if (frozenTimeRef.current === null) {
          frozenTimeRef.current = elapsed;
        }
        mat.uniforms.uTime.value = frozenTimeRef.current;
      }
    } else {
      mat.uniforms.uTime.value = elapsed;
    }

    // Scroll progress in viewport-height units, clamped to [0, 1.5].
    const raw =
      typeof window !== "undefined"
        ? window.scrollY / Math.max(window.innerHeight, 1)
        : 0;
    mat.uniforms.uScroll.value = Math.max(0, Math.min(raw, 1.5));

    // Keep resolution uniform in sync with renderer size (handles resize).
    mat.uniforms.uResolution.value.set(state.size.width, state.size.height);
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}

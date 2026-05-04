// Ray-marched SDF liquid-metal blob.
// Full-screen fragment shader. Camera at origin looking down -Z; the entire
// scene lives in this file. Lighting is two directional lights + Fresnel rim.

#include "noise.glsl"

precision highp float;

varying vec2 vUv;

uniform float uTime;
uniform float uScroll;
uniform vec2  uResolution;
uniform float uPixelRatio;
uniform float uMobile;

uniform vec3 uColorBase;
uniform vec3 uColorInk;
uniform vec3 uColorRim;
uniform vec3 uColorWarm;
uniform vec3 uColorCool;

const float MAX_DIST = 4.0;
const float HIT_EPS  = 0.001;

// Polynomial smooth-min — Inigo Quilez. Blends two SDF distances with a soft
// transition of width k. Smaller k = sharper crease; here k ~ 0.45.
float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float sdSphere(vec3 p, vec3 c, float r) {
  return length(p - c) - r;
}

// World SDF: blend of 5 spheres orbiting the origin on different frequencies.
// On mobile we skip the noise displacement to save a snoise() call per march
// step (the dominant cost of the loop).
float sceneSDF(vec3 p) {
  float t = uTime * 0.45;

  // Each sphere has its own orbit radius, frequency triple, and phase.
  vec3 c0 = vec3(
    sin(t * 0.9) * 0.55,
    cos(t * 1.1) * 0.35,
    sin(t * 0.7) * 0.25
  );
  vec3 c1 = vec3(
    cos(t * 0.7 + 1.3) * 0.50,
    sin(t * 0.8 + 0.6) * 0.55,
    cos(t * 1.2 + 2.1) * 0.30
  );
  vec3 c2 = vec3(
    sin(t * 1.3 + 2.0) * 0.40,
    cos(t * 0.6 + 1.8) * 0.40,
    sin(t * 0.9 + 0.4) * 0.45
  );
  vec3 c3 = vec3(
    cos(t * 1.0 + 4.0) * 0.45,
    sin(t * 1.4 + 3.0) * 0.30,
    cos(t * 0.8 + 1.5) * 0.35
  );
  vec3 c4 = vec3(
    sin(t * 0.6 + 5.2) * 0.30,
    cos(t * 1.0 + 4.4) * 0.50,
    sin(t * 1.1 + 3.7) * 0.40
  );

  float d0 = sdSphere(p, c0, 0.55);
  float d1 = sdSphere(p, c1, 0.45);
  float d2 = sdSphere(p, c2, 0.40);
  float d3 = sdSphere(p, c3, 0.38);
  float d4 = sdSphere(p, c4, 0.35);

  float k = 0.45; // blend radius
  float d = smin(d0, d1, k);
  d = smin(d, d2, k);
  d = smin(d, d3, k);
  d = smin(d, d4, k);

  // Surface noise — only on desktop for cost reasons.
  if (uMobile < 0.5) {
    float n = snoise(p * 0.6 + vec3(0.0, 0.0, uTime * 0.15)) * 0.06;
    d += n;
  }

  return d;
}

// Central-difference normal from the SDF gradient. eps slightly larger than
// HIT_EPS so we avoid sampling inside the surface.
vec3 calcNormal(vec3 p) {
  const float eps = 0.001;
  const vec2 h = vec2(eps, 0.0);
  return normalize(vec3(
    sceneSDF(p + h.xyy) - sceneSDF(p - h.xyy),
    sceneSDF(p + h.yxy) - sceneSDF(p - h.yxy),
    sceneSDF(p + h.yyx) - sceneSDF(p - h.yyx)
  ));
}

// Hash-based per-pixel grain. Cheap, no texture.
float grain(vec2 fragCoord, float t) {
  return fract(sin(dot(fragCoord, vec2(12.9898, 78.233)) + t * 0.1) * 43758.5453);
}

void main() {
  // Reconstruct ray from pixel coordinates. Aspect-correct so the blob stays
  // round on wide viewports.
  vec2 uv = (gl_FragCoord.xy / uResolution.xy) * 2.0 - 1.0;
  uv.x *= uResolution.x / uResolution.y;

  // Camera: at +Z looking toward origin. Recede with scroll.
  vec3 ro = vec3(0.0, 0.0, 2.5 + uScroll * 0.4);
  vec3 rd = normalize(vec3(uv, -1.5));

  // March.
  float t = 0.0;
  float steps = uMobile > 0.5 ? 40.0 : 64.0;
  bool hit = false;
  vec3 pos = ro;

  for (int i = 0; i < 64; i++) {
    if (float(i) >= steps) break;
    pos = ro + rd * t;
    float d = sceneSDF(pos);
    if (d < HIT_EPS) { hit = true; break; }
    t += d;
    if (t > MAX_DIST) break;
  }

  // Background — base bone color with a soft radial vignette.
  vec3 bg = uColorBase;
  float vig = smoothstep(1.4, 0.5, length(uv));
  bg *= 0.92 + 0.08 * vig;

  vec3 col;

  if (hit) {
    vec3 n = calcNormal(pos);
    vec3 v = normalize(ro - pos); // view dir

    // Two-light setup. Warm key from upper-right, cool fill from lower-left.
    vec3 lWarm = normalize(vec3( 0.6,  0.7,  0.5));
    vec3 lCool = normalize(vec3(-0.5, -0.4,  0.6));

    float lambW = max(dot(n, lWarm), 0.0);
    float lambC = max(dot(n, lCool), 0.0);

    // Blinn-Phong specular off the warm light.
    vec3  hW   = normalize(lWarm + v);
    float spec = pow(max(dot(n, hW), 0.0), 32.0);

    // Fresnel: bright at grazing angles. Boosted by scroll.
    float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
    fres *= 0.7 + uScroll * 0.6;

    // Base shade — desaturated cream → ink driven by total lambert. Liquid
    // metal reads darker at the centre and lights up at the edges.
    float lambTot = clamp(lambW * 0.7 + lambC * 0.4, 0.0, 1.0);
    vec3 baseShade = mix(uColorInk, uColorBase, smoothstep(0.0, 0.85, lambTot));

    // Color-graded contributions from the two lights.
    vec3 warmTint = uColorWarm * lambW * 0.55;
    vec3 coolTint = uColorCool * lambC * 0.30;

    // Subtle iridescence — tiny hue shift driven by view angle, biased to the
    // warm/cool palette so it never goes garish.
    float irid = sin(dot(n, v) * 6.2831 + uTime * 0.3) * 0.5 + 0.5;
    vec3 iridTint = mix(uColorCool, uColorWarm, irid) * 0.05;

    col = baseShade + warmTint + coolTint + iridTint;
    col += spec * vec3(1.0, 0.95, 0.88) * 0.6; // specular highlight
    col += fres * uColorRim;                   // signal-orange rim

    // Soft edge to background as we approach max ray distance — keeps silhouette
    // from looking cut out.
    float edgeFade = smoothstep(MAX_DIST * 0.85, MAX_DIST, t);
    col = mix(col, bg, edgeFade);
  } else {
    col = bg;
  }

  // Film grain — desktop only, very subtle.
  if (uMobile < 0.5) {
    float g = grain(gl_FragCoord.xy, uTime) - 0.5;
    col += g * 0.005;
  }

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}

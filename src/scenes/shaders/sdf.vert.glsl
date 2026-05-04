// Pass-through vertex shader for the full-screen SDF quad.
// The plane geometry is already in clip space ([-1,1] x [-1,1]) so we skip
// the projection/model matrices entirely. The fragment shader reconstructs
// world-space rays from gl_FragCoord + uResolution.
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}

/**
 * Gold dust: additive point sprites that drift upward and twinkle on
 * individual phases. Geometry attributes carry per-particle variation.
 */
export const dustVertexShader = /* glsl */ `
uniform float uTime;
uniform float uSize; // pixel-ratio-aware base size

attribute float aScale;
attribute float aPhase;
attribute float aSpeed;

varying float vTwinkle;

void main() {
  vec3 pos = position;
  // Endless upward drift, wrapped inside the spawn volume.
  pos.y = mod(pos.y + uTime * aSpeed * 0.05, 4.0) - 2.0;
  pos.x += sin(uTime * 0.12 + aPhase) * 0.18;

  vTwinkle = 0.5 + 0.5 * sin(uTime * (0.6 + aSpeed) + aPhase * 6.2831);

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_PointSize = uSize * aScale * (0.6 + vTwinkle * 0.4) / -mvPosition.z;
  gl_Position = projectionMatrix * mvPosition;
}
`;

export const dustFragmentShader = /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;

varying float vTwinkle;

void main() {
  // Soft round sprite with a hot core.
  float d = length(gl_PointCoord - 0.5);
  float core = smoothstep(0.5, 0.05, d);
  gl_FragColor = vec4(uColor, core * vTwinkle * uOpacity);
}
`;

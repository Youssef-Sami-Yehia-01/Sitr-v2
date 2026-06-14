import { simplexNoise2D } from './noise.js';

/**
 * The hero veil: a high-segment plane displaced by layered simplex noise.
 * Normals are recomputed analytically (central differences over the height
 * field) so the silk lighting stays correct while the cloth moves.
 */
export const silkVertexShader = /* glsl */ `
uniform float uTime;
uniform float uAmp;        // 0 → flat (preloader), 1 → full motion
uniform vec2  uMouse;      // cloth-local xy of the pointer
uniform float uMouseForce; // lerped pointer influence

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewPosition;

${simplexNoise2D}

float heightAt(vec2 p) {
  float t = uTime;
  float h = 0.0;
  h += snoise(p * 1.15 + vec2(t * 0.20, t * 0.12)) * 0.55;
  h += snoise(p * 2.70 - vec2(t * 0.15, t * 0.22)) * 0.22;
  h += sin(p.x * 1.6 + t * 0.45) * 0.20;

  // Gentle bulge that follows the pointer like a breath under the fabric.
  float d = distance(p, uMouse);
  h += exp(-d * d * 2.2) * uMouseForce * 0.6;

  return h * 0.42 * uAmp;
}

void main() {
  vUv = uv;
  vec3 pos = position;
  pos.z += heightAt(pos.xy);

  // Central differences → analytic normal of the displaced surface.
  const float e = 0.07;
  float hx = heightAt(pos.xy + vec2(e, 0.0)) - heightAt(pos.xy - vec2(e, 0.0));
  float hy = heightAt(pos.xy + vec2(0.0, e)) - heightAt(pos.xy - vec2(0.0, e));
  vec3 objectNormal = normalize(vec3(-hx / (2.0 * e), -hy / (2.0 * e), 1.0));
  vNormal = normalize(normalMatrix * objectNormal);

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  vViewPosition = -mvPosition.xyz;
  gl_Position = projectionMatrix * mvPosition;
}
`;

/**
 * Shared silk lighting model — used by BOTH the hero veil and the draped
 * product cloth (each has its own vertex shader, one fragment shader).
 * Key light + golden sheen + fresnel rim + sparse sparkle glints.
 */
export const silkFragmentShader = /* glsl */ `
uniform vec3  uTint;         // fabric base color
uniform vec3  uGold;         // accent color for rim/sheen
uniform float uDim;          // section dimmer so DOM content stays readable
uniform float uTime;
uniform float uBase;         // ambient lift on the fabric tint
uniform float uGoldStrength; // how loud the golden sheen may sing
uniform float uFresnelPow;   // rim tightness (low = broad wash, high = thin edge)
// The hero veil (mostly camera-facing) wears full gold; the cylindrical
// product cloth shows far more glancing angles, so it gets a quieter gold
// and a brighter base — otherwise fresnel drowns the fabric color.

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewPosition;

${simplexNoise2D}

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vViewPosition);
  // Thin double-sided fabric: always shade the face the viewer sees,
  // whatever the geometry's winding says.
  if (dot(N, V) < 0.0) N = -N;
  vec3 L = normalize(vec3(0.35, 0.65, 0.62));

  float diff = max(dot(N, L), 0.0);
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0), 90.0);
  float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), uFresnelPow);

  // Second, low golden light raking across the folds (silk sheen).
  vec3 L2 = normalize(vec3(-0.55, 0.18, 0.5));
  float sheen = pow(max(dot(N, normalize(L2 + V)), 0.0), 26.0);

  vec3 col = uTint * (uBase + diff * 0.95);
  col += uGold * (spec * 0.45 + fresnel * 0.55 + sheen * 0.22) * uGoldStrength;

  // Sparse metallic-thread glints, only where the rim catches light.
  float glint = step(0.992, snoise(vUv * 260.0 + uTime * 0.05));
  col += uGold * glint * fresnel * 1.4 * uGoldStrength;

  // Soft radial falloff blends the cloth into the page background.
  float vig = smoothstep(1.15, 0.35, length(vUv - 0.5) * 1.55);
  col *= mix(0.72, 1.0, vig);

  gl_FragColor = vec4(col * uDim, 1.0);
}
`;

/**
 * Draped product cloth (lathe geometry): radial folds that deepen toward
 * the hem, with a soft flutter. Shares silkFragmentShader for lighting.
 */
export const clothVertexShader = /* glsl */ `
uniform float uTime;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewPosition;

${simplexNoise2D}

float foldAt(float angle, float y) {
  float folds = snoise(vec2(angle * 1.4, y * 1.5 - uTime * 0.10)) * 0.7
              + sin(angle * 6.0 + y * 2.0) * 0.3;
  float skirt = smoothstep(1.0, -1.1, y); // folds deepen toward the hem
  return folds * (0.25 + skirt * 0.75);
}

void main() {
  vUv = uv;
  vec3 pos = position;
  float angle = atan(pos.x, pos.z);
  vec3 radial = normalize(vec3(pos.x, 0.0, pos.z));

  float f = foldAt(angle, pos.y);
  pos += radial * f * 0.10;
  pos.y += snoise(vec2(angle * 2.0, uTime * 0.15)) * 0.015 * smoothstep(0.2, -1.1, position.y);

  // Perturb the lathe normal by the fold gradient (cheap but convincing).
  const float e = 0.05;
  float dfa = (foldAt(angle + e, pos.y) - foldAt(angle - e, pos.y)) / (2.0 * e);
  float dfy = (foldAt(angle, pos.y + e) - foldAt(angle, pos.y - e)) / (2.0 * e);
  vec3 tangentA = normalize(vec3(pos.z, 0.0, -pos.x));
  vec3 objectNormal = normalize(normal - tangentA * dfa * 0.10 - vec3(0.0, 1.0, 0.0) * dfy * 0.10);
  vNormal = normalize(normalMatrix * objectNormal);

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  vViewPosition = -mvPosition.xyz;
  gl_Position = projectionMatrix * mvPosition;
}
`;

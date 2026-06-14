/**
 * Procedural Islamic star lattice, drawn as thin gold strokes in screen-ish
 * space behind the silk. An 8-fold kaleidoscopic fold per tile produces the
 * classic star-and-rosette geometry without any texture asset.
 */
export const patternVertexShader = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const patternFragmentShader = /* glsl */ `
uniform float uTime;
uniform float uReveal;  // 0 → hidden, 1 → fully drawn (scroll-driven)
uniform float uOpacity;
uniform vec3  uColor;
uniform float uAspect;

varying vec2 vUv;

#define PI 3.141592653589793

// Rub el Hizb per tile: two overlapping squares (one rotated 45°) drawn as
// strokes — the canonical Islamic 8-point star. The rotated square's points
// reach the tile edge, so tiles connect into a continuous lattice.
float starField(vec2 gv) {
  vec2 a = abs(gv);
  float sq = max(a.x, a.y);            // axis-aligned square SDF
  float di = (a.x + a.y) * 0.7071068;  // 45°-rotated square SDF
  float s = 0.34;

  float strokes = min(abs(sq - s), abs(di - s));
  float star = smoothstep(0.012, 0.003, strokes);

  // Small medallion at the star's heart.
  float dot8 = smoothstep(0.055, 0.018, length(gv));

  return max(star, dot8);
}

void main() {
  vec2 uv = (vUv - 0.5) * vec2(uAspect, 1.0);

  float scale = 4.5;
  vec2 grid = uv * scale;
  vec2 gv = fract(grid) - 0.5;
  vec2 id = floor(grid);

  float pattern = starField(gv);

  // Radial wipe: the pattern is "drawn" outward from the center on scroll,
  // with a slow breathing shimmer so it never looks static.
  float dist = length(uv);
  float wipe = smoothstep(uReveal * 2.2, uReveal * 2.2 - 0.7, dist);
  float shimmer = 0.8 + 0.2 * sin(uTime * 0.4 + id.x * 1.7 + id.y * 2.3);

  float alpha = pattern * wipe * shimmer * uOpacity;
  gl_FragColor = vec4(uColor, alpha);
}
`;

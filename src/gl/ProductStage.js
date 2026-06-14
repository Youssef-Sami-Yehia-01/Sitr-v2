import * as THREE from 'three';
import gsap from 'gsap';
import { clothVertexShader, silkFragmentShader } from './shaders/silk.js';
import { GOLD } from './SilkCloth.js';

/**
 * A private little photo studio for the products: a draped cloth column
 * hanging from a gold ring, lit by the same silk material as the hero veil.
 *
 * One instance serves two jobs:
 *  - snapshot(hex): renders a product thumbnail to a data URL (card images
 *    are generated from the real 3D fabric — no photo assets exist).
 *  - mount(host): live, draggable turntable inside the quick-view dialog.
 */
class ProductStage {
  constructor() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(30, 4 / 5, 0.1, 20);
    this.camera.position.set(0, 0.15, 4.4);
    this.camera.lookAt(0, -0.05, 0);

    this.uniforms = {
      uTime: { value: 0 },
      uTint: { value: new THREE.Color('#181512') },
      uGold: { value: GOLD.clone() },
      uDim: { value: 1 },
      uBase: { value: 0.72 },
      uGoldStrength: { value: 0.5 },
      uFresnelPow: { value: 5.0 }, // thin rim: most of the cylinder grazes the view
    };

    // Hanging cloth profile, hem → crown (this ordering keeps the lathe
    // normals pointing outward).
    const profile = [
      [0.62, -1.05], [0.54, -0.62], [0.46, -0.2], [0.4, 0.2],
      [0.37, 0.55], [0.3, 0.84], [0.16, 0.98], [0.02, 1.02],
    ].map(([x, y]) => new THREE.Vector2(x, y));

    const cloth = new THREE.Mesh(
      new THREE.LatheGeometry(profile, 110),
      new THREE.ShaderMaterial({
        vertexShader: clothVertexShader,
        fragmentShader: silkFragmentShader,
        uniforms: this.uniforms,
        side: THREE.DoubleSide,
      })
    );

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.13, 0.014, 12, 48),
      // Tiny inline shader: simple top-lit gold so the ring reads as metal.
      new THREE.ShaderMaterial({
        uniforms: { uGold: { value: GOLD.clone() } },
        vertexShader: /* glsl */ `
          varying vec3 vN;
          void main() {
            vN = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uGold;
          varying vec3 vN;
          void main() {
            float l = 0.45 + 0.7 * max(dot(vN, normalize(vec3(0.3, 0.8, 0.55))), 0.0);
            gl_FragColor = vec4(uGold * l, 1.0);
          }`,
      })
    );
    ring.position.y = 1.12;
    ring.rotation.x = Math.PI / 2.4;

    this.group = new THREE.Group();
    this.group.add(cloth, ring);
    this.scene.add(this.group);

    this.renderer = null;
    this.host = null;
    this.spin = 0; // user drag velocity
    this.update = this.update.bind(this);
  }

  ensureRenderer() {
    if (this.renderer) return;
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true, // required for thumbnail toDataURL
    });
    this.renderer.setClearColor('#0b0a08', 1);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  setTint(hex, animate = false) {
    const target = new THREE.Color(hex);
    if (!animate) return this.uniforms.uTint.value.copy(target);
    gsap.to(this.uniforms.uTint.value, {
      r: target.r, g: target.g, b: target.b,
      duration: 0.8, ease: 'power2.inOut', overwrite: 'auto',
    });
  }

  setSeed(seed) {
    this.uniforms.uTime.value = seed;
  }

  /** Render the cloth once per product framing × color → card/cart imagery. */
  snapshot(hex, shot = {}, width = 480, height = 600) {
    this.ensureRenderer();
    this.setTint(hex);
    this.setSeed(shot.seed ?? 14.2); // each seed freezes a unique fold pattern
    this.group.rotation.y = shot.rot ?? 0.5;
    this.camera.position.z = 4.4 / (shot.zoom ?? 1);
    this.camera.position.y = 0.15 + (shot.y ?? 0);
    this.camera.lookAt(0, -0.05, 0);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement.toDataURL('image/webp', 0.88);
  }

  /** Attach the live turntable to the quick-view dialog. */
  mount(host) {
    this.ensureRenderer();
    // Restore the dialog's neutral framing (snapshots move the camera).
    this.camera.position.set(0, 0.15, 4.4);
    this.camera.lookAt(0, -0.05, 0);
    this.host = host;
    host.appendChild(this.renderer.domElement);
    this.resize();
    this.onDown = (e) => {
      this.dragX = e.clientX;
      host.setPointerCapture?.(e.pointerId);
    };
    this.onMove = (e) => {
      if (this.dragX == null) return;
      this.spin += (e.clientX - this.dragX) * 0.004;
      this.dragX = e.clientX;
    };
    this.onUp = () => (this.dragX = null);
    this.dragX = null;
    host.addEventListener('pointerdown', this.onDown);
    host.addEventListener('pointermove', this.onMove);
    host.addEventListener('pointerup', this.onUp);
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(host);
    gsap.ticker.add(this.update);
  }

  resize() {
    if (!this.host || !this.renderer) return;
    const { clientWidth: w, clientHeight: h } = this.host;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  update(_, deltaMs) {
    const dt = Math.min(deltaMs, 64) / 1000;
    this.uniforms.uTime.value += dt;
    // Idle turntable + user drag momentum with friction.
    this.group.rotation.y += dt * 0.25 + this.spin;
    this.spin *= 0.92;
    this.renderer.render(this.scene, this.camera);
  }

  unmount() {
    gsap.ticker.remove(this.update);
    this.resizeObserver?.disconnect();
    if (this.host) {
      this.host.removeEventListener('pointerdown', this.onDown);
      this.host.removeEventListener('pointermove', this.onMove);
      this.host.removeEventListener('pointerup', this.onUp);
      this.renderer?.domElement.remove();
      this.host = null;
    }
  }
}

/** Lazy singleton — the stage is only built when first needed. */
let stage = null;
export function getProductStage() {
  if (!stage) {
    stage = new ProductStage();
    if (import.meta.env.DEV) window.__stage = stage; // shader tuning in dev
  }
  return stage;
}

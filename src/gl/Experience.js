import './setup.js';
import * as THREE from 'three';
import gsap from 'gsap';
import { SilkCloth } from './SilkCloth.js';
import { GoldDust } from './GoldDust.js';
import { PatternPlane } from './PatternPlane.js';
import { isTouch, prefersReducedMotion } from '../utils/device.js';

/**
 * Owns the single fullscreen canvas: renderer, camera, the three scene
 * actors, pointer tracking and the render loop (driven by gsap's ticker so
 * GSAP, ScrollTrigger and the shaders share one clock).
 */
export class Experience {
  constructor(canvas) {
    this.canvas = canvas;
    this.elapsed = 0;
    this.paused = false; // tab hidden
    this.locked = false; // a dialog owns the screen (quick view)
    // Reduced motion: the silk still renders, but barely breathes.
    this.timeScale = prefersReducedMotion ? 0.15 : 1;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor('#0b0a08', 1);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, isTouch ? 1.75 : 2));

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 30);
    this.camera.position.set(0, 0, 2.4);

    // Scene actors, back to front.
    this.pattern = new PatternPlane();
    this.silk = new SilkCloth({ detail: isTouch ? 130 : 220 });
    this.dust = new GoldDust({ count: isTouch ? 220 : 420 });
    this.scene.add(this.pattern.mesh, this.silk.mesh, this.dust.points);

    // Pointer state, lerped every frame for a weighty, fluid feel.
    this.pointer = new THREE.Vector2();
    this.pointerTarget = new THREE.Vector2();
    this.pointerForce = 0;

    this.onResize();
    window.addEventListener('resize', () => this.onResize());
    window.addEventListener('pointermove', (e) => this.onPointerMove(e), { passive: true });
    document.addEventListener('visibilitychange', () => {
      this.paused = document.hidden;
    });

    this.update = this.update.bind(this);
    gsap.ticker.add(this.update);
  }

  onResize() {
    const { innerWidth: w, innerHeight: h } = window;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.pattern.setAspect(w / h);
  }

  onPointerMove(e) {
    this.pointerTarget.set(
      (e.clientX / window.innerWidth) * 2 - 1,
      -(e.clientY / window.innerHeight) * 2 + 1
    );
  }

  update(_, deltaMs) {
    if (this.paused || this.locked) return;
    const dt = Math.min(deltaMs, 64) / 1000;
    this.elapsed += dt * this.timeScale;

    // Ease the pointer; its speed feeds the silk "breath" strength.
    const speed = this.pointer.distanceTo(this.pointerTarget);
    this.pointerForce += (Math.min(speed * 6, 1) - this.pointerForce) * 0.05;
    this.pointer.lerp(this.pointerTarget, 0.06);

    this.silk.update(this.elapsed, this.pointer, this.pointerForce);
    this.dust.update(this.elapsed);
    this.pattern.update(this.elapsed);

    this.renderer.render(this.scene, this.camera);
  }
}

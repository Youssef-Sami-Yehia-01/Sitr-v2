import './setup.js'; // color management config — must precede GOLD below
import * as THREE from 'three';
import gsap from 'gsap';
import { silkVertexShader, silkFragmentShader } from './shaders/silk.js';

export const GOLD = new THREE.Color('#d6cae8'); // accent catch — lavender-white

/** The hero veil — a displaced plane with the shared silk material. */
export class SilkCloth {
  constructor({ detail = 220 } = {}) {
    const geometry = new THREE.PlaneGeometry(4.6, 3.0, detail, Math.round(detail * 0.7));

    this.uniforms = {
      uTime: { value: 0 },
      uAmp: { value: 0 }, // raised to 1 by the hero intro timeline
      uMouse: { value: new THREE.Vector2(0, 0) },
      uMouseForce: { value: 0 },
      uTint: { value: new THREE.Color('#1a1426') },
      uGold: { value: GOLD.clone() },
      uDim: { value: 1 },
      uBase: { value: 0.3 },
      uGoldStrength: { value: 0.45 }, // deep silk, gold only where folds catch light
      uFresnelPow: { value: 2.6 },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: silkVertexShader,
      fragmentShader: silkFragmentShader,
      uniforms: this.uniforms,
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.rotation.x = -0.42;
    this.mesh.position.y = -0.12;
  }

  update(time, pointer, force) {
    this.uniforms.uTime.value = time;
    // Map screen NDC roughly onto the cloth plane's local space.
    this.uniforms.uMouse.value.set(pointer.x * 2.2, pointer.y * 1.5);
    this.uniforms.uMouseForce.value = force;
  }

  /** Smoothly re-dye the silk (fabric tabs, product focus). */
  setTint(hex, duration = 1.2) {
    const target = new THREE.Color(hex);
    gsap.to(this.uniforms.uTint.value, {
      r: target.r,
      g: target.g,
      b: target.b,
      duration,
      ease: 'power2.inOut',
      overwrite: 'auto',
    });
  }
}

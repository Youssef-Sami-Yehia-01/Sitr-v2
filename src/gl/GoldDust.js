import * as THREE from 'three';
import { dustVertexShader, dustFragmentShader } from './shaders/dust.js';
import { GOLD } from './SilkCloth.js';

/** Ambient gold dust drifting up through the scene. */
export class GoldDust {
  constructor({ count = 420 } = {}) {
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const speeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 5.2;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 4.0;
      positions[i * 3 + 2] = -1.2 + Math.random() * 1.9;
      scales[i] = 0.5 + Math.random() * 1.6;
      phases[i] = Math.random();
      speeds[i] = 0.4 + Math.random() * 1.4;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));

    this.uniforms = {
      uTime: { value: 0 },
      uSize: { value: 30 * Math.min(window.devicePixelRatio, 2) },
      uColor: { value: GOLD.clone() },
      uOpacity: { value: 0 }, // faded in after the preloader
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: dustVertexShader,
      fragmentShader: dustFragmentShader,
      uniforms: this.uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.points = new THREE.Points(geometry, material);
  }

  update(time) {
    this.uniforms.uTime.value = time;
  }
}

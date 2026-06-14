import * as THREE from 'three';
import { patternVertexShader, patternFragmentShader } from './shaders/pattern.js';
import { GOLD } from './SilkCloth.js';

/** Procedural Islamic star lattice revealed behind the silk on scroll. */
export class PatternPlane {
  constructor() {
    this.uniforms = {
      uTime: { value: 0 },
      uReveal: { value: 0 }, // scroll-driven radial wipe
      uOpacity: { value: 0.16 },
      uColor: { value: GOLD.clone() },
      uAspect: { value: 1 },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: patternVertexShader,
      fragmentShader: patternFragmentShader,
      uniforms: this.uniforms,
      transparent: true,
      depthWrite: false,
    });

    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(9, 5.2), material);
    this.mesh.position.z = -1.4;
    this.setAspect();
  }

  setAspect() {
    // Corrects uv stretch so the stars stay square: the plane's own w/h.
    this.uniforms.uAspect.value = 9 / 5.2;
  }

  update(time) {
    this.uniforms.uTime.value = time;
  }
}

// The ground you can reach from where you stand: soft ripples that spread out from you and melt away at the edge,
// over a faint pool of your team's colour. There is no hard line, but the pool and the waves both end where your reach does.
import * as THREE from '../vendor/three.module.min.js';

const WAVES = 2, EVERY = 3.2; // seconds between waves
export class ReachRipples {
  constructor(scene) {
    this.u = { uPhase: { value: 0 }, uCol: { value: new THREE.Color() }, uWaves: { value: 1 }, uDim: { value: 1 } };
    this.still = matchMedia('(prefers-reduced-motion: reduce)');
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false,
      vertexShader: `varying vec2 vP; void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        varying vec2 vP; uniform float uPhase, uWaves, uDim; uniform vec3 uCol;
        void main() {
          float r = length(vP); if (r > 1.0) discard;
          float melt = 1.0 - smoothstep(0.7, 1.0, r);                 // everything fades to nothing at the edge
          float pool = (0.12 + 0.20 * smoothstep(0.25, 0.85, r)) * melt; // a little stronger further out, so you can tell how far it goes
          float crest = 0.0, trail = 0.0;                                // each wave: a bright front, then a longer trail of team colour
          for (int i = 0; i < ${WAVES}; i++) {
            float p = fract(uPhase + float(i) / ${WAVES}.0), d = p - r;  // d: how far behind the front of the wave this spot is
            float born = smoothstep(0.0, 0.12, p), front = smoothstep(-0.03, 0.0, d);
            crest += front * exp(-max(d, 0.0) * 26.0) * born;
            trail += smoothstep(-0.01, 0.05, d) * exp(-max(d, 0.0) * 6.0) * born;
          }
          crest = min(1.0, crest) * uWaves * 0.75 * melt; trail = min(1.0, trail) * uWaves * 0.34 * melt;
          float a = pool + trail * (1.0 - pool), whole = crest + a * (1.0 - crest); // the crest lies over the colour
          gl_FragColor = vec4(mix(uCol, vec3(1.0), 0.9 * crest / max(whole, 0.001)), whole * uDim);
        }`,
    }));
    this.mesh.position.y = 0.15; this.mesh.renderOrder = -1; this.mesh.frustumCulled = false; this.mesh.visible = false;
    scene.add(this.mesh);
  }
  // x, z and metres are in the 3D world's metres; color is your team's.
  show(x, z, metres, color) {
    const m = this.mesh, fresh = !m.visible || !this.to || Math.hypot(this.to.x - x, this.to.z - z) > 400;
    this.to = { x, z };
    if (fresh) { m.position.x = x; m.position.z = z; }
    m.scale.set(metres, 1, metres); m.visible = true;
    this.u.uCol.value.setStyle(color, THREE.LinearSRGBColorSpace); // keep it exactly as written: the shader draws straight to the screen
  }
  hide() { this.mesh.visible = false; }
  // dt: seconds since the last frame. light: 1 by day, less at night, so it doesn't glare.
  frame(t, dt, light) {
    if (!this.mesh.visible) return;
    const p = this.mesh.position, k = 1 - Math.exp(-Math.min(dt, 0.5) * 2.5); // glide to each new GPS fix instead of jumping
    p.x += (this.to.x - p.x) * k; p.z += (this.to.z - p.z) * k;
    this.u.uPhase.value = (t / (WAVES * EVERY)) % 1;
    this.u.uWaves.value = this.still.matches ? 0 : 1;
    this.u.uDim.value = 0.6 + 0.4 * light;
  }
}

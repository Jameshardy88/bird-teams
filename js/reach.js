// The ground you can reach from where you stand: one soft ripple at a time spreads out from you and melts away at the edge.
// Between ripples the ground is left alone. With reduced motion on there is no ripple, so a faint still patch shows your reach instead.
import * as THREE from '../vendor/three.module.min.js';

const TRAVEL = 3.5, EVERY = 7; // seconds for a ripple to reach the edge, and from the start of one to the start of the next
export class ReachRipples {
  constructor(scene) {
    this.u = { uPhase: { value: 0 }, uWaves: { value: 1 }, uDim: { value: 1 } };
    this.still = matchMedia('(prefers-reduced-motion: reduce)');
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false,
      vertexShader: `varying vec2 vP; void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        varying vec2 vP; uniform float uPhase, uWaves, uDim;
        void main() {
          float r = length(vP); if (r > 1.0) discard;
          float melt = 1.0 - smoothstep(0.7, 1.0, r);                 // everything fades to nothing at the edge
          float pool = (0.12 + 0.20 * smoothstep(0.25, 0.85, r)) * melt * (1.0 - uWaves); // the still patch, only when there's no ripple
          // the ripple: a bright front, then a longer, fainter trail. d: how far behind the front this spot is
          float d = uPhase - r, born = smoothstep(0.0, 0.12, uPhase);
          float crest = smoothstep(-0.03, 0.0, d) * exp(-max(d, 0.0) * 26.0) * born;
          float trail = smoothstep(-0.01, 0.05, d) * exp(-max(d, 0.0) * 6.0) * born;
          crest *= uWaves * 0.75 * melt; trail *= uWaves * 0.34 * melt;
          float a = pool + trail * (1.0 - pool), whole = crest + a * (1.0 - crest);
          gl_FragColor = vec4(1.0, 1.0, 1.0, whole * uDim);
        }`,
    }));
    this.mesh.position.y = 0.15; this.mesh.renderOrder = -1; this.mesh.frustumCulled = false; this.mesh.visible = false;
    scene.add(this.mesh);
  }
  // x, z and metres are in the 3D world's metres.
  show(x, z, metres) {
    const m = this.mesh, fresh = !m.visible || !this.to || Math.hypot(this.to.x - x, this.to.z - z) > 400;
    this.to = { x, z };
    if (fresh) { m.position.x = x; m.position.z = z; }
    m.scale.set(metres, 1, metres); m.visible = true;
  }
  // The 3D world is now measured from somewhere else (World3D.rebase).
  shift(X, Z) {
    const p = this.mesh.position; p.x = X(p.x); p.z = Z(p.z);
    if (this.to) this.to = { x: X(this.to.x), z: Z(this.to.z) };
  }
  hide() { this.mesh.visible = false; }
  // dt: seconds since the last frame. light: 1 by day, less at night, so it doesn't glare.
  frame(t, dt, light) {
    if (!this.mesh.visible) return;
    const p = this.mesh.position, k = 1 - Math.exp(-Math.min(dt, 0.5) * 2.5); // glide to each new GPS fix instead of jumping
    p.x += (this.to.x - p.x) * k; p.z += (this.to.z - p.z) * k;
    this.u.uPhase.value = (t % EVERY) / TRAVEL; // runs on past 1, so the trail dies away before the next one starts
    this.u.uWaves.value = this.still.matches ? 0 : 1;
    this.u.uDim.value = 0.6 + 0.4 * light;
  }
}

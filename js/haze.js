// Distance haze: scenery melts into sky-coloured mist before it reaches the edge of what the game draws, so there
// is never a hard line where the houses stop. For looks only: "fog of war" (hidden enemy details) is separate.
// Landmarks, outposts and nests don't use it, so they stand out through the mist.
import * as THREE from '../vendor/three.module.min.js';

export const HAZE_FROM = 330, HAZE_TO = 520; // metres from you. Must end before houses stop being drawn (600 m, less the walk between redraws).
const SHRINK = 40;                           // over the last few metres each hidden thing shrinks away, so it costs nothing to draw beyond

const BANK = 3500;                          // how far off the bank of mist on the horizon stands

const U = {
  uHazeAt: { value: new THREE.Vector2() },   // where you are, in the 3D world's metres
  uHazeEnd: { value: HAZE_TO },
  uHazeOn: { value: 0 },                     // 0 none, 1 full
  uHazeCol: { value: new THREE.Color() },    // already in screen colours, to match the sky exactly
  uHazeGround: { value: 0.9 },
};
const FADE = `
  uniform vec2 uHazeAt; uniform float uHazeEnd, uHazeOn;
  float hazeFor(float d) { return smoothstep(uHazeEnd * ${(HAZE_FROM / HAZE_TO).toFixed(4)}, uHazeEnd - ${SHRINK}.0, d) * uHazeOn; }`;

// Make a material fade with distance. Merged houses carry each house's middle in a "mid" attribute, so a house shrinks as one.
export function hazy(material, { merged = false } = {}) {
  material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\n${FADE}\nvarying float vHaze;${merged ? '\nattribute vec2 mid;' : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        #ifdef USE_INSTANCING
          vec2 hzMid = instanceMatrix[3].xz;
        #else
          vec2 hzMid = ${merged ? 'mid' : 'mvPosition.xz'};
        #endif
        vHaze = hazeFor(distance(mvPosition.xz, uHazeAt));
        float hzGone = smoothstep(uHazeEnd - ${SHRINK}.0, uHazeEnd, distance(hzMid, uHazeAt)) * step(0.5, uHazeOn);
        mvPosition.xyz = mix(mvPosition.xyz, vec3(hzMid.x, 0.0, hzMid.y), hzGone);
        gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uHazeCol; varying float vHaze;')
      .replace('#include <colorspace_fragment>', '#include <colorspace_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, uHazeCol, vHaze);');
  };
  material.customProgramCacheKey = () => (merged ? 'hazy-merged' : 'hazy');
  return material;
}

// The mist lying on the ground: a big see-through sheet, clear around you and thick further out.
export class HazeSheet {
  constructor(scene) {
    const mat = new THREE.ShaderMaterial({
      uniforms: U, transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 vAt; void main() { vec4 p = modelMatrix * vec4(position, 1.0); vAt = p.xz; gl_Position = projectionMatrix * viewMatrix * p; }',
      fragmentShader: `varying vec2 vAt; uniform vec3 uHazeCol; uniform float uHazeGround;${FADE}
        void main() { float d = distance(vAt, uHazeAt); float a = hazeFor(d) * mix(uHazeGround, 1.0, smoothstep(1200.0, ${BANK}.0, d)); if (a < 0.004) discard; gl_FragColor = vec4(uHazeCol, a); }`,
    });
    // a ring, so nothing is drawn over the clear ground near you
    this.mesh = new THREE.Mesh(new THREE.RingGeometry(150, 12000, 64, 6).rotateX(-Math.PI / 2), mat);
    // a bank of mist standing on the horizon, thinning as it goes up, so land and sky meet without a line
    const bank = new THREE.ShaderMaterial({
      uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'varying float vUp; void main() { vUp = uv.y; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying float vUp; uniform vec3 uHazeCol; uniform float uHazeOn; void main() { float k = 1.0 - smoothstep(0.08, 1.0, vUp); gl_FragColor = vec4(uHazeCol, k * k * uHazeOn); }',
    });
    this.bank = new THREE.Mesh(new THREE.CylinderGeometry(BANK, BANK, BANK * 0.2, 48, 1, true).translate(0, BANK * 0.1, 0), bank);
    for (const m of [this.mesh, this.bank]) { m.renderOrder = -1; m.frustumCulled = false; m.visible = false; scene.add(m); }
  }
  // Each frame: keep it centred on you, and ease in or out (it's off in the free camera and lookout views).
  frame(x, z, on, dt) {
    const v = U.uHazeOn, step = Math.min(1, dt * 2.5);
    v.value += (on - v.value) * step; if (Math.abs(on - v.value) < 0.01) v.value = on;
    U.uHazeAt.value.set(x, z); this.mesh.position.set(x, 0.05, z); this.bank.position.set(x, 0, z); this.mesh.visible = this.bank.visible = v.value > 0;
  }
}
// col: [r, g, b] 0 to 255, the sky's colour at the horizon. ground: how much the mist hides the land (0 to 1).
export function setHaze(col, ground) { U.uHazeCol.value.setRGB(col[0] / 255, col[1] / 255, col[2] / 255, THREE.LinearSRGBColorSpace); U.uHazeGround.value = ground; }
// Very dense cities reach the limit on houses before 600 m, so the mist closes in to match.
export function setHazeEdge(metres) { U.uHazeEnd.value = Math.min(HAZE_TO, Math.max(200, metres * (HAZE_TO / 600))); }

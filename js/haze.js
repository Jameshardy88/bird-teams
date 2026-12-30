// Distance haze: scenery melts into sky-coloured mist before it reaches the edge of what the game draws, so there
// is never a hard line where the houses stop. For looks only: "fog of war" (hidden enemy details) is separate.
// Landmarks, outposts and nests never vanish: the mist gathers round their feet and softens them, but their tops and
// lights still show through.
import * as THREE from '../vendor/three.module.min.js';

export const HAZE_FROM = 330, HAZE_TO = 520; // metres from you. Must end before houses stop being drawn (600 m, less the walk between redraws).
const SHRINK = 40;                           // over the last stretch each hidden thing shrinks away, so it costs nothing to draw beyond

const BANK = 3500;                          // how far off the bank of mist on the horizon stands

const U = {
  uHazeAt: { value: new THREE.Vector2() },   // where you are, in the 3D world's metres
  uHazeEnd: { value: HAZE_TO },
  uHazeOn: { value: 0 },                     // 0 none, 1 full
  uHazeCol: { value: new THREE.Color() },    // already in screen colours, to match the sky exactly
  uHazeGround: { value: 0.9 },
  uHazeLand: { value: new THREE.Color() },   // the land's own colour in this light, on average
};
// The hole that lets you see yourself through buildings: its middle and size on the screen (real pixels), and how
// near you are (1 over the distance) at the bottom of the screen and for each pixel up, as your head is nearer the camera than your feet.
const PEEP = { uPeep: { value: new THREE.Vector4() }, uPeepW: { value: new THREE.Vector2() } };
export function setPeep(x, y, rx, ry, near, up) { PEEP.uPeep.value.set(x, y, rx, ry); PEEP.uPeepW.value.set(near, up); }
const FADE = `
  uniform vec2 uHazeAt; uniform float uHazeEnd, uHazeOn;
  float hazeFor(float d) { return smoothstep(uHazeEnd * ${(HAZE_FROM / HAZE_TO).toFixed(4)}, uHazeEnd - ${SHRINK}.0, d) * uHazeOn; }`;

// The colour things fade to: the same as the misty land behind them, so they melt into it instead of leaving pale (or,
// at night, purple) shapes. The mist hides the land a little at first and completely by the horizon.
const TINT = `
  uniform vec3 uHazeCol, uHazeLand; uniform float uHazeGround; varying vec3 vHazeTint;
  vec3 tintAt(float d) { return mix(uHazeLand, uHazeCol, mix(uHazeGround, 1.0, smoothstep(1200.0, ${BANK}.0, d))); }`;

// Make a material fade with distance. Merged houses carry each house's middle in a "mid" attribute, so a house shrinks as one.
// see: also open a soft-edged hole in whatever stands between the camera and you (see setPeep).
export function hazy(material, { merged = false, shrink = true, see = false } = {}) {
  material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, see ? PEEP : null);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\n${FADE}${TINT}\nvarying float vHaze;${merged ? '\nattribute vec2 mid;' : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        #ifdef USE_INSTANCING
          vec2 hzMid = instanceMatrix[3].xz;
        #else
          vec2 hzMid = ${merged ? 'mid' : 'mvPosition.xz'};
        #endif
        float hzFar = distance(mvPosition.xz, uHazeAt); vHaze = hazeFor(hzFar); vHazeTint = tintAt(hzFar);
        // trees and lamps go a little sooner than houses, so a misted one never blots out a landmark's lights behind it
        #ifdef USE_INSTANCING
          float hzLast = uHazeEnd - ${SHRINK}.0;
        #else
          float hzLast = uHazeEnd;
        #endif
        float hzGone = smoothstep(hzLast - ${SHRINK}.0, hzLast, distance(hzMid, uHazeAt)) * step(0.5, uHazeOn)${shrink ? '' : ' * 0.0'};
        mvPosition.xyz = mix(mvPosition.xyz, vec3(hzMid.x, 0.0, hzMid.y), hzGone);
        gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vHazeTint; varying float vHaze;')
      .replace('#include <colorspace_fragment>', '#include <colorspace_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, vHazeTint, vHaze);');
    if (see) sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec4 uPeep; uniform vec2 uPeepW;')
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        // nearer than you, and close to you on the screen: gone in the middle, speckling back in towards the edge
        if (uPeep.z > 0.0 && gl_FragCoord.w > (uPeepW.x + uPeepW.y * gl_FragCoord.y) * 1.002) {
          float pk = length((gl_FragCoord.xy - uPeep.xy) / uPeep.zw);
          if (smoothstep(0.72, 1.0, pk) <= fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))) discard;
        }`);
  };
  material.customProgramCacheKey = () => (merged ? 'hazy-merged' : shrink ? 'hazy' : 'hazy-stay') + (see ? '-see' : '');
  return material;
}

// Landmarks, on top of their floodlighting (see floodlit in models.js, which gives us vFloodP, uSize and uFlood).
// Thickest at the foot and thinner towards the top, thicker the further off, and brightly lit parts cut through it.
export function hazeLandmark(sh) {
  Object.assign(sh.uniforms, U);
  sh.vertexShader = `${FADE}${TINT}\nvarying vec2 vHazeM;\n` + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
    float hzD = distance((modelMatrix * vec4(transformed, 1.0)).xz, uHazeAt);
    vHazeTint = tintAt(hzD); vHazeM = vec2(hazeFor(hzD), smoothstep(uHazeEnd, 1600.0, hzD));`);
  sh.fragmentShader = 'varying vec3 vHazeTint;\nvarying vec2 vHazeM;\n' + sh.fragmentShader.replace('#include <colorspace_fragment>', `#include <colorspace_fragment>
    float hzUp = clamp(vFloodP.y / uSize.y, 0.0, 1.0), hzLit = uFlood * smoothstep(0.35, 0.8, max(gl_FragColor.r, gl_FragColor.g)) * smoothstep(0.1, 0.5, hzUp);
    float hzK = vHazeM.x * max(mix(1.0, 0.55, smoothstep(0.08, 0.85, hzUp)), 0.75 * vHazeM.y) * (1.0 - 0.45 * hzLit);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, vHazeTint, hzK);`);
}

// Pools of light on the ground and floodlight beams: dimmed by the mist, most of all low down.
// foot and top: how much is lost at the ground, and half way up the model.
export function hazeLight(material, foot, top = foot) {
  material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = `${FADE}\nvarying float vHazeL;\n` + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec4 hzL = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nhzL = instanceMatrix * hzL;\n#endif\nvHazeL = hazeFor(distance((modelMatrix * hzL).xz, uHazeAt)) * ' + `mix(${foot.toFixed(2)}, ${top.toFixed(2)}, smoothstep(0.05, 0.5, position.y));`);
    sh.fragmentShader = 'varying float vHazeL;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>\ngl_FragColor.a *= 1.0 - vHazeL;`);
  };
  material.customProgramCacheKey = () => 'haze-light' + foot + top;
  return material;
}

// A soft patch of mist round a landmark's foot, so its base melts into the land instead of ending in a pale block.
export const FOOT_MIST = new THREE.ShaderMaterial({
  uniforms: U, transparent: true, depthWrite: false,
  vertexShader: `varying vec2 vUv; varying float vK;${FADE}${TINT} void main() { vUv = uv; vec4 p = modelMatrix * vec4(position, 1.0); float d = distance(p.xz, uHazeAt); vK = hazeFor(d); vHazeTint = tintAt(d); gl_Position = projectionMatrix * viewMatrix * p; }`,
  fragmentShader: 'varying vec2 vUv; varying float vK; varying vec3 vHazeTint; void main() { float a = vK * (1.0 - smoothstep(0.35, 1.0, length(vUv - 0.5) * 2.0)); if (a < 0.004) discard; gl_FragColor = vec4(vHazeTint, a); }',
});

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
      fragmentShader: 'varying float vUp; uniform vec3 uHazeCol; uniform float uHazeOn; void main() { float k = 1.0 - smoothstep(0.08, 0.48, vUp); gl_FragColor = vec4(uHazeCol, k * k * uHazeOn); }',
    });
    this.bank = new THREE.Mesh(new THREE.CylinderGeometry(BANK, BANK, BANK * 0.2, 48, 1, true).translate(0, BANK * 0.1, 0), bank);
    for (const m of [this.mesh, this.bank]) { m.renderOrder = -1; m.frustumCulled = false; m.visible = false; scene.add(m); }
  }
  // Each frame: keep it centred on you, and ease in or out (it's off in the free camera and lookout views).
  frame(x, z, on, dt) {
    const v = U.uHazeOn, step = Math.min(1, dt * 2.5);
    U.uHazeEnd.value += (edgeTo - U.uHazeEnd.value) * step; // drifts out or in, never jumps
    v.value += (on - v.value) * step; if (Math.abs(on - v.value) < 0.01) v.value = on;
    U.uHazeAt.value.set(x, z); this.mesh.position.set(x, 0.05, z); this.bank.position.set(x, 0, z); this.mesh.visible = this.bank.visible = v.value > 0;
  }
}
// col: [r, g, b] 0 to 255, the sky's colour at the horizon. ground: how much the mist hides the land (0 to 1).
// land: the land's average colour in this light.
export function setHaze(col, ground, land = col) { U.uHazeLand.value.setRGB(land[0] / 255, land[1] / 255, land[2] / 255, THREE.LinearSRGBColorSpace); U.uHazeCol.value.setRGB(col[0] / 255, col[1] / 255, col[2] / 255, THREE.LinearSRGBColorSpace); U.uHazeGround.value = ground; }
// Very dense cities reach the limit on houses before 600 m, so the mist closes in to match.
// most: how far it may go, a bit further while your own bird is up looking round (see setWide in gamemap.js).
let edgeTo = HAZE_TO;
export function setHazeEdge(metres, most = HAZE_TO) { edgeTo = Math.min(most, Math.max(200, metres * (HAZE_TO / 600))); }

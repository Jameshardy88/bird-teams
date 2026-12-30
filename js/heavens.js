// The sky above the horizon: sun, moon, stars and drifting clouds. One see-through dome centred on the camera, drawn first,
// so everything else covers it. It's only drawn when some sky is on the screen, and only costs the pixels it fills.
// You only ever see a low strip of sky, so the sun and moon keep their true compass direction but always hang low enough to spot.
import * as THREE from '../vendor/three.module.min.js';

const D = Math.PI / 180;
const rgb = (h) => new THREE.Color().setStyle(h, THREE.LinearSRGBColorSpace); // already screen colours, like the rest of the sky

export class Heavens {
  constructor(scene) {
    this.u = {
      uT: { value: 0 }, uNight: { value: 0 }, uGold: { value: 0 }, uCloud: { value: 0.3 }, uGrey: { value: 0 }, uClear: { value: 1 },
      uSun: { value: new THREE.Vector4(0, 0.1, -1, 0) }, uMoon: { value: new THREE.Vector4(0, 0.1, -1, 0) }, uPhase: { value: 0.5 },
      uLit: { value: rgb('#ffffff') }, uShade: { value: rgb('#c9dcea') }, uTop: { value: rgb('#a8dcf2') },
    };
    const mat = new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false, depthTest: false, side: THREE.BackSide,
      vertexShader: 'varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        varying vec3 vDir; uniform float uT, uNight, uGold, uCloud, uGrey, uClear, uPhase; uniform vec4 uSun, uMoon; uniform vec3 uLit, uShade, uTop;
        float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        // smooth noise that joins up all the way round (n squares to the full circle)
        float noise(vec2 p, float n) {
          vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float a = mod(i.x, n), b = mod(i.x + 1.0, n);
          return mix(mix(hash(vec2(a, i.y)), hash(vec2(b, i.y)), f.x), mix(hash(vec2(a, i.y + 1.0)), hash(vec2(b, i.y + 1.0)), f.x), f.y);
        }
        float puffs(vec2 p) { return noise(p, 100.0) * 0.55 + noise(p * 2.0 + 7.0, 200.0) * 0.29 + noise(p * 4.0 + 3.0, 400.0) * 0.16; }
        vec4 over(vec4 a, vec3 c, float k) { return vec4(mix(a.rgb * a.a, c, k) / max(0.0001, k + a.a * (1.0 - k)), k + a.a * (1.0 - k)); }
        void main() {
          vec3 d = normalize(vDir); float el = asin(d.y) * 57.2958, az = atan(d.x, -d.z) / 6.28318 + 0.5;
          float rise = smoothstep(0.2, 1.8, el); if (rise <= 0.0) discard;
          vec4 c = vec4(uTop, 0.9 * smoothstep(0.6, 4.2, el)); // the sky's own colour comes in quickly above the misty horizon
          // stars, a few bright and most faint, twinkling
          if (uNight > 0.3) {
            vec2 g = vec2(az * 300.0, el * 0.85), id = floor(g); float h = hash(id + 11.0);
            if (h > 0.72) { vec2 at = vec2(0.25 + 0.5 * hash(id + 3.0), 0.25 + 0.5 * hash(id + 5.0)); float big = 0.07 + 0.1 * pow(hash(id + 9.0), 3.0), s = smoothstep(big, big * 0.35, length(g - id - at)); c = over(c, vec3(1.0, 0.97, 0.88), s * (0.65 + 0.35 * sin(uT * (1.0 + h * 2.0) + h * 90.0)) * smoothstep(0.3, 0.9, uNight) * uClear); }
          }
          float a = acos(clamp(dot(d, uSun.xyz), -1.0, 1.0)) * 57.2958;
          if (uSun.w > 0.0) {
            vec3 warm = mix(vec3(1.0, 0.93, 0.62), vec3(1.0, 0.66, 0.36), uGold);
            c = over(c, warm, uSun.w * 0.6 * exp(-a * 0.32)); c = over(c, mix(vec3(1.0, 0.98, 0.82), vec3(1.0, 0.84, 0.5), uGold), uSun.w * smoothstep(1.4, 1.27, a));
          }
          if (uMoon.w > 0.0) {
            float m = acos(clamp(dot(d, uMoon.xyz), -1.0, 1.0)) * 57.2958; c = over(c, vec3(0.62, 0.7, 1.0), uMoon.w * 0.4 * exp(-m * 0.5));
            if (m < 1.35) {
              // where on its face, from -1 to 1, for the lit part and a few soft craters
              vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), uMoon.xyz)); vec2 q = vec2(-dot(d, side), d.y - uMoon.y) * 57.2958 / 1.25;
              float edge = cos(uPhase * 6.28318) * sqrt(max(0.0, 1.0 - q.y * q.y)), lit = uPhase < 0.5 ? smoothstep(edge - 0.12, edge + 0.12, q.x) : smoothstep(edge - 0.12, edge + 0.12, -q.x);
              float spots = smoothstep(0.32, 0.2, length(q - vec2(-0.3, 0.25))) + smoothstep(0.24, 0.12, length(q - vec2(0.32, -0.3))) + smoothstep(0.17, 0.08, length(q - vec2(0.2, 0.45)));
              c = over(c, mix(vec3(0.24, 0.28, 0.5), vec3(1.0, 0.97, 0.86) - 0.1 * spots, lit), uMoon.w * smoothstep(1.3, 1.18, m));
            }
          }
          if (uCloud > 0.01) {
            vec2 p = vec2(az * 100.0 + uT * 0.02, el * 0.62); float n = puffs(p), under = puffs(p - vec2(0.12, 0.38));
            float need = 1.0 - uCloud, k = smoothstep(need, need + 0.1, n) * smoothstep(0.8, 2.2, el);
            c = over(c, mix(uShade, uLit, smoothstep(-0.12, 0.1, under - n + 0.06)), k * mix(0.92, 0.75, uNight));
          }
          gl_FragColor = vec4(c.rgb, c.a * rise);
        }`,
    });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2), mat);
    this.dome.renderOrder = -5; this.dome.frustumCulled = false; scene.add(this.dome);
    this.eye = new THREE.Vector4(); this.up = new THREE.Vector4();
  }
  // Follow the camera. inverse: its projection matrix, turned round. far: how far off to put the dome.
  frame(inverse, far, t) {
    const e = this.eye.set(0, 0, 1, 0).applyMatrix4(inverse); // the one spot the camera sees everything from
    const x = e.x / e.w, y = e.y / e.w, z = e.z / e.w, q = this.up.set(0, 1, 0, 1).applyMatrix4(inverse); // the middle of the top edge
    const rise = (q.y / q.w - y) * Math.sign(this.ahead(inverse, x, y, z, q));
    this.dome.visible = Number.isFinite(x + y + z) && rise > 0;
    if (!this.dome.visible) return;
    this.dome.position.set(x, y, z); this.dome.scale.setScalar(far); this.u.uT.value = t;
  }
  // Whether the point found on the top edge is in front of the camera (1) or behind it (-1).
  ahead(inverse, x, y, z, q) {
    const m = new THREE.Vector4(0, 0, 0.999, 1).applyMatrix4(inverse), n = new THREE.Vector4(0, 0, 0, 1).applyMatrix4(inverse);
    const f = [m.x / m.w - n.x / n.w, m.y / m.w - n.y / n.w, m.z / m.w - n.z / n.w];
    return f[0] * (q.x / q.w - x) + f[1] * (q.y / q.w - y) + f[2] * (q.z / q.w - z);
  }
  // sun: { elev, az } in degrees (az clockwise from north). phase: the moon's, 0 new, 0.5 full. kind and cloud: the weather.
  set({ elev, az, phase, night, golden, kind, cloud, top }) {
    const u = this.u, bad = kind !== 'clear' && kind !== 'cloudy', dir = (v, a, h, w) => v.set(Math.sin(a * D) * Math.cos(h * D), Math.sin(h * D), -Math.cos(a * D) * Math.cos(h * D), w);
    const shows = kind === 'fog' ? 0 : bad ? 0.12 : kind === 'cloudy' ? 0.75 : 1;
    dir(u.uSun.value, az, 2.2 + 1.2 * Math.max(0, Math.min(1, elev / 35)), Math.max(0, Math.min(1, (elev + 3) / 4)) * shows);
    dir(u.uMoon.value, az + 180, 3.3, night * shows); u.uPhase.value = Math.max(0.1, Math.min(0.9, phase)); // never quite gone
    u.uTop.value.setRGB(top[0] / 255, top[1] / 255, top[2] / 255, THREE.LinearSRGBColorSpace); u.uNight.value = night; u.uGold.value = golden; u.uClear.value = shows;
    u.uCloud.value = kind === 'fog' ? 0 : bad ? 0.72 : kind === 'cloudy' ? 0.6 : 0.46 + 0.12 * cloud;
    const lit = rgb(bad ? '#c3c9cf' : '#ffffff').lerp(rgb('#ffd9ae'), golden * 0.8), shade = rgb(bad ? '#949ea8' : '#b4cfe4').lerp(rgb('#e79a78'), golden * 0.8);
    u.uLit.value.copy(lit.lerp(rgb('#4a5590'), night)); u.uShade.value.copy(shade.lerp(rgb('#2b3364'), night));
  }
}

// Shared building blocks for the 3D objects: materials, shapes, easing.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (t) => t * t * (3 - 2 * t);
export const span = (p, a, b) => ease(clamp((p - a) / (b - a)));
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

export const metal = (color, roughness = 0.2, extra = {}) =>
  new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness, ...extra });
export const matte = (color, roughness = 0.6, extra = {}) =>
  new THREE.MeshPhysicalMaterial({ color, metalness: 0.1, roughness, ...extra });
// Values above 1 are what the bloom pass picks up.
export const glow = (color, power = 3) =>
  new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), toneMapped: true });

export const chrome = metal("#e6e6e6", 0.1);
export const steel = metal("#999999", 0.28);
export const dark = metal("#222222", 0.34);
export const black = matte("#0d0d0d", 0.42, { clearcoat: 0.6, clearcoatRoughness: 0.3 });

export const mesh = (geo, mat, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
};
export const rbox = (w, h, d, r = 0.05, s = 4) => new RoundedBoxGeometry(w, h, d, s, r);
export const cyl = (r, h, seg = 48, r2 = r) => new THREE.CylinderGeometry(r2, r, h, seg);

export function label(text, { w = 512, h = 128, color = "#fff", weight = 800, size = 84, stretch = "expanded" } = {}) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  g.font = `${weight} ${size}px Anybody, sans-serif`;
  if ("fontStretch" in g) g.fontStretch = stretch;
  g.fillStyle = color;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, w / 2, h / 2 + size * 0.04);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}


export const tube = (pts, r, closed = false, seg = 160) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), seg, r, 8, closed);

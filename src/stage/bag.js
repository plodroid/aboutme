// A heavy bag on real chain links, and the two gloves that keep hitting it.
import * as THREE from "three";
import { TAU, clamp, ease, metal, matte, glow, chrome, steel, dark, mesh, rbox, cyl, tube } from "./kit.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const R = 0.76, H = 3.5, TOP = 0.95;          // bag radius, height, and where its lid sits
const A0 = Math.PI / 4 + 0.32;                // first strap, turned so all four chains show
const JOINT = 2.42;                           // the point everything swings from

// Leather grain: distance to the nearest of a wrapped set of scattered points
function grain() {
  const N = 256, C = 30, c = document.createElement("canvas");
  c.width = c.height = N;
  const g = c.getContext("2d"), im = g.createImageData(N, N);
  const pts = new Float32Array((C + 2) * (C + 2) * 2);      // one point per cell, with a wrapped border
  for (let y = 0; y < C + 2; y++) for (let x = 0; x < C + 2; x++) for (const k of [0, 1]) {
    const s = Math.sin(((x + C - 1) % C) * 127.1 + ((y + C - 1) % C) * 311.7 + k * 74.7) * 43758.5453;
    pts[(y * (C + 2) + x) * 2 + k] = s - Math.floor(s) + (k ? y : x) - 1;
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = (x / N) * C, v = (y / N) * C, i = Math.floor(u), j = Math.floor(v);
    let a = 9, b = 9;
    for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) {
      const o = ((j + q + 1) * (C + 2) + i + p + 1) * 2, dx = pts[o] - u, dy = pts[o + 1] - v, d = Math.sqrt(dx * dx + dy * dy);
      if (d < a) { b = a; a = d; } else if (d < b) b = d;
    }
    const k = (y * N + x) * 4, z = 255 * Math.min(1, (b - a) * 2.6);
    im.data[k] = im.data[k + 1] = im.data[k + 2] = z; im.data[k + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}

// Three repeats of the word, so one always faces you
function bandArt() {
  const W = 4096, B = 640, c = document.createElement("canvas");
  c.width = W; c.height = B;
  const g = c.getContext("2d");
  g.fillStyle = "#fff"; g.fillRect(0, 0, W, B);
  g.fillStyle = "#0a0a0a";
  g.fillRect(0, 52, W, 14); g.fillRect(0, B - 66, W, 14);
  g.font = "900 270px Anybody, sans-serif";
  if ("fontStretch" in g) g.fontStretch = "normal";
  g.textAlign = "center"; g.textBaseline = "middle";
  for (let i = 0; i < 4; i++) {
    g.fillText("PLODROID", (W / 3) * i, B / 2 + 12, W / 3 - 130);
    g.beginPath(); g.arc((W / 3) * (i + 0.5), B / 2, 20, 0, TAU); g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.wrapS = THREE.RepeatWrapping;
  return t;
}

// Turns a distance function into a smooth mesh (surface nets, then snapped onto the true surface)
function sculpt(f, [x0, y0, z0], [x1, y1, z1], step) {
  const nx = Math.ceil((x1 - x0) / step), ny = Math.ceil((y1 - y0) / step), nz = Math.ceil((z1 - z0) / step);
  const at = (i, j, k) => (k * ny + j) * nx + i;
  const val = new Float32Array(nx * ny * nz), id = new Int32Array(nx * ny * nz).fill(-1);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx;) {
    const d = f(x0 + i * step, y0 + j * step, z0 + k * step);
    // Far from the surface the sign cannot change for a while, so stride over those samples
    for (let n = Math.max(1, Math.floor(Math.abs(d) / step / 1.5)); n-- && i < nx; i++) val[at(i, j, k)] = d;
  }
  const pos = [], nor = [], uv = [], idx = [], e = 0.004;
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let inside = 0;
    for (let c = 0; c < 8; c++) if (val[at(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))] < 0) inside++;
    if (!inside || inside === 8) continue;
    let x = x0 + (i + 0.5) * step, y = y0 + (j + 0.5) * step, z = z0 + (k + 0.5) * step, a, b, c;
    for (let s = 0; s < 4; s++) {
      a = f(x + e, y, z) - f(x - e, y, z); b = f(x, y + e, z) - f(x, y - e, z); c = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(a, b, c) || 1, d = f(x, y, z) / (l / (2 * e));
      a /= l; b /= l; c /= l;
      x -= a * d; y -= b * d; z -= c * d;
    }
    id[at(i, j, k)] = pos.length / 3;
    pos.push(x, y, z); nor.push(a, b, c); uv.push(Math.abs(Math.atan2(z, x)) * 1.15, (y < 0.3 ? y : 0.3 + Math.atan2(y - 0.3, Math.hypot(x, z)) * 0.28) * 3.6);
  }
  const quad = (a, b, c, d, flip) => flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d);
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = val[at(i, j, k)] < 0;
    if (s !== val[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !s);
    if (s !== val[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !s);
    if (s !== val[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !s);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

/* Glove space: knuckles towards +y, back of the hand +z, thumb on +x */
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const cap = (x, y, z, ax, ay, az, bx, by, bz, ra, rb) => {
  const dx = bx - ax, dy = by - ay, dz = bz - az;
  const t = clamp(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz));
  const u = x - ax - dx * t, v = y - ay - dy * t, w = z - az - dz * t;
  return Math.sqrt(u * u + v * v + w * w) - ra - (rb - ra) * t;
};
const fist = (x, y, z) => {
  const w = x * 0.84;
  const hand = smin(cap(w, y, z, -0.07, 0.02, 0.02, -0.08, 0.3, 0, 0.25, 0.27), cap(w, y, z, 0.07, 0.02, 0.02, 0.07, 0.3, 0, 0.25, 0.27), 0.12);
  const curl = cap(w, y, z, -0.1, 0.27, -0.17, 0.09, 0.27, -0.17, 0.2, 0.2);        // fingers folded under
  const wrist = cap(w, y, z, 0, 0, 0, 0, -0.42, 0, 0.235, 0.222);
  const thumb = cap(x, y, z, 0.29, -0.1, -0.08, 0.36, 0.24, -0.14, 0.105, 0.122);
  return smin(smin(smin(hand, wrist, 0.16), curl, 0.07), thumb, 0.045);
};
// Walks outward from a point inside the glove until it reaches the leather
const skin = (ox, oy, oz, dx, dy, dz, lift) => {
  let s = 0.05;
  for (let i = 0; i < 60; i++) { const d = fist(ox + dx * s, oy + dy * s, oz + dz * s); if (d > -0.0004) break; s += Math.max(-d * 0.8, 0.0008); }
  return V(ox + dx * (s + lift), oy + dy * (s + lift), oz + dz * (s + lift));
};

export function heavybag() {
  const group = new THREE.Group(), world = new THREE.Group(), swing = new THREE.Group(), bag = new THREE.Group();
  group.add(world);
  world.add(swing);
  swing.position.y = JOINT;
  swing.add(bag);
  bag.position.y = TOP - JOINT;               // bag space: lid at 0, bottom at -H
  const m4 = new THREE.Matrix4();

  // Everything on the bag shares one dent, pushed in where the last punch landed
  const uni = { uHit: { value: V(0, -H / 2, R) }, uPush: { value: V() } };
  const dents = (mat) => {
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uni);
      s.vertexShader = s.vertexShader
        .replace("#include <common>", "#include <common>\nuniform vec3 uHit, uPush;\nfloat dentAt(vec3 p){ vec3 d=p-uHit; return exp(-dot(d,d)*7.); }")
        .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>
          #ifndef USE_INSTANCING
          { vec3 gr = -14. * (position - uHit) * dentAt(position); objectNormal = normalize(objectNormal - gr * dot(uPush, objectNormal) / max(.35, 1. + dot(uPush, gr))); }
          #endif`)
        .replace("#include <project_vertex>", `vec4 mvPosition = vec4(transformed, 1.);
          #ifdef USE_INSTANCING
          mvPosition = instanceMatrix * mvPosition;
          #endif
          mvPosition.xyz += uPush * dentAt(mvPosition.xyz);
          mvPosition = modelViewMatrix * mvPosition; gl_Position = projectionMatrix * mvPosition;`);
    };
    return mat;
  };

  const bump = grain(), bagBump = bump.clone();
  bagBump.repeat.set(9, 8); bagBump.needsUpdate = true;
  const hide = { clearcoat: 1, clearcoatRoughness: 0.3, bumpScale: 0.6 };
  const leather = dents(matte("#5e5e5e", 0.4, { ...hide, metalness: 0.62, bumpMap: bagBump }));
  const white = dents(matte("#b4b4b4", 0.55, { map: bandArt(), clearcoat: 0.25, clearcoatRoughness: 0.45, bumpMap: bagBump, bumpScale: 0.5 }));
  const piping = dents(matte("#2b2b2b", 0.3, { clearcoat: 1, clearcoatRoughness: 0.2 }));
  const thread = dents(matte("#b9b9b9", 0.6));

  // The body: slightly fuller low down, softly lumpy, puckered where the ends are sewn on
  const radius = (y, a) => {
    const k = -y / H, end = Math.min(k, 1 - k) * H;
    return R * (0.955 + 0.06 * Math.sin(Math.PI * Math.pow(clamp(k), 0.8)) + 0.012 * k)
      * (1 + 0.006 * Math.sin(a * 3 + y * 2.3) + 0.005 * Math.sin(a * 5 - y * 3.1))
      + 0.006 * Math.sin(a * 26 + Math.sin(a * 5) * 2) * Math.exp(-Math.max(0, end) * 9)
      - 0.08 * Math.pow(1 - clamp(end / 0.1), 2.2);
  };
  const shell = (top, bottom, rows, lift) => {
    const g = new THREE.CylinderGeometry(1, 1, top - bottom, 160, rows, true), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) + (top + bottom) / 2, a = Math.atan2(p.getX(i), p.getZ(i)), r = radius(y, a) + lift;
      p.setXYZ(i, Math.sin(a) * r, y, Math.cos(a) * r);
    }
    g.computeVertexNormals();
    // Both sides of the join must agree, or a line shows down the bag
    const n = g.attributes.normal;
    for (let j = 0; j <= rows; j++) {
      const a = j * 161, b = a + 160, v = V(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
      n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z);
    }
    return g;
  };
  const B0 = -1.12, B1 = -1.76;               // top and bottom edge of the white band
  bag.add(new THREE.Mesh(shell(0, -H, 110, 0), leather));
  // u starts at +z, so the first word faces the camera
  bag.add(new THREE.Mesh(shell(B0, B1, 24, 0.012), white));

  // Seams: raised piping with a row of stitches on each side
  const on = (y, a, lift) => { const r = radius(y, a) + lift; return V(Math.sin(a) * r, y, Math.cos(a) * r); };
  const hoop = (y, r = 0.016, lift = 0.004) => tube(Array.from({ length: 72 }, (_, i) => on(y, (i / 72) * TAU, lift)), r, true, 216);
  for (const y of [-0.13, B0, B1, -2.62, -H + 0.13]) bag.add(new THREE.Mesh(hoop(y), piping));
  const spots = [];                           // [position, along]
  const row = (y) => { for (let i = 0; i < 96; i++) { const a = ((i + 0.5) / 96) * TAU; spots.push([on(y, a, 0.004), V(Math.cos(a), 0, -Math.sin(a))]); } };
  for (const y of [-0.18, B0 + 0.05, B1 - 0.05, -2.57, -2.67, -H + 0.18]) row(y);
  const drop = (a, y0, y1) => {
    bag.add(new THREE.Mesh(tube(Array.from({ length: 24 }, (_, i) => on(y0 + ((y1 - y0) * i) / 23, a, 0.002)), 0.013, false, 64), piping));
    const n = Math.round((y0 - y1) / 0.047);
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) spots.push([on(y0 - ((i + 0.5) / n) * (y0 - y1), a + s * 0.062, 0.004), V(0, 1, 0)]);
  };
  for (let i = 0; i < 4; i++) { const a = A0 + (i * TAU) / 4; drop(a, -0.13, B0); drop(a + 0.42, B1, -2.62); drop(a, -2.62, -H + 0.13); }

  // Lid, base and the four straps the chains hold on to
  const lid = new THREE.LatheGeometry([[0, 0.035], [0.3, 0.03], [0.52, 0.012], [R * 0.86, -0.012]].map((q) => new THREE.Vector2(...q)), 96);
  bag.add(new THREE.Mesh(lid, matte("#7a7a7a", 0.45, { ...hide, metalness: 0.5, bumpMap: bagBump, side: THREE.DoubleSide })));
  const base = new THREE.Mesh(lid, leather.clone()); base.material.side = THREE.DoubleSide; base.rotation.x = Math.PI; base.position.y = -H;
  bag.add(base);
  bag.add(mesh(new THREE.TorusGeometry(R * 0.88, 0.024, 12, 128).rotateX(Math.PI / 2), chrome, 0, -0.012, 0));
  const strapGeo = rbox(0.2, 0.52, 0.035, 0.016, 3), ringGeo = tube([[-0.075, 0.05], [0.075, 0.05], [0.09, 0.0], [0.055, -0.07], [0, -0.09], [-0.055, -0.07], [-0.09, 0]].map(([x, y]) => V(x, -y, 0)), 0.018, true, 64);
  const strapMat = matte("#242424", 0.36, { clearcoat: 0.8, clearcoatRoughness: 0.25, bumpMap: bump, bumpScale: 0.5 });
  const rivets = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 20, 10, 0, TAU, 0, Math.PI / 2).rotateX(Math.PI / 2), chrome, 8);
  const hooks = [], spin = new THREE.Matrix4();
  for (let i = 0; i < 4; i++) {
    const a = A0 + (i * TAU) / 4, r = R * 0.985;
    const s = mesh(strapGeo, strapMat, Math.sin(a) * r, -0.17, Math.cos(a) * r);
    s.rotation.y = a;
    const d = mesh(ringGeo, chrome, Math.sin(a) * r * 0.985, 0.13, Math.cos(a) * r * 0.985);
    d.rotation.set(-0.35, a, 0, "YXZ");
    bag.add(s, d);
    for (const j of [0, 1]) rivets.setMatrixAt(i * 2 + j, spin.makeRotationY(a).setPosition(Math.sin(a) * (r + 0.018), -0.09 - j * 0.2, Math.cos(a) * (r + 0.018)));
    hooks.push(V(Math.sin(a) * r * 0.94, 0.21, Math.cos(a) * r * 0.94));
  }
  bag.add(rivets);
  const st = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.0055, 0.02, 1, 5), thread, spots.length);
  const q = new THREE.Quaternion(), one = V(1, 1, 1), up = V(0, 1, 0);
  spots.forEach(([p, d], i) => st.setMatrixAt(i, m4.compose(p, q.setFromUnitVectors(up, d), one)));
  bag.add(st);

  // Ceiling mount: bevelled plate, hex bolts, eye bolt
  const mount = new THREE.Group();
  mount.position.y = JOINT;
  const plate = [[0, 0.42], [0.6, 0.42], [0.64, 0.39], [0.64, 0.34], [0.6, 0.31], [0.3, 0.3], [0.26, 0.27], [0.2, 0.2], [0.09, 0.17], [0, 0.17]].map((k) => new THREE.Vector2(...k));
  mount.add(new THREE.Mesh(new THREE.LatheGeometry(plate.reverse(), 96), metal("#a8a8a8", 0.3)), mesh(new THREE.TorusGeometry(0.62, 0.012, 10, 96).rotateX(Math.PI / 2), chrome, 0, 0.325, 0));
  const bolts = new THREE.InstancedMesh(cyl(0.078, 0.075, 6), steel, 6);
  for (let i = 0; i < 6; i++) bolts.setMatrixAt(i, m4.makeTranslation(Math.sin((i / 6) * TAU + 0.3) * 0.46, 0.28, Math.cos((i / 6) * TAU + 0.3) * 0.46));
  mount.add(bolts, mesh(new THREE.TorusGeometry(0.09, 0.03, 16, 48), chrome, 0, 0.09, 0), mesh(cyl(0.055, 0.05, 6), steel, 0, 0.18, 0));
  world.add(mount);

  // Carabiner, swivel and the ring the chains share
  const clip = tube([[0.0, 0.05], [0.09, 0.03], [0.125, -0.05], [0.115, -0.27], [0.07, -0.36], [0, -0.385], [-0.065, -0.35], [-0.09, -0.27], [-0.1, -0.05], [-0.07, 0.03]].map(([x, y]) => V(x, y, 0)), 0.026, true, 120);
  const turn = new THREE.Group();
  turn.rotation.y = 0.75;
  turn.add(new THREE.Mesh(clip, chrome), mesh(cyl(0.041, 0.13, 32), dark, 0.121, -0.15, 0));
  for (let i = 0; i < 5; i++) turn.add(mesh(new THREE.TorusGeometry(0.041, 0.005, 6, 28).rotateX(Math.PI / 2), steel, 0.121, -0.1 - i * 0.025, 0));
  const barrel = new THREE.LatheGeometry([[0, 0], [0.05, 0], [0.085, 0.02], [0.095, 0.05], [0.095, 0.1], [0.07, 0.115], [0.07, 0.13], [0.095, 0.145], [0.095, 0.17], [0.06, 0.2], [0, 0.2]].map((k) => new THREE.Vector2(...k)), 48);
  swing.add(turn, mesh(new THREE.TorusGeometry(0.055, 0.02, 12, 36), chrome, 0, -0.4, 0), mesh(barrel, metal("#c4c4c4", 0.16), 0, -0.64, 0));
  const hub = mesh(new THREE.TorusGeometry(0.1, 0.026, 14, 56), chrome, 0, -0.72, 0);
  hub.rotation.y = 0.4;
  swing.add(hub);

  // Chains are laid out link by link every frame, from the ring to wherever the bag is
  const LINKS = 8, link = tube([[0.036, 0.035], [0.036, -0.035], [0, -0.075], [-0.036, -0.035], [-0.036, 0.035], [0, 0.075]].map(([x, y]) => V(x, y, 0)), 0.0165, true, 40);
  const chain = new THREE.InstancedMesh(link, metal("#d0d0d0", 0.16), LINKS * 4);
  chain.frustumCulled = false;
  swing.add(chain);
  const a3 = V(), b3 = V(), d3 = V(), side = V(), p3 = V(), roll = new THREE.Quaternion(), sc = V(1, 1, 1);
  const layChains = (slack) => {
    bag.updateMatrix();
    for (let i = 0; i < 4; i++) {
      b3.copy(hooks[i]).applyMatrix4(bag.matrix);
      a3.set(hooks[i].x * 0.1, -0.79, hooks[i].z * 0.1);
      d3.subVectors(b3, a3);
      const len = d3.length();
      d3.divideScalar(len);
      side.set(d3.z, 0, -d3.x).normalize();
      q.setFromUnitVectors(up, d3);
      sc.y = len / LINKS / 0.122;
      for (let j = 0; j < LINKS; j++) {
        const k = (j + 0.5) / LINKS;
        p3.copy(a3).addScaledVector(d3, k * len).addScaledVector(side, Math.sin(k * Math.PI) * slack * (i % 2 ? 1 : -1));
        p3.y -= Math.sin(k * Math.PI) * 0.025;
        roll.setFromAxisAngle(up, (j % 2) * Math.PI / 2 + 0.5);
        chain.setMatrixAt(i * LINKS + j, m4.compose(p3, roll.premultiply(q), sc));
      }
    }
    chain.instanceMatrix.needsUpdate = true;
  };

  // Gloves
  const gloveHide = matte("#525252", 0.42, { metalness: 0.55, clearcoat: 0.75, clearcoatRoughness: 0.22, bumpMap: bump, bumpScale: 0.4 });
  const cuffBump = bump.clone();
  cuffBump.repeat.set(7, 2.4); cuffBump.needsUpdate = true;
  const cuffMat = matte("#b9b9b9", 0.5, { clearcoat: 0.3, bumpMap: cuffBump, bumpScale: 0.4, side: THREE.DoubleSide });
  const trim = matte("#c9c9c9", 0.4, { clearcoat: 0.6 }), lining = matte("#070707", 0.9, { side: THREE.DoubleSide });
  const body = sculpt(fist, [-0.5, -0.5, -0.5], [0.6, 0.72, 0.42], 0.023);
  // Piping round the outline of the hand, across the knuckles, and along the thumb
  const outline = tube(Array.from({ length: 56 }, (_, i) => { const a = -0.95 + (i / 55) * (TAU - 1.24); return skin(0, 0.05, 0.05, Math.cos(a), Math.sin(a), 0, 0.001); }).filter((v) => v.y > -0.38), 0.0105, false, 200);
  const knuckle = tube(Array.from({ length: 28 }, (_, i) => { const a = 0.08 + (i / 27) * (Math.PI - 0.16); return skin(0, 0.1, 0, Math.cos(a), 0.16 * Math.sin(a), Math.sin(a), 0.001); }), 0.0095, false, 90);
  const ring = (y, r, t) => new THREE.TorusGeometry(r, t, 12, 72).rotateX(Math.PI / 2).scale(1.19, 1, 1).translate(0, y, 0);
  const cuff = new THREE.LatheGeometry([[0.236, -0.27], [0.252, -0.28], [0.262, -0.42], [0.276, -0.6], [0.28, -0.78], [0.27, -0.795], [0.24, -0.79]].reverse().map((k) => new THREE.Vector2(...k)), 72).scale(1.19, 1, 1);
  const strap = new THREE.LatheGeometry([[0.25, -0.37], [0.274, -0.38], [0.284, -0.6], [0.262, -0.61]].reverse().map((k) => new THREE.Vector2(...k)), 72).scale(1.19, 1, 1);
  const hole = new THREE.CircleGeometry(0.262, 48).rotateX(Math.PI / 2).scale(1.19, 1, 1).translate(0, -0.72, 0);
  const strapSide = matte("#161616", 0.3, { clearcoat: 1, clearcoatRoughness: 0.2, side: THREE.DoubleSide });
  const glove = (s) => {
    const g = new THREE.Group(), k = new THREE.Group();
    k.add(new THREE.Mesh(body, gloveHide), new THREE.Mesh(outline, trim), new THREE.Mesh(knuckle, trim), new THREE.Mesh(cuff, cuffMat), new THREE.Mesh(strap, strapSide), new THREE.Mesh(ring(-0.79, 0.262, 0.017), gloveHide), new THREE.Mesh(ring(-0.275, 0.246, 0.015), trim), new THREE.Mesh(hole, lining));
    k.scale.set(s, 1, 1);
    g.add(k);
    world.add(g);
    return g;
  };

  const TIP = 0.55, SCALE = 1.12, aim = V(), xa = V(), ya = V(), za = V();
  const face = (dir, back) => {               // knuckles along dir, back of the hand towards `back`
    ya.copy(dir).normalize(); xa.crossVectors(ya, back).normalize(); za.crossVectors(xa, ya);
    return new THREE.Quaternion().setFromRotationMatrix(m4.makeBasis(xa, ya, za));
  };
  const hands = [[-1, V(-1.55, -1.45, 1.1), -0.85, -0.45], [1, V(1.55, -0.5, 1.05), 0.8, 0.5]].map(([s, rest, a, y]) => {
    const g = glove(-s);
    g.scale.setScalar(SCALE);
    const spot = V(Math.sin(a) * R, -H / 2 + y - 0.35, Math.cos(a) * R), n = V(Math.sin(a), 0, Math.cos(a));
    const target = V(spot.x, spot.y + TOP, spot.z);
    aim.subVectors(target, rest).setY(0).normalize().lerp(V(-n.x, 0, -n.z), 0.5).normalize();
    const hit = target.clone().addScaledVector(aim, -TIP * SCALE);
    return { g, s, rest, hit, spot, n, push: aim.clone(), q0: face(V(-s * 0.5, 0.95, -0.35), V(s * 0.35, 0.25, 1)), q1: face(aim, V(s * 0.45, 1, 0.55)), t: 9 };
  });

  // Impact ring
  const wave = mesh(new THREE.TorusGeometry(1, 0.018, 8, 96), glow("#ffffff", 1), 0, 0, 0);
  wave.material.transparent = true; wave.material.blending = THREE.AdditiveBlending; wave.material.depthWrite = false;
  wave.visible = false;
  bag.add(wave);

  // Punch timing in seconds: wind up, drive, land, come back
  const WIND = 0.2, LAND = 0.3, HOLD = 0.35, BACK = 1.0;
  const reach = (s) => s < WIND ? -0.16 * ease(s / WIND) : s < LAND ? -0.16 + 1.16 * ((s - WIND) / (LAND - WIND)) ** 2 : s < HOLD ? 1 : s < BACK ? 1 - ease((s - HOLD) / (BACK - HOLD)) : 0;
  let ax = 0, az = 0, vx = 0, vz = 0, bx = 0, bz = 0, wx = 0, wz = 0, yaw = 0, vy = 0;
  let since = 9, wait = 1.2, turnOf = 0, look = 0;
  const punch = () => { const h = hands[turnOf]; if (h.t < 0.6) return; h.t = 0; turnOf = 1 - turnOf; wait = 3; };
  const land = (h) => {
    vz += h.push.x * 0.65; vx -= h.push.z * 0.65;       // the whole thing swings away
    wz += h.push.x * 1.3; wx -= h.push.z * 1.3;       // the bag kicks on its chains
    vy += h.s * 1.5;
    since = 0;
    uni.uHit.value.copy(h.spot);
    wave.position.copy(h.spot).addScaledVector(h.n, 0.05);
    wave.rotation.set(0, Math.atan2(h.n.x, h.n.z), 0);
  };
  const step = (dt) => {
    vx += (-7.4 * ax - 0.75 * vx) * dt; vz += (-7.4 * az - 0.75 * vz) * dt;
    wx += (-70 * bx - 5 * wx) * dt; wz += (-70 * bz - 5 * wz) * dt;
    vy += (-9 * yaw - 1.6 * vy) * dt;
    ax += vx * dt; az += vz * dt; bx += wx * dt; bz += wz * dt; yaw += vy * dt;
    ax = clamp(ax, -0.32, 0.32); az = clamp(az, -0.22, 0.22);
  };

  return {
    group, size: 6.05,
    action: punch,
    update(t, dt, p) {
      if (dt > 0.2) {                         // reduced motion: hang still
        ax = az = vx = vz = bx = bz = wx = wz = yaw = vy = 0; since = 9;
        for (const h of hands) h.t = 9;
      } else {
        wait -= dt; since += dt;
        if (wait <= 0) punch();
        for (const h of hands) { const was = h.t; h.t += dt; if (was < LAND && h.t >= LAND) land(h); }
        const n = Math.max(1, Math.ceil(dt * 120));
        for (let i = 0; i < n; i++) step(dt / n);
      }
      swing.rotation.set(ax + Math.sin(t * 0.8) * 0.008, 0, az + Math.sin(t * 0.63) * 0.014);
      bag.rotation.set(bx, yaw + Math.sin(t * 0.4) * 0.05, bz);
      layChains(0.05 * Math.exp(-since * 3) * Math.sin(since * 26));
      const dent = 0.2 * Math.exp(-since * 6.5) * Math.cos(since * 11);
      const last = hands[1 - turnOf];
      uni.uPush.value.copy(last.n).multiplyScalar(-dent);
      const k = since / 0.42;
      wave.visible = k < 1;
      if (wave.visible) { wave.scale.setScalar(0.14 + 0.28 * (1 - (1 - k) ** 3)); wave.material.color.setScalar(3 * (1 - k) ** 2); }
      for (const h of hands) {
        const r = reach(h.t), f = 1 - clamp(r);
        h.g.position.lerpVectors(h.rest, h.hit, r);
        h.g.position.x += Math.sin(t * 1.1 + h.s) * 0.03 * f + az * 2.4 * (1 - f);
        h.g.position.y += Math.sin(t * 1.5 + h.s * 1.4) * 0.05 * f;
        h.g.position.z -= ax * 2.4 * (1 - f);
        h.g.quaternion.slerpQuaternions(h.q0, h.q1, clamp(r * 1.6));
      }
      look = -0.22 + p * 0.5 + Math.sin(t * 0.3) * 0.05;
      group.rotation.set(0.13, look, 0);
      group.position.y -= 0.08;
    },
  };
}

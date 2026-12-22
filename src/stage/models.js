// Every 3D object on the site, built in code. Each builder returns
// { group, size, wide?, open?, update(t, dt, p, ctx), action?() }
//   size: how many world units the object needs to fit in its slot
//   p:    0..1, how far its section has scrolled
import * as THREE from "three";
import { TAU, clamp, ease, span, damp, metal, matte, glow, chrome, steel, dark, black, mesh, rbox, cyl, label, tube } from "./kit.js";

/* ---------------------------------------------------------- graphics card */

export function gpu() {
  const group = new THREE.Group(), card = new THREE.Group();
  group.add(card);
  const W = 4.4, H = 1.75, fanX = [-1.42, 0, 1.42], R = 0.66;

  // Shroud: a plate with three holes
  const s = new THREE.Shape();
  const c = 0.22, x = W / 2, y = H / 2;
  s.moveTo(-x + c, -y); s.lineTo(x - c, -y); s.lineTo(x, -y + c); s.lineTo(x, y - c); s.lineTo(x - c, y);
  s.lineTo(-x + c, y); s.lineTo(-x, y - c); s.lineTo(-x, -y + c); s.closePath();
  for (const fx of fanX) { const h = new THREE.Path(); h.absarc(fx, 0, R + 0.03, 0, TAU, true); s.holes.push(h); }
  const shroudG = new THREE.Group();
  shroudG.add(mesh(new THREE.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 4, curveSegments: 64 }), metal("#313131", 0.3), 0, 0, 0));
  for (const fx of fanX) shroudG.add(mesh(new THREE.TorusGeometry(R + 0.03, 0.028, 16, 96), chrome, fx, 0, 0.28));
  const strip = glow("#ffffff", 2.6);
  for (const sx of [-0.71, 0.71]) for (const sy of [-1, 1]) {
    const m = mesh(rbox(0.34, 0.035, 0.03, 0.012, 2), strip, sx, sy * 0.72, 0.29);
    shroudG.add(m);
  }

  // Fans
  const blade = new THREE.Shape();
  blade.moveTo(0.17, -0.05); blade.quadraticCurveTo(0.42, -0.2, 0.62, -0.06);
  blade.quadraticCurveTo(0.645, 0.08, 0.6, 0.2); blade.quadraticCurveTo(0.36, 0.02, 0.17, 0.07);
  const bladeGeo = new THREE.ExtrudeGeometry(blade, { depth: 0.014, bevelEnabled: false, curveSegments: 10 });
  const bladeMat = matte("#262626", 0.35, { side: THREE.DoubleSide, clearcoat: 1, clearcoatRoughness: 0.25 });
  const fans = fanX.map((fx) => {
    const f = new THREE.Group();
    for (let i = 0; i < 11; i++) {
      const arm = new THREE.Group();
      const b = new THREE.Mesh(bladeGeo, bladeMat);
      b.rotation.x = 0.5;
      arm.add(b);
      arm.rotation.z = (i / 11) * TAU;
      f.add(arm);
    }
    f.add(mesh(cyl(0.19, 0.12, 48).rotateX(Math.PI / 2), dark, 0, 0, 0.03), mesh(cyl(0.12, 0.02, 48).rotateX(Math.PI / 2), chrome, 0, 0, 0.1));
    f.position.set(fx, 0, 0.13);
    shroudG.add(f);
    return f;
  });

  // Heatsink: instanced fins on heat pipes
  const sink = new THREE.Group();
  const n = 74, fins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.018, H * 0.86, 0.34), metal("#d8d8d8", 0.3), n);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < n; i++) fins.setMatrixAt(i, m4.makeTranslation(-W / 2 + 0.2 + (i / (n - 1)) * (W - 0.4), 0, 0));
  sink.add(fins);
  const copper = metal("#9e9e9e", 0.2);
  for (const py of [-0.5, -0.17, 0.17, 0.5]) sink.add(mesh(cyl(0.045, W - 0.16, 20).rotateZ(Math.PI / 2), copper, 0, py, -0.02));

  // Board
  const board = new THREE.Group();
  board.add(mesh(rbox(W - 0.12, H - 0.1, 0.05, 0.02), matte("#1b1b1b", 0.45, { clearcoat: 0.8 })));
  board.add(mesh(rbox(0.72, 0.72, 0.07, 0.02), steel, 0, 0, 0.05), mesh(rbox(0.46, 0.46, 0.03, 0.01), metal("#b8b8b8", 0.06), 0, 0, 0.1));
  for (let i = 0; i < 8; i++) {
    const a = [[-0.66, 0.38], [-0.66, 0], [-0.66, -0.38], [0.66, 0.38], [0.66, 0], [0.66, -0.38], [-0.22, 0.62], [0.22, 0.62]][i];
    board.add(mesh(rbox(0.24, 0.2, 0.05, 0.01), black, a[0], a[1], 0.05));
  }
  const caps = new THREE.InstancedMesh(cyl(0.045, 0.1, 16).rotateX(Math.PI / 2), chrome, 24);
  for (let i = 0; i < 24; i++) caps.setMatrixAt(i, m4.makeTranslation((i % 2 ? 1 : -1) * (1.15 + (i % 6 >> 1) * 0.16), -0.55 + Math.floor(i / 6) * 0.34, 0.07));
  board.add(caps);
  const gold = metal("#bdbdbd", 0.2);
  const pins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.16, 0.06), gold, 34);
  for (let i = 0; i < 34; i++) pins.setMatrixAt(i, m4.makeTranslation(-1.5 + i * 0.048 + (i > 6 ? 0.06 : 0), -H / 2 - 0.03, 0));
  board.add(pins);
  const traces = [];
  for (let i = 0; i < 26; i++) {
    const sx = i % 2 ? 1 : -1, y0 = -0.32 + (i / 26) * 0.64;
    traces.push(sx * 0.37, y0, 0.03, sx * 0.9, y0 * 1.9, 0.03, sx * 0.9, y0 * 1.9, 0.03, sx * 2.05, y0 * 1.9, 0.03);
  }
  const tg = new THREE.BufferGeometry();
  tg.setAttribute("position", new THREE.Float32BufferAttribute(traces, 3));
  board.add(new THREE.LineSegments(tg, new THREE.LineBasicMaterial({ color: new THREE.Color("#7f7f7f").multiplyScalar(1.5) })));

  // Backplate and bracket
  const back = new THREE.Group();
  back.add(mesh(rbox(W, H, 0.06, 0.03), metal("#484848", 0.28)));
  const tag = mesh(new THREE.PlaneGeometry(1.9, 0.48), new THREE.MeshBasicMaterial({ map: label("plodroid"), transparent: true }), 0, 0, -0.035);
  tag.rotation.y = Math.PI;
  back.add(tag, mesh(rbox(0.05, H + 0.35, 0.62, 0.015), steel, -W / 2 - 0.05, -0.05, 0.22));

  card.add(shroudG, sink, board, back);
  card.position.z = -0.1;
  let forced = null, open = 0, spin = 6;
  return {
    group, size: 5.6, wide: true,
    action() { forced = open > 0.5 ? 0 : 1; spin = 40; },
    get open() { return open; },
    update(t, dt, p) {
      if (p === 0 || p === 1) forced = null;   // your click wins until you scroll past
      const target = forced ?? span(p, 0.12, 0.42) * (1 - span(p, 0.72, 0.95));
      open = damp(open, target, 5, dt);
      shroudG.position.z = 0.28 + open * 1.35;
      sink.position.z = 0.1 + open * 0.52;
      board.position.z = -0.14 - open * 0.25;
      back.position.z = -0.22 - open * 0.95;
      spin = damp(spin, 7, 0.8, dt);
      for (const f of fans) f.rotation.z -= spin * dt;
      card.scale.setScalar(1 - open * 0.16);
      group.rotation.set(0.34 + Math.sin(t * 0.5) * 0.03, -0.62 - open * 0.42 + Math.sin(t * 0.35) * 0.1, 0.06);
      group.position.y += Math.sin(t * 0.9) * 0.04;
    },
  };
}

/* ---------------------------------------------------------- neural network */

export function neural() {
  const group = new THREE.Group(), net = new THREE.Group();
  group.add(net);
  const layers = [9, 16, 25, 16, 9], nodes = [];
  layers.forEach((n, li) => {
    const side = Math.sqrt(n), x = (li - 2) * 1.02;
    for (let i = 0; i < n; i++) nodes.push({ li, x, y: ((i % side) - (side - 1) / 2) * 0.62, z: (Math.floor(i / side) - (side - 1) / 2) * 0.62, heat: 0 });
  });
  const byLayer = layers.map((_, li) => nodes.filter((n) => n.li === li));
  // Repeatable random so the wiring looks the same every visit
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const edges = [];
  for (let li = 0; li < 4; li++) for (const a of byLayer[li]) {
    [...byLayer[li + 1]].sort((p, q) => Math.hypot(p.y - a.y, p.z - a.z) + rnd() * 0.5 - Math.hypot(q.y - a.y, q.z - a.z) - rnd() * 0.5)
      .slice(0, 4).forEach((b) => edges.push({ a, b }));
  }
  for (const n of nodes) n.out = edges.filter((e) => e.a === n);

  const lp = new Float32Array(edges.length * 6);
  edges.forEach((e, i) => lp.set([e.a.x, e.a.y, e.a.z, e.b.x, e.b.y, e.b.z], i * 6));
  const lg = new THREE.BufferGeometry();
  lg.setAttribute("position", new THREE.BufferAttribute(lp, 3));
  net.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: "#6e6e6e", transparent: true, opacity: 0.34, depthWrite: false })));

  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.085, 24, 16), metal("#c8c8c8", 0.14), nodes.length);
  const cores = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 20, 14), new THREE.MeshBasicMaterial({ color: "#ffffff" }), nodes.length);
  const PN = 90, pulses = new THREE.InstancedMesh(new THREE.SphereGeometry(0.028, 10, 8), glow("#ffffff", 4), PN);
  const m = new THREE.Matrix4(), col = new THREE.Color(), hot = new THREE.Color("#666666"), white = new THREE.Color("#e8e8e8");
  nodes.forEach((n, i) => { balls.setMatrixAt(i, m.makeTranslation(n.x, n.y, n.z)); cores.setColorAt(i, col.set("#000")); });
  balls.frustumCulled = cores.frustumCulled = pulses.frustumCulled = false;
  net.add(balls, cores, pulses);
  // Thin steel frame around each layer
  layers.forEach((n, li) => {
    const w = (Math.sqrt(n) - 1) * 0.31 + 0.32, x = (li - 2) * 1.02, q = [[-w, -w], [w, -w], [w, w], [-w, w]].map(([y, z]) => new THREE.Vector3(x, y, z));
    for (let i = 0; i < 4; i++) net.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(q[i], q[(i + 1) % 4]), 1, 0.014, 8), steel));
  });

  const live = [];
  const fire = (node) => { const e = node.out[Math.floor(Math.random() * node.out.length)]; if (e && live.length < PN) live.push({ e, k: 0, v: 1.3 + Math.random() * 0.8 }); };
  let next = 0;
  return {
    group, size: 4.9, wide: true,
    action() { for (const n of byLayer[0]) { n.heat = 1.6; for (let i = 0; i < 5; i++) fire(n); } },
    update(t, dt, p) {
      if (t > next) { next = t + 0.09; const n = byLayer[0][Math.floor(Math.random() * 9)]; n.heat = 1; fire(n); }
      for (let i = live.length - 1; i >= 0; i--) {
        const q = live[i];
        q.k += q.v * dt;
        if (q.k >= 1) { live.splice(i, 1); q.e.b.heat = Math.min(1.8, q.e.b.heat + 0.7); fire(q.e.b); if (Math.random() < 0.25) fire(q.e.b); }
      }
      for (let i = 0; i < PN; i++) {
        const q = live[i];
        if (q) { const { a, b } = q.e; m.makeTranslation(a.x + (b.x - a.x) * q.k, a.y + (b.y - a.y) * q.k, a.z + (b.z - a.z) * q.k); }
        else m.makeScale(0, 0, 0);
        pulses.setMatrixAt(i, m);
      }
      pulses.instanceMatrix.needsUpdate = true;
      nodes.forEach((n, i) => {
        n.heat = Math.max(0, n.heat - dt * 1.5);
        const s = 0.74 + Math.min(n.heat, 1) * 0.24;   // cold cores hide inside the chrome ball
        cores.setMatrixAt(i, m.makeScale(s, s, s).setPosition(n.x, n.y, n.z));
        cores.setColorAt(i, col.copy(hot).lerp(white, Math.min(1, n.heat * 0.7)).multiplyScalar(1 + n.heat * 4));
      });
      cores.instanceMatrix.needsUpdate = cores.instanceColor.needsUpdate = true;
      group.rotation.set(0.28 + Math.sin(t * 0.3) * 0.06, -0.75 + p * 1.1 + Math.sin(t * 0.22) * 0.16, 0);
    },
  };
}

/* ---------------------------------------------------------------- barbell */

export function barbell() {
  const group = new THREE.Group(), bar = new THREE.Group();
  group.add(bar);
  const ax = (g) => g.rotateZ(Math.PI / 2);
  bar.add(mesh(ax(cyl(0.05, 3.1, 32)), chrome));
  // Knurling: fine rings where your hands go
  const kn = new THREE.InstancedMesh(new THREE.TorusGeometry(0.051, 0.006, 6, 28).rotateY(Math.PI / 2), steel, 120);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 120; i++) kn.setMatrixAt(i, m4.makeTranslation((i < 60 ? -1 : 1) * (0.42 + (i % 60) * 0.014), 0, 0));
  bar.add(kn);

  const profile = (R, d) => [[0.13, -d], [0.3, -d], [0.33, -d * 0.5], [R * 0.78, -d * 0.5], [R * 0.82, -d], [R - 0.03, -d], [R, -d * 0.7], [R, d * 0.7], [R - 0.03, d], [R * 0.82, d], [R * 0.78, d * 0.5], [0.33, d * 0.5], [0.3, d], [0.13, d]]
    .map((q) => new THREE.Vector2(...q));
  const rubber = matte("#101010", 0.5, { clearcoat: 0.35, clearcoatRoughness: 0.4, side: THREE.DoubleSide });
  const text = (kg) => new THREE.MeshBasicMaterial({ map: label(kg, { w: 512, h: 512, size: 74 }), transparent: true, depthWrite: false });
  const spec = [[0.98, 0.1, "25 KG"], [0.98, 0.1, "20 KG"], [0.74, 0.075, "10 KG"]];
  const plates = [];
  for (const s of [-1, 1]) {
    bar.add(mesh(ax(cyl(0.1, 1.15, 40)), chrome, s * 2.1, 0, 0), mesh(ax(cyl(0.15, 0.1, 40)), steel, s * 1.53, 0, 0), mesh(ax(cyl(0.105, 0.04, 40)), dark, s * 2.69, 0, 0));
    let x = 1.6;
    spec.forEach(([R, d, kg], i) => {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(new THREE.LatheGeometry(profile(R, d), 96).rotateZ(Math.PI / 2), rubber));
      g.add(mesh(ax(cyl(0.2, d * 2 + 0.02, 48)), chrome));
      for (const f of [-1, 1]) {
        g.add(mesh(new THREE.TorusGeometry(R * 0.8, 0.012, 10, 96).rotateY(Math.PI / 2), chrome, f * d * 0.96));
        // Curved lettering: the same word at top and bottom of the plate face
        for (const up of [0, Math.PI]) {
          const holder = new THREE.Group();
          const w = mesh(new THREE.PlaneGeometry(R * 1.05, R * 1.05), text(kg), 0, R * 0.56, 0);
          holder.add(w);
          holder.rotation.set(0, f * Math.PI / 2, 0);
          const spinner = new THREE.Group();
          spinner.rotation.x = up;
          holder.position.x = f * (d * 0.5 + 0.012);
          spinner.add(holder);
          g.add(spinner);
        }
      }
      x += d;
      g.userData = { rest: s * x, s, i };
      x += d + 0.012;
      bar.add(g);
      plates.push(g);
    });
    const clip = mesh(ax(cyl(0.17, 0.12, 40)), metal("#7f7f7f", 0.22), s * 2.3, 0, 0);
    bar.add(clip);
    clip.userData = { rest: s * 2.3, s, i: 3 };
    plates.push(clip);
  }
  let rep = 0;
  return {
    group, size: 6, wide: true,
    action() { rep = 1; },
    update(t, dt, p) {
      for (const g of plates) {
        const { rest, s, i } = g.userData;
        const k = span(p, 0.08 + i * 0.075, 0.2 + i * 0.075);
        g.position.x = rest + s * (1 - k) * 3.4;
        g.rotation.x = (1 - k) * 5 * s;
        g.scale.setScalar(Math.max(0.001, clamp(k * 3)));
      }
      rep = Math.max(0, rep - dt / 1.5);
      const lift = Math.sin(ease(1 - rep) * Math.PI) * (rep > 0 ? 1 : 0);
      group.rotation.set(0.24 - lift * 0.1, -0.72 + p * 0.75 + Math.sin(t * 0.4) * 0.06, -0.09 + p * 0.1);
      group.position.y += lift * 0.75 + Math.sin(t * 0.8) * 0.03;
      bar.rotation.x = t * 0.25;
    },
  };
}

/* --------------------------------------------------------------- briefcase */

export function briefcase() {
  const group = new THREE.Group(), box = new THREE.Group();
  group.add(box);
  const W = 3, H = 2.1, D = 0.42;
  const shellMat = metal("#b6b6b6", 0.26), inner = matte("#111111", 0.8);
  const half = (front) => {
    const g = new THREE.Group(), z = front ? 1 : -1;
    // Hollow tray: back wall plus four sides
    g.add(mesh(rbox(W, H, 0.07, 0.03), shellMat, 0, 0, z * (D - 0.035)));
    g.add(mesh(rbox(W, 0.07, D, 0.03), shellMat, 0, H / 2 - 0.035, z * D / 2), mesh(rbox(W, 0.07, D, 0.03), shellMat, 0, -H / 2 + 0.035, z * D / 2));
    g.add(mesh(rbox(0.07, H, D, 0.03), shellMat, W / 2 - 0.035, 0, z * D / 2), mesh(rbox(0.07, H, D, 0.03), shellMat, -W / 2 + 0.035, 0, z * D / 2));
    g.add(mesh(new THREE.BoxGeometry(W - 0.14, H - 0.14, 0.02), inner, 0, 0, z * (D - 0.09)));
    for (let i = 0; i < 11; i++) g.add(mesh(rbox(0.07, H - 0.24, 0.05, 0.02, 3), shellMat, -1.25 + i * 0.25, 0, z * (D + 0.005)));
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) g.add(mesh(rbox(0.26, 0.26, D * 0.96, 0.07), dark, sx * (W / 2 - 0.09), sy * (H / 2 - 0.09), z * (D / 2 + 0.045)));
    return g;
  };
  const back = half(false), hinge = new THREE.Group(), lid = half(true);
  hinge.position.y = -H / 2;
  lid.position.y = H / 2;
  hinge.add(lid);
  box.add(back, hinge);
  // Handle and latches
  const h = tube([[-0.48, 0, 0], [-0.46, 0.24, 0], [-0.3, 0.34, 0], [0.3, 0.34, 0], [0.46, 0.24, 0], [0.48, 0, 0]].map((q) => new THREE.Vector3(...q)), 0.062, false, 80);
  back.add(mesh(h, black, 0, H / 2, -0.1));
  for (const sx of [-1, 1]) {
    back.add(mesh(rbox(0.16, 0.12, 0.16, 0.03), chrome, sx * 0.48, H / 2 + 0.03, -0.1));
    lid.add(mesh(rbox(0.26, 0.2, 0.07, 0.025), chrome, sx * 0.95, H / 2 - 0.1, D + 0.05));
  }

  // The warm light inside, and the things that come out: finished screens
  const warm = new THREE.Color("#b8b8b8");
  const core = mesh(new THREE.PlaneGeometry(W - 0.3, H - 0.3), new THREE.MeshBasicMaterial({ color: warm.clone().multiplyScalar(2) }), 0, 0, -D + 0.12);
  back.add(core);
  const spot = new THREE.Object3D();   // where the stage's lamp sits inside the case
  spot.position.set(0, 0, 0.5);
  back.add(spot);
  const screenTex = (kind) => {
    const c = document.createElement("canvas"); c.width = 512; c.height = 340;
    const g = c.getContext("2d");
    const rr = (x, y, w, hh, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, hh, r); g.fill(); };
    rr(0, 0, 512, 340, 26, ["#171717", "#f3f3f3", "#666666"][kind]);
    const a = ["#f3f3f3", "#171717", "#ffffff"][kind], b = ["#666666", "#666666", "#171717"][kind], s = ["#3b3b3b", "#d6d6d6", "#888888"][kind];
    for (let i = 0; i < 3; i++) rr(24 + i * 20, 22, 11, 11, 6, s);
    if (kind === 0) { rr(28, 74, 250, 34, 8, a); rr(28, 120, 180, 34, 8, a); rr(28, 184, 200, 10, 5, s); rr(28, 206, 160, 10, 5, s); rr(28, 246, 120, 42, 21, b); g.fillStyle = b; g.beginPath(); g.arc(390, 180, 82, 0, TAU); g.fill(); g.fillStyle = a; g.beginPath(); g.arc(412, 160, 30, 0, TAU); g.fill(); }
    if (kind === 1) { for (let i = 0; i < 3; i++) rr(28 + i * 156, 66, 142, 90, 12, i ? s : b); rr(28, 176, 454, 136, 12, s); g.strokeStyle = b; g.lineWidth = 8; g.lineJoin = "round"; g.beginPath(); [[48, 284], [130, 262], [210, 270], [300, 226], [380, 234], [462, 196]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
    if (kind === 2) { rr(176, 60, 160, 160, 40, a); rr(216, 100, 80, 80, 40, b); rr(156, 246, 200, 24, 8, a); rr(196, 284, 120, 12, 6, s); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  };
  const screens = [0, 1, 2].map((k) => {
    const g = new THREE.Group();
    g.add(mesh(rbox(1.34, 0.9, 0.05, 0.025), chrome));
    g.add(mesh(new THREE.PlaneGeometry(1.27, 0.84), new THREE.MeshBasicMaterial({ map: screenTex(k), transparent: true }), 0, 0, 0.028));
    back.add(g);
    return g;
  });
  let forced = null, open = 0;
  return {
    group, size: 4.6,
    get open() { return open; },
    action() { forced = open > 0.5 ? 0 : 1; },
    update(t, dt, p, ctx) {
      if (p === 0 || p === 1) forced = null;   // your click wins until you scroll past
      const target = forced ?? span(p, 0.22, 0.5) * (1 - span(p, 0.88, 1));
      open = damp(open, target, 3.6, dt);
      hinge.rotation.x = open * 1.75;
      core.material.color.copy(warm).multiplyScalar(0.2 + open * 1.9);
      screens.forEach((s, i) => {
        const k = ease(clamp(open * 1.7 - 0.45 - i * 0.16));
        s.position.set((i - 1) * 1.38 * k, k * (0.62 + (i === 1 ? 0.72 : 0.12)) + Math.sin(t * 1.1 + i * 2) * 0.05 * k, -0.2 + k * (0.85 + (i === 1 ? 0.1 : 0.4)));
        s.rotation.set(-0.08 * k, (1 - i) * 0.3 * k, (1 - i) * 0.05 * k);
        s.scale.setScalar(Math.max(0.001, k * 1.25));
      });
      // Turns all the way round while shut, settles facing you as it opens
      const turn = (1 - span(p, 0, 0.3)) * -TAU * 0.8;
      group.rotation.set(0.2 + open * 0.12, -0.42 + turn * (1 - open) + Math.sin(t * 0.45) * 0.12, 0);
      group.position.y += Math.sin(t * 0.9) * 0.04 + open * 0.2;
      group.position.x += open * 0.25;
      group.scale.setScalar(1 - open * 0.24);
      if (ctx) { ctx.lamp.intensity = open * 26; spot.getWorldPosition(ctx.lamp.position); }
    },
  };
}

export { pc } from "./pc.js";
export { desk } from "./desk.js";
export { heavybag } from "./bag.js";
export { phone } from "./phone.js";

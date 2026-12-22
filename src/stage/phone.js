// A titanium phone: turns from its cameras to its screen, then the messages float off it.
import * as THREE from "three";
import { TAU, clamp, ease, span, damp, metal, matte, chrome, steel, dark, mesh, rbox, cyl, label } from "./kit.js";

const W = 2.14, H = 4.44, D = 0.25, CR = 0.38, BV = 0.075;

const slab = (w, h, r, x = 0, y = 0) => {
  const s = new THREE.Shape(), a = w / 2, b = h / 2;
  s.moveTo(x - a + r, y - b); s.lineTo(x + a - r, y - b); s.absarc(x + a - r, y - b + r, r, -Math.PI / 2, 0);
  s.lineTo(x + a, y + b - r); s.absarc(x + a - r, y + b - r, r, 0, Math.PI / 2);
  s.lineTo(x - a + r, y + b); s.absarc(x - a + r, y + b - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x - a, y - b + r); s.absarc(x - a + r, y - b + r, r, Math.PI, Math.PI * 1.5);
  return s;
};
// Rounded plate of outer size w x h x d with softened edges, centred on z
const block = (w, h, d, r, bevel, seg = 5) =>
  new THREE.ExtrudeGeometry(slab(w - bevel * 2, h - bevel * 2, Math.max(0.01, r - bevel)), { depth: d - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: seg, curveSegments: 24 }).translate(0, 0, -d / 2 + bevel);
// Same outline, flat, with 0..1 texture coordinates
const sheet = (w, h, r) => {
  const g = new THREE.ShapeGeometry(slab(w, h, r), 24), p = g.attributes.position, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
};
const canvas = (w, h, draw) => {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  return t;
};
const type = (g, s, x, y, font, color, align = "center", stretch = "normal") => {
  g.font = font + " Anybody, system-ui, sans-serif";
  if ("fontStretch" in g) g.fontStretch = stretch;
  g.fillStyle = color; g.textAlign = align; g.textBaseline = "middle";
  g.fillText(s, x, y);
};
const pill = (g, x, y, w, h, r, color) => { g.fillStyle = color; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };

const lockScreen = (g, w, h) => {
  g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
  // Wallpaper: light breaking over the edge of a dark planet
  const cx = w * 0.5, cy = h * 1.13, r = h * 0.52;
  let q = g.createRadialGradient(cx, cy, r * 0.98, cx, cy, r * 1.5);
  q.addColorStop(0, "rgba(255,255,255,.62)"); q.addColorStop(0.12, "rgba(255,255,255,.26)"); q.addColorStop(0.45, "rgba(255,255,255,.07)"); q.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = q; g.fillRect(0, 0, w, h);
  g.fillStyle = "#000"; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
  q = g.createLinearGradient(0, 0, w, 0);
  q.addColorStop(0, "rgba(255,255,255,.05)"); q.addColorStop(0.62, "#fff"); q.addColorStop(1, "rgba(255,255,255,.2)");
  g.strokeStyle = q; g.lineWidth = 7; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
  for (let i = 0; i < 90; i++) {              // fixed scatter of stars
    const a = Math.sin(i * 127.1) * 43758.5, b = Math.sin(i * 311.7) * 12543.1, z = i % 7 ? 1.4 : 2.6;
    g.fillStyle = `rgba(255,255,255,${0.2 + (i % 5) * 0.1})`;
    g.beginPath(); g.arc((a - Math.floor(a)) * w, (b - Math.floor(b)) * h * 0.6, z, 0, TAU); g.fill();
  }
  // Status bar
  type(g, "PLODROID", 82, 88, "700 34px", "#e8e8e8", "left");
  for (let i = 0; i < 4; i++) pill(g, w - 262 + i * 17, 100 - i * 8 - 8, 11, 12 + i * 8, 4, "#e8e8e8");
  g.strokeStyle = "#e8e8e8"; g.lineWidth = 5; g.beginPath(); g.roundRect(w - 160, 72, 66, 34, 11); g.stroke();
  pill(g, w - 152, 80, 40, 18, 5, "#e8e8e8"); pill(g, w - 88, 82, 6, 14, 3, "#e8e8e8");
  pill(g, w / 2 - 92, 58, 184, 58, 29, "#050505");
  g.fillStyle = "#343434"; g.beginPath(); g.arc(w / 2 + 58, 87, 15, 0, TAU); g.fill();
  // Clock
  type(g, "10:24", w / 2, 395, "800 300px", "#f4f4f4", "center", "condensed");
  type(g, "4 new messages", w / 2, 590, "600 46px", "#8f8f8f");
  // Dock
  g.translate(0, 34);
  for (const x of [150, w - 150]) { g.fillStyle = "rgba(255,255,255,.14)"; g.beginPath(); g.arc(x, h - 190, 70, 0, TAU); g.fill(); }
  g.fillStyle = "#fff"; pill(g, 137, h - 200, 26, 48, 6, "#fff"); g.beginPath(); g.moveTo(126, h - 228); g.lineTo(174, h - 228); g.lineTo(163, h - 203); g.lineTo(137, h - 203); g.fill();
  pill(g, w - 186, h - 214, 72, 50, 13, "#fff"); pill(g, w - 163, h - 224, 26, 16, 6, "#fff"); g.fillStyle = "#222"; g.beginPath(); g.arc(w - 150, h - 189, 15, 0, TAU); g.fill();
  g.translate(0, -34);
  pill(g, w / 2 - 160, h - 56, 320, 12, 6, "#e8e8e8");
};

const CARDS = [["New message", "now"], ["Can you build my website?", "1m"], ["How much for an app?", "2m"], ["When can you start?", "4m"]];
const cardArt = ([text, ago], light) => canvas(1200, 300, (g) => {
  const ink = light ? "#0b0b0b" : "#ffffff", soft = light ? "#565656" : "#a2a2a2";
  pill(g, 48, 62, 176, 176, 50, light ? "#0b0b0b" : "#f0f0f0");
  pill(g, 88, 104, 96, 72, 26, light ? "#ffffff" : "#0b0b0b");
  g.beginPath(); g.moveTo(104, 164); g.lineTo(100, 200); g.lineTo(138, 172); g.fill();
  type(g, "Messages", 268, 98, "600 42px", soft, "left");
  type(g, ago, 1146, 98, "600 42px", soft, "right");
  type(g, text, 266, 182, `800 ${text.length > 22 ? 57 : 66}px`, ink, "left");
});

export function phone() {
  const group = new THREE.Group(), body = new THREE.Group();
  group.add(body);
  const titanium = metal("#858585", 0.34), black = matte("#060606", 0.16, { clearcoat: 1, clearcoatRoughness: 0.05 });

  // Frame, glass front, satin back
  body.add(new THREE.Mesh(block(W, H, D, CR, BV, 10), titanium));
  const F = D / 2;
  body.add(mesh(block(W - 0.1, H - 0.1, 0.05, CR - 0.05, 0.02), black, 0, 0, F - 0.005));
  const screen = mesh(sheet(W - 0.2, H - 0.2, CR - 0.1), matte("#000000", 0.14, { clearcoat: 1, clearcoatRoughness: 0.04, emissive: "#ffffff", emissiveIntensity: 0.8, emissiveMap: canvas(1040, 2272, lockScreen) }), 0, 0, F + 0.021);
  body.add(screen, mesh(rbox(0.34, 0.016, 0.01, 0.004, 2), dark, 0, H / 2 - 0.075, F + 0.021));
  const satin = metal("#686868", 0.38, { clearcoat: 0.6, clearcoatRoughness: 0.25 });
  body.add(mesh(block(W - 0.1, H - 0.1, 0.05, CR - 0.05, 0.02), satin, 0, 0, -F + 0.005));
  const back = new THREE.Group();             // everything here faces backwards
  back.rotation.y = Math.PI;
  back.position.z = -F - 0.02;
  body.add(back);
  back.add(mesh(new THREE.PlaneGeometry(0.92, 0.23), new THREE.MeshBasicMaterial({ map: label("PLODROID", { size: 70 }), color: "#c4c4c4", transparent: true, depthWrite: false }), 0, -1.55, 0.002));

  // Antenna breaks, buttons, port, speaker
  const strip = matte("#2a2a2a", 0.5), cut = new THREE.ExtrudeGeometry(slab(0.2, D + 0.006, BV + 0.003), { depth: 0.032, bevelEnabled: false, curveSegments: 10 }).rotateX(Math.PI / 2);
  for (const s of [-1, 1]) for (const y of [-1.52, 1.62]) body.add(mesh(cut, strip, s * (W / 2 - 0.097), y, 0));
  const cap = cut.clone().rotateZ(Math.PI / 2);
  for (const [x, y] of [[-0.62, 1], [0.62, -1]]) body.add(mesh(cap, strip, x, y * (H / 2 - 0.097), 0));
  const key = (h, s, y) => body.add(mesh(rbox(0.075, h, 0.105, 0.03), titanium, s * (W / 2 + 0.008), y, 0), mesh(rbox(0.03, h + 0.03, 0.13, 0.012, 2), dark, s * (W / 2 - 0.011), y, 0));
  key(0.62, 1, 0.62); key(0.24, -1, 1.24); key(0.4, -1, 0.8); key(0.4, -1, 0.32);
  body.add(mesh(rbox(0.34, 0.03, 0.1, 0.012, 3), matte("#030303", 0.7), 0, -H / 2 + 0.012, 0));
  const m4 = new THREE.Matrix4(), holes = new THREE.InstancedMesh(cyl(0.022, 0.03, 16), matte("#030303", 0.7), 12);
  for (let i = 0; i < 12; i++) holes.setMatrixAt(i, m4.makeTranslation((i < 6 ? -1 : 1) * (0.32 + (i % 6) * 0.07), -H / 2 + 0.013, 0));
  body.add(holes);

  // Camera plateau: a full-width bar with three lenses
  const PY = 1.36, PZ = 0.13;
  back.add(mesh(block(W - 0.22, 1.02, PZ * 2, 0.34, 0.045, 6), metal("#6b6b6b", 0.24, { clearcoat: 0.4 }), 0, PY, 0));
  back.add(mesh(block(W - 0.3, 0.94, 0.02, 0.3, 0.006, 2), black, 0, PY, PZ));
  const turned = (pts, seg = 72) => new THREE.LatheGeometry(pts.map((q) => new THREE.Vector2(...q)), seg).rotateX(Math.PI / 2);
  const bezel = turned([[0.262, 0.14], [0.274, 0.155], [0.296, 0.155], [0.312, 0.14], [0.316, 0]].reverse());
  const knurl = new THREE.TorusGeometry(0.319, 0.012, 10, 96);
  const well = turned([[0.262, 0.145], [0.25, 0.1], [0.235, 0.1], [0.232, 0.075], [0.2, 0.075], [0.197, 0.05], [0.168, 0.05], [0.165, 0.028], [0, 0.028]].reverse());
  const eye = new THREE.SphereGeometry(0.2, 40, 20, 0, TAU, 0, 0.93).rotateX(Math.PI / 2).translate(0, 0, -0.088);
  const pane = new THREE.SphereGeometry(0.9, 48, 12, 0, TAU, 0, 0.294).rotateX(Math.PI / 2).translate(0, 0, -0.748);
  const wellMat = metal("#474747", 0.3, { side: THREE.DoubleSide }), eyeMat = metal("#303030", 0.04, { clearcoat: 1 });
  const iris = new THREE.MeshBasicMaterial({ color: "#000000" });
  const thin = new THREE.TorusGeometry(0.216, 0.004, 8, 72), thinner = new THREE.TorusGeometry(0.105, 0.0035, 8, 56);
  const cover = matte("#000000", 0.02, { metalness: 0, clearcoat: 1, clearcoatRoughness: 0, transparent: true, opacity: 0.16, depthWrite: false });
  for (const x of [-0.6, 0, 0.6]) {
    const l = new THREE.Group();
    l.position.set(x, PY, PZ + 0.005);
    l.add(new THREE.Mesh(bezel, chrome), mesh(knurl, dark, 0, 0, 0.03), new THREE.Mesh(well, wellMat), new THREE.Mesh(eye, eyeMat), mesh(new THREE.CircleGeometry(0.05, 32), iris, 0, 0, 0.1132), mesh(thin, chrome, 0, 0, 0.101), mesh(thinner, steel, 0, 0, 0.082), new THREE.Mesh(pane, cover));
    back.add(l);
  }
  const flash = mesh(cyl(0.05, 0.02, 32).rotateX(Math.PI / 2), matte("#d5d5d5", 0.3, { clearcoat: 1 }), 0.3, PY + 0.35, PZ + 0.012);
  back.add(flash, mesh(new THREE.TorusGeometry(0.055, 0.009, 8, 40), chrome, 0.3, PY + 0.35, PZ + 0.018), mesh(cyl(0.017, 0.02, 20).rotateX(Math.PI / 2), dark, -0.3, PY - 0.35, PZ + 0.008));

  // Message cards
  const CW = 2.24, CH = 0.56, cardGeo = block(CW, CH, 0.06, 0.17, 0.02), artGeo = sheet(CW, CH, 0.17);
  const pale = matte("#dedede", 0.3, { clearcoat: 1, clearcoatRoughness: 0.15 });
  const smoke = matte("#6a6a6a", 0.34, { metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.12, transparent: true, opacity: 0.93 });
  const cards = CARDS.map((c, i) => {
    const g = new THREE.Group(), light = i === 0;
    const face = mesh(artGeo, new THREE.MeshBasicMaterial({ map: cardArt(c, light), transparent: true, depthWrite: false, toneMapped: false }), 0, 0, 0.0315);
    face.renderOrder = 2;
    g.add(new THREE.Mesh(cardGeo, light ? pale : smoke), face);
    g.visible = false;
    body.add(g);
    return { g, x: [0.1, -0.16, 0.2, -0.06][i], y: 0.64 - i * 0.63, z: 0.72 - i * 0.1, k: 0, v: 0, hold: 0 };
  });

  let turn = null, tx = 0, ty = 0, buzz = 0;
  return {
    group, size: 5.05,
    action() { buzz = 0.55; cards.forEach((c, i) => { c.hold = 0.12 + i * 0.14; c.k = c.v = 0; }); },
    update(t, dt, p, ctx) {
      const goal = span(p, 0, 0.42);
      turn = turn === null ? goal : damp(turn, goal, 9, dt);
      const idle = ctx.pointerIdle;
      tx = damp(tx, idle ? 0 : clamp(ctx.px, -1, 1), 5, dt);
      ty = damp(ty, idle ? 0 : clamp(ctx.py, -1, 1), 5, dt);
      buzz = Math.max(0, buzz - dt);
      const shake = buzz * 1.8;
      // Cards spring out one after the other, with a little overshoot
      const n = Math.max(1, Math.ceil(dt * 90)), h = dt / n;
      cards.forEach((c, i) => {
        c.hold = Math.max(0, c.hold - dt);
        const to = !c.hold && turn > 0.8 && p > 0.36 + i * 0.06 ? 1 : 0;
        for (let j = 0; j < n; j++) { c.v += ((to - c.k) * 130 - c.v * 14) * h; c.k += c.v * h; }
        c.g.visible = c.k > 0.01;
        if (!c.g.visible) return;
        const k = Math.max(0.001, c.k);
        c.g.position.set(c.x * k, c.y - (1 - k) * 0.35 + Math.sin(t * 1.2 + i * 1.3) * 0.02, F + 0.05 + c.z * k + Math.sin(t * 0.9 + i * 1.9) * 0.035);
        c.g.rotation.set((1 - k) * 0.7, Math.sin(t * 0.7 + i) * 0.03, 0);
        c.g.scale.setScalar(k);
      });
      body.rotation.set(0.1 - ty * 0.14 + Math.sin(t * 0.6) * 0.03, -Math.PI + 0.62 + turn * (Math.PI - 1.06) + tx * 0.2 + Math.sin(t * 0.45) * 0.06, 0.1 - turn * 0.16 + Math.sin(t * 97) * 0.03 * shake);
      body.position.x = Math.sin(t * 83) * 0.05 * shake;
      group.position.y += Math.sin(t * 0.9) * 0.05;
    },
  };
}

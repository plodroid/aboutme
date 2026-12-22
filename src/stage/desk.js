// The work setup: things drop onto the desk one by one, then the screens come on.
// Desk top is y = 0, the back edge is -z, the person sits at +z.
import * as THREE from "three";
import { TAU, clamp, ease, span, damp, metal, matte, glow, chrome, steel, dark, black, mesh, rbox, cyl, label, tube } from "./kit.js";
import { fuse, repeat, fly, flight } from "./pc.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const upright = (r, h, seg, r2) => cyl(r, h, seg, r2).rotateX(Math.PI / 2);

const CODE = `import { createStage } from "./stage.js";
import { clamp, damp, span } from "./kit.js";

const canvas = document.querySelector("#stage");
const calm = matchMedia("(prefers-reduced-motion)");

export async function boot(page) {
  const stage = createStage(canvas, {
    reduced: calm.matches,
    onOpen: (name, open) => page.mark(name, open),
  });

  // Every section owns one object
  for (const section of page.sections) {
    const model = await stage.load(section.model);
    model.size = section.box.width;
    section.on("enter", () => stage.show(model));
    section.on("click", () => model.action());
  }

  return stage;
}

function frame(time, delta) {
  const speed = clamp(delta * 60, 0, 2);
  camera.x = damp(camera.x, pointer.x, 4, delta);
  camera.y = damp(camera.y, pointer.y, 4, delta);

  for (const model of visible) {
    const p = span(model.progress, 0.1, 0.9);
    model.update(time, delta, p);
    if (p === 1) model.rest(speed);
  }

  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

export const tests = [
  ["starts dark", () => stage.level === 0],
  ["opens once", () => stage.opened === 1],
  ["keeps 60 fps", () => stage.fps >= 60],
];

boot(new Page(document.body));

`.split("\n");

// A code editor drawn in greys. `rows` lines fill the canvas exactly, so it can loop.
function editor(w, h, rows, size, sidebar) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d");
  g.fillStyle = "#0a0a0a"; g.fillRect(0, 0, w, h);
  const left = sidebar ? w * 0.2 : 0, headH = sidebar ? 44 : 0, step = (h - headH) / rows;
  g.textBaseline = "middle";
  g.font = `${sidebar ? 500 : 700} ${size}px ui-monospace, Consolas, Menlo, monospace`;
  if (sidebar) { g.fillStyle = "#1c1c1c"; g.fillRect(left, headH + step * 11, w - left, step); }
  for (let i = 0; i < rows; i++) {
    const line = CODE[i % CODE.length], y = headH + (i + 0.5) * step;
    g.fillStyle = "#4a4a4a"; g.textAlign = "right"; g.fillText(i + 1, left + size * 2.4, y);
    g.textAlign = "left";
    let x = left + size * 3.4;
    if (line.trim().startsWith("//")) { g.fillStyle = "#5e5e5e"; g.fillText(line, x, y); continue; }
    for (const [word] of line.matchAll(/"[^"]*"|\w+|\s+|[^\w\s"]/g)) {
      g.fillStyle = /^(import|from|const|export|async|function|await|for|of|return|if|new)$/.test(word) ? "#ffffff" : word[0] === '"' ? "#8c8c8c" : /^\d/.test(word) ? "#e0e0e0" : /^\w/.test(word) ? "#bcbcbc" : "#6f6f6f";
      g.fillText(word, x, y);
      x += g.measureText(word).width;
    }
  }
  if (sidebar) {
    g.fillStyle = "#121212"; g.fillRect(0, 0, left, h); g.fillRect(0, 0, w, headH);
    g.fillStyle = "#0a0a0a"; g.fillRect(left, 0, 190, headH);
    g.fillStyle = "#ffffff"; g.fillRect(left, 0, 190, 3); g.fillText("boot.js", left + 44, headH / 2);
    ["src", "  boot.js", "  kit.js", "  models.js", "  stage.js", "images", "index.html", "styles.css"].forEach((f, i) => { g.fillStyle = i === 1 ? "#ffffff" : "#7a7a7a"; g.fillText(f, 26, headH + 30 + i * size * 1.9); });
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

export function desk() {
  const group = new THREE.Group(), room = new THREE.Group();
  group.add(room);
  const W = 5.7, D = 2.5;
  const topMat = matte("#2c2c2c", 0.5, { clearcoat: 0.5, clearcoatRoughness: 0.35 }), bodyMat = metal("#6a6a6a", 0.36), softBlack = matte("#141414", 0.7), padMat = matte("#101010", 0.9);
  const strip = glow("#ffffff", 2), under = glow("#ffffff", 0.55);

  /* desk: slab, two lifting legs, cable tray, light along the back edge */
  room.add(mesh(rbox(W, 0.11, D, 0.045), topMat, 0, -0.055, 0));
  room.add(mesh(rbox(W - 0.06, 0.012, 0.016, 0.005, 1), steel, 0, -0.055, D / 2));
  const LX = 2.1, LH = 1.32;
  room.add(new THREE.Mesh(fuse([-LX, LX].flatMap((x) => [
    [rbox(0.3, 0.72, 0.17, 0.03), x, -0.5, 0], [rbox(0.24, 0.8, 0.12, 0.025), x, -0.95, 0],
    [rbox(0.3, 0.07, 1.9, 0.03), x, -LH - 0.02, 0], [rbox(0.34, 0.06, 1.7, 0.02), x, -0.14, 0],
  ])), bodyMat));
  room.add(mesh(rbox(LX * 2 - 0.3, 0.09, 0.14, 0.02), bodyMat, 0, -0.17, 0), repeat(cyl(0.07, 0.03, 24), chrome, [-LX, LX].flatMap((x) => [[x, -LH - 0.07, 0.85], [x, -LH - 0.07, -0.85]])));
  room.add(mesh(rbox(W - 0.5, 0.03, 0.03, 0.012, 2), strip, 0, 0.03, -D / 2 + 0.03));
  // Soft light on the wall behind
  const cv = document.createElement("canvas"); cv.width = cv.height = 128;
  const g2 = cv.getContext("2d"), gr = g2.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (let i = 0; i <= 8; i++) gr.addColorStop(i / 8, `rgba(255,255,255,${Math.pow(1 - i / 8, 2.2)})`);
  g2.fillStyle = "#000"; g2.fillRect(0, 0, 128, 128); g2.fillStyle = gr; g2.fillRect(0, 0, 128, 128);
  const haze = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), color: "#5a5a5a", blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
  room.add(mesh(new THREE.PlaneGeometry(8.4, 3.8), haze, 0, 0.35, -D / 2 - 0.35));

  // The same light falling on the desk: along the back edge, and under the light bar
  const spill = new THREE.MeshBasicMaterial({ map: haze.map, color: "#2e2e2e", blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
  const pool = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const back = mesh(pool, spill, 0, 0.003, -D / 2 + 0.6); back.scale.set(W * 1.1, 1, 1.2);
  const lamp = mesh(pool, spill, -0.12, 0.026, 0.35); lamp.scale.set(3.2, 1, 1.6);
  room.add(back, lamp);

  /* screens */
  const mainMat = new THREE.MeshBasicMaterial({ map: editor(1280, 800, 26, 19, true) });
  const sideTex = editor(512, 1024, CODE.length, 14, false);
  sideTex.wrapT = THREE.RepeatWrapping; sideTex.repeat.set(1, 0.86);
  const sideMat = new THREE.MeshBasicMaterial({ map: sideTex });
  new THREE.TextureLoader().load("images/work-halcyon.jpg", (t) => {
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    mainMat.map.dispose(); mainMat.map = t;
  }, undefined, () => {});   // no picture: the code editor stays

  const monitor = (w, h, mat, lift) => {
    const m = new THREE.Group(), y = lift + h / 2;
    m.add(mesh(fuse([[rbox(w + 0.07, h + 0.07, 0.05, 0.022), 0, y, 0], [rbox(w * 0.7, h * 0.6, 0.12, 0.05), 0, y, -0.06]]), dark));
    m.add(mesh(rbox(w + 0.085, h + 0.085, 0.02, 0.01, 2), steel, 0, y, -0.012));
    m.add(mesh(new THREE.PlaneGeometry(w + 0.03, h + 0.03), black, 0, y, 0.0255), mesh(new THREE.PlaneGeometry(w, h), mat, 0, y, 0.027));
    m.add(mesh(fuse([[rbox(0.17, y, 0.05, 0.02), 0, y / 2, -0.19], [rbox(0.22, 0.22, 0.14, 0.03), 0, y, -0.15]]), steel));
    m.add(mesh(rbox(0.86, 0.03, 0.5, 0.014), steel, 0, 0.017, -0.12));
    return m;
  };
  const main = monitor(2.56, 1.6, mainMat, 0.42);
  main.position.set(-0.12, 0, -0.62);
  // Light bar clipped on top of the main screen
  main.add(mesh(cyl(0.045, 1.3, 24).rotateZ(Math.PI / 2), bodyMat, 0, 2.12, 0.07), mesh(rbox(1.2, 0.012, 0.02, 0.005, 1), strip, 0, 2.078, 0.085), mesh(rbox(0.14, 0.1, 0.16, 0.03), dark, 0, 2.09, 0));
  const side = monitor(0.98, 1.66, sideMat, 0.3);
  side.position.set(1.86, 0, -0.42); side.rotation.y = -0.42;

  /* mat, keyboard, mouse */
  const pad = new THREE.Group();
  pad.add(mesh(rbox(2.75, 0.02, 1.02, 0.01, 2), padMat, 0, 0.011, 0), mesh(rbox(2.77, 0.012, 1.04, 0.006, 1), steel, 0, 0.007, 0));
  pad.add(mesh(new THREE.PlaneGeometry(0.42, 0.105).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: label("plodroid"), transparent: true, opacity: 0.4 }), 1.08, 0.023, 0.4));
  pad.position.set(0.02, 0, 0.6);

  const board = new THREE.Group(), U = 0.098;         // one key unit
  const ROWS = [[1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1], [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5, 1], [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25, 1], [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.75, 1, 1], [1.25, 1.25, 1.25, 6.25, 1.5, 1.5, 1, 1, 1]];
  const count = ROWS.reduce((n, r) => n + r.length, 0), KW = 16 * U + 0.07, KD = 5 * U + 0.07;
  board.add(mesh(rbox(KW, 0.075, KD, 0.03), bodyMat, 0, 0.04, 0), mesh(rbox(KW - 0.05, 0.012, KD - 0.05, 0.005, 1), under, 0, 0.074, 0));
  const capGeo = rbox(1, 0.07, U - 0.013, 0.016, 2), cp = capGeo.attributes.position;
  for (let i = 0; i < cp.count; i++) if (cp.getY(i) > 0) cp.setZ(i, cp.getZ(i) * 0.84 - 0.003);   // caps narrow towards the top
  const keys = new THREE.InstancedMesh(capGeo, matte("#ffffff", 0.5, { clearcoat: 0.3 }), count);
  const kx = new Float32Array(count), kz = new Float32Array(count), beat = new Float32Array(count), m4 = new THREE.Matrix4();
  const shade = { cap: new THREE.Color("#242424"), mod: new THREE.Color("#666666"), hot: new THREE.Color("#e8e8e8") };
  let n = 0;
  ROWS.forEach((row, r) => {
    let x = -8 * U;
    row.forEach((u, c) => {
      const w = u * U;
      kx[n] = x + w / 2; kz[n] = (r - 2) * U; beat[n] = ((n * 7919) % 97) / 97 * TAU;
      keys.setMatrixAt(n, m4.makeScale(w - 0.013, 1, 1).setPosition(kx[n], 0.11, kz[n]));
      keys.setColorAt(n, (r === 0 && c === 0) || (r === 2 && u === 2.25) ? shade.hot : u !== 1 && u < 6 || c === row.length - 1 ? shade.mod : shade.cap);
      x += w; n++;
    });
  });
  keys.frustumCulled = false;
  board.add(keys);
  // Coiled cable towards the back
  const coil = [];
  for (let i = 0; i <= 150; i++) { const a = (i / 150) * TAU * 13; coil.push(V(-0.78 + (i / 150) * 0.6, 0.075 + Math.cos(a) * 0.04, -0.52 + Math.sin(a) * 0.04)); }
  board.add(mesh(fuse([[tube(coil, 0.011, false, 420)], [tube([V(-0.4, 0.05, -0.27), V(-0.4, 0.05, -0.36), V(-0.9, 0.05, -0.38), V(-0.92, 0.05, -0.5), V(-0.78, 0.075, -0.52)], 0.013, false, 50)], [tube([V(-0.18, 0.075, -0.52), V(0, 0.04, -0.53), V(0.05, 0.03, -0.8), V(0.0, 0.03, -1.3)], 0.013, false, 40)]]), metal("#9a9a9a", 0.45)));
  board.position.set(-0.32, 0.022, 0.62); board.rotation.x = 0.05;

  const mouse = new THREE.Group();
  const shell = new THREE.SphereGeometry(1, 48, 32, 0, TAU, 0, Math.PI / 2).scale(0.125, 0.12, 0.215);
  mouse.add(mesh(shell, matte("#2a2a2a", 0.35, { clearcoat: 1, clearcoatRoughness: 0.2 }), 0, 0.012, 0), mesh(cyl(1, 0.02, 48).scale(0.128, 1, 0.218), steel, 0, 0.012, 0));
  mouse.add(mesh(cyl(0.028, 0.018, 24).rotateZ(Math.PI / 2), chrome, 0, 0.114, -0.09), mesh(rbox(0.006, 0.008, 0.07, 0.002, 1), strip, 0, 0.131, 0.02));
  mouse.position.set(0.92, 0.022, 0.6); mouse.rotation.y = -0.12;

  /* headphones on their stand */
  const phones = new THREE.Group();
  phones.add(mesh(fuse([[cyl(0.25, 0.035, 56), 0, 0.018, 0], [cyl(0.026, 0.86, 24), 0, 0.45, 0], [rbox(0.1, 0.045, 0.2, 0.02), 0, 0.87, 0]]), steel));
  const arc = []; for (let i = 0; i <= 16; i++) { const a = -0.14 + (i / 16) * (Math.PI + 0.28); arc.push(V(Math.cos(a) * 0.3, 0.6 + Math.sin(a) * 0.315, 0)); }
  phones.add(mesh(tube(arc, 0.03, false, 60).scale(1, 1, 2.1), softBlack), mesh(tube(arc.map((q) => V(q.x * 1.09, 0.6 + (q.y - 0.6) * 1.08, 0)), 0.012, false, 60).scale(1, 1, 2.6), chrome));
  const cup = new THREE.Group();
  cup.add(mesh(upright(0.17, 0.09, 56, 0.155), dark, 0, 0, 0.05), mesh(new THREE.TorusGeometry(0.125, 0.05, 16, 48), softBlack, 0, 0, -0.03), mesh(new THREE.TorusGeometry(0.155, 0.01, 8, 56), chrome, 0, 0, 0.096), mesh(upright(0.075, 0.012, 40), steel, 0, 0, 0.098), mesh(new THREE.TorusGeometry(0.1, 0.005, 8, 56), strip, 0, 0, 0.098));
  const cup2 = cup.clone();
  cup.scale.y = cup2.scale.y = 1.2;
  cup.rotation.y = Math.PI / 2; cup.position.set(0.31, 0.5, 0); cup2.rotation.y = -Math.PI / 2; cup2.position.set(-0.31, 0.5, 0);
  phones.add(cup, cup2);
  phones.position.set(-2.12, 0, 0.42); phones.rotation.y = -0.5;

  /* mini computer */
  const mini = new THREE.Group();
  mini.add(mesh(rbox(0.62, 0.26, 0.62, 0.07), metal("#8f8f8f", 0.3), 0, 0.15, 0), mesh(cyl(0.24, 0.03, 48), black, 0, 0.015, 0));
  mini.add(mesh(new THREE.PlaneGeometry(0.34, 0.085).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: label("P", { w: 256, h: 64, size: 60, color: "#111" }), transparent: true }), 0, 0.2815, 0));
  mini.add(repeat(rbox(0.07, 0.022, 0.02, 0.008, 1), black, [[-0.18, 0.13, 0.304], [-0.07, 0.13, 0.304]]), mesh(upright(0.012, 0.02, 16), strip, 0.2, 0.13, 0.304));
  mini.add(repeat(rbox(0.01, 0.1, 0.02, 0.004, 1), black, Array.from({ length: 14 }, (_, i) => [-0.23 + i * 0.0354, 0.2, 0.303]).map(([x]) => [x, 0.215, 0.299])));
  mini.position.set(1.98, 0, 0.62); mini.rotation.y = -0.12;

  /* microphone on a boom arm */
  const mic = new THREE.Group(), A = V(0, 0.32, 0), B = V(-0.12, 1.42, 0.04), C = V(0.78, 1.72, 0.62);
  const rod = (a, b, off) => tube([V(a.x, a.y, a.z + off), V((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2 + off), V(b.x, b.y, b.z + off)], 0.02, false, 6);
  mic.add(mesh(fuse([[rod(A, B, 0.045)], [rod(A, B, -0.045)], [rod(B, C, 0.045)], [rod(B, C, -0.045)], [cyl(0.05, 0.34, 28), 0, 0.16, 0], [rbox(0.2, 0.06, 0.22, 0.02), 0, 0.03, 0], [cyl(0.018, 0.2, 16), C.x, C.y - 0.1, C.z]]), steel));
  mic.add(repeat(upright(0.06, 0.15, 32), dark, [A, B, C].map((q) => [q.x, q.y, q.z])), repeat(upright(0.03, 0.17, 24), chrome, [A, B, C].map((q) => [q.x, q.y, q.z])));
  const cap = new THREE.Group();
  cap.add(mesh(cyl(0.105, 0.3, 48), dark, 0, -0.12, 0), mesh(new THREE.SphereGeometry(0.105, 40, 20, 0, TAU, 0, Math.PI / 2).translate(0, 0.0, 0), softBlack, 0, 0.09, 0), mesh(cyl(0.108, 0.06, 48), softBlack, 0, 0.06, 0));
  cap.add(repeat(new THREE.TorusGeometry(0.107, 0.004, 6, 48).rotateX(Math.PI / 2), steel, [0, 1, 2, 3, 4].map((i) => [0, 0.04 + i * 0.018, 0])), mesh(new THREE.TorusGeometry(0.108, 0.009, 8, 56).rotateX(Math.PI / 2), strip, 0, 0.015, 0));
  cap.add(mesh(new THREE.TorusGeometry(0.155, 0.012, 8, 56).rotateX(Math.PI / 2), chrome, 0, -0.06, 0), mesh(new THREE.TorusGeometry(0.155, 0.012, 8, 56).rotateX(Math.PI / 2), chrome, 0, -0.2, 0));
  cap.position.set(C.x, C.y - 0.32, C.z); cap.rotation.set(Math.PI - 0.35, 0, 0.12);
  mic.add(cap);
  mic.position.set(-2.55, 0, -0.85);

  room.add(main, side, pad, board, mouse, phones, mini, mic);
  // start and length are in scroll progress; everything lands before 0.45
  const parts = [
    flight(main, V(0, 1.9, 0), 0.0, 0.14),
    flight(side, V(1.6, 0.9, 0), 0.05, 0.14, V(0, -0.6, 0)),
    flight(pad, V(0, 0, 1.3), 0.1, 0.12),
    flight(board, V(0, 1.3, 0.8), 0.15, 0.13, V(0.7, 0, 0)),
    flight(mouse, V(0.5, 1.1, 0.7), 0.2, 0.12, V(0, 1.2, 0)),
    flight(mic, V(-1, 1.3, 0), 0.22, 0.14, V(0, 0.9, 0)),
    flight(phones, V(-0.4, 1.5, 0), 0.27, 0.13, V(0, 1.4, 0)),
    flight(mini, V(0.7, 1.2, 0), 0.3, 0.13, V(0, -1.2, 0)),
  ];
  const lift = keys.instanceMatrix.array;
  keys.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  let q = 0, wave = 9;                                 // seconds since action()
  return {
    group, size: 6.5, wide: true,
    action() { wave = 0; },
    update(t, dt, p) {
      q = damp(q, p, 9, dt);
      for (const o of parts) fly(o, clamp((q - o.start) / o.length));
      wave += dt;
      // Screens: off, a quick flash, then steady. Kept under 1 so they do not bloom.
      const again = wave < 0.12 ? 0 : 1, flash = Math.exp(-Math.max(0, wave - 0.12) * 4) * again;
      const mainOn = span(q, 0.12, 0.2) * again, sideOn = span(q, 0.17, 0.25) * ease(clamp((wave - 0.3) * 6));
      mainMat.color.setScalar(mainOn * (0.72 + flash * 0.28));
      sideMat.color.setScalar(sideOn * (0.9 + flash * 0.1));
      sideTex.offset.y = -(t * 0.012) % 1;
      const wash = 0.17 * (0.5 + 0.5 * mainOn) * (1 + flash * 0.8);
      haze.color.setScalar(wash);
      // Typing: each key dips on its own beat; action() sends a ring out from the middle
      for (let i = 0; i < count; i++) {
        const press = Math.max(0, Math.sin(t * 2.3 + beat[i]) - 0.94) * 0.42;
        const away = Math.hypot(kx[i], kz[i]) - (wave - 0.1) * 0.85;
        lift[i * 16 + 13] = 0.11 - press + (wave < 2 ? Math.exp(-away * away * 90) * 0.075 : 0);
      }
      keys.instanceMatrix.needsUpdate = true;
      under.color.setScalar(0.55 + (wave < 2 ? Math.sin(clamp(wave / 1.6) * Math.PI) * 0.5 : 0));
      group.rotation.set(0.3 + Math.sin(t * 0.4) * 0.012, -0.44 + p * 0.3 + Math.sin(t * 0.3) * 0.05, 0);
      group.position.y += -0.22;
    },
  };
}

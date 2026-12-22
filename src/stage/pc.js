// The hero: a glass-sided gaming PC that builds itself when the page opens.
// The glass faces +z, the front fans face +x, the motherboard stands at the back (-z).
import * as THREE from "three";
import { TAU, clamp, ease, damp, metal, matte, glow, chrome, steel, black, mesh, rbox, cyl, label, tube } from "./kit.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Several shapes of one material as a single draw call. Each item: [geometry, x, y, z]
export function fuse(items) {
  const pos = [], nor = [];
  for (const [geo, x = 0, y = 0, z = 0] of items) {
    const g = (geo.index ? geo.toNonIndexed() : geo.clone()).translate(x, y, z);
    pos.push(g.attributes.position.array); nor.push(g.attributes.normal.array);
  }
  const join = (list) => {
    const out = new Float32Array(list.reduce((n, a) => n + a.length, 0));
    let at = 0;
    for (const a of list) { out.set(a, at); at += a.length; }
    return new THREE.BufferAttribute(out, 3);
  };
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", join(pos)); out.setAttribute("normal", join(nor));
  return out;
}

// One shape in many places. Each place: [x, y, z]
export function repeat(geo, mat, places) {
  const im = new THREE.InstancedMesh(geo, mat, places.length), m = new THREE.Matrix4();
  places.forEach(([x, y, z], i) => im.setMatrixAt(i, m.makeTranslation(x, y, z)));
  im.frustumCulled = false;
  return im;
}

// Puts a part `k` (0..1) of the way along its flight from home + offset to home.
export function fly(part, k) {
  const { obj, home, from, turn } = part, left = Math.pow(1 - k, 3);
  obj.visible = k > 0;
  obj.position.set(home.x + from.x * left, home.y + from.y * left, home.z + from.z * left);
  obj.rotation.set(part.base.x + turn.x * left, part.base.y + turn.y * left, part.base.z + turn.z * left);
  obj.scale.setScalar(part.size * Math.max(0.001, ease(clamp(k * 2.6))));
}
export const flight = (obj, from, start, length, turn = V(0, 0, 0)) =>
  ({ obj, home: obj.position.clone(), base: obj.rotation.clone(), size: obj.scale.x, from, turn, start, length });

const rounded = (w, h, r, Kind = THREE.Shape) => {
  const s = new Kind(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0);
  s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
  s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return s;
};
const slab = (shape, depth, bevel = 0.02, curveSegments = 32) =>
  new THREE.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments }).translate(0, 0, bevel);
const circle = (x, y, r) => { const h = new THREE.Path(); h.absarc(x, y, r, 0, TAU, true); return h; };

export function pc() {
  const group = new THREE.Group(), tower = new THREE.Group();
  group.add(tower);
  const L = 3, H = 3.5, D = 1.4, RC = 0.26;           // length, height, depth, corner radius
  const inX = L / 2 - 0.05, inY = H / 2 - 0.05;

  const frameMat = metal("#6a6a6a", 0.4), plateMat = metal("#1f1f1f", 0.34), capMat = metal("#3c3c3c", 0.4), panelMat = metal("#181818", 0.4), boardMat = matte("#101010", 0.5, { clearcoat: 0.6 });
  const sinkMat = metal("#3f3f3f", 0.32), finMat = metal("#8c8c8c", 0.36), cableMat = matte("#c4c4c4", 0.55), hoseMat = matte("#1c1c1c", 0.4, { clearcoat: 0.7 });
  // Light sources, pulsed together by action()
  const ringMat = glow("#ffffff", 1.7), barMat = glow("#ffffff", 1.45), softMat = glow("#ffffff", 0.7);
  const lights = [[ringMat, 1.7], [barMat, 1.45], [softMat, 0.7]];

  /* fans: rotor, frame, ring and cap are shared shapes, one unit in radius */
  const blade = new THREE.Shape();
  blade.moveTo(0.24, -0.1); blade.quadraticCurveTo(0.62, -0.38, 0.93, -0.2);
  blade.quadraticCurveTo(0.99, 0.1, 0.9, 0.36); blade.quadraticCurveTo(0.56, 0.06, 0.24, 0.12);
  const bladeGeo = new THREE.ExtrudeGeometry(blade, { depth: 0.02, bevelEnabled: false, curveSegments: 10 }).rotateX(0.5);
  const rotorGeo = fuse([...Array.from({ length: 9 }, (_, i) => [bladeGeo.clone().rotateZ((i / 9) * TAU)]), [cyl(0.29, 0.2, 40).rotateX(Math.PI / 2)]]);
  const rotorMat = matte("#6e6e6e", 0.45, { side: THREE.DoubleSide, clearcoat: 0.8, clearcoatRoughness: 0.3, emissive: "#ffffff", emissiveIntensity: 0.05 });
  const darkRotor = matte("#2c2c2c", 0.35, { side: THREE.DoubleSide, clearcoat: 1, clearcoatRoughness: 0.25 });
  const capGeo = cyl(0.2, 0.03, 40).rotateX(Math.PI / 2), ringGeo = new THREE.TorusGeometry(1, 0.034, 12, 80);
  const fs = rounded(2.18, 2.18, 0.2); fs.holes.push(circle(0, 0, 1.0));
  const fanFrameGeo = slab(fs, 0.42, 0.03, 26).translate(0, 0, -0.36);
  const rotors = [];
  const fan = (r, { framed = true, mat = rotorMat, ring = ringMat } = {}) => {
    const f = new THREE.Group(), rotor = new THREE.Group();
    rotor.add(new THREE.Mesh(rotorGeo, mat), mesh(capGeo, capMat, 0, 0, 0.11));
    rotor.position.z = -0.12; rotor.rotation.z = rotors.length * 0.7;
    if (framed) f.add(new THREE.Mesh(fanFrameGeo, panelMat));
    f.add(rotor, mesh(ringGeo, ring, 0, 0, 0.05));
    f.scale.setScalar(r);
    rotors.push(rotor);
    return f;
  };

  /* chassis: two rounded hoops joined by curved corner pieces, plus back tray, rear wall and feet */
  const chassis = new THREE.Group();
  const hoop = rounded(L, H, RC); hoop.holes.push(rounded(L - 0.2, H - 0.2, RC - 0.08, THREE.Path));
  const hoopGeo = slab(hoop, 0.1, 0.022);
  const corner = new THREE.Shape(); corner.absarc(0, 0, RC, 0, Math.PI / 2); corner.lineTo(0, RC - 0.07); corner.absarc(0, 0, RC - 0.07, Math.PI / 2, 0, true);
  const cornerGeo = new THREE.ExtrudeGeometry(corner, { depth: D - 0.16, bevelEnabled: false, curveSegments: 20 });
  const corners = [0, 1, 2, 3].map((i) => {
    const q = (i * Math.PI) / 2, sx = i === 0 || i === 3 ? 1 : -1, sy = i < 2 ? 1 : -1;
    return [cornerGeo.clone().rotateZ(q), sx * (L / 2 - RC), sy * (H / 2 - RC), -D / 2 + 0.08];
  });
  chassis.add(new THREE.Mesh(fuse([[hoopGeo, 0, 0, D / 2 - 0.1], [hoopGeo, 0, 0, -D / 2], ...corners]), frameMat));
  const pull = mesh(new THREE.ShapeGeometry(rounded(L - 0.16, H - 0.16, RC - 0.06)), matte("#0b0b0b", 0.7, { side: THREE.DoubleSide }), 0, 0, -D / 2 + 0.05);
  // Rear wall with an opening for the exhaust fan, and the solid floor
  const rw = new THREE.Shape(); rw.moveTo(-D / 2 + 0.08, -H / 2 + RC); rw.lineTo(D / 2 - 0.08, -H / 2 + RC); rw.lineTo(D / 2 - 0.08, H / 2 - RC); rw.lineTo(-D / 2 + 0.08, H / 2 - RC);
  rw.holes.push(circle(-0.02, 0.74, 0.43));
  chassis.add(pull, new THREE.Mesh(fuse([
    [slab(rw, 0.05, 0.008).rotateY(Math.PI / 2), -L / 2, 0, 0],
    [rbox(L - RC * 2, 0.06, D - 0.12, 0.02), 0, -H / 2 + 0.04, 0],
    [rbox(0.03, 0.05, D - 0.2, 0.01), 0.72, 1.18, 0],
  ]), panelMat));
  chassis.add(repeat(cyl(0.15, 0.14, 40, 0.17), black, [[-1.1, -1.8, 0.45], [1.1, -1.8, 0.45], [-1.1, -1.8, -0.45], [1.1, -1.8, -0.45]]));
  chassis.add(repeat(new THREE.TorusGeometry(0.16, 0.014, 8, 48).rotateX(Math.PI / 2), chrome, [[-1.1, -1.76, 0.45], [1.1, -1.76, 0.45], [-1.1, -1.76, -0.45], [1.1, -1.76, -0.45]]));
  // A hairline of light round the inside of the case
  const hair = tube([V(-1.36, 1.42, 0), V(-1.36, -0.8, 0)], 0.008, false, 4);
  chassis.add(mesh(hair, softMat, 0, 0, -D / 2 + 0.1));

  /* front: three fans behind a thin bezel */
  const front = new THREE.Group(), frontY = [0.98, 0, -0.98];
  const fp = rounded(D - 0.17, H - RC * 2 + 0.02, 0.04);
  for (const y of frontY) fp.holes.push(circle(0, y, 0.465));
  front.add(new THREE.Mesh(slab(fp, 0.05, 0.012, 64), plateMat));
  for (const y of frontY) { const f = fan(0.45); f.position.set(0, y, 0.0); front.add(f); }
  front.rotation.y = Math.PI / 2;
  front.position.set(L / 2 - 0.05, 0, 0);

  /* top: radiator, two exhaust fans, ports and the power button */
  const top = new THREE.Group(), topX = [-0.72, 0.24];
  const tp = rounded(L - RC * 2 + 0.02, D - 0.17, 0.04);
  for (const x of topX) tp.holes.push(circle(x, 0, 0.465));
  top.add(new THREE.Mesh(slab(tp, 0.05, 0.012, 64), plateMat));
  for (const x of topX) { const f = fan(0.45); f.position.set(x, 0, 0); top.add(f); }
  // Radiator lies under the fans (local -z is down)
  top.add(mesh(fuse([[rbox(2.1, 0.08, 0.2, 0.02), -0.24, 0.5, -0.3], [rbox(2.1, 0.08, 0.2, 0.02), -0.24, -0.5, -0.3], [rbox(0.12, 1.08, 0.22, 0.04), 0.82, 0, -0.3], [rbox(0.12, 1.08, 0.22, 0.04), -1.28, 0, -0.3]]), sinkMat));
  top.add(repeat(new THREE.BoxGeometry(0.012, 0.92, 0.16), finMat, Array.from({ length: 80 }, (_, i) => [-1.2 + i * 0.0247, 0, -0.3])));
  top.add(mesh(cyl(0.075, 0.05, 40).rotateX(Math.PI / 2), chrome, 0.98, -0.32, 0.05), mesh(new THREE.TorusGeometry(0.1, 0.01, 8, 48), ringMat, 0.98, -0.32, 0.052));
  top.add(repeat(rbox(0.07, 0.17, 0.02, 0.01), black, [[0.98, -0.02, 0.045], [0.98, 0.2, 0.045]]), repeat(rbox(0.045, 0.12, 0.02, 0.01), chrome, [[0.98, -0.02, 0.048], [0.98, 0.2, 0.048]]), mesh(rbox(0.04, 0.1, 0.02, 0.015), chrome, 0.98, 0.4, 0.045));
  top.rotation.x = -Math.PI / 2;
  top.position.set(0, H / 2 - 0.05, 0);

  /* rear exhaust, seen from inside */
  const rear = fan(0.42);
  rear.rotation.y = Math.PI / 2;
  rear.position.set(-L / 2 + 0.2, 0.74, 0.02);

  /* power supply shroud */
  const shroud = new THREE.Group(), SY = -1.36;
  shroud.add(mesh(rbox(L - 0.24, 0.62, D - 0.28, 0.04), panelMat, 0, SY, -0.02));
  shroud.add(repeat(rbox(0.3, 0.018, 0.02, 0.008, 2), sinkMat, Array.from({ length: 24 }, (_, i) => [-1.1 + (i >> 3) * 0.36, SY - 0.17 + (i % 8) * 0.05, D / 2 - 0.155])));
  shroud.add(mesh(rbox(L - 0.3, 0.014, 0.016, 0.006, 2), barMat, 0, SY + 0.3, D / 2 - 0.17));
  const tagTex = label("plodroid", { size: 76 });
  shroud.add(mesh(new THREE.PlaneGeometry(0.9, 0.225), new THREE.MeshBasicMaterial({ map: tagTex, transparent: true, opacity: 0.85 }), 0.72, SY, D / 2 - 0.155));

  /* motherboard */
  const board = new THREE.Group(), BW = 1.86, BH = 2.2;
  board.position.set(-0.4, 0.1, -D / 2 + 0.16);
  const F = 0.03;   // front face of the board
  board.add(mesh(rbox(BW, BH, 0.05, 0.02), boardMat));
  const CX = -0.12, CY = 0.42;
  const fins = [];
  for (let i = 0; i < 13; i++) fins.push([rbox(0.2, 0.03, 0.2, 0.008, 1), -0.62, CY - 0.36 + i * 0.06, F + 0.12]);
  for (let i = 0; i < 12; i++) fins.push([rbox(0.03, 0.17, 0.2, 0.008, 1), CX - 0.33 + i * 0.06, 0.97, F + 0.12]);
  board.add(new THREE.Mesh(fuse(fins), finMat));
  board.add(new THREE.Mesh(fuse([
    [rbox(0.24, 0.86, 0.07, 0.02), -0.62, CY, F + 0.03], [rbox(0.78, 0.2, 0.07, 0.02), CX, 0.97, F + 0.03],
    [rbox(0.16, 1.16, 0.34, 0.03), -0.84, 0.44, F + 0.16],                              // cover over the rear ports
    [rbox(0.62, 0.62, 0.03, 0.02), CX, CY, F + 0.02],                                  // socket plate
    [rbox(1.2, 0.17, 0.05, 0.02), 0, -0.16, F + 0.03], [rbox(0.5, 0.42, 0.06, 0.04), 0.56, -0.72, F + 0.03],
  ]), sinkMat));
  board.add(mesh(rbox(0.012, 1.0, 0.012, 0.005, 1), barMat, -0.755, 0.44, F + 0.335));
  // Small parts: chokes, chips, capacitors
  board.add(repeat(rbox(0.07, 0.07, 0.06, 0.012, 2), steel, [...Array.from({ length: 11 }, (_, i) => [-0.45, CY - 0.38 + i * 0.076, F + 0.03]), ...Array.from({ length: 8 }, (_, i) => [CX - 0.27 + i * 0.078, 0.81, F + 0.03])]));
  board.add(repeat(cyl(0.026, 0.08, 14).rotateX(Math.PI / 2), metal("#8a8a8a", 0.5), Array.from({ length: 22 }, (_, i) => [i < 11 ? -0.4 + i * 0.075 : 0.84, i < 11 ? 0.02 : -0.5 + (i - 11) * 0.075, F + 0.04])));
  board.add(repeat(rbox(0.1, 0.075, 0.03, 0.008, 1), black, Array.from({ length: 15 }, (_, i) => [-0.62 + (i % 5) * 0.2, -0.42 - Math.floor(i / 5) * 0.24, F + 0.01])));
  // Copper lines on the board
  const lines = [], seg = (...p) => { for (let i = 0; i + 5 < p.length; i += 3) lines.push(...p.slice(i, i + 6)); };
  for (let i = 0; i < 16; i++) seg(CX + 0.32, CY - 0.24 + i * 0.032, F, CX + 0.38, CY - 0.27 + i * 0.036, F, 0.72, CY - 0.27 + i * 0.036, F);
  for (let i = 0; i < 18; i++) seg(CX - 0.26 + i * 0.03, CY - 0.32, F, CX - 0.3 + i * 0.036, -0.02, F, -0.55 + i * 0.066, -0.3, F, -0.55 + i * 0.066, -1.02, F);
  const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(lines, 3));
  board.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: "#6e6e6e" })));

  /* memory: four sticks, light along the outer edge */
  const ram = new THREE.Group(), ramAt = [0, 1, 2, 3].map((i) => [i * 0.125, 0, 0]);
  ram.position.set(board.position.x + 0.36, board.position.y + CY, board.position.z + F);
  ram.add(repeat(rbox(0.022, 1.02, 0.05, 0.006, 1), black, ramAt.map(([x]) => [x, 0, 0.025])));
  ram.add(repeat(rbox(0.062, 0.94, 0.3, 0.014, 2), sinkMat, ramAt.map(([x]) => [x, 0, 0.17])));
  ram.add(repeat(rbox(0.03, 0.9, 0.04, 0.012, 3), barMat, ramAt.map(([x]) => [x, 0, 0.33])));

  /* cpu cooler: pump head, screen, two hoses to the radiator */
  const pump = new THREE.Group();
  pump.position.set(board.position.x + CX, board.position.y + CY, board.position.z + F);
  pump.add(mesh(cyl(0.31, 0.22, 72).rotateX(Math.PI / 2), black, 0, 0, 0.13), mesh(cyl(0.325, 0.05, 72).rotateX(Math.PI / 2), chrome, 0, 0, 0.1));
  pump.add(mesh(new THREE.TorusGeometry(0.285, 0.018, 12, 80), ringMat, 0, 0, 0.245));
  pump.add(mesh(new THREE.TorusGeometry(0.235, 0.005, 8, 72), softMat, 0, 0, 0.244));
  pump.add(mesh(new THREE.PlaneGeometry(0.4, 0.2), new THREE.MeshBasicMaterial({ map: label("36°", { w: 256, size: 92 }), transparent: true }), 0.01, 0, 0.246));
  const needle = mesh(new THREE.TorusGeometry(0.21, 0.012, 8, 40, 1.5), barMat, 0, 0, 0.247);
  pump.add(needle);
  // Hose ends: up and over to the radiator tank on the front side
  const hoses = [0, 1].map((i) => [tube([V(0.27, 0.1 - i * 0.16, 0.13), V(0.42, 0.12 - i * 0.17, 0.3), V(0.66 + i * 0.13, 0.34 - i * 0.05, 0.52), V(0.98 + i * 0.13, 0.62, 0.56), V(1.18 + i * 0.12, 0.82, 0.5), V(1.24 + i * 0.12, 1.02, 0.42 - i * 0.02)], 0.05, false, 60)]);
  pump.add(mesh(fuse(hoses), hoseMat));
  pump.add(repeat(cyl(0.064, 0.07, 24).rotateZ(Math.PI / 2 - 0.2), chrome, [[0.32, 0.105, 0.17], [0.32, -0.055, 0.17]]), repeat(cyl(0.064, 0.08, 24), chrome, [[1.24, 0.98, 0.43], [1.36, 0.98, 0.41]]));

  /* graphics card, mounted upright so its fans face the glass */
  const card = new THREE.Group(), GW = 2.42, GH = 0.94, gx = [-0.78, 0, 0.78];
  card.position.set(-0.12, -0.55, 0.12);
  const gs = new THREE.Shape(), a = GW / 2, b = GH / 2, c = 0.12;
  gs.moveTo(-a + c, -b); gs.lineTo(a - c, -b); gs.lineTo(a, -b + c); gs.lineTo(a, b - c); gs.lineTo(a - c, b); gs.lineTo(-a + c, b); gs.lineTo(-a, b - c); gs.lineTo(-a, -b + c); gs.closePath();
  for (const x of gx) gs.holes.push(circle(x, 0, 0.375));
  card.add(mesh(slab(gs, 0.13, 0.025, 48), metal("#3a3a3a", 0.28), 0, 0, 0.13));
  card.add(repeat(new THREE.BoxGeometry(0.012, GH - 0.1, 0.2), finMat, Array.from({ length: 76 }, (_, i) => [-a + 0.08 + i * ((GW - 0.16) / 75), 0, 0.02])));
  card.add(mesh(rbox(GW, GH, 0.04, 0.015), sinkMat, 0, 0, -0.1), mesh(rbox(0.03, GH + 0.16, 0.36, 0.01), steel, -a - 0.03, 0.02, 0.06));
  for (const x of gx) { const f = fan(0.355, { framed: false, mat: darkRotor }); f.position.set(x, 0, 0.245); card.add(f); }
  card.add(repeat(rbox(0.18, 0.02, 0.02, 0.008, 2), barMat, [[-0.39, 0.4, 0.262], [0.39, 0.4, 0.262], [-0.39, -0.4, 0.262], [0.39, -0.4, 0.262]]));

  /* sleeved cables: main power beside the board, and two runs to the card */
  const cables = new THREE.Group(), runs = [];
  for (let i = 0; i < 9; i++) {
    const y = 0.02 + i * 0.05, s = i * 0.026;
    runs.push([tube([V(0.5, y, -0.5), V(0.6, y, -0.42), V(0.78 + s * 0.4, y - 0.05, -0.36 + s * 0.3), V(0.86 + s, y - 0.34, -0.42), V(0.86 + s, -0.6, -0.46), V(0.86 + s, -1.1, -0.46)], 0.019, false, 36)]);
  }
  for (let i = 0; i < 6; i++) {
    const x = 0.5 + i * 0.045;
    runs.push([tube([V(x, -0.1, 0.12), V(x + 0.02, 0.04, 0.1), V(x + 0.14, 0.12 + i * 0.012, -0.06), V(x + 0.3, -0.05, -0.2), V(x + 0.34, -0.5, -0.26), V(x + 0.34, -1.1, -0.26)], 0.017, false, 36)]);
  }
  cables.add(new THREE.Mesh(fuse(runs), cableMat));
  cables.add(repeat(rbox(0.36, 0.02, 0.05, 0.008, 1), black, [[0.98, -0.35, -0.44], [0.98, -0.75, -0.46]]));

  /* glass: black with additive blending, so only its reflections are drawn */
  const glass = new THREE.Group();
  const pane = new THREE.MeshPhysicalMaterial({ color: "#000000", roughness: 0.03, metalness: 0, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, envMapIntensity: 0.12, specularIntensity: 0.6 });
  const paneShape = rounded(L - 0.06, H - 0.06, RC - 0.03);
  glass.add(mesh(new THREE.ShapeGeometry(paneShape, 24), pane, 0, 0, 0.03));
  // Black border printed on the glass, and a bright cut edge
  const rim = rounded(L - 0.06, H - 0.06, RC - 0.03); rim.holes.push(rounded(L - 0.24, H - 0.24, RC - 0.1, THREE.Path));
  glass.add(mesh(new THREE.ShapeGeometry(rim, 24), black, 0, 0, 0.026));
  const edge = rounded(L - 0.05, H - 0.05, RC - 0.025); edge.holes.push(rounded(L - 0.1, H - 0.1, RC - 0.05, THREE.Path));
  glass.add(new THREE.Mesh(slab(edge, 0.035, 0.006), metal("#b0b0b0", 0.35)));
  const sheen = (() => {
    const cv = document.createElement("canvas"); cv.width = cv.height = 256;
    const g = cv.getContext("2d"), gr = g.createLinearGradient(0, 40, 256, 216);
    for (const [at, v] of [[0, 0], [0.24, 0.0], [0.25, 0.5], [0.4, 0.16], [0.41, 0], [0.46, 0], [0.465, 0.24], [0.53, 0.1], [0.535, 0], [1, 0]]) gr.addColorStop(at, `rgba(255,255,255,${v})`);
    g.fillStyle = "#000"; g.fillRect(0, 0, 256, 256); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(cv);
  })();
  const sheenMat = new THREE.MeshBasicMaterial({ map: sheen, color: "#1c1c1c", blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
  glass.add(mesh(new THREE.PlaneGeometry(L - 0.3, H - 0.3), sheenMat, 0, 0, 0.032));
  glass.position.z = D / 2 + 0.005;

  tower.add(chassis, front, top, rear, shroud, board, ram, pump, card, cables, glass);

  const parts = [
    flight(chassis, V(0, -1.2, 0), 0, 0.8, V(0, -0.9, 0)),
    flight(shroud, V(0, -1.4, 1.2), 0.2, 0.7),
    flight(board, V(-0.6, 0.3, 3.2), 0.35, 0.8, V(0, 0.5, 0)),
    flight(rear, V(-1.8, 0.2, 0), 0.5, 0.7, V(0, 0, 1.5)),
    flight(ram, V(0.3, 0.8, 2.6), 0.75, 0.7),
    flight(pump, V(-0.3, 0.3, 3), 0.9, 0.8, V(0, 0, -1.2)),
    flight(top, V(0, 1.7, 0), 0.85, 0.8),
    flight(front, V(2, 0, 0), 1, 0.8),
    flight(cables, V(0.4, -1, 1), 1.05, 0.7),
    flight(card, V(-1.4, -0.2, 2.8), 1.2, 0.8, V(0.3, 0.6, 0)),
    flight(glass, V(0.8, 0, 2.6), 1.65, 0.8, V(0, 0.35, 0)),
  ];
  const DONE = 2.45;
  let clock = 0, built = false, spin = 9, pulse = 0, yaw = 0, tilt = 0;
  return {
    group, size: 4.35,
    action() { spin = 46; pulse = 1; },
    update(t, dt, p, ctx) {
      clock = Math.min(clock + dt, DONE);
      if (!built) {
        for (const q of parts) fly(q, clamp((clock - q.start) / q.length));
        built = clock >= DONE;
      }
      const on = 0.45 * ease(clamp(clock / 0.7)) + 0.55 * ease(clamp((clock - 1.5) / 0.9));   // standby glow, full power as the glass closes
      spin = damp(spin, 9, 0.8, dt);
      pulse = damp(pulse, 0, 1.1, dt);
      for (const r of rotors) r.rotation.z -= spin * (0.25 + on * 0.75) * dt;
      const beat = (0.12 + on * 0.88) * (1 + pulse * (0.35 + 0.35 * Math.sin(t * 16)));
      for (const [m, power] of lights) m.color.setScalar(power * beat);
      rotorMat.emissiveIntensity = 0.05 * beat;
      needle.rotation.z = t * 0.8;
      const idle = !ctx || ctx.pointerIdle;
      yaw = damp(yaw, idle ? 0 : clamp(ctx.px, -1, 1) * 0.24, 3, dt);
      tilt = damp(tilt, idle ? 0 : clamp(ctx.py, -1, 1) * -0.1, 3, dt);
      group.rotation.set(0.24 + tilt + Math.sin(t * 0.5) * 0.015, -0.62 + yaw + Math.sin(t * 0.32) * 0.09 - p * 0.24, 0);
      group.position.y += Math.sin(t * 0.8) * 0.03;
    },
  };
}

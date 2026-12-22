// The new design: one long dark space and one camera move through it.
// Scrolling moves the camera from z = 27 down to z = -351. A single line of light runs the whole way.
import * as THREE from "three";
import { createEngine } from "../stage/engine.js";
import * as models from "../stage/models.js";
import { clamp, damp, span, metal, matte, glow, chrome, mesh, rbox } from "../stage/kit.js";
import { glyphs } from "./letters.js";

const FLOOR = -6.2;
const v = (x, y, z) => new THREE.Vector3(x, y, z);

/* ------------------------------------------------ the name, as a wall */
const S = 7 / 1350;                       // font units to world units
const wide = innerWidth / innerHeight > 1;
const rows = wide ? ["PLODROID"] : ["PLOD", "ROID"];
const HOLE = v(0, 0, 0);                  // the O the camera flies through
function wall() {
  const group = new THREE.Group();
  const face = matte("#ffffff", 0.5, { emissive: "#ffffff", emissiveIntensity: 0.5 }), side = metal("#b0b0b0", 0.14);
  const cache = {};
  const shape = (c) => {
    if (cache[c]) return cache[c];
    const paths = glyphs[c].c.map((points, i) => {
      const p = i ? new THREE.Path() : new THREE.Shape();
      points.forEach((q, k) => {
        const n = q.map((a) => a * S);
        if (!k) p.moveTo(n[0], n[1]); else if (n.length === 2) p.lineTo(n[0], n[1]); else p.quadraticCurveTo(...n);
      });
      return p;
    });
    const [first, ...others] = paths, out = [first];
    // A second outline is a hole if it sits inside the first, otherwise its own piece (the leg of the R)
    const box = (p) => new THREE.Box2().setFromPoints(p.getPoints(4));
    for (const p of others) if (box(first).containsBox(box(p))) first.holes.push(p); else out.push(new THREE.Shape(p.getPoints(12)));
    return (cache[c] = new THREE.ExtrudeGeometry(out, { depth: 1.7, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.07, bevelSegments: 3, curveSegments: 14 }));
  };
  rows.forEach((row, r) => {
    const total = [...row].reduce((a, c) => a + glyphs[c].w * S, 0);
    let x = -total / 2;
    const y = rows.length === 1 ? -3.1 : r ? -4.3 : 3.5;
    [...row].forEach((c, i) => {
      group.add(mesh(shape(c), [face, side], x, y, -1.7));
      if (c === "O" && (rows.length === 1 ? i === 5 : r === 0)) HOLE.set(x + 444.5 * S, y + 3.5, 0);
      x += glyphs[c].w * S;
    });
  });
  return { group, at: 0, back: 5, ahead: 70, update(t, dt, p) { face.emissiveIntensity = 0.5 - span(p, 0.05, 0.55) * 0.42; } };
}
const wallObject = wall();               // built first: the camera path needs to know where the O is

/* ------------------------------------------------ camera: [t, position, look at, side, up]
   t is the section number plus how far through it you are. side / up slide the subject across
   the screen (-1..1) so there is room for words; phones only use up. */
const o = HOLE, far = wide ? 31 : 31;
const SHOTS = [
  [0, [0, 0.4, far], [0, 0, 0], 0, wide ? 0.1 : 0.2],
  [0.5, [o.x * 0.75, o.y * 0.6, 14], [o.x, o.y, 0], 0, 0],
  [0.8, [o.x, o.y, 3.2], [o.x, o.y, -10], 0, 0],
  [0.96, [o.x, o.y, -3], [o.x * 0.4, -1, -30], 0, 0],
  [1.32, [-1, 2.6, -14.5], [0, -1.2, -30], 0.4, 0.3],
  [1.72, [3.4, 1.2, -15.5], [0, -1, -30], 0.4, 0.3],
  [2.0, [-4, 2.6, -36], [1.5, 0, -57], 0.1, 0.1],
  [2.2, [-1, 0.8, -43.5], [2.4, -0.2, -57], -0.36, 0.3],
  [2.36, [-1.6, 0.6, -45], [2.4, -0.2, -57], -0.36, 0.3],
  [2.56, [-4.6, 1.8, -60], [0, 0, -78], -0.2, 0.3],
  [2.72, [-2, 1.4, -64.5], [0, 0, -78], -0.36, 0.3],
  [2.88, [0, 1.8, -65.5], [0, 0, -78], -0.36, 0.3],
  [3.02, [2, 5.4, -79], [0, 0, -98], 0, 0],
  [3.14, [0, 0.8, -88], [0, 0, -104], 0, 0],
  [3.4, [0.9, 0.2, -108], [0, 0, -124], 0, 0],
  [3.65, [-0.9, 0.2, -129], [0, 0, -145], 0, 0],
  [3.92, [0, 0.4, -152], [0, 0, -180], 0, 0],
  [4.28, [-2, 1.4, -157], [0, 0, -180], 0, 0.08],
  [4.68, [2, 0.8, -158.5], [0, 0, -180], 0, 0.08],
  [4.86, [1.6, 0.9, -175], [1.2, 0.6, -192], 0, 0],
  [5.0, [0, 0.2, -186], [0, 1, -208], 0, 0.1],
  [5.28, [-2.4, 0.2, -188.5], [0, 1, -208], 0, 0.14],
  [5.72, [2.4, 1.2, -190], [0, 1, -208], 0, 0.14],
  [5.98, [1, -3, -207], [0, 0, -232], 0, 0],
  [6.28, [-1, 0.2, -219.5], [0, -0.2, -236], -0.38, 0.26],
  [6.7, [1.4, -0.4, -220.5], [0, -0.2, -236], -0.38, 0.26],
  [6.96, [6.4, 0.6, -238], [0, 0, -262], 0, 0],
  [7.3, [0.5, 1.2, -246.5], [0, 0, -264], 0.48, 0.3],
  [7.74, [-0.5, 1.4, -248], [0, 0.4, -264], 0.48, 0.3],
  [7.9, [0, 0.9, -256], [0, 0.4, -264], 0, 0],
  [8.0, [0, 0.4, -262.5], [0, 0, -286], 0, 0],
  ...[0, 1, 2, 3].flatMap((i) => { const s = i % 2 ? 1 : -1, z = -286 - i * 18; return [
    [8.08 + i * 0.21, [s * 2.2, 0.5, z + 16.4], [0, 0.6, z], 0, 0.07],
    [8.21 + i * 0.21, [s * 0.8, 0.5, z + 14.6], [0, 0.6, z], 0, 0.07],
  ]; }),
  [9, [0, 0.4, -349.8], [0, -0.3, -366], 0.46, 0.4],
];
const flat = SHOTS.map(([, p, l, sx, sy]) => [...p, ...l, sx, sy]);
/* Smooth curve through every shot, without overshooting between two equal values */
const slope = flat.map((row, i) => row.map((y, c) => {
  if (!i || i === flat.length - 1) return 0;
  const a = (y - flat[i - 1][c]) / (SHOTS[i][0] - SHOTS[i - 1][0]), b = (flat[i + 1][c] - y) / (SHOTS[i + 1][0] - SHOTS[i][0]);
  return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
}));
export function shotAt(t, out = []) {
  let i = 0;
  while (i < SHOTS.length - 2 && t > SHOTS[i + 1][0]) i++;
  const h = SHOTS[i + 1][0] - SHOTS[i][0], k = clamp((t - SHOTS[i][0]) / h), k2 = k * k, k3 = k2 * k;
  for (let c = 0; c < 8; c++) out[c] = (2 * k3 - 3 * k2 + 1) * flat[i][c] + (k3 - 2 * k2 + k) * h * slope[i][c] + (3 * k2 - 2 * k3) * flat[i + 1][c] + (k3 - k2) * h * slope[i + 1][c];
  return out;
}

/* ------------------------------------------------ the line of light */
const low = rows.length === 1 ? -4 : -5.2;
const curve = new THREE.CatmullRomCurve3([
  v(-46, low, 1.2), v(-20, low, 1.2), v(0, low, 1.2), v(17, low, 1.2), v(21, low + 0.6, -3), v(14, -4.6, -9), v(3, -4.7, -18),
  v(-1, -4.6, -30), v(-6, -4.4, -44), v(2, -4.8, -57), v(6, -4.2, -68), v(0, -4.4, -78), v(-3, -4.4, -92), v(3, -4.4, -108), v(-3, -4.4, -126),
  v(3, -4.4, -144), v(0, -4.6, -160), v(0, -4.4, -180), v(4, -4.4, -194), v(0, -4.6, -208), v(-4, -4.6, -222), v(0, -4.9, -236), v(4, -4.6, -250),
  v(0, -4.4, -264), v(-5, -4.4, -280), v(5, -4.4, -298), v(-5, -4.4, -316), v(5, -4.4, -334), v(3, -4.8, -350), v(0, -5.4, -362), v(0, -5, -366),
], false, "centripetal");
const SEG = 900, track = curve.getSpacedPoints(SEG);
const startU = track.findIndex((p) => p.z < -14) / SEG;
const uAt = (z) => { let a = Math.floor(startU * SEG), b = SEG; while (b - a > 1) { const m = (a + b) >> 1; if (track[m].z > z) a = m; else b = m; } return b / SEG; };

function wire(shared) {
  const mat = new THREE.ShaderMaterial({
    uniforms: shared,
    vertexShader: "varying float u; varying float d; void main(){ u=uv.x; vec4 m=modelViewMatrix*vec4(position,1.); d=-m.z; gl_Position=projectionMatrix*m; }",
    // Bright up to the head, a faint promise after it, with sparks travelling along
    fragmentShader: `varying float u; varying float d; uniform float head,time;
      void main(){ float on=1.-smoothstep(head-.0015,head,u); float spark=pow(fract(u*46.-time*.35),36.)*3.5;
      float tip=exp(-pow((u-head)*700.,2.))*5.; float far=1.-smoothstep(30.,62.,d);
      gl_FragColor=vec4(vec3((.06+on*(1.75+spark)+tip)*far),1.); }`,
  });
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, SEG, 0.055, 6), mat);
  m.frustumCulled = false;
  const group = new THREE.Group(); group.add(m);
  return { group };
}

/* Wet black floor: only visible where the line lights it */
function floor(shared) {
  const N = 512, xs = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) { const u = uAt(-14 - (i / (N - 1)) * 352), p = track[Math.min(SEG, Math.round(u * SEG))]; xs.set([p.x, u, 0, 1], i * 4); }
  const map = new THREE.DataTexture(xs, N, 1, THREE.RGBAFormat, THREE.FloatType); map.needsUpdate = true;
  const g = new THREE.PlaneGeometry(120, 430).rotateX(-Math.PI / 2).translate(0, FLOOR, -180);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { ...shared, line: { value: map } },
    vertexShader: "varying vec3 w; varying float d; void main(){ w=position; vec4 m=modelViewMatrix*vec4(position,1.); d=-m.z; gl_Position=projectionMatrix*m; }",
    fragmentShader: `varying vec3 w; varying float d; uniform sampler2D line; uniform float head;
      void main(){ float k=clamp((-14.-w.z)/352.,0.,1.); float i=k*511.; vec4 a=texelFetch(line,ivec2(int(i),0),0),b=texelFetch(line,ivec2(min(int(i)+1,511),0),0);
      vec2 l=mix(a.xy,b.xy,fract(i)); float on=1.-smoothstep(head-.01,head+.004,l.y);
      float dx=w.x-l.x; float past=smoothstep(-8.,-16.,w.z);
      float pool=(.34/(1.+dx*dx*.32)+.9*exp(-dx*dx*9.))*on*past;
      float front=(.3/(1.+pow(w.z-1.2,2.)*.12))*(1.-past)*smoothstep(0.,.06,head);
      vec2 q=abs(fract(w.xz/2.)-.5); float dotty=1.-smoothstep(.035,.06,length(q));
      float light=(pool+front); float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;
      float c=light*.34+dotty*(.05+light*1.5); c*=1.-smoothstep(16.,48.,d); gl_FragColor=vec4(vec3(c*(1.+n*.14)),1.); }`,
  }));
  m.frustumCulled = false;
  const group = new THREE.Group(); group.add(m);
  return { group };
}

/* Specks in the air, so you feel the speed */
function dust() {
  const n = 1100, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) p.set([(Math.random() - 0.5) * 46, FLOOR + 0.5 + Math.random() * 17, 20 - Math.random() * 390], i * 3);
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: "#8a8a8a", size: 0.055 }));
  pts.frustumCulled = false;
  const group = new THREE.Group(); group.add(pts);
  return { group };
}

/* ------------------------------------------------ pictures standing in space */
const picture = (src, mat) => new Promise((done) => new THREE.TextureLoader().load(src, (t) => {
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; mat.map = t; done();
}, undefined, () => done()));
const flatMat = (extra) => new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, map: new THREE.Texture(), ...extra });

function caption(title, text) {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "#fff"; g.textBaseline = "alphabetic";
  // Setting the font resets the width, so the width goes second
  g.font = "900 150px Anybody, sans-serif"; if ("fontStretch" in g) g.fontStretch = "extra-condensed";
  g.fillText(title.toUpperCase(), 4, 124);
  g.fillStyle = "#c4c4c4"; g.font = "500 50px Onest, sans-serif"; if ("fontStretch" in g) g.fontStretch = "normal";
  g.fillText(text, 6, 206);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function gear(items) {
  const group = new THREE.Group(), all = [], waits = [];
  const pool = document.createElement("canvas"); pool.width = pool.height = 128;
  const g = pool.getContext("2d"), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "#fff"); r.addColorStop(1, "#000"); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  const halo = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(pool), color: "#4a4a4a", blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
  items.forEach(({ src, w, h, title, text }, i) => {
    const s = i % 2 ? 1 : -1, k = Math.min(5.4 / w, 4.4 / h) * (wide ? 1 : 0.62), W = w * k, H = h * k;
    const one = new THREE.Group(), mat = flatMat({ alphaTest: 0.02 });
    waits.push(picture(src, mat));
    const p = mesh(new THREE.PlaneGeometry(W, H), mat);
    const back = mesh(new THREE.PlaneGeometry(W * 1.9, H * 1.9), halo, 0, 0, -0.6);
    back.renderOrder = -1;
    const cw = wide ? 4.4 : 3;
    one.add(back, p, mesh(new THREE.PlaneGeometry(cw, cw / 4), new THREE.MeshBasicMaterial({ map: caption(title, text), transparent: true, depthWrite: false }), cw / 2 - W / 2, -H / 2 - cw / 5, 0.1));
    one.position.set(s * (wide ? 4.3 : 1.9), 0.5 + (i % 3) * 0.35, -100 - i * 7);
    one.rotation.y = -s * 0.32;
    group.add(one); all.push({ one, p, y: one.position.y, i });
  });
  return { group, wait: Promise.all(waits), at: -124, back: 34, ahead: 72, update(t) { for (const { one, p, y, i } of all) { one.position.y = y + Math.sin(t * 0.7 + i * 1.7) * 0.12; p.rotation.z = Math.sin(t * 0.5 + i) * 0.03; } } };
}
/* Four big screens. The camera goes through each one to reach the next. */
function work(items) {
  const group = new THREE.Group(), waits = [], all = [];
  items.forEach(({ src }, i) => {
    const one = new THREE.Group(), mat = flatMat(), W = wide ? 13.4 : 8.4, H = W / 1.6;
    waits.push(picture(src, mat));
    const edge = glow("#ffffff", 1.5); edge.transparent = true;
    const rim = new THREE.Group(), T = 0.035;
    rim.add(mesh(new THREE.PlaneGeometry(W + T * 2, T), edge, 0, H / 2), mesh(new THREE.PlaneGeometry(W + T * 2, T), edge, 0, -H / 2), mesh(new THREE.PlaneGeometry(T, H), edge, W / 2), mesh(new THREE.PlaneGeometry(T, H), edge, -W / 2));
    one.add(mesh(new THREE.PlaneGeometry(W, H), mat), rim);
    one.position.set(0, 0.6, -286 - i * 18);
    group.add(one); all.push({ one, mat, edge, i });
  });
  return { group, wait: Promise.all(waits), at: -312, back: 34, ahead: 72, update(t, dt, p, ctx, cam) {
    for (const { one, mat, edge, i } of all) {
      const d = cam.position.z - one.position.z;
      const a = span(d, 3, 9.5) * (1 - span(d, 19, 32));
      one.visible = a > 0.004; mat.opacity = edge.opacity = a;
      one.rotation.set(Math.sin(t * 0.5 + i) * 0.015, Math.sin(t * 0.4 + i * 2) * 0.03, 0);
    }
  } };
}

/* ------------------------------------------------ everything in its place: [model, x, y, z, scale, p from t] */
const PLACES = {
  desk: [0, -1.4, -30, 1.95, (t) => clamp((t - 0.9) / 0.65)],
  pc: [2.4, -0.2, -57, 2.05, (t) => clamp(t - 1.9)],
  gpu: [0, 0, -78, 2.05, (t) => clamp((t - 2.5) / 0.52)],
  neural: [0, 0, -180, 2.9, (t) => clamp(t - 4)],
  barbell: [0, 1, -208, 2.3, (t) => clamp((t - 4.95) / 0.9)],
  heavybag: [0, -0.2, -236, 1.75, (t) => clamp(t - 6)],
  briefcase: [0, -0.2, -264, 2.4, (t) => clamp((t - 6.9) * 0.8)],
  phone: [0, -0.3, -366, 2.05, (t) => clamp((t - 8.82) / 0.18)],
};

export function createWorld(canvas, { reduced, items, screens, onOpen, progress, getT }) {
  const shared = { head: { value: 0 }, time: { value: 0 } };
  const shift = { x: 0, y: 0 }, at = [];
  const engine = createEngine(canvas, { reduced, fov: 40, near: 0.1, far: 90, draw, onResize: (size, cam) => {
    // Keep enough width in view on tall screens
    cam.fov = size.w >= size.h * 1.25 ? 40 : Math.min(72, (Math.atan((Math.tan(Math.PI / 9) * 1.25 * size.h) / size.w) * 360) / Math.PI);
  } });
  const { scene, camera, lamp, size, ctx, built } = engine;
  scene.background = new THREE.Color("#000");
  scene.fog = new THREE.Fog("#000", 20, 46);
  engine.bloom.strength = 0.55;

  let intro = 0, mx = 0, my = 0;
  function draw(time, dt) {
    const t = getT(dt);
    shotAt(t, at);
    const idle = ctx.mx === undefined || reduced;
    mx = damp(mx, idle ? 0 : (ctx.mx / size.w - 0.5) * 2, 3, dt);
    my = damp(my, idle ? 0 : (ctx.my / size.h - 0.5) * 2, 3, dt);
    const calm = 1 - span(t, 0.55, 0.75) * (1 - span(t, 0.98, 1.1));   // hold still inside the O
    camera.position.set(at[0] + mx * 0.55 * calm, at[1] - my * 0.35 * calm, at[2]);
    camera.lookAt(at[3], at[4], at[5]);
    camera.updateProjectionMatrix();
    shift.x = size.w > size.h ? at[6] : 0; shift.y = size.w > size.h && at[6] ? 0 : at[7];
    camera.projectionMatrix.elements[8] = -shift.x; camera.projectionMatrix.elements[9] = -shift.y;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    ctx.pointerIdle = idle || time - ctx.lastMove > 4;
    ctx.px = idle ? 0 : mx - shift.x; ctx.py = idle ? 0 : -my - shift.y;

    intro = reduced ? 1 : Math.min(1, intro + dt / 2.4);
    shared.time.value = time;
    shared.head.value = Math.max((1 - (1 - intro) ** 3) * startU * 0.62, t > 0.3 ? span(t, 0.3, 0.8) * startU : 0, t > 0.7 ? uAt(at[2] - 26) : 0);
    if (t > 8.7) shared.head.value = Math.max(shared.head.value, 0.9 + span(t, 8.7, 8.97) * 0.102);

    lamp.intensity = 0;
    for (const n in built) {
      const b = built[n], z = b.at;
      b.holder.visible = b.ready && (z === undefined || (at[2] - z > -(b.back ?? 5) && at[2] - z < (b.ahead ?? 50)));
      if (!b.holder.visible || !b.update) continue;
      if (PLACES[n]) b.group.position.set(0, 0, 0);
      b.update(time, dt, PLACES[n] ? PLACES[n][4](t) : t, ctx, camera);
      if ("open" in b && b.open > 0.5 !== !!b.was) { b.was = b.open > 0.5; onOpen?.(n, b.was); }
    }
  }

  const makers = { wall: () => wallObject, wire: () => wire(shared), floor: () => floor(shared), dust };
  for (const [n, [x, y, z, s]] of Object.entries(PLACES)) makers[n] = () => {
    const b = models[n](), outer = new THREE.Group();
    outer.position.set(x, y, z); outer.scale.setScalar(s); outer.add(b.group);
    // Keep the model's live `open` getter, but hand the engine the placed group
    return Object.defineProperties({ at: z }, { ...Object.getOwnPropertyDescriptors(b), group: { value: b.group } , root: { value: outer } });
  };
  makers.gear = () => gear(items); makers.work = () => work(screens);
  return { ready: engine.load(makers, progress), action(n) { built[n]?.action?.(); engine.kick(); }, kick: engine.kick, restart() { intro = 0; } };
}

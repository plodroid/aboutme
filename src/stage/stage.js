// The first design. Each <div data-model="name"> in the HTML is an empty box; the matching
// 3D object is drawn exactly where that box sits, on one fixed canvas behind the page.
import * as THREE from "three";
import { createEngine } from "./engine.js";
import * as library from "./models.js";
import { clamp } from "./kit.js";

// Background per tone: edge colour, colour of the light pool, how strong the pool is
const TONES = {
  black: ["#000000", "#3a3a3a", 0.5, 7],
  vault: ["#000000", "#8c8c8c", 0.6, 9],
};

export function createStage(canvas, { reduced = false, onOpen, progress, models = library } = {}) {
  const uni = { uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uK: { value: 0.6 }, uS: { value: 3.6 }, uC: { value: new THREE.Vector2(0.5, 0.5) }, uAspect: { value: 1 } };
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: uni, depthTest: false, depthWrite: false,
    vertexShader: "varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,1.,1.); }",
    // The noise hides banding; it scales with the light so black stays fully off
    fragmentShader: `varying vec2 u; uniform vec3 uA,uB; uniform float uK,uS,uAspect; uniform vec2 uC;
      void main(){ vec2 d=(u-uC)*vec2(uAspect,1.); float g=exp(-dot(d,d)*uS)*uK;
      float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;
      vec3 c=mix(uA,uB,g); gl_FragColor=vec4(c+n*.12*c,1.); }`,
  }));
  bg.frustumCulled = false; bg.renderOrder = -1;

  let tone = TONES.black, first = true, empty = 0;
  const engine = createEngine(canvas, {
    reduced, fov: 24, near: 1, far: 60, draw: frame,
    onResize: (size) => { uni.uAspect.value = size.w / size.h; empty = 0; },
  });
  const { scene, camera, lamp, size, ctx, built } = engine;
  scene.add(bg);
  const slots = [...document.querySelectorAll("[data-model]")].map((el) => ({ el, name: el.dataset.model, section: el.closest(".track") || el.closest("section") }));

  const a = new THREE.Color(), b = new THREE.Color();
  const worldH = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;

  function frame(t, dt) {
    const unit = worldH / size.h;
    for (const n in built) built[n].holder.visible = false;
    let best = null, bestArea = 0, shown = false;
    lamp.intensity = 0;
    for (const s of slots) {
      const r = s.el.getBoundingClientRect();
      if (r.bottom < -40 || r.top > size.h + 40 || !r.width) continue;
      const o = built[s.name];
      if (!o?.ready) continue;
      shown = true;
      const area = Math.min(r.bottom, size.h) - Math.max(r.top, 0);
      if (o.holder.visible && area < bestArea) continue;
      const sec = s.section.getBoundingClientRect();
      const run = sec.height - size.h;
      const p = run > size.h * 0.4 ? clamp(-sec.top / run) : clamp((size.h - r.top) / (size.h + r.height));
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const fit = Math.min(r.width / o.size, r.height / (o.wide ? o.size * 0.62 : o.size)) * unit;
      o.holder.visible = true;
      o.holder.position.set((cx - size.w / 2) * unit, (size.h / 2 - cy) * unit, 0);
      o.holder.scale.setScalar(fit);
      ctx.pointerIdle = t - ctx.lastMove > 4 || ctx.mx === undefined;
      ctx.px = ctx.mx === undefined ? 0 : (ctx.mx - cx) / (size.w * 0.45);
      ctx.py = ctx.my === undefined ? 0 : (cy - ctx.my) / (size.h * 0.5);
      o.group.position.set(0, 0, 0);
      o.update(t, dt, p, ctx);
      if ("open" in o && o.open > 0.5 !== !!o.was) { o.was = o.open > 0.5; onOpen?.(s.name, o.was); }
      if (area > bestArea) { bestArea = area; best = [cx / size.w, 1 - cy / size.h]; }
    }
    a.set(tone[0]); b.set(tone[1]);
    const k = first ? 1 : 1 - Math.exp(-6 * dt);
    uni.uA.value.lerp(a, k); uni.uB.value.lerp(b, k);
    // The room light only comes up as the briefcase opens
    const power = tone === TONES.vault ? 0.1 + tone[2] * (built.briefcase?.open ?? 0) : tone[2];
    uni.uK.value += (power - uni.uK.value) * k;
    uni.uS.value += (tone[3] * (size.h > size.w ? 1.8 : 1) - uni.uS.value) * k;
    if (best) { uni.uC.value.x += (best[0] - uni.uC.value.x) * k; uni.uC.value.y += (best[1] - uni.uC.value.y) * k; }
    first = false;
    // Nothing on screen and the light has settled: the last picture is still right, let the GPU rest
    empty = shown ? 0 : empty + 1;
    return empty < 120;
  }

  const names = [...new Set(slots.map((s) => s.name))];
  return {
    ready: engine.load(Object.fromEntries(names.map((n) => [n, models[n]])), progress),
    setTone(name) { tone = TONES[name] || TONES.black; empty = 0; engine.kick(); },
    action(name) { built[name]?.action?.(); engine.kick(); },
  };
}

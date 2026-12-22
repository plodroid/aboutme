import { drift } from "../drift.js";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const { to } = drift({ pull: 4.2 });

/* t: which section you are in, plus how far through it. The whole page runs on this one number. */
const sections = $$("main > section");
let edges = [];
const measure = () => { edges = sections.map((s) => [s.offsetTop, s.offsetHeight]); };
measure(); addEventListener("resize", measure);
const place = () => {
  let i = edges.length - 1;
  while (i && scrollY < edges[i][0] - 1) i--;
  return i + Math.min(1, Math.max(0, (scrollY - edges[i][0]) / edges[i][1]));
};
// Without motion the camera cuts between still shots instead of flying
const STILLS = [0, 1.45, 2.3, 2.75, 3.05, 3.3, 3.45, 3.6, 3.75, 4.45, 5.5, 6.5, 7.55, 8.15, 8.36, 8.57, 8.78, 9];
let t = place(), shown = t;
const cut = (x) => STILLS.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));

/* Clawd walks the line and dresses for wherever you are */
const strip = (file, n, w, h, s) => ({ file, n, w, h, s });
const outfits = [
  [0, strip("hop", 23, 26, 30, 2.3)], [1.05, strip("typing", 12, 30, 16, 1.32)], [2.05, { still: "detective", r: 400 / 362 }], [3.03, { still: "headphones", r: 400 / 359 }],
  [4.05, { still: "reading", r: 400 / 284 }], [5.05, strip("curl", 16, 40, 24, 1.92)], [6.05, strip("boxing", 18, 58, 22, 1.62)], [7.05, strip("boss", 8, 36, 20, 1.12)],
  [8.03, { still: "idea", r: 270 / 400 }], [8.92, strip("wave", 19, 26, 23, 2.09)],
];
const clawd = $("#clawd"), guide = $(".guide"), stops = $$(".guide a"), copies = $$("[data-on]").map((el) => ({ el, on: el.dataset.on.split(" ").map(Number) }));
for (const [, o] of outfits) new Image().src = `images/clawd/${o.still ? o.still + ".webp" : o.file + ".png"}`;
let worn = null, near = -1;
function follow() {
  const x = reduced ? cut(t) : shown;
  guide.style.setProperty("--go", x / 9);
  for (const { el, on } of copies) el.classList.toggle("on", x >= on[0] && x <= on[1]);
  const fit = outfits.findLast(([from]) => x >= from)?.[1] ?? outfits[0][1];
  if (fit !== worn) {
    worn = fit;
    clawd.classList.toggle("still", !!fit.still);
    clawd.style.cssText = fit.still ? `--r:${fit.r};background-image:url(images/clawd/${fit.still}.webp)` : `--n:${fit.n};--w:${fit.w};--h:${fit.h};--t:${fit.s}s;background-image:url(images/clawd/${fit.file}.png)`;
  }
  const n = x > 8.92 ? 9 : Math.min(8, Math.floor(x + 0.02));
  if (n !== near) { near = n; stops.forEach((a, i) => (i === n ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"))); }
  // Through the briefcase and out the other side
  flash.style.opacity = reduced ? 0 : Math.max(0, 1 - Math.abs(x - 7.985) / 0.075) ** 0.7;
}
const flash = $("#flash");
addEventListener("scroll", () => { t = place(); if (!world || reduced) { shown = t; follow(); } }, { passive: true });

/* Tabbing into words that are off screen takes you to them */
document.addEventListener("focusin", (e) => {
  const c = copies.find((c) => c.el.contains(e.target));
  if (!c || c.el.classList.contains("on") || root.classList.contains("no-gl")) return;
  const x = Math.min(9, Math.max(0, (Math.max(c.on[0], 0) + c.on[1]) / 2)), i = Math.min(9, Math.floor(x));
  to(edges[i][0] + (x - i) * edges[i][1]);
});

/* ---------------- loading: the name rises out of the line ---------------- */
const load = $("#load");
const progress = (k) => { load.style.setProperty("--k", k); load.setAttribute("aria-valuenow", Math.round(k * 100)); };
const open = () => { if (!root.classList.contains("loading")) return; root.classList.remove("loading"); world?.restart(); setTimeout(() => load.remove(), 1300); };
const tooLong = setTimeout(open, 15000);   // never hold the page hostage

let world = null;
const words = { gpu: ["Take it apart", "Put it back"], briefcase: ["Open the case", "Close the case"] };
(async () => {
  try {
    await Promise.race([Promise.all([document.fonts.load('900 80px "Anybody"'), document.fonts.load('500 40px "Onest"')]), new Promise((r) => setTimeout(r, 2500))]);
    const { createWorld } = await import("./world.js");
    const made = createWorld($("#stage"), {
      reduced, progress,
      items: $$("#gear-list li").map((li) => { const i = $("img", li); return { src: i.getAttribute("src"), w: i.width || +i.getAttribute("width"), h: i.height || +i.getAttribute("height"), title: $("h3", li).textContent, text: $("p", li).textContent }; }),
      screens: $$(".job img").map((i) => ({ src: i.getAttribute("src") })),
      onOpen: (n, isOpen) => { if (words[n]) $(`[data-act="${n}"]`).textContent = words[n][isOpen ? 1 : 0]; },
      getT: (dt) => {
        if (reduced) return cut(t);
        shown += (t - shown) * (1 - Math.exp(-9 * dt));
        if (Math.abs(t - shown) < 1e-5) shown = t;
        follow();
        return shown;
      },
    });
    await made.ready;
    world = made;
    root.classList.add("gl");
    // The path is laid out for tall or for wide screens
    matchMedia("(min-aspect-ratio: 1/1)").addEventListener("change", () => location.reload());
  } catch (err) {
    console.warn("3D is off:", err);
    root.classList.add("no-gl");
  }
  clearTimeout(tooLong);
  measure(); t = shown = place(); follow();
  setTimeout(open, reduced ? 0 : 450);
})();
follow();

/* ---------------- buttons ---------------- */
const counts = {};
document.addEventListener("click", (e) => {
  const b = e.target.closest(".btn");
  if (!b) return;
  b.classList.remove("hit"); void b.offsetWidth; b.classList.add("hit");
  if (b.dataset.act) world?.action(b.dataset.act);
  const c = b.dataset.count;
  if (c) { counts[c] = (counts[c] || 0) + 1; $(`#${c}`).innerHTML = `<b>${counts[c]}</b> ${counts[c] === 1 ? c.slice(0, -1) : c}`; }
});
const copy = $("#copy");
copy.addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(copy.dataset.email); copy.textContent = "Copied"; }
  catch { copy.textContent = copy.dataset.email; }   // no clipboard access: show it instead
  setTimeout(() => { copy.textContent = "Copy email"; }, 2200);
});

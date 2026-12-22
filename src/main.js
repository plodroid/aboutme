import { drift } from "./drift.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

let stage = null;

/* Buttons that drive the 3D object in their section. The label follows the object, which also opens as you scroll. */
const swap = { gpu: ["Take it apart", "Put it back"], briefcase: ["Open the case", "Close the case"] };
function onOpen(name, open) {
  if (swap[name]) $(`[data-act="${name}"] span`).textContent = swap[name][open ? 1 : 0];
}
$$("[data-act]").forEach((b) => b.addEventListener("click", () => stage?.action(b.dataset.act)));

drift();

/* The name fills with light while the 3D gets ready, then the page appears around it. */
const load = $("#load");
const progress = (k) => { load.style.setProperty("--k", k); load.setAttribute("aria-valuenow", Math.round(k * 100)); };
const open = () => { root.classList.remove("loading"); setTimeout(() => load.remove(), 900); };
const tooLong = setTimeout(open, 12000);   // never hold the page hostage

/* 3D stage. The page is complete without it, so a failure only removes the objects. */
(async () => {
  try {
    await Promise.race([document.fonts.load('800 80px "Anybody"'), new Promise((r) => setTimeout(r, 1500))]);
    const { createStage } = await import("./stage/stage.js");
    stage = createStage($("#stage"), { reduced, onOpen, progress });
    stage.setTone(root.dataset.tone);
    await stage.ready;
    root.classList.add("gl");
  } catch (err) {
    console.warn("3D is off:", err);
    root.classList.add("no-gl");
  }
  clearTimeout(tooLong);
  setTimeout(open, reduced ? 0 : 250);
})();

/* The section in the middle of the screen sets the colours and the current nav link. */
const links = $$(".nav-links a");
const mid = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    root.dataset.tone = e.target.dataset.tone;
    stage?.setTone(e.target.dataset.tone);
    for (const a of links) {
      if (a.hash === `#${e.target.id}`) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    }
  }
}, { rootMargin: "-50% 0px -50% 0px" });
$$("section[data-tone]").forEach((s) => mid.observe(s));

/* Headlines stretch wide the first time you reach them. */
const seen = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); }
}, { threshold: 0.35 });
$$(".flex-type").forEach((el) => seen.observe(el));

/* Every control has its own icon move (see "Button moves" in styles.css). */
const hit = (el) => {
  el.classList.remove("hit");
  void el.offsetWidth;               // restart the animation on a fast second click
  el.classList.add("hit");
  clearTimeout(el._hit);
  el._hit = setTimeout(() => el.classList.remove("hit"), 1100);
};
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-fx]");
  if (el) hit(el);
});

/* Copy email */
const copy = $("#copy");
copy.addEventListener("click", async () => {
  const text = $("span", copy);
  try {
    await navigator.clipboard.writeText(copy.dataset.email);
    text.textContent = "Copied";
  } catch {
    text.textContent = copy.dataset.email;   // no clipboard access: show it instead
  }
  setTimeout(() => { text.textContent = "Copy email"; }, 2200);
});

/* Phone menu closes once you pick something */
const menu = $("#menu");
menu.addEventListener("click", (e) => { if (e.target.closest("a")) menu.hidePopover?.(); });

import { profile as P } from "./data/profile.js";
import { getAsset } from "./data/assets.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") n.className = v;
    else if (k === "text") n.textContent = v;
    else if (v !== null && v !== undefined && v !== false) n.setAttribute(k, v);
  }
  kids.flat().forEach((c) => c != null && n.append(c));
  return n;
};

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(pointer: fine)").matches;
const wide = () => innerWidth > 900;

/* ---------- asset system: placeholder first, real PNG replaces it when it exists ---------- */
function mountAsset(host, id, { eager = false, alt } = {}) {
  const a = getAsset(id);
  if (!a) { console.warn("Unknown asset id:", id); return; }
  const fig = el("div", { class: "asset", style: `aspect-ratio:${a.width}/${a.height}` });
  const ph = el("div", { class: "ph", "aria-hidden": "true" },
    el("b", { text: a.file }), el("span", { text: a.description }), el("small", { text: `${a.width}×${a.height}${a.transparent ? " · transparent" : ""}` }));
  const img = new Image();
  img.width = a.width; img.height = a.height;
  img.alt = alt ?? a.alt;
  img.decoding = "async";
  if (!eager) img.loading = "lazy";
  img.addEventListener("load", () => fig.classList.add("loaded"));
  img.addEventListener("error", () => img.remove());
  img.src = a.src;
  fig.append(ph, img);
  host.replaceChildren(fig);
}
const mountAll = (root = document) => $$("[data-asset]", root).forEach((h) => mountAsset(h, h.dataset.asset, { eager: "eager" in h.dataset }));

/* ---------- render data ---------- */
$("#hero-summary").textContent = P.summary;

$("#about-cards").append(...P.about.map((c) =>
  el("article", { class: "reveal" }, el("h3", { text: c.title }), el("p", { text: c.body }))));

const tray = $("#tray");
P.parts.forEach((p) => {
  const b = el("button", { class: "part", type: "button", "aria-pressed": "false", "data-tag": p.tag, "data-id": p.id },
    el("div", { "data-asset": p.asset }), el("span", { class: "mono", text: p.name }));
  tray.append(b);
});
tray.addEventListener("click", (e) => {
  const b = e.target.closest(".part"); if (!b) return;
  const p = P.parts.find((x) => x.id === b.dataset.id);
  $$(".part", tray).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  $("#spec-tag").textContent = p.tag; $("#spec-name").textContent = p.name; $("#spec-note").textContent = p.note;
});

const aiTools = $("#ai-tools"), aiPanel = $("#ai-panel");
P.aiTools.forEach((t, i) => aiTools.append(el("button", { class: "ai-tool", role: "tab", type: "button", "aria-selected": String(i === 0), "data-id": t.id },
  el("div", { "data-asset": t.asset }), el("span", { class: "n", text: t.name }))));
const showAi = (id) => {
  const t = P.aiTools.find((x) => x.id === id);
  $$(".ai-tool", aiTools).forEach((b) => b.setAttribute("aria-selected", String(b.dataset.id === id)));
  aiPanel.replaceChildren(el("h3", { text: t.name }),
    el("dl", {}, el("div", {}, el("dt", { text: "what it is" }), el("dd", { text: t.what })), el("div", {}, el("dt", { text: "how I approach it" }), el("dd", { text: t.mine }))));
};
aiTools.addEventListener("click", (e) => { const b = e.target.closest(".ai-tool"); if (b) showAi(b.dataset.id); });
aiTools.addEventListener("keydown", (e) => {
  const tabs = $$(".ai-tool", aiTools), i = tabs.indexOf(document.activeElement);
  if (i < 0 || !["ArrowRight", "ArrowLeft"].includes(e.key)) return;
  const n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length]; n.focus(); showAi(n.dataset.id);
});
showAi(P.aiTools[0].id);

// code snippet with light syntax colouring (escaped via textContent)
const pre = $("#code-pre");
P.codeSnippet.forEach((line) => {
  const row = el("span", { class: "l" });
  if (line.trim().startsWith("//")) row.append(el("span", { class: "tc", text: line }));
  else line.split(/('[^']*'|\bconst\b)/).forEach((tok) => row.append(tok.startsWith("'") ? el("span", { class: "ts", text: tok }) : tok === "const" ? el("span", { class: "tk", text: tok }) : document.createTextNode(tok)));
  pre.append(row);
});

// ambition switch
const sw = $("#ambition-switch");
const setAmbition = (on) => {
  sw.setAttribute("aria-checked", String(on));
  const k = on ? "future" : "now";
  $("#ambition-title").textContent = on ? "Where I'm heading" : "Right now";
  $("#ambition-list").replaceChildren(...P.ambition[k].map((t) => el("li", { text: t })));
  $("#ambition-joke").textContent = P.ambition.jokes[k];
};
sw.addEventListener("click", () => setAmbition(sw.getAttribute("aria-checked") !== "true"));
setAmbition(false);

// sticker board
const board = $("#board"), note = $("#fun-note");
P.fun.forEach((f, i) => {
  const s = el("button", { class: `sticker drag${f.favourite ? " fav" : ""}`, type: "button", style: `--c:${f.color};--rot:${[-4, 3, -2, 5, -5, 2, 4, -3][i % 8]}deg`, "data-id": f.id },
    el("div", { "data-asset": f.asset }), el("span", { class: "n", text: f.name }));
  board.append(s);
});
board.addEventListener("click", (e) => {
  const s = e.target.closest(".sticker"); if (!s || s.dataset.moved === "1") return;
  const f = P.fun.find((x) => x.id === s.dataset.id);
  note.replaceChildren(el("h3", { text: f.name }), el("p", { text: f.note }));
  s.classList.remove("wobble"); void s.offsetWidth; s.classList.add("wobble");
});

// projects
const plist = $("#project-list");
P.projects.forEach((p) => {
  const links = [p.github && el("a", { href: p.github, text: "GitHub", rel: "noopener" }), p.live && el("a", { href: p.live, text: "Live site", rel: "noopener" })].filter(Boolean);
  plist.append(el("article", { class: "proj reveal" },
    el("div", { class: "proj-img" }, el("div", { "data-asset": p.asset })),
    el("div", {}, el("p", { style: "margin:0" }, el("span", { class: `badge ${p.status}`, text: p.status }), el("span", { class: "mono muted", text: p.category })),
      el("h3", { text: p.name }), el("p", { text: p.description }),
      p.tech?.length ? el("ul", { class: "tech" }, p.tech.map((t) => el("li", { text: t }))) : null,
      links.length ? el("div", { class: "links" }, links) : null)));
});

// connect
$("#invites").append(...P.invites.map((t) => el("li", { text: t })));
$("#social").append(...P.social.map((s) => s.url
  ? el("li", {}, el("a", { href: s.url, rel: "noopener", text: `${s.label} ${s.handle}` }))
  : el("li", {}, el("span", { text: `${s.label}: coming soon` }))));

mountAll();
$$(".part .asset, .ai-tool .asset, .float .asset, .obj .asset, .sticker .asset").forEach((a) => a.classList.add("small"));

/* ---------- typewriter (static text if reduced motion) ---------- */
{
  const text = P.tagline, out = $("#typed-text");
  if (reduced) out.textContent = text;
  else { let i = 0; const t = setInterval(() => { out.textContent = text.slice(0, ++i); if (i >= text.length) clearInterval(t); }, 38); }
}

/* ---------- scroll: progress, parallax, active dock link (one rAF loop) ---------- */
const bar = $("#progress"), px = $$("[data-depth]");
let ticking = false;
const onScroll = () => {
  if (ticking) return; ticking = true;
  requestAnimationFrame(() => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    if (!reduced && wide()) px.forEach((n) => {
      const r = n.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      n.style.translate = `0 ${Math.max(-60, Math.min(60, (r.top + r.height / 2 - innerHeight / 2) * parseFloat(n.dataset.depth))).toFixed(1)}px`;
    });
    ticking = false;
  });
};
addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll); onScroll();

const links = new Map($$(".dock a").map((a) => [a.getAttribute("href").slice(1), a]));
const spy = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  links.forEach((a, id) => id === e.target.id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  links.get(e.target.id)?.scrollIntoView({ inline: "center", block: "nearest" });
}), { rootMargin: "-45% 0px -50% 0px" });
$$("main > section").forEach((s) => spy.observe(s));

const rv = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); rv.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: .08 });
$$(".reveal").forEach((n) => rv.observe(n));

/* ---------- draggable objects (spring back for [data-drag-home]) ---------- */
function draggable(n) {
  let sx, sy, ox = 0, oy = 0, vx = 0, vy = 0, raf, moved = false;
  const set = () => (n.style.transform = `translate3d(${ox}px,${oy}px,0)`);
  const spring = () => {
    vx += -ox * .12; vy += -oy * .12; vx *= .78; vy *= .78; ox += vx; oy += vy; set();
    if (Math.abs(ox) + Math.abs(oy) + Math.abs(vx) + Math.abs(vy) > .3) raf = requestAnimationFrame(spring); else { ox = oy = 0; set(); }
  };
  n.addEventListener("pointerdown", (e) => {
    n.dataset.moved = "0";
    if (!fine || e.button) return;
    cancelAnimationFrame(raf); n.setPointerCapture(e.pointerId); sx = e.clientX - ox; sy = e.clientY - oy; moved = false; n.classList.add("dragging");
    n.onpointermove = (m) => { ox = m.clientX - sx; oy = m.clientY - sy; if (Math.hypot(ox, oy) > 4) { moved = true; n.dataset.moved = "1"; } set(); };
    n.onpointerup = n.onpointercancel = () => {
      n.onpointermove = n.onpointerup = n.onpointercancel = null; n.classList.remove("dragging");
      if (n.hasAttribute("data-drag-home") && !reduced) raf = requestAnimationFrame(spring);
    };
  });
  // tap / click: small wobble (works for touch + keyboard-triggered buttons)
  n.addEventListener("click", () => { if (moved) { moved = false; return; } if (reduced) return; n.classList.remove("wobble"); void n.offsetWidth; n.classList.add("wobble"); });
}
$$(".drag").forEach(draggable);

/* ---------- hero tilt (desktop only) ---------- */
if (fine && !reduced) $$(".tilt").forEach((n) => {
  n.addEventListener("pointermove", (e) => { const r = n.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; n.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`; });
  n.addEventListener("pointerleave", () => (n.style.transform = ""));
});

/* ---------- magnetic buttons ---------- */
if (fine && !reduced) $$(".magnetic").forEach((n) => {
  n.addEventListener("pointermove", (e) => { const r = n.getBoundingClientRect(); n.style.translate = `${(e.clientX - r.left - r.width / 2) * .18}px ${(e.clientY - r.top - r.height / 2) * .25}px`; });
  n.addEventListener("pointerleave", () => (n.style.translate = ""));
});

/* ---------- minecraft-style cube ---------- */
{
  const c = $("#cube"); let ry = 35, down = false, lx = 0;
  const apply = () => c.style.setProperty("--ry", ry + "deg");
  c.addEventListener("click", () => { if (c.dataset.drag === "1") return; ry += 90; apply(); });
  c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ry += 90; apply(); } });
  if (fine) {
    c.addEventListener("pointerdown", (e) => { down = true; lx = e.clientX; c.dataset.drag = "0"; c.classList.add("nodelay"); c.setPointerCapture(e.pointerId); });
    c.addEventListener("pointermove", (e) => { if (!down) return; const d = e.clientX - lx; if (Math.abs(d) > 3) c.dataset.drag = "1"; ry += d * .8; lx = e.clientX; apply(); });
    const up = () => { down = false; c.classList.remove("nodelay"); };
    c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
  }
}

/* ---------- easter eggs ---------- */
const toast = $("#toast"); let tt;
const say = (m) => { toast.textContent = m; toast.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("show"), 2600); };
const confetti = () => {
  if (reduced) return;
  const cols = ["#ff6b57", "#ff8a2b", "#ffd9bf", "#7bc043", "#ffc93c"];
  for (let i = 0; i < 28; i++) {
    const b = el("i", { class: "bit" }); b.style.cssText = `left:${innerWidth / 2}px;top:${innerHeight / 2}px;background:${cols[i % 5]}`;
    document.body.append(b);
    const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 220;
    b.animate([{ transform: "translate(0,0) rotate(0)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 120}px) rotate(${Math.random() * 540}deg)`, opacity: 0 }], { duration: 1100, easing: "cubic-bezier(.22,1,.36,1)" }).onfinish = () => b.remove();
  }
};
{ // avatar clicked 5 times
  const av = $("#avatar-egg"); let n = 0;
  const hit = () => { n++; if (n === 5) { say("okay okay, you found the avatar. hi."); confetti(); n = 0; } else if (n === 1) say("careful, I overthink things."); };
  av.addEventListener("click", hit); av.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hit(); } });
}
{ // konami
  const code = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"]; let i = 0;
  addEventListener("keydown", (e) => { i = e.key === code[i] ? i + 1 : e.key === code[0] ? 1 : 0; if (i === code.length) { i = 0; say("cheat code accepted. +30 lives, 0 productivity."); confetti(); } });
}
{ // button
  const egg = $("#egg"), msg = $("#egg-msg"); let n = 0;
  const lines = ["I said don't.", "you really are the curious type.", "this is how projects start, by the way.", "fine. you're one of us now."];
  egg.addEventListener("click", () => { msg.textContent = lines[Math.min(n++, lines.length - 1)]; egg.classList.remove("pressed"); void egg.offsetWidth; egg.classList.add("pressed"); if (n === lines.length) confetti(); });
}

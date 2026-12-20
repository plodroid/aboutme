import { profile as P } from "./data/profile.js";
import { getAsset } from "./data/assets.js";
import { svg } from "./data/drawings.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") n.className = v;
    else if (k === "text") n.textContent = v;
    else if (k === "html") n.innerHTML = v;
    else if (v !== null && v !== undefined && v !== false) n.setAttribute(k, v);
  }
  kids.flat().forEach((c) => c != null && n.append(c));
  return n;
};
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(pointer: fine)").matches;
const replay = (n, cls) => { n.classList.remove(cls); void n.offsetWidth; n.classList.add(cls); };
const splitChars = (n, text) => { n.textContent = ""; [...text].forEach((c, i) => n.append(el("span", { class: "ch-l", style: `--i:${i}`, text: c }))); };

/* ---------- assets: drawn placeholder first, the real PNG replaces it when it exists ---------- */
function mountAsset(host, id) {
  const a = getAsset(id);
  if (!a) { console.warn("Unknown asset id:", id); return; }
  const box = el("div", { class: "asset", style: `aspect-ratio:${a.width}/${a.height}` });
  const ph = el("div", { class: "ph", html: svg(a.draw) }, el("span", { class: "ph-tag", text: a.file }));
  const img = new Image();
  img.width = a.width; img.height = a.height; img.alt = host.closest("[aria-hidden='true']") ? "" : a.alt; img.decoding = "async";
  if (!host.closest(".hero")) img.loading = "lazy";
  img.addEventListener("load", () => box.classList.add("loaded"));
  img.addEventListener("error", () => img.remove());
  img.src = a.src;
  box.append(ph, img);
  host.replaceChildren(box);
}
const mountIn = (root) => $$("[data-asset]", root).forEach((h) => mountAsset(h, h.dataset.asset));

/* ---------- toast + confetti ---------- */
const toast = $("#toast"); let tt;
const say = (m) => { toast.textContent = m; toast.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("show"), 2600); };
const burst = (x, y, { n = 26, cls = "bit", cols = ["#ff6b57", "#ff8a2b", "#ffd9bf", "#7fd13b", "#ff9fcb", "#1f1b19"], spread = 240 } = {}) => {
  if (reduced) return;
  for (let i = 0; i < n; i++) {
    const b = el("i", { class: cls }); b.style.cssText = `left:${x}px;top:${y}px;background:${cols[i % cols.length]}`;
    document.body.append(b);
    const ang = Math.random() * Math.PI * 2, d = 60 + Math.random() * spread;
    b.animate([{ transform: "translate(-50%,-50%) rotate(0)", opacity: 1 }, { transform: `translate(${Math.cos(ang) * d}px,${Math.sin(ang) * d + 90}px) rotate(${Math.random() * 540}deg)`, opacity: 0 }],
      { duration: 900 + Math.random() * 400, easing: "cubic-bezier(.16,1,.3,1)" }).onfinish = () => b.remove();
  }
};
const centre = (n) => { const r = n.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

/* ---------- top bar ---------- */
const ICONS = {
  github: '<path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.7 5.38-5.27 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/>',
  instagram: '<path d="M12 2.2c3.2 0 3.58 0 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s0 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58 0-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.2 15.58 2.2 15.2 2.2 12s0-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.2 8.8 2.2 12 2.2Zm0 4.66a5.14 5.14 0 1 0 0 10.28 5.14 5.14 0 0 0 0-10.28Zm0 8.48a3.34 3.34 0 1 1 0-6.68 3.34 3.34 0 0 1 0 6.68Zm5.34-9.89a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z"/>',
  slack: '<path d="M5.04 15.17a2.52 2.52 0 1 1-2.52-2.52h2.52v2.52Zm1.27 0a2.52 2.52 0 0 1 5.04 0v6.31a2.52 2.52 0 1 1-5.04 0v-6.31ZM8.83 5.04a2.52 2.52 0 1 1 2.52-2.52v2.52H8.83Zm0 1.27a2.52 2.52 0 0 1 0 5.04H2.52a2.52 2.52 0 1 1 0-5.04h6.31Zm10.13 2.52a2.52 2.52 0 1 1 2.52 2.52h-2.52V8.83Zm-1.27 0a2.52 2.52 0 0 1-5.04 0V2.52a2.52 2.52 0 1 1 5.04 0v6.31Zm-2.52 10.13a2.52 2.52 0 1 1-2.52 2.52v-2.52h2.52Zm0-1.27a2.52 2.52 0 0 1 0-5.04h6.31a2.52 2.52 0 1 1 0 5.04h-6.31Z"/>',
  email: '<path d="M2 5.5A1.5 1.5 0 0 1 3.5 4h17A1.5 1.5 0 0 1 22 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 18.5v-13Zm2.3.5 7.7 6.2L19.7 6H4.3ZM20 7.6l-7.4 6a1 1 0 0 1-1.2 0L4 7.6V18h16V7.6Z"/>',
  x: '<path d="M17.75 3h3.07l-6.71 7.67L22 21h-6.18l-4.84-6.33L5.44 21H2.37l7.18-8.2L2 3h6.34l4.37 5.78L17.75 3Zm-1.08 16.18h1.7L7.4 4.73H5.58l11.09 14.45Z"/>',
};
const linkAction = (l, n) => {
  n.addEventListener("click", (e) => {
    replay(n, l.id === "email" ? "send" : "flip");
    if (!l.url) { e.preventDefault(); say(`${l.label} link coming soon.`); }
  });
};
P.links.forEach((l) => {
  const icon = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[l.id]}</svg>`;
  const n = l.url
    ? el("a", { class: "ic", href: l.url, "aria-label": l.label, title: l.label, html: icon, ...(l.url.startsWith("http") ? { rel: "noopener" } : {}) })
    : el("button", { class: "ic", type: "button", "aria-label": `${l.label} (coming soon)`, title: `${l.label}: coming soon`, html: icon });
  linkAction(l, n);
  $("#bar-links").append(n);
});

/* ---------- hero ---------- */
$("#hero-intro").textContent = P.intro;
const mono = $("#monument");
splitChars(mono, P.handle);
$$(".ch-l", mono).forEach((c, i) => {
  c.addEventListener("animationend", () => c.classList.add("landed"), { once: true });
  c.addEventListener("pointerenter", () => !reduced && replay(c, "hop"));
});
$$(".hero-objects .obj").forEach((o, k) => o.style.setProperty("--k", k));

const explore = $("#explore");
splitChars($(".btn-text", explore), "Explore the rest");
explore.addEventListener("click", () => {
  const go = () => $("#about").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  if (reduced) return go();
  const g = $(".globe", explore).getBoundingClientRect();
  $$(".btn-text .ch-l", explore).forEach((c) => {
    const r = c.getBoundingClientRect();
    c.style.setProperty("--tx", `${g.left + g.width / 2 - (r.left + r.width / 2)}px`);
    c.style.setProperty("--ty", `${g.top + g.height / 2 - (r.top + r.height / 2)}px`);
    c.style.setProperty("--rot", `${Math.round(Math.random() * 300 - 150)}deg`);
  });
  const t = $(".btn-text", explore).getBoundingClientRect();
  explore.style.setProperty("--to", `${-(g.left - t.left) / 2}px`);
  replay(explore, "go");
  setTimeout(go, 750);
  setTimeout(() => explore.classList.remove("go"), 2000);
});

/* ---------- about ---------- */
$("#facts").append(...P.about.facts.map((f, i) => el("div", { style: `--i:${i}` }, el("dt", { text: f.k }), el("dd", { text: f.v }))));
$("[data-fill]").textContent = P.about.lead;
$("#about-more").textContent = P.about.more;
if (CSS.supports("animation-timeline: view()") && !reduced) {
  const f = $("[data-fill]"); const words = f.textContent.split(/\s+/); f.textContent = "";
  words.forEach((w, i) => f.append(el("span", { text: w }), i < words.length - 1 ? " " : ""));
  f.classList.add("is-filling");
}

/* ---------- marquee ---------- */
{
  const bits = [["Tinker", "cpu"], ["Build", "mcBlock"], ["Break", "ram"], ["Fix", "cooling"], ["Repeat", "monsterPink"], ["Ship", "raspberryPi"]];
  const run = () => bits.flatMap(([w, d]) => [el("span", { class: "mq-w", text: w }), el("span", { class: "mq-i", html: svg(d) })]);
  $("#marquee").append(...run(), ...run());
  // pause the loop when it can't be seen
  const mq = $(".marquee");
  new IntersectionObserver(([e]) => mq.querySelector(".marquee-track").style.animationPlayState = e.isIntersecting ? "" : "paused").observe(mq);
}

/* ---------- hardware workbench ---------- */
const tabs = $("#tabs"), plate = $("#plate"), inner = $("#plate-inner");
let partIdx = 0;
P.parts.forEach((p, i) => tabs.append(el("button", { class: "tab", role: "tab", type: "button", id: `tab-${p.id}`, "aria-selected": String(i === 0), "aria-controls": "hw-detail", text: p.name })));
const showPart = (i, animate = true) => {
  partIdx = (i + P.parts.length) % P.parts.length;
  const p = P.parts[partIdx];
  $$(".tab", tabs).forEach((t, k) => { t.setAttribute("aria-selected", String(k === partIdx)); t.tabIndex = k === partIdx ? 0 : -1; });
  const swap = () => {
    const h = el("div", { "data-asset": p.asset }); inner.replaceChildren(h); mountAsset(h, p.asset);
    $("#part-name").textContent = p.name; $("#part-note").textContent = p.note;
    if (animate && !reduced) { inner.classList.remove("out"); replay(inner, "in"); replay($("#hw-detail"), "swap"); replay(plate, "turn"); }
  };
  if (!animate || reduced) return swap();
  inner.classList.remove("in", "spin"); inner.classList.add("out");
  setTimeout(swap, 250);
};
tabs.addEventListener("click", (e) => { const t = e.target.closest(".tab"); if (t) showPart($$(".tab", tabs).indexOf(t)); });
tabs.addEventListener("keydown", (e) => {
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
  e.preventDefault(); showPart(partIdx + d); $$(".tab", tabs)[partIdx].focus();
});
$("#next-part").addEventListener("click", () => showPart(partIdx + 1));
$("#spin-part").addEventListener("click", () => { if (!reduced) { inner.classList.remove("in", "out"); replay(inner, "spin"); } });
showPart(0, false);

/* ---------- AI lab ---------- */
const cols = $("#ai-cols"), icon = $("#ai-icon");
P.ai.forEach((g, gi) => cols.append(el("div", { class: "ai-col" }, el("h3", { text: g.group }),
  el("ul", {}, g.items.map((it, i) => el("li", { style: `--i:${i + gi * 2}` }, el("button", { class: "ai-item", type: "button", "aria-pressed": "false", "data-g": gi, "data-i": i, text: it.name })))))));
const showAi = (b) => {
  const it = P.ai[b.dataset.g].items[b.dataset.i];
  $$(".ai-item", cols).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  const h = el("div"); icon.replaceChildren(h); mountAsset(h, it.asset);
  $("#ai-name").textContent = it.name; $("#ai-note").textContent = it.note;
  if (!reduced) replay(icon, "boot");
};
cols.addEventListener("click", (e) => { const b = e.target.closest(".ai-item"); if (b) showAi(b); });
if (fine) cols.addEventListener("pointerover", (e) => { const b = e.target.closest(".ai-item"); if (b && b.getAttribute("aria-pressed") !== "true") showAi(b); });
{ const h = el("div"); icon.replaceChildren(h); mountAsset(h, "ai.claude"); }

/* ---------- work ---------- */
const para = $("#work-para");
P.work.forEach((w, i) => {
  const b = el("button", { class: "wn", type: "button", "aria-pressed": "false", "data-i": i, style: `--i:${i}`, text: w.name });
  // keep name, its picture and its comma on one line so punctuation never starts a line
  const run = el("span", { style: "white-space:nowrap" }, b);
  if (w.asset) run.append(el("span", { class: "wn-frame", style: `--i:${i}`, "aria-hidden": "true", title: getAsset(w.asset).file }, el("span", { "data-asset": w.asset })));
  const sep = i < P.work.length - 2 ? ", " : i === P.work.length - 2 ? " and " : ".";
  run.append(sep.trimEnd()); para.append(run, sep.endsWith(" ") ? " " : "");
});
para.addEventListener("click", (e) => {
  const b = e.target.closest(".wn"); if (!b) return;
  const w = P.work[b.dataset.i];
  $$(".wn", para).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  const badge = $("#work-badge"); badge.className = `badge ${w.status}`; badge.textContent = w.status; if (!reduced) replay(badge, "stamp");
  const note = $("#work-note"); note.textContent = w.note ?? `${w.name[0].toUpperCase() + w.name.slice(1)}: on the list, nothing shipped yet.`;
  if (w.url) note.append(" ", el("a", { href: w.url, rel: "noopener", text: "See the code" }));
});

/* ---------- levels: now / next / someday ---------- */
{
  const bar = $("#xp-bar"), range = $("#xp-range"), stops = $("#xp-stops"), segs = [];
  for (let i = 0; i < 18; i++) { const s = el("i"); segs.push(s); bar.append(s); }
  P.levels.forEach((l, i) => stops.append(el("button", { class: "xp-stop", type: "button", "data-i": i, text: l.name })));
  let level = -1;
  const setLevel = (i, burstIt) => {
    if (i === level) return;
    const up = i > level; level = i;
    const l = P.levels[i];
    $$(".xp-stop", stops).forEach((b, k) => b.setAttribute("aria-current", String(k === i)));
    $("#lv-level").textContent = l.name;
    $("#lv-list").replaceChildren(...l.items.map((t, k) => el("li", { style: `--i:${k}`, text: t })));
    $("#lv-joke").textContent = l.joke;
    range.setAttribute("aria-valuetext", l.name);
    if (!reduced) { replay($("#lv-level"), "up"); replay($("#lv-list"), "swap"); }
    if (burstIt && up) { const [x, y] = centre($("#lv-level")); burst(x, y, { n: 22, cls: "xp-px", cols: ["#7fd13b", "#b6f07a", "#4f9a1f"], spread: 160 }); }
  };
  const fill = (v, burstIt = true) => {
    const on = Math.round((v / 100) * segs.length);
    segs.forEach((s, k) => { const was = s.classList.contains("on"); s.classList.toggle("on", k < on); if (!was && k < on && !reduced) replay(s, "pop"); });
    setLevel(v < 34 ? 0 : v < 67 ? 1 : 2, burstIt);
  };
  const animateTo = (target) => {
    if (reduced) { range.value = target; return fill(target); }
    const from = +range.value, t0 = performance.now();
    const step = (t) => { const p = Math.min(1, (t - t0) / 600), e = 1 - Math.pow(1 - p, 4); range.value = Math.round(from + (target - from) * e); fill(+range.value); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  range.addEventListener("input", () => fill(+range.value));
  stops.addEventListener("click", (e) => { const b = e.target.closest(".xp-stop"); if (b) animateTo([6, 50, 100][b.dataset.i]); });
  range.value = 6; fill(6, false);
}

/* ---------- fun: pieces in the field ---------- */
{
  const field = $("#fun-field"), note = $("#fun-note");
  const moves = ["jump", "shake", "spin"];
  P.fun.forEach((f, i) => {
    const b = el("button", { class: "fun-item drag", type: "button", "aria-pressed": "false", "data-id": f.id, style: `--rot:${[-5, 6, -3, 4, -7, 3, 8, -4, 5][i % 9]}deg` },
      el("span", { "data-asset": f.asset }), el("span", { class: "cap", text: f.name }));
    b.dataset.depth = String([0.04, -0.06, 0.08, -0.03, 0.06, -0.08, 0.05, -0.04, 0.07][i % 9]);
    field.append(b);
  });
  field.addEventListener("click", (e) => {
    const b = e.target.closest(".fun-item"); if (!b || b.dataset.moved === "1") return;
    const f = P.fun.find((x) => x.id === b.dataset.id), i = P.fun.indexOf(f);
    $$(".fun-item", field).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    note.replaceChildren(el("b", { text: `${f.name}. ` }), f.note);
    if (reduced) return;
    replay(b, moves[i % 3]);
    if (f.id === "monster") fizz(b);
    if (f.id === "minecraft") { const [x, y] = centre(b); burst(x, y, { n: 18, cols: ["#6dbe45", "#5da130", "#8b5a2b", "#6e4522"], spread: 140 }); }
  });
  const fizz = (b) => {
    const a = b.querySelector(".asset"), r = a.getBoundingClientRect(), br = b.getBoundingClientRect();
    for (let k = 0; k < 9; k++) {
      const d = el("i", { class: "fizz" }); d.style.left = `${r.left - br.left + r.width * (0.35 + Math.random() * 0.3)}px`; d.style.top = `${r.top - br.top + r.height * 0.2}px`;
      b.append(d);
      d.animate([{ transform: "translateY(0) scale(.4)", opacity: 1 }, { transform: `translate(${(Math.random() - 0.5) * 60}px, ${-60 - Math.random() * 90}px) scale(1)`, opacity: 0 }], { duration: 900 + k * 60, easing: "cubic-bezier(.16,1,.3,1)" }).onfinish = () => d.remove();
    }
  };
}

/* ---------- contact ---------- */
$("#h-contact").textContent = P.contactLine;
{
  const em = $("#email"), [user, domain] = P.email.split("@");
  em.href = `mailto:${P.email}`; em.setAttribute("aria-label", `Email ${P.email}`);
  let i = 0;
  [user + "@", domain].forEach((part) => {
    const s = el("span", { style: "white-space:nowrap;display:inline-block" });
    [...part].forEach((c) => s.append(el("span", { class: "ch-l", style: `--i:${i++}`, "aria-hidden": "true", text: c })));
    em.append(s);
  });
  em.addEventListener("click", () => {
    replay(em, "ripple");
    navigator.clipboard?.writeText(P.email).then(() => say("Email copied. Opening your mail app too.")).catch(() => {});
  });
  const list = $("#contact-links");
  P.links.filter((l) => l.id !== "email").forEach((l) => {
    const n = l.url ? el("a", { href: l.url, rel: "noopener", text: l.label }) : el("button", { type: "button", text: `${l.label} (soon)` });
    if (!l.url) n.addEventListener("click", () => say(`${l.label} link coming soon.`));
    list.append(el("li", {}, n));
  });
  const egg = $("#egg"), msg = $("#egg-msg"); let n = 0;
  const lines = ["told you not to.", "still curious?", "that's how projects start.", "fine. you're one of us now."];
  egg.addEventListener("click", () => { msg.textContent = lines[Math.min(n++, lines.length - 1)]; replay(egg, "open"); if (n >= lines.length) { const [x, y] = centre(egg); burst(x, y); } });
}

mountIn(document);

/* ---------- reveals (once) ---------- */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; e.target.classList.add("in"); e.target.classList.add("in-view"); io.unobserve(e.target); }), { rootMargin: "0px 0px -12% 0px", threshold: 0.08 });
$$("[data-rise], .fun-item, .hw-plate-wrap, .ai, .work, .about").forEach((n) => io.observe(n));

/* ---------- scroll: progress, header ink, wordmark scale, parallax (one rAF) ---------- */
const barEl = $("#bar"), prog = $("#progress"), hero = $("#top"), foot = $("#foot-word");
const chapters = $$("[data-ink]");
const px = $$("[data-depth]");
let ticking = false;
const frame = () => {
  ticking = false;
  const vh = innerHeight, max = document.documentElement.scrollHeight - vh;
  prog.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  // header ink follows the chapter under it
  const under = chapters.find((c) => { const r = c.getBoundingClientRect(); return r.top <= 32 && r.bottom > 32; });
  barEl.classList.toggle("light", under?.dataset.ink === "light");
  // solid bar in the chapter's own colour once we leave the hero, so it never sits on top of text
  const bg = under ? getComputedStyle(under).backgroundColor : "transparent";
  if (barEl.style.getPropertyValue("--bar-bg") !== bg) barEl.style.setProperty("--bar-bg", bg);
  if (reduced) return;
  // signature: the monument gets heavier as the hero leaves; the footer word grows in
  const hr = hero.getBoundingClientRect(), hp = Math.min(1, Math.max(0, -hr.top / hr.height));
  mono.style.transform = `scale(${1 - hp * 0.08}) translateY(${hp * 6}%)`;
  const fr = foot.getBoundingClientRect(), fp = Math.min(1, Math.max(0, (vh - fr.top) / (vh * 0.9)));
  foot.style.transform = `scale(${0.94 + fp * 0.06})`;
  // parallax, capped
  if (innerWidth > 700) px.forEach((n) => {
    const r = n.getBoundingClientRect(); if (r.bottom < -150 || r.top > vh + 150) return;
    n.style.translate = `0 ${Math.max(-70, Math.min(70, (r.top + r.height / 2 - vh / 2) * parseFloat(n.dataset.depth))).toFixed(1)}px`;
  });
};
const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll); frame();

/* ---------- drag with spring-back ---------- */
function draggable(n) {
  let sx, sy, ox = 0, oy = 0, vx = 0, vy = 0, raf, moved = false;
  const set = () => (n.style.transform = ox || oy ? `translate3d(${ox}px,${oy}px,0)` : "");
  const spring = () => {
    vx += -ox * 0.12; vy += -oy * 0.12; vx *= 0.78; vy *= 0.78; ox += vx; oy += vy; set();
    if (Math.abs(ox) + Math.abs(oy) + Math.abs(vx) + Math.abs(vy) > 0.3) raf = requestAnimationFrame(spring); else { ox = oy = 0; set(); }
  };
  n.addEventListener("pointerdown", (e) => {
    n.dataset.moved = "0";
    if (!fine || e.button) return;
    cancelAnimationFrame(raf); sx = e.clientX - ox; sy = e.clientY - oy; moved = false;
    const move = (m) => { ox = m.clientX - sx; oy = m.clientY - sy; if (!moved && Math.hypot(ox, oy) > 5) { moved = true; n.dataset.moved = "1"; n.setPointerCapture(e.pointerId); n.classList.add("dragging"); } if (moved) set(); };
    const up = () => { n.removeEventListener("pointermove", move); n.classList.remove("dragging"); if (moved && n.classList.contains("spring") && !reduced) raf = requestAnimationFrame(spring); };
    n.addEventListener("pointermove", move); n.addEventListener("pointerup", up, { once: true }); n.addEventListener("pointercancel", up, { once: true });
  });
  if (n.classList.contains("obj")) n.addEventListener("click", () => { if (n.dataset.moved !== "1" && !reduced) replay(n, "wobble"); });
}
$$(".drag").forEach(draggable);

/* ---------- easter eggs ---------- */
{
  const av = $("#avatar-egg"); let n = 0;
  const hit = () => { n++; replay(av, "wobble"); if (n === 1) say("careful, we overthink things."); if (n === 5) { say("okay, you found us. hi."); burst(...centre(av)); n = 0; } };
  av.addEventListener("click", hit); av.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hit(); } });
}
{
  const code = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"]; let i = 0;
  addEventListener("keydown", (e) => { i = e.key === code[i] ? i + 1 : e.key === code[0] ? 1 : 0; if (i === code.length) { i = 0; say("cheat code accepted. +30 lives, 0 productivity."); burst(innerWidth / 2, innerHeight / 2, { n: 40 }); } });
}

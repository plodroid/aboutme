// Scrolling that drifts: the wheel sets a target and the page glides after it.
// Touch, keyboard and the scrollbar keep the browser's own behaviour.
export function drift({ pull = 5.2 } = {}) {
  const jump = (y) => scrollTo({ top: y, behavior: "instant" });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return { to: jump };
  let at = 0, goal = 0, last = 0, raf = 0, glide = null;
  const end = () => document.documentElement.scrollHeight - innerHeight;
  const stop = () => { cancelAnimationFrame(raf); raf = 0; glide = null; };
  const step = (now) => {
    // Something else moved the page (scrollbar, keyboard): let it win
    if (Math.abs(scrollY - at) > 3) return stop();
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    if (glide) {
      const k = Math.min(1, (glide.t += dt) / glide.length);
      at = glide.from + (goal - glide.from) * (k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2);
      if (k === 1) glide.done?.();
      if (k === 1) glide = null;
    } else at += (goal - at) * (1 - Math.exp(-pull * dt));
    if (!glide && Math.abs(goal - at) < 0.4) { jump(at = goal); return stop(); }
    jump(at);
    at = Math.abs(scrollY - at) < 1.5 ? at : scrollY;
    raf = requestAnimationFrame(step);
  };
  const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  addEventListener("wheel", (e) => {
    if (e.ctrlKey || e.shiftKey || e.defaultPrevented || e.target.closest?.("[popover]") || document.documentElement.classList.contains("loading")) return;
    e.preventDefault();
    if (!raf || glide) { stop(); at = goal = scrollY; }
    const px = e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? innerHeight : 1);
    goal = Math.max(0, Math.min(end(), goal + px * 1.1));
    go();
  }, { passive: false });
  const to = (y, done) => {
    stop();
    at = scrollY; goal = Math.max(0, Math.min(end(), y));
    glide = { from: at, t: 0, length: Math.min(2.6, 0.8 + Math.abs(goal - at) / innerHeight * 0.16), done };
    go();
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    const el = a && document.getElementById(a.hash.slice(1));
    if (!el || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    // Setting the hash at the end keeps the back button and keyboard focus working
    to(el.getBoundingClientRect().top + scrollY, () => { if (location.hash !== a.hash) history.pushState(null, "", a.hash); el.tabIndex = -1; el.focus({ preventScroll: true }); });
  });
  return { to };
}

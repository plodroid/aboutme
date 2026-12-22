# CLAUDE.md

Personal site for plodroid. Static, no framework, no build step.

## Structure
- `m.html`: all copy and markup. Each `<section data-tone>` picks a tone (`black`, or `vault` for the brighter briefcase light).
- `src/styles.css`: tones, layout, and one click animation per control (`[data-fx]`, "Button moves").
- `src/main.js`: tone and nav tracking, buttons, copy email.
- `src/stage/stage.js`: one fixed canvas behind the page. An object is drawn wherever its empty `<div data-model="name">` sits, so layout stays in CSS. Bloom only picks up values above 1. `src/stage/engine.js` (shared by both designs) builds, compiles and uploads everything behind the loading screen. Do not build or compile anything while drawing, and do not add lights inside a model (it recompiles every material): use `ctx.lamp`.
- Two designs, picked by device in a one-line script at the top of each page (same test in both): `m.html` for phones and tablets (`src/main.js`, `src/styles.css`, `src/stage/stage.js`) and `index.html` for computers (`src/new/`). The computer one is a single camera move driven by one number `t` = section number + progress through it. `SHOTS` in `src/new/world.js` is the camera path, `data-on="from to"` in the HTML says when words show. If a section moves, check both.
- `src/drift.js`: the gliding wheel scroll, used by both.
- `src/stage/models.js`: gpu, neural, barbell, briefcase, and re-exports of `pc.js`, `desk.js`, `bag.js`, `phone.js`. All built in code from the helpers in `kit.js`.
- `images/`: `gear-*` (hardware wall), `logo-*` (AI ring), `clawd/*` (mascot: `.webp` stickers, `.png` animation strips built by `python scripts/clawd.py`; his body must stay pixel-exact, so edit the script, never the strips), `work-*` (site covers). See IMAGES.md.
- `src/vendor/three/`: Three.js 0.180, unmodified.
- `PLODROID_BRAIN.md`: private and gitignored. Never commit or publish it.

## Rules
- Voice is "I", in plain words. Goals are never written as achievements. No invented facts, age, real name or location.
- No gaming content (Minecraft, Roblox, GTA and so on). The owner asked for it gone.
- OLED black and white: pure #000 background, greys and white light only. That covers the design and the 3D only: the owner's pictures, stickers, logos and work covers always keep their full colour.
- No robots or characters with faces in 3D. The owner disliked them.
- Work shows only the four Plexium sites: portfolio, halcyon, ferment, forma.
- Everything works by keyboard and touch. Reduced motion gets a still scene. No WebGL still gets the full page.
- Check 1440, 820 and 390 px wide after edits.

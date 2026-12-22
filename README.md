# plodroid / aboutme

My personal site: https://plodroid.github.io/aboutme/

Plain HTML, CSS and JavaScript with Three.js. No build step, nothing loaded from other servers.

## Run it
```bash
npm run dev   # http://localhost:8090
```
It needs a server. Opening `index.html` as a file won't load the 3D.

## Change it
- Text, links and projects: `index.html` (computers) and `m.html` (phones and tablets). Change both
- Pictures: see [IMAGES.md](IMAGES.md)
- Colours: the tones at the top of `src/styles.css`, and `TONES` in `src/stage/stage.js` (keep the two in step)
- 3D objects: `src/stage/`

## Publish
GitHub Pages serves the root of `main`, so pushing to `main` publishes.

Fonts: Anybody and Onest (SIL Open Font License). 3D: Three.js (MIT).

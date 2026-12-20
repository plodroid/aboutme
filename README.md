# plodroid / aboutme

plodroid's corner of the internet: hardware, AI, Minecraft and the things we build. Plain HTML, CSS and JavaScript modules. No framework, no build step.

## Run it
```bash
npm run dev        # python3 -m http.server 8080 -> http://localhost:8080
```
ES modules need a server; opening `index.html` as a file will not work.

## Edit it
- Text, lists, projects, socials: `src/data/profile.js`
- Images: drop PNGs into `public/assets/` using the filenames in [ASSETS_CHECKLIST.md](ASSETS_CHECKLIST.md). Until a file exists, a drawn SVG placeholder with its filename shows instead. Refresh; it swaps automatically.
- Placeholder drawings: `src/data/drawings.js`
- Add or change image slots: `src/data/assets.js`, then `npm run checklist`
- Look and feel: tokens at the top of `src/styles.css`

## Deploy
**GitHub Pages:** Settings > Pages > Deploy from a branch > `main` / root. All paths are relative, so the `/aboutme/` subpath works.
**Vercel:** import the repo, framework preset "Other", no build command, output directory `.`.

## Notes
- `PLODROID_BRAIN.md` is private and gitignored.
- Type: Archivo (self-hosted in `src/fonts/`), SIL Open Font License.
- Easter eggs are in there. Good luck.

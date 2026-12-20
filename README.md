# plodroid / aboutme

My personal corner of the internet: who I am, what I'm into (hardware, AI, Minecraft, building things) and what I'm working on. Plain HTML, CSS and JavaScript modules. No framework, no build step.

## Run it
```bash
npm run dev        # python3 -m http.server 8080 -> http://localhost:8080
```
ES modules need a server; opening `index.html` as a file will not work.

## Edit it
- Text, lists, projects, socials: `src/data/profile.js`
- Images: drop PNGs into `public/assets/` using the filenames in [ASSETS_CHECKLIST.md](ASSETS_CHECKLIST.md). Refresh; placeholders swap automatically.
- Add or change image slots: `src/data/assets.js`, then `npm run checklist`
- Look and feel: tokens at the top of `src/styles.css`

## Deploy
**GitHub Pages:** Settings > Pages > Deploy from a branch > `main` / root. All paths are relative, so the `/aboutme/` subpath works.
**Vercel:** import the repo, framework preset "Other", no build command, output directory `.`.

## Notes
- `PLODROID_BRAIN.md` is private and gitignored.
- Easter eggs are in there. Good luck.

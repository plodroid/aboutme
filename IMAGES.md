# Images

To swap a picture, save the new one in `images/` with the **same name** and refresh. Pictures keep their own colours.

| Files | Where | What works |
|---|---|---|
| `gear-*.webp` | Hardware wall | A cut-out with a see-through background, 600 px or wider |
| `logo-*.webp`, `logo-nvidia.svg` | Ring of logos in the AI section | A logo with a see-through background, about 400 px |
| `clawd/*.webp` | Clawd stickers around the page | See-through background |
| `clawd/*.png` | Animated Clawds | Don't edit by hand: change `scripts/clawd.py` and run it |
| `work-*.jpg` | Work covers | A 1600 x 1000 screenshot of the site's first screen |
| `share.jpg` | The preview people see when you send the link | 1200 x 630 |

`gear-mac-mini.webp` is only 209 px wide, so it's shown small. A bigger one would let it grow.

To add something new to the hardware wall, copy one `<li>` in the `#gear` section of `m.html` (phones), then give it a column in `.g1` to `.g8` in `src/styles.css`. For computers, copy one `<li>` in `#gear-list` in `index.html`; its place in 3D is automatic.

// Generates ASSETS_CHECKLIST.md from src/data/assets.js so the two never drift.
import { allAssets } from "../src/data/assets.js";
import { writeFileSync } from "node:fs";

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const ratio = (w, h) => `${w / gcd(w, h)}:${h / gcd(w, h)}`;
const list = allAssets();
const titles = { hero: "Hero", about: "Who I actually am", hardware: "Technology and hardware", ai: "AI lab", code: "Coding", business: "Business and ambition", fun: "Games, hobbies and the fun side", projects: "Projects showcase", connect: "Outro" };

let md = `# Assets checklist

${list.length} image slots (${list.filter((a) => a.required).length} marked required, the rest optional). Generated from \`src/data/assets.js\`: run \`npm run checklist\` after editing the manifest.

## How to add your images

1. Make your image (PNG, or any format as long as the filename matches exactly).
2. Put it in \`public/assets/\` with the **exact filename** below.
3. Refresh the page. The placeholder is replaced automatically. No code edits needed.

Tips: use the recommended size or larger at the same aspect ratio (2x is fine for sharp screens). "Transparent" images need a real alpha channel. Keep files under ~300 KB where you can. Don't include private info (usernames, file paths, tokens) in screenshots.

`;
for (const [sec, title] of Object.entries(titles)) {
  const rows = list.filter((a) => a.section === sec);
  if (!rows.length) continue;
  md += `## ${title}\n\n`;
  for (const a of rows) {
    md += `### \`${a.file}\`${a.required ? " (required)" : " (optional)"}\n- Size: ${a.width} × ${a.height} px (aspect ratio ${ratio(a.width, a.height)})\n- Background: ${a.transparent ? "transparent" : "solid / not transparent"}\n- What it is: ${a.description}\n${a.composition ? `- Composition: ${a.composition}\n` : ""}- Manifest id: \`${a.id}\`\n\n`;
  }
}
if (process.argv.includes("--check")) console.log(`${list.length} slots`);
else { writeFileSync(new URL("../ASSETS_CHECKLIST.md", import.meta.url), md); console.log(`wrote ASSETS_CHECKLIST.md (${list.length} slots)`); }

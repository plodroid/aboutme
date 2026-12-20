// Central image manifest. EVERY image on the site is declared here.
// Put a PNG with the exact filename into public/assets/ and it replaces the drawn placeholder automatically.
// `draw` names the placeholder drawing in src/data/drawings.js. Run `npm run checklist` after editing.

export const ASSET_DIR = "public/assets/";

const a = (file, width, height, transparent, required, draw, description, composition = "") => ({
  file, src: ASSET_DIR + file, width, height, transparent, required, draw, description, composition,
  alt: description.split(".")[0],
});

export const assets = {
  hero: {
    avatar: a("plodroid-avatar.png", 800, 800, true, true, "avatar",
      "Your avatar or mascot, the face of plodroid. Used at the top of the about section like a big drop capital.",
      "Centred, square, about 8% padding. Bold shapes read better at small sizes."),
  },
  hardware: {
    desktopPc: a("hw-desktop-pc.png", 800, 800, true, true, "desktopPc", "A desktop PC, tower and monitor.", "Front three-quarter view."),
    cpu: a("hw-cpu.png", 800, 800, true, true, "cpu", "A CPU chip.", "Shot from above at a slight angle, centred."),
    gpu: a("hw-gpu.png", 800, 800, true, true, "gpu", "A graphics card with its fans showing.", "Card centred horizontally inside the square."),
    ram: a("hw-ram.png", 800, 800, true, true, "ram", "A RAM stick (also floats in the hero, tilted).", "Stick centred, slight perspective. The site tilts it for you."),
    motherboard: a("hw-motherboard.png", 800, 800, true, true, "motherboard", "A motherboard from above.", "Top-down, board fills ~85% of the square."),
    pcCase: a("hw-pc-case.png", 800, 800, true, false, "pcCase", "A PC case, ideally with a glass side panel.", "Portrait object centred in the square."),
    cooling: a("hw-cooling.png", 800, 800, true, true, "cooling", "A CPU cooler or case fan.", "Square, fan face-on."),
    raspberryPi: a("hw-raspberry-pi.png", 800, 800, true, true, "raspberryPi", "A Raspberry Pi board (also floats in the hero).", "Board at a slight angle, ports visible."),
    keyboardMouse: a("hw-keyboard-mouse.png", 800, 800, true, false, "keyboardMouse", "A keyboard and mouse.", "Mouse on the right, both inside the square."),
  },
  ai: {
    chatgpt: a("ai-chatgpt.png", 400, 400, true, true, "chatgpt", "ChatGPT icon or your own drawing of it.", "Square, centred."),
    claude: a("ai-claude.png", 400, 400, true, true, "claude", "Claude icon or your own drawing of it.", "Square, centred."),
    gemini: a("ai-gemini.png", 400, 400, true, true, "gemini", "Gemini icon or your own drawing of it.", "Square, centred."),
    grok: a("ai-grok.png", 400, 400, true, true, "grok", "Grok icon or your own drawing of it.", "Square, centred."),
    other: a("ai-other-models.png", 400, 400, true, false, "otherAi", "An icon for 'other AI models'.", "Square, centred."),
    custom: a("ai-custom-experiments.png", 400, 400, true, false, "customAi", "An icon for your own AI experiments.", "Square, centred."),
  },
  work: {
    website: a("project-this-website.png", 1200, 900, false, false, "website", "A screenshot of this website.", "4:3 crop of the top of the page."),
    resourcePack: a("project-resource-pack.png", 1200, 900, false, false, "resourcePack", "A Minecraft resource pack idea, sketch or test.", "4:3."),
    aiAssistant: a("project-ai-assistant.png", 1200, 900, false, false, "aiAssistant", "A sketch of the AI assistant idea.", "4:3."),
  },
  fun: {
    minecraftBlock: a("fun-minecraft-block.png", 800, 800, true, true, "mcBlock", "A Minecraft block (also floats in the hero).", "Isometric, square."),
    minecraftPickaxe: a("fun-minecraft-pickaxe.png", 800, 800, true, false, "pickaxe", "A Minecraft pickaxe.", "Diagonal, square."),
    monster: a("fun-monster-pink.png", 600, 900, true, true, "monsterPink", "A can of pink Monster Energy (also floats in the hero).", "Can upright, portrait, a little room above and below."),
    controller: a("fun-controller.png", 800, 800, true, false, "controller", "A game controller.", "Square, slight tilt."),
    repo: a("fun-repo.png", 800, 800, true, false, "repo", "Something R.E.P.O.-themed.", "Square."),
    gta: a("fun-gta5.png", 800, 800, true, false, "gta", "Something GTA V-themed.", "Square."),
    roblox: a("fun-roblox.png", 800, 800, true, false, "roblox", "Something Roblox-themed.", "Square."),
    headphones: a("fun-headphones.png", 800, 800, true, false, "headphones", "Headphones.", "Square, centred."),
    boxingGloves: a("fun-boxing-gloves.png", 800, 800, true, false, "boxingGloves", "Boxing gloves.", "Square, slight tilt."),
  },
  contact: {
    egg: a("outro-easter-egg.png", 400, 400, true, false, "gift", "A small object that hides a secret when clicked.", "Square, centred."),
  },
};

export const allAssets = () =>
  Object.entries(assets).flatMap(([section, group]) =>
    Object.entries(group).map(([key, v]) => ({ section, key, id: `${section}.${key}`, ...v })));

export const getAsset = (id) => {
  const [s, k] = id.split(".");
  return assets[s]?.[k];
};

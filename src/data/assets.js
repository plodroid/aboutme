// Central image manifest. EVERY image on the site is declared here.
// Drop a PNG with the exact filename into public/assets/ and it replaces the placeholder automatically.
// Run `npm run checklist` to regenerate ASSETS_CHECKLIST.md after editing.

export const ASSET_DIR = "public/assets/";

const a = (file, width, height, transparent, required, description, composition = "") => ({
  file,
  src: ASSET_DIR + file,
  width,
  height,
  transparent,
  required,
  description,
  composition,
  alt: description.split(".")[0],
});

export const assets = {
  hero: {
    avatar: a("plodroid-avatar.png", 800, 800, true, true,
      "A character or illustration representing plodroid. Sits inside the hero desktop window.",
      "Centred subject, ~10% padding on all sides, no background."),
    floatGpu: a("hero-floating-gpu.png", 600, 400, true, false,
      "A graphics card, drawn or rendered. Floats beside the hero window and can be dragged.",
      "Angled three-quarter view, soft shadow baked in or none."),
    floatController: a("hero-floating-controller.png", 600, 450, true, false,
      "A game controller. Floats near the hero window and can be dragged.",
      "Slightly tilted, centred."),
  },
  about: {
    workspace: a("about-workspace.png", 1200, 900, false, false,
      "A photo or illustration of your desk / setup, used in the 'who I actually am' section.",
      "Landscape, 4:3. Crop so the monitor or desk is the focus."),
  },
  hardware: {
    desktopPc: a("hw-desktop-pc.png", 800, 800, true, true, "A full desktop PC tower with monitor, or the tower alone.", "Front three-quarter view."),
    cpu: a("hw-cpu.png", 600, 600, true, true, "A CPU chip seen from above or at an angle.", "Square crop, chip centred."),
    gpu: a("hw-gpu.png", 800, 500, true, true, "A graphics card with fans visible.", "Side or three-quarter view."),
    ram: a("hw-ram.png", 800, 400, true, true, "One or two RAM sticks.", "Lying flat, slight angle."),
    motherboard: a("hw-motherboard.png", 800, 800, true, true, "A motherboard from above.", "Top-down, square."),
    pcCase: a("hw-pc-case.png", 700, 900, true, true, "An empty or built PC case.", "Portrait, front three-quarter view."),
    cooling: a("hw-cooling.png", 700, 700, true, true, "A CPU cooler, AIO radiator or case fan.", "Square crop."),
    keyboardMouse: a("hw-keyboard-mouse.png", 900, 500, true, true, "A keyboard and mouse together.", "Top-down or slight angle, mouse on the right."),
  },
  ai: {
    chatgpt: a("ai-chatgpt.png", 400, 400, true, true, "ChatGPT icon or your own drawing of it.", "Square, centred."),
    claude: a("ai-claude.png", 400, 400, true, true, "Claude icon or your own drawing of it.", "Square, centred."),
    gemini: a("ai-gemini.png", 400, 400, true, true, "Gemini icon or your own drawing of it.", "Square, centred."),
    grok: a("ai-grok.png", 400, 400, true, true, "Grok icon or your own drawing of it.", "Square, centred."),
    other: a("ai-other-models.png", 400, 400, true, false, "A generic 'other AI models' icon (sparkle, chip, question mark).", "Square, centred."),
    custom: a("ai-custom-experiments.png", 400, 400, true, false, "An icon for your own AI experiments (flask, robot, terminal).", "Square, centred."),
  },
  code: {
    editor: a("code-editor-window.png", 1200, 750, false, false,
      "A screenshot or illustration of a code editor with something you made in it.",
      "16:10, crop out personal info (usernames, paths, tokens)."),
  },
  business: {
    briefcase: a("biz-briefcase.png", 600, 500, true, false, "A briefcase.", "Slight angle, centred."),
    laptop: a("biz-laptop.png", 800, 550, true, false, "A laptop, open.", "Three-quarter view."),
    notebook: a("biz-notebook.png", 500, 650, true, false, "A notebook with a pen.", "Portrait, slight tilt."),
    coffee: a("biz-coffee.png", 450, 450, true, false, "A coffee cup.", "Square, slight top-down angle."),
    businessCard: a("biz-business-card.png", 700, 420, true, false, "A business card with plodroid on it.", "Landscape, 5:3."),
  },
  fun: {
    minecraftBlock: a("fun-minecraft-block.png", 500, 500, true, true, "A Minecraft block (grass, diamond ore, anything you like).", "Isometric view, square."),
    minecraftPickaxe: a("fun-minecraft-pickaxe.png", 500, 500, true, false, "A Minecraft pickaxe.", "Diagonal, square."),
    controller: a("fun-controller.png", 600, 450, true, false, "A game controller sticker.", "Centred."),
    repo: a("fun-repo.png", 500, 500, true, false, "Something R.E.P.O.-themed (your own drawing is fine).", "Square."),
    gta: a("fun-gta5.png", 500, 500, true, false, "Something GTA V-themed (your own drawing is fine).", "Square."),
    roblox: a("fun-roblox.png", 500, 500, true, false, "Something Roblox-themed (your own drawing is fine).", "Square."),
    headphones: a("fun-headphones.png", 500, 500, true, false, "Headphones.", "Square, centred."),
    boxingGloves: a("fun-boxing-gloves.png", 600, 500, true, false, "A pair of boxing gloves.", "Centred, slight tilt."),
  },
  projects: {
    website: a("project-this-website.png", 1200, 750, false, false, "A screenshot of this website.", "16:10."),
    resourcePack: a("project-resource-pack.png", 1200, 750, false, false, "A screenshot of a Minecraft resource pack idea or test.", "16:10."),
    aiAssistant: a("project-ai-assistant.png", 1200, 750, false, false, "A sketch or screenshot of an AI assistant experiment.", "16:10."),
  },
  connect: {
    egg: a("outro-easter-egg.png", 400, 400, true, false, "A small object that reveals a secret when clicked (your mascot, a creeper, a coin).", "Square, centred."),
  },
};

export const allAssets = () =>
  Object.entries(assets).flatMap(([section, group]) =>
    Object.entries(group).map(([key, v]) => ({ section, key, id: `${section}.${key}`, ...v })));

export const getAsset = (id) => {
  const [s, k] = id.split(".");
  return assets[s]?.[k];
};

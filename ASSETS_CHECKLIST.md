# Assets checklist

36 image slots (14 marked required, the rest optional). Generated from `src/data/assets.js`: run `npm run checklist` after editing the manifest.

## How to add your images

1. Make your image (PNG, or any format as long as the filename matches exactly).
2. Put it in `public/assets/` with the **exact filename** below.
3. Refresh the page. The placeholder is replaced automatically. No code edits needed.

Tips: use the recommended size or larger at the same aspect ratio (2x is fine for sharp screens). "Transparent" images need a real alpha channel. Keep files under ~300 KB where you can. Don't include private info (usernames, file paths, tokens) in screenshots.

## Hero

### `plodroid-avatar.png` (required)
- Size: 800 × 800 px (aspect ratio 1:1)
- Background: transparent
- What it is: A character or illustration representing plodroid. Sits inside the hero desktop window.
- Composition: Centred subject, ~10% padding on all sides, no background.
- Manifest id: `hero.avatar`

### `hero-floating-gpu.png` (optional)
- Size: 600 × 400 px (aspect ratio 3:2)
- Background: transparent
- What it is: A graphics card, drawn or rendered. Floats beside the hero window and can be dragged.
- Composition: Angled three-quarter view, soft shadow baked in or none.
- Manifest id: `hero.floatGpu`

### `hero-floating-controller.png` (optional)
- Size: 600 × 450 px (aspect ratio 4:3)
- Background: transparent
- What it is: A game controller. Floats near the hero window and can be dragged.
- Composition: Slightly tilted, centred.
- Manifest id: `hero.floatController`

## Who I actually am

### `about-workspace.png` (optional)
- Size: 1200 × 900 px (aspect ratio 4:3)
- Background: solid / not transparent
- What it is: A photo or illustration of your desk / setup, used in the 'who I actually am' section.
- Composition: Landscape, 4:3. Crop so the monitor or desk is the focus.
- Manifest id: `about.workspace`

## Technology and hardware

### `hw-desktop-pc.png` (required)
- Size: 800 × 800 px (aspect ratio 1:1)
- Background: transparent
- What it is: A full desktop PC tower with monitor, or the tower alone.
- Composition: Front three-quarter view.
- Manifest id: `hardware.desktopPc`

### `hw-cpu.png` (required)
- Size: 600 × 600 px (aspect ratio 1:1)
- Background: transparent
- What it is: A CPU chip seen from above or at an angle.
- Composition: Square crop, chip centred.
- Manifest id: `hardware.cpu`

### `hw-gpu.png` (required)
- Size: 800 × 500 px (aspect ratio 8:5)
- Background: transparent
- What it is: A graphics card with fans visible.
- Composition: Side or three-quarter view.
- Manifest id: `hardware.gpu`

### `hw-ram.png` (required)
- Size: 800 × 400 px (aspect ratio 2:1)
- Background: transparent
- What it is: One or two RAM sticks.
- Composition: Lying flat, slight angle.
- Manifest id: `hardware.ram`

### `hw-motherboard.png` (required)
- Size: 800 × 800 px (aspect ratio 1:1)
- Background: transparent
- What it is: A motherboard from above.
- Composition: Top-down, square.
- Manifest id: `hardware.motherboard`

### `hw-pc-case.png` (required)
- Size: 700 × 900 px (aspect ratio 7:9)
- Background: transparent
- What it is: An empty or built PC case.
- Composition: Portrait, front three-quarter view.
- Manifest id: `hardware.pcCase`

### `hw-cooling.png` (required)
- Size: 700 × 700 px (aspect ratio 1:1)
- Background: transparent
- What it is: A CPU cooler, AIO radiator or case fan.
- Composition: Square crop.
- Manifest id: `hardware.cooling`

### `hw-keyboard-mouse.png` (required)
- Size: 900 × 500 px (aspect ratio 9:5)
- Background: transparent
- What it is: A keyboard and mouse together.
- Composition: Top-down or slight angle, mouse on the right.
- Manifest id: `hardware.keyboardMouse`

## AI lab

### `ai-chatgpt.png` (required)
- Size: 400 × 400 px (aspect ratio 1:1)
- Background: transparent
- What it is: ChatGPT icon or your own drawing of it.
- Composition: Square, centred.
- Manifest id: `ai.chatgpt`

### `ai-claude.png` (required)
- Size: 400 × 400 px (aspect ratio 1:1)
- Background: transparent
- What it is: Claude icon or your own drawing of it.
- Composition: Square, centred.
- Manifest id: `ai.claude`

### `ai-gemini.png` (required)
- Size: 400 × 400 px (aspect ratio 1:1)
- Background: transparent
- What it is: Gemini icon or your own drawing of it.
- Composition: Square, centred.
- Manifest id: `ai.gemini`

### `ai-grok.png` (required)
- Size: 400 × 400 px (aspect ratio 1:1)
- Background: transparent
- What it is: Grok icon or your own drawing of it.
- Composition: Square, centred.
- Manifest id: `ai.grok`

### `ai-other-models.png` (optional)
- Size: 400 × 400 px (aspect ratio 1:1)
- Background: transparent
- What it is: A generic 'other AI models' icon (sparkle, chip, question mark).
- Composition: Square, centred.
- Manifest id: `ai.other`

### `ai-custom-experiments.png` (optional)
- Size: 400 × 400 px (aspect ratio 1:1)
- Background: transparent
- What it is: An icon for your own AI experiments (flask, robot, terminal).
- Composition: Square, centred.
- Manifest id: `ai.custom`

## Coding

### `code-editor-window.png` (optional)
- Size: 1200 × 750 px (aspect ratio 8:5)
- Background: solid / not transparent
- What it is: A screenshot or illustration of a code editor with something you made in it.
- Composition: 16:10, crop out personal info (usernames, paths, tokens).
- Manifest id: `code.editor`

## Business and ambition

### `biz-briefcase.png` (optional)
- Size: 600 × 500 px (aspect ratio 6:5)
- Background: transparent
- What it is: A briefcase.
- Composition: Slight angle, centred.
- Manifest id: `business.briefcase`

### `biz-laptop.png` (optional)
- Size: 800 × 550 px (aspect ratio 16:11)
- Background: transparent
- What it is: A laptop, open.
- Composition: Three-quarter view.
- Manifest id: `business.laptop`

### `biz-notebook.png` (optional)
- Size: 500 × 650 px (aspect ratio 10:13)
- Background: transparent
- What it is: A notebook with a pen.
- Composition: Portrait, slight tilt.
- Manifest id: `business.notebook`

### `biz-coffee.png` (optional)
- Size: 450 × 450 px (aspect ratio 1:1)
- Background: transparent
- What it is: A coffee cup.
- Composition: Square, slight top-down angle.
- Manifest id: `business.coffee`

### `biz-business-card.png` (optional)
- Size: 700 × 420 px (aspect ratio 5:3)
- Background: transparent
- What it is: A business card with plodroid on it.
- Composition: Landscape, 5:3.
- Manifest id: `business.businessCard`

## Games, hobbies and the fun side

### `fun-minecraft-block.png` (required)
- Size: 500 × 500 px (aspect ratio 1:1)
- Background: transparent
- What it is: A Minecraft block (grass, diamond ore, anything you like).
- Composition: Isometric view, square.
- Manifest id: `fun.minecraftBlock`

### `fun-minecraft-pickaxe.png` (optional)
- Size: 500 × 500 px (aspect ratio 1:1)
- Background: transparent
- What it is: A Minecraft pickaxe.
- Composition: Diagonal, square.
- Manifest id: `fun.minecraftPickaxe`

### `fun-controller.png` (optional)
- Size: 600 × 450 px (aspect ratio 4:3)
- Background: transparent
- What it is: A game controller sticker.
- Composition: Centred.
- Manifest id: `fun.controller`

### `fun-repo.png` (optional)
- Size: 500 × 500 px (aspect ratio 1:1)
- Background: transparent
- What it is: Something R.E.P.O.-themed (your own drawing is fine).
- Composition: Square.
- Manifest id: `fun.repo`

### `fun-gta5.png` (optional)
- Size: 500 × 500 px (aspect ratio 1:1)
- Background: transparent
- What it is: Something GTA V-themed (your own drawing is fine).
- Composition: Square.
- Manifest id: `fun.gta`

### `fun-roblox.png` (optional)
- Size: 500 × 500 px (aspect ratio 1:1)
- Background: transparent
- What it is: Something Roblox-themed (your own drawing is fine).
- Composition: Square.
- Manifest id: `fun.roblox`

### `fun-headphones.png` (optional)
- Size: 500 × 500 px (aspect ratio 1:1)
- Background: transparent
- What it is: Headphones.
- Composition: Square, centred.
- Manifest id: `fun.headphones`

### `fun-boxing-gloves.png` (optional)
- Size: 600 × 500 px (aspect ratio 6:5)
- Background: transparent
- What it is: A pair of boxing gloves.
- Composition: Centred, slight tilt.
- Manifest id: `fun.boxingGloves`

## Projects showcase

### `project-this-website.png` (optional)
- Size: 1200 × 750 px (aspect ratio 8:5)
- Background: solid / not transparent
- What it is: A screenshot of this website.
- Composition: 16:10.
- Manifest id: `projects.website`

### `project-resource-pack.png` (optional)
- Size: 1200 × 750 px (aspect ratio 8:5)
- Background: solid / not transparent
- What it is: A screenshot of a Minecraft resource pack idea or test.
- Composition: 16:10.
- Manifest id: `projects.resourcePack`

### `project-ai-assistant.png` (optional)
- Size: 1200 × 750 px (aspect ratio 8:5)
- Background: solid / not transparent
- What it is: A sketch or screenshot of an AI assistant experiment.
- Composition: 16:10.
- Manifest id: `projects.aiAssistant`

## Outro

### `outro-easter-egg.png` (optional)
- Size: 400 × 400 px (aspect ratio 1:1)
- Background: transparent
- What it is: A small object that reveals a secret when clicked (your mascot, a creeper, a coin).
- Composition: Square, centred.
- Manifest id: `connect.egg`


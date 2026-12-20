# Assets checklist

29 image slots (14 marked required, the rest optional). Generated from `src/data/assets.js`: run `npm run checklist` after editing the manifest.

## How to add your images

1. Make your image as a PNG. Until it exists, the site shows a drawn placeholder labelled with the filename it is waiting for.
2. Put it in `public/assets/` with the **exact filename** below.
3. Refresh the page. The placeholder is replaced automatically. No code edits needed.

Tips: use the recommended size or larger at the same aspect ratio (2x is fine for sharp screens). "Transparent" images need a real alpha channel. Keep files under ~300 KB where you can. Don't include private info (usernames, file paths, tokens) in screenshots.

## Hero and about

### `plodroid-avatar.png` (required)
- Size: 800 × 800 px (aspect ratio 1:1)
- Background: transparent
- What it is: Your avatar or mascot, the face of plodroid. Used at the top of the about section like a big drop capital.
- Composition: Centred, square, about 8% padding. Bold shapes read better at small sizes.
- Manifest id: `hero.avatar`

## The workbench (hardware)

### `hw-desktop-pc.png` (required)
- Size: 800 × 800 px (aspect ratio 1:1)
- Background: transparent
- What it is: A desktop PC, tower and monitor.
- Composition: Front three-quarter view.
- Manifest id: `hardware.desktopPc`

### `hw-cpu.png` (required)
- Size: 800 × 800 px (aspect ratio 1:1)
- Background: transparent
- What it is: A CPU chip.
- Composition: Shot from above at a slight angle, centred.
- Manifest id: `hardware.cpu`

### `hw-gpu.png` (required)
- Size: 800 × 800 px (aspect ratio 1:1)
- Background: transparent
- What it is: A graphics card with its fans showing.
- Composition: Card centred horizontally inside the square.
- Manifest id: `hardware.gpu`

### `hw-ram.png` (required)
- Size: 800 × 800 px (aspect ratio 1:1)
- Background: transparent
- What it is: A RAM stick (also floats in the hero, tilted).
- Composition: Stick centred, slight perspective. The site tilts it for you.
- Manifest id: `hardware.ram`

### `hw-motherboard.png` (required)
- Size: 800 × 800 px (aspect ratio 1:1)
- Background: transparent
- What it is: A motherboard from above.
- Composition: Top-down, board fills ~85% of the square.
- Manifest id: `hardware.motherboard`

### `hw-pc-case.png` (optional)
- Size: 800 × 800 px (aspect ratio 1:1)
- Background: transparent
- What it is: A PC case, ideally with a glass side panel.
- Composition: Portrait object centred in the square.
- Manifest id: `hardware.pcCase`

### `hw-cooling.png` (required)
- Size: 800 × 800 px (aspect ratio 1:1)
- Background: transparent
- What it is: A CPU cooler or case fan.
- Composition: Square, fan face-on.
- Manifest id: `hardware.cooling`

### `hw-raspberry-pi.png` (required)
- Size: 800 × 800 px (aspect ratio 1:1)
- Background: transparent
- What it is: A Raspberry Pi board (also floats in the hero).
- Composition: Board at a slight angle, ports visible.
- Manifest id: `hardware.raspberryPi`

### `hw-keyboard-mouse.png` (optional)
- Size: 800 × 800 px (aspect ratio 1:1)
- Background: transparent
- What it is: A keyboard and mouse.
- Composition: Mouse on the right, both inside the square.
- Manifest id: `hardware.keyboardMouse`

## The AI lab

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
- What it is: An icon for 'other AI models'.
- Composition: Square, centred.
- Manifest id: `ai.other`

### `ai-custom-experiments.png` (optional)
- Size: 400 × 400 px (aspect ratio 1:1)
- Background: transparent
- What it is: An icon for your own AI experiments.
- Composition: Square, centred.
- Manifest id: `ai.custom`

## Things we build

### `project-this-website.png` (optional)
- Size: 1200 × 900 px (aspect ratio 4:3)
- Background: solid / not transparent
- What it is: A screenshot of this website.
- Composition: 4:3 crop of the top of the page.
- Manifest id: `work.website`

### `project-resource-pack.png` (optional)
- Size: 1200 × 900 px (aspect ratio 4:3)
- Background: solid / not transparent
- What it is: A Minecraft resource pack idea, sketch or test.
- Composition: 4:3.
- Manifest id: `work.resourcePack`

### `project-ai-assistant.png` (optional)
- Size: 1200 × 900 px (aspect ratio 4:3)
- Background: solid / not transparent
- What it is: A sketch of the AI assistant idea.
- Composition: 4:3.
- Manifest id: `work.aiAssistant`

## Off the clock (games, drink, hobbies)

### `fun-minecraft-block.png` (required)
- Size: 800 × 800 px (aspect ratio 1:1)
- Background: transparent
- What it is: A Minecraft block (also floats in the hero).
- Composition: Isometric, square.
- Manifest id: `fun.minecraftBlock`

### `fun-minecraft-pickaxe.png` (optional)
- Size: 800 × 800 px (aspect ratio 1:1)
- Background: transparent
- What it is: A Minecraft pickaxe.
- Composition: Diagonal, square.
- Manifest id: `fun.minecraftPickaxe`

### `fun-monster-pink.png` (required)
- Size: 600 × 900 px (aspect ratio 2:3)
- Background: transparent
- What it is: A can of pink Monster Energy (also floats in the hero).
- Composition: Can upright, portrait, a little room above and below.
- Manifest id: `fun.monster`

### `fun-controller.png` (optional)
- Size: 800 × 800 px (aspect ratio 1:1)
- Background: transparent
- What it is: A game controller.
- Composition: Square, slight tilt.
- Manifest id: `fun.controller`

### `fun-repo.png` (optional)
- Size: 800 × 800 px (aspect ratio 1:1)
- Background: transparent
- What it is: Something R.E.P.O.-themed.
- Composition: Square.
- Manifest id: `fun.repo`

### `fun-gta5.png` (optional)
- Size: 800 × 800 px (aspect ratio 1:1)
- Background: transparent
- What it is: Something GTA V-themed.
- Composition: Square.
- Manifest id: `fun.gta`

### `fun-roblox.png` (optional)
- Size: 800 × 800 px (aspect ratio 1:1)
- Background: transparent
- What it is: Something Roblox-themed.
- Composition: Square.
- Manifest id: `fun.roblox`

### `fun-headphones.png` (optional)
- Size: 800 × 800 px (aspect ratio 1:1)
- Background: transparent
- What it is: Headphones.
- Composition: Square, centred.
- Manifest id: `fun.headphones`

### `fun-boxing-gloves.png` (optional)
- Size: 800 × 800 px (aspect ratio 1:1)
- Background: transparent
- What it is: Boxing gloves.
- Composition: Square, slight tilt.
- Manifest id: `fun.boxingGloves`

## Contact

### `outro-easter-egg.png` (optional)
- Size: 400 × 400 px (aspect ratio 1:1)
- Background: transparent
- What it is: A small object that hides a secret when clicked.
- Composition: Square, centred.
- Manifest id: `contact.egg`


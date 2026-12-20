// Public profile data. Everything here is published. Never put private info in this file.
// Voice: "we" (plodroid as a small creative studio). Rule: interests and plans are never written as achievements.

export const profile = {
  handle: "plodroid",
  intro: "We take computers apart, tweak everything and build things that actually run.",

  // Top bar. Leave url "" and the icon shows a "coming soon" note instead of a dead link.
  links: [
    { id: "github", label: "GitHub", url: "https://github.com/plodroid" },
    { id: "instagram", label: "Instagram", url: "" },
    { id: "slack", label: "Slack", url: "" },
    { id: "email", label: "Email", url: "mailto:housikiki@gmail.com" },
    { id: "x", label: "X", url: "" },
  ],
  email: "housikiki@gmail.com",

  about: {
    lead: "plodroid is where we tinker. We open up PCs to see how they work, bend Linux and Windows until they feel like ours, and use AI as a building partner for the hard parts.",
    more: "We're still learning, and we'd rather make our own version of something than only use someone else's. Fuelled by pink Monster, with Minecraft breaks and boxing to stay sharp.",
    facts: [
      { k: "Fuel", v: "Pink Monster" },
      { k: "Favourite game", v: "Minecraft" },
      { k: "Currently", v: "Learning by building" },
    ],
  },

  // The workbench. Notes are what we find interesting about each part, never specs of hardware we own.
  parts: [
    { id: "desktopPc", name: "Desktop PC", asset: "hardware.desktopPc", note: "The whole machine. Building and upgrading one is the thing we most want to get properly good at." },
    { id: "cpu", name: "CPU", asset: "hardware.cpu", note: "The brain. We like comparing chips and working out what actually matters when you pick one." },
    { id: "gpu", name: "GPU", asset: "hardware.gpu", note: "Games, graphics and now AI. The part that makes hardware exciting right now." },
    { id: "ram", name: "RAM", asset: "hardware.ram", note: "Short-term memory for everything that's open. An easy upgrade that's still easy to get wrong." },
    { id: "motherboard", name: "Motherboard", asset: "hardware.motherboard", note: "Everything plugs into it, so it decides what fits. Reading the manual is part of the fun." },
    { id: "cooling", name: "Cooling", asset: "hardware.cooling", note: "Fans, coolers, airflow. Cool parts run quieter and last longer." },
    { id: "pcCase", name: "Case", asset: "hardware.pcCase", note: "Airflow, space and looks. Where cable management happens, or doesn't." },
    { id: "raspberryPi", name: "Raspberry Pi", asset: "hardware.raspberryPi", note: "A whole computer on a tiny board. Perfect for small experiments and electronics projects we want to try." },
    { id: "keyboardMouse", name: "Keyboard + mouse", asset: "hardware.keyboardMouse", note: "The bits you touch all day, and some of the most customisable." },
  ],

  ai: [
    { group: "Assistants we compare", items: [
      { name: "ChatGPT", asset: "ai.chatgpt", note: "OpenAI's assistant. One of the ones we put side by side." },
      { name: "Claude", asset: "ai.claude", note: "Anthropic's assistant. A regular in our coding sessions." },
      { name: "Gemini", asset: "ai.gemini", note: "Google's assistant. Another model we compare against the rest." },
      { name: "Grok", asset: "ai.grok", note: "xAI's assistant. We test it when comparing answers." },
      { name: "Other models", asset: "ai.other", note: "There's always a new model. We like finding out what each one is really good at." },
      { name: "Our own experiments", asset: "ai.custom", note: "Small things we try with AI ourselves. Nothing finished to show yet." },
    ] },
    { group: "What we use them for", items: [
      { name: "Coding the hard parts", asset: "ai.claude", note: "We know some code. AI helps with the parts we can't do alone yet." },
      { name: "Comparing answers", asset: "ai.gemini", note: "Same question, different models. The differences are the interesting bit." },
      { name: "Turning ideas into apps", asset: "ai.custom", note: "Going from 'what if' to something that runs." },
      { name: "Learning new things", asset: "ai.chatgpt", note: "Hardware, Linux, code: asking until it makes sense." },
      { name: "Fixing what we broke", asset: "ai.grok", note: "Tweaking settings has consequences. AI helps undo them." },
    ] },
    { group: "Where it's going", items: [
      { name: "AI APIs", asset: "ai.custom", note: "Wiring models into our own projects. Something we're learning." },
      { name: "Our own assistant", asset: "ai.other", note: "An assistant that knows how we like to work. An idea for now." },
      { name: "Small AI tools", asset: "ai.custom", note: "Little apps that save time. On the list." },
      { name: "Bigger projects", asset: "ai.other", note: "Eventually: something people actually use." },
    ] },
  ],

  // status: live | building | idea. Only "live" when it really is.
  work: [
    { name: "Websites", status: "idea" },
    { name: "apps", status: "idea" },
    { name: "digital products", status: "idea" },
    { name: "game mods", status: "idea" },
    { name: "Minecraft resource packs", status: "idea", asset: "work.resourcePack", note: "A custom look for Minecraft. Idea stage, nothing released." },
    { name: "AI experiments", status: "idea", asset: "work.aiAssistant", note: "Including our own assistant. Planned, not built." },
    { name: "custom interfaces", status: "idea" },
    { name: "this website", status: "building", asset: "work.website", url: "https://github.com/plodroid/aboutme", note: "Hand-written HTML, CSS and JavaScript. Being built right now; the code is on GitHub." },
  ],

  levels: [
    { name: "Now", items: ["Learning hardware and code by doing", "Building small things, breaking settings", "Comparing AI tools constantly", "Finishing this website"], joke: "Business plan status: mostly in our heads." },
    { name: "Next", items: ["Real websites and apps", "Freelance digital work", "Our first AI tools", "That Minecraft resource pack"], joke: "Business plan status: written down. Somewhere." },
    { name: "Someday", items: ["Digital products people pay for", "A startup of our own", "A career in tech, maybe technical management", "Something that actually matters"], joke: "Business plan status: loud." },
  ],

  fun: [
    { id: "minecraft", name: "Minecraft", asset: "fun.minecraftBlock", note: "Our favourite game. Mods, resource packs and messing with how it all works." },
    { id: "monster", name: "Pink Monster", asset: "fun.monster", note: "Our favourite drink. The pink one, obviously." },
    { id: "repo", name: "R.E.P.O.", asset: "fun.repo", note: "Better with friends. Worse for the loot." },
    { id: "pickaxe", name: "Pickaxe", asset: "fun.minecraftPickaxe", note: "Mining is just satisfying. That's the whole note." },
    { id: "gta", name: "GTA V", asset: "fun.gta", note: "Grand Theft Auto V is in the rotation." },
    { id: "headphones", name: "Headphones", asset: "fun.headphones", note: "Nothing gets built or played without them." },
    { id: "roblox", name: "Roblox", asset: "fun.roblox", note: "Now and then. Not a daily thing." },
    { id: "boxing", name: "Boxing", asset: "fun.boxingGloves", note: "Boxing and fitness: the offline side." },
    { id: "controller", name: "Controller", asset: "fun.controller", note: "For when keyboard and mouse isn't the move." },
  ],

  contactLine: "Talk hardware, builds or games? Write to us.",
};

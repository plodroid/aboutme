// Public profile data. Everything here is published. Never put private info in this file.
// Rule: interests and ambitions must be worded as interests and ambitions, never as achievements.

export const profile = {
  handle: "plodroid",
  tagline: "tech enthusiast. creative builder. professional overthinker of ideas.",
  summary:
    "I like taking computers apart (figuratively, mostly), tweaking everything, and turning ideas into things that actually run. Still learning, always experimenting.",

  // Leave url "" to show a "coming soon" tag instead of a link.
  social: [
    { id: "github", label: "GitHub", url: "https://github.com/plodroid", handle: "@plodroid" },
    { id: "discord", label: "Discord", url: "", handle: "add your Discord invite or username" },
    { id: "x", label: "X", url: "", handle: "add your X profile" },
  ],

  about: [
    { title: "Why technology", body: "I like knowing how things work. Using a computer is fine. Understanding it, customising it and making it faster or better is the fun part." },
    { title: "Experimenting", body: "Operating systems, browsers, Discord, desktop setups. If it has settings, I want to see what happens when I change them." },
    { title: "Making things", body: "I would rather build my own version than only use someone else's. Websites, small tools, game mods and resource packs all count." },
    { title: "AI as a partner", body: "I use AI as a development partner and like comparing different models and tools. I know some coding and lean on AI for the harder parts." },
    { title: "The fun side", body: "Minecraft is my favourite game, and I like the creative and technical side of it. Boxing and fitness keep me away from the screen." },
    { title: "Where it's going", body: "I want to learn hardware properly and work in tech, maybe in a technical management role one day. Also: business ideas. Lots of them." },
  ],

  // Hardware parts tray. No specs on purpose: these are things I'm interested in, not an inventory.
  parts: [
    { id: "desktopPc", name: "Desktop PC", asset: "hardware.desktopPc", tag: "the whole thing", note: "The big picture: how all the parts work together. Building and upgrading PCs is the part of tech I most want to get better at." },
    { id: "cpu", name: "CPU", asset: "hardware.cpu", tag: "the brain", note: "Does the thinking. I like learning how different CPUs compare and what actually matters when choosing one." },
    { id: "gpu", name: "GPU", asset: "hardware.gpu", tag: "graphics + AI", note: "Games, graphics and increasingly AI workloads. A big part of why hardware gets interesting." },
    { id: "ram", name: "RAM", asset: "hardware.ram", tag: "short-term memory", note: "Fast memory for whatever is open right now. Easy upgrade, easy to get wrong, good to understand." },
    { id: "motherboard", name: "Motherboard", asset: "hardware.motherboard", tag: "the connector", note: "Everything plugs into it, so it decides what fits together. Reading the manual is part of the hobby." },
    { id: "pcCase", name: "PC case", asset: "hardware.pcCase", tag: "the home", note: "Airflow, space and looks. Where cable management either happens or doesn't." },
    { id: "cooling", name: "Cooling", asset: "hardware.cooling", tag: "keep it chill", note: "Fans, coolers and airflow. Cool parts run quieter and last longer." },
    { id: "keyboardMouse", name: "Keyboard + mouse", asset: "hardware.keyboardMouse", tag: "how I touch it all", note: "The bits you actually touch all day. Also very customisable." },
  ],

  // Interest/use text is written as "what it is" + "how I approach it". Edit `mine` to say how YOU use each one.
  aiTools: [
    { id: "chatgpt", name: "ChatGPT", asset: "ai.chatgpt", what: "OpenAI's AI assistant.", mine: "One of the assistants I try and compare when building things." },
    { id: "claude", name: "Claude", asset: "ai.claude", what: "Anthropic's AI assistant.", mine: "Part of my toolbox for coding and project work." },
    { id: "gemini", name: "Gemini", asset: "ai.gemini", what: "Google's AI assistant.", mine: "Another model I like to compare against the rest." },
    { id: "grok", name: "Grok", asset: "ai.grok", what: "xAI's AI assistant.", mine: "Something I test out when comparing how different assistants answer." },
    { id: "other", name: "Other models", asset: "ai.other", what: "Everything else out there.", mine: "There is always a new model or tool to try. I like finding out what each one is actually good at." },
    { id: "custom", name: "My experiments", asset: "ai.custom", what: "My own AI experiments.", mine: "Interested in using AI APIs and building small AI-powered tools. Nothing finished to show yet, and I'd rather say so." },
  ],

  // status: LIVE | BUILDING | EXPERIMENT | IDEA. Only mark LIVE when it is really live.
  projects: [
    {
      id: "aboutme", name: "This website (aboutme)", status: "BUILDING", category: "Website",
      description: "My personal corner of the internet. Hand-written HTML, CSS and JavaScript, no framework.",
      asset: "projects.website", github: "https://github.com/plodroid/aboutme", live: "", tech: ["HTML", "CSS", "JavaScript"],
    },
    {
      id: "resourcepack", name: "Minecraft resource pack", status: "IDEA", category: "Game mod",
      description: "Interested in making a custom look for Minecraft. Idea stage: no pack released yet.",
      asset: "projects.resourcePack", github: "", live: "", tech: ["Minecraft"],
    },
    {
      id: "assistant", name: "A personal AI assistant", status: "IDEA", category: "AI experiment",
      description: "An assistant that actually knows how I like to work. Planned, not built.",
      asset: "projects.aiAssistant", github: "", live: "", tech: ["AI APIs"],
    },
  ],

  codeSnippet: [
    "// what I'm building towards (an honest status report)",
    "const plodroid = {",
    "  learning:  ['hardware', 'Linux', 'harder code'],",
    "  building:  ['this website'],",
    "  exploring: ['AI APIs', 'resource packs', 'startup ideas'],",
    "  status:    'still experimenting',",
    "};",
  ],

  ambition: {
    now: ["Learning hardware and code by doing", "Building small things and breaking settings", "Comparing AI tools constantly", "Planning more than shipping (working on it)"],
    future: ["Building real websites and apps", "Taking on freelance digital work", "Launching digital products", "Maybe a startup, maybe technical management"],
    jokes: { now: "Business plan status: mostly in my head.", future: "Business plan status: still in my head, but louder." },
  },

  fun: [
    { id: "minecraft", name: "Minecraft", asset: "fun.minecraftBlock", color: "#7bc043", favourite: true, note: "My favourite game. I like the creative side, mods and resource packs, and tinkering with how it looks and works." },
    { id: "pickaxe", name: "Pickaxe", asset: "fun.minecraftPickaxe", color: "#9ad1ff", note: "Mining is just really satisfying. That's the whole note." },
    { id: "repo", name: "R.E.P.O.", asset: "fun.repo", color: "#ffd166", note: "A game I play. Better with other people." },
    { id: "gta", name: "GTA V", asset: "fun.gta", color: "#ff8a5c", note: "Grand Theft Auto V is in the rotation." },
    { id: "roblox", name: "Roblox", asset: "fun.roblox", color: "#b8a1ff", note: "Occasionally. Not a daily thing." },
    { id: "controller", name: "Controller", asset: "fun.controller", color: "#7fe0c1", note: "For when keyboard and mouse isn't the move." },
    { id: "headphones", name: "Headphones", asset: "fun.headphones", color: "#ffb3c7", note: "Can't game or build without them." },
    { id: "boxing", name: "Boxing", asset: "fun.boxingGloves", color: "#ff6b57", note: "Boxing and fitness: the offline hobby." },
  ],

  invites: ["Build things together", "Talk technology", "Swap AI and hardware ideas", "Collaborate on projects", "Play some games"],
};

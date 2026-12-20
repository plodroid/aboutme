// Flat drawings used as placeholders until the real PNG exists.
// One graphic language: 3.5px charcoal outline, flat palette fills, viewBox 0 0 120 120.
const C = { ink: "#1F1B19", coral: "#FF6B57", sunset: "#FF8A2B", peach: "#FFD9BF", cream: "#FFF8EF", pink: "#FF7EB6",
  mint: "#7FD8B5", green: "#6DBE45", grass: "#5DA130", dirt: "#8B5A2B", dirt2: "#6E4522", sky: "#8EC9FF", yellow: "#FFC93C", grey: "#B9B0A8", pcb: "#3A5F4A" };
const S = `stroke="${C.ink}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");

export const drawings = {
  avatar: `
    <line x1="60" y1="34" x2="60" y2="16" ${S}/><circle cx="60" cy="13" r="6" fill="${C.yellow}" ${S}/>
    <rect x="14" y="54" width="10" height="22" rx="5" fill="${C.peach}" ${S}/><rect x="96" y="54" width="10" height="22" rx="5" fill="${C.peach}" ${S}/>
    <rect x="22" y="34" width="76" height="64" rx="18" fill="${C.coral}" ${S}/>
    <rect x="32" y="48" width="56" height="26" rx="13" fill="${C.ink}"/>
    <circle cx="47" cy="61" r="6" fill="${C.mint}"/><circle cx="73" cy="61" r="6" fill="${C.mint}"/>
    <path d="M46 84 q14 9 28 0" fill="none" ${S}/>`,

  desktopPc: `
    <rect x="6" y="22" width="72" height="52" rx="6" fill="${C.cream}" ${S}/><rect x="13" y="29" width="58" height="38" rx="3" fill="${C.sky}"/>
    <path d="M14 60 l16 -14 10 8 14 -16 16 22" fill="none" stroke="${C.cream}" stroke-width="3"/>
    <path d="M36 74 l-4 14 h22 l-4 -14" fill="${C.grey}" ${S}/><line x1="24" y1="90" x2="62" y2="90" ${S}/>
    <rect x="84" y="18" width="30" height="74" rx="5" fill="${C.ink}" ${S}/><circle cx="99" cy="32" r="6" fill="${C.coral}"/>
    <line x1="91" y1="48" x2="107" y2="48" stroke="${C.sunset}" stroke-width="3"/><line x1="91" y1="56" x2="107" y2="56" stroke="${C.sunset}" stroke-width="3"/>`,

  cpu: `
    ${rep(6, (i) => `<line x1="${35 + i * 10}" y1="14" x2="${35 + i * 10}" y2="26" ${S}/><line x1="${35 + i * 10}" y1="94" x2="${35 + i * 10}" y2="106" ${S}/><line x1="14" y1="${35 + i * 10}" x2="26" y2="${35 + i * 10}" ${S}/><line x1="94" y1="${35 + i * 10}" x2="106" y2="${35 + i * 10}" ${S}/>`)}
    <rect x="26" y="26" width="68" height="68" rx="6" fill="${C.grey}" ${S}/><rect x="40" y="40" width="40" height="40" rx="3" fill="${C.cream}" ${S}/>
    <path d="M48 66 l8 -16 8 16 M52 60 h8" fill="none" stroke="${C.coral}" stroke-width="3.5" stroke-linecap="round"/>`,

  gpu: `
    <rect x="14" y="80" width="62" height="10" fill="${C.yellow}" ${S}/>
    <rect x="6" y="34" width="108" height="48" rx="7" fill="${C.ink}" ${S}/>
    ${[38, 82].map((cx) => `<circle cx="${cx}" cy="58" r="18" fill="${C.coral}" ${S}/>${rep(5, (i) => `<path d="M${cx} 58 q-4 -10 2 -16" fill="none" stroke="${C.ink}" stroke-width="3" transform="rotate(${i * 72} ${cx} 58)"/>`)}<circle cx="${cx}" cy="58" r="5" fill="${C.ink}"/>`).join("")}`,

  ram: `
    <rect x="6" y="36" width="108" height="38" rx="3" fill="${C.green}" ${S}/>
    ${rep(4, (i) => `<rect x="${14 + i * 25}" y="44" width="18" height="20" rx="2" fill="${C.ink}"/>`)}
    <rect x="8" y="74" width="104" height="9" fill="${C.yellow}" ${S}/><rect x="56" y="74" width="6" height="9" fill="${C.cream}"/>
    <rect x="6" y="26" width="108" height="10" rx="3" fill="${C.coral}" ${S}/>`,

  motherboard: `
    <rect x="12" y="12" width="96" height="96" rx="4" fill="${C.pcb}" ${S}/>
    <rect x="24" y="24" width="32" height="32" rx="2" fill="${C.grey}" ${S}/><rect x="32" y="32" width="16" height="16" fill="${C.cream}"/>
    <rect x="66" y="22" width="7" height="42" fill="${C.cream}" ${S}/><rect x="80" y="22" width="7" height="42" fill="${C.cream}" ${S}/>
    <rect x="24" y="70" width="62" height="7" fill="${C.sunset}" ${S}/><rect x="24" y="86" width="62" height="7" fill="${C.sunset}" ${S}/>
    <circle cx="96" cy="94" r="6" fill="${C.yellow}" ${S}/>`,

  pcCase: `
    <rect x="28" y="8" width="64" height="104" rx="6" fill="${C.ink}" ${S}/>
    <rect x="36" y="16" width="48" height="72" rx="3" fill="${C.sky}"/>
    <circle cx="60" cy="35" r="11" fill="none" stroke="${C.pink}" stroke-width="3.5"/><circle cx="60" cy="67" r="11" fill="none" stroke="${C.pink}" stroke-width="3.5"/>
    <rect x="36" y="96" width="48" height="8" rx="2" fill="${C.coral}"/>`,

  cooling: `
    <rect x="12" y="12" width="96" height="96" rx="14" fill="${C.cream}" ${S}/>
    ${[[24, 24], [96, 24], [24, 96], [96, 96]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${C.grey}" ${S}/>`).join("")}
    <circle cx="60" cy="60" r="38" fill="${C.mint}" ${S}/>
    ${rep(5, (i) => `<path d="M60 60 C60 38 76 30 84 40 C76 50 70 56 60 60Z" fill="${C.ink}" transform="rotate(${i * 72} 60 60)"/>`)}
    <circle cx="60" cy="60" r="9" fill="${C.coral}" ${S}/>`,

  raspberryPi: `
    <rect x="6" y="26" width="98" height="70" rx="7" fill="${C.green}" ${S}/>
    <rect x="18" y="31" width="64" height="10" rx="2" fill="${C.ink}"/>${rep(10, (i) => `<circle cx="${22 + i * 6.2}" cy="36" r="1.6" fill="${C.yellow}"/>`)}
    <rect x="34" y="52" width="26" height="26" rx="2" fill="${C.grey}" ${S}/>
    <rect x="90" y="44" width="26" height="18" fill="${C.grey}" ${S}/><rect x="90" y="66" width="26" height="18" fill="${C.grey}" ${S}/>
    <rect x="16" y="84" width="14" height="10" fill="${C.cream}" ${S}/>
    ${[[14, 34], [96, 34], [14, 88]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${C.cream}"/>`).join("")}`,

  keyboardMouse: `
    <rect x="4" y="42" width="86" height="42" rx="7" fill="${C.cream}" ${S}/>
    ${rep(3, (r) => rep(7, (c) => `<rect x="${11 + c * 11}" y="${48 + r * 9}" width="8" height="7" rx="1.5" fill="${(r + c) % 5 ? C.grey : C.coral}"/>`))}
    <rect x="28" y="78" width="38" height="4" rx="2" fill="${C.grey}"/>
    <rect x="95" y="42" width="22" height="38" rx="11" fill="${C.coral}" ${S}/><line x1="106" y1="42" x2="106" y2="56" ${S}/>`,

  chatgpt: `
    <path d="M20 26 h80 a10 10 0 0 1 10 10 v38 a10 10 0 0 1 -10 10 h-44 l-20 18 v-18 h-16 a10 10 0 0 1 -10 -10 v-38 a10 10 0 0 1 10 -10z" fill="${C.mint}" ${S}/>
    <circle cx="40" cy="55" r="6" fill="${C.ink}"/><circle cx="60" cy="55" r="6" fill="${C.ink}"/><circle cx="80" cy="55" r="6" fill="${C.ink}"/>`,

  claude: `
    ${rep(8, (i) => `<rect x="55" y="12" width="10" height="40" rx="5" fill="${C.coral}" ${S} transform="rotate(${i * 45} 60 60)"/>`)}
    <circle cx="60" cy="60" r="12" fill="${C.coral}"/>`,

  gemini: `<path d="M60 8 C64 46 74 56 112 60 C74 64 64 74 60 112 C56 74 46 64 8 60 C46 56 56 46 60 8Z" fill="${C.sky}" ${S}/>`,

  grok: `<circle cx="60" cy="60" r="46" fill="${C.ink}" ${S}/><line x1="38" y1="88" x2="84" y2="30" stroke="${C.cream}" stroke-width="9" stroke-linecap="round"/>`,

  otherAi: `
    ${rep(4, (i) => `<line x1="${42 + i * 12}" y1="12" x2="${42 + i * 12}" y2="24" ${S}/><line x1="${42 + i * 12}" y1="96" x2="${42 + i * 12}" y2="108" ${S}/>`)}
    <rect x="24" y="24" width="72" height="72" rx="10" fill="${C.yellow}" ${S}/>
    <path d="M48 50 a12 12 0 1 1 16 11 c-4 2 -4 5 -4 9" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="82" r="4" fill="${C.ink}"/>`,

  customAi: `
    <path d="M50 14 h20 M54 14 v32 l-28 46 a8 8 0 0 0 7 12 h54 a8 8 0 0 0 7 -12 l-28 -46 v-32" fill="${C.cream}" ${S}/>
    <path d="M37 76 h46 l10 16 a5 5 0 0 1 -4 8 h-58 a5 5 0 0 1 -4 -8z" fill="${C.pink}"/>
    <circle cx="54" cy="64" r="4" fill="${C.pink}" ${S}/><circle cx="68" cy="54" r="3" fill="${C.pink}" ${S}/>`,

  website: `
    <rect x="8" y="18" width="104" height="84" rx="8" fill="${C.cream}" ${S}/><path d="M8 36 h104" ${S}/>
    <circle cx="20" cy="27" r="3.5" fill="${C.coral}"/><circle cx="31" cy="27" r="3.5" fill="${C.sunset}"/><circle cx="42" cy="27" r="3.5" fill="${C.yellow}"/>
    <rect x="18" y="46" width="52" height="14" rx="2" fill="${C.ink}"/><rect x="18" y="66" width="36" height="6" rx="2" fill="${C.grey}"/><rect x="18" y="78" width="30" height="12" rx="2" fill="${C.coral}"/>
    <rect x="78" y="46" width="24" height="44" rx="3" fill="${C.peach}" ${S}/>`,

  resourcePack: `
    <rect x="16" y="16" width="88" height="88" rx="4" fill="${C.ink}" ${S}/>
    ${rep(4, (r) => rep(4, (c) => `<rect x="${22 + c * 19.5}" y="${22 + r * 19.5}" width="18" height="18" fill="${[C.green, C.dirt, C.sky, C.yellow, C.grey, C.grass, C.dirt2, C.pink][(r * 3 + c) % 8]}"/>`))}`,

  aiAssistant: `
    <rect x="70" y="10" width="44" height="28" rx="8" fill="${C.cream}" ${S}/><path d="M80 38 l-6 10 14 -10" fill="${C.cream}" ${S}/>
    <circle cx="82" cy="24" r="3" fill="${C.ink}"/><circle cx="92" cy="24" r="3" fill="${C.ink}"/><circle cx="102" cy="24" r="3" fill="${C.ink}"/>
    <rect x="12" y="44" width="62" height="56" rx="14" fill="${C.sky}" ${S}/><rect x="22" y="56" width="42" height="20" rx="10" fill="${C.ink}"/>
    <circle cx="34" cy="66" r="4.5" fill="${C.mint}"/><circle cx="52" cy="66" r="4.5" fill="${C.mint}"/><line x1="43" y1="44" x2="43" y2="32" ${S}/><circle cx="43" cy="29" r="4" fill="${C.coral}" ${S}/>`,

  mcBlock: `
    <path d="M60 12 L106 35 L60 58 L14 35Z" fill="${C.green}" ${S}/>
    <path d="M14 35 L60 58 L60 108 L14 85Z" fill="${C.dirt}" ${S}/><path d="M106 35 L60 58 L60 108 L106 85Z" fill="${C.dirt2}" ${S}/>
    <path d="M15 37 L59 59 L59 70 L50 65 L45 71 L36 62 L27 66 L15 57Z" fill="${C.grass}"/><path d="M105 37 L61 59 L61 70 L70 64 L76 70 L86 61 L95 66 L105 56Z" fill="${C.grass}"/>
    ${[[28, 76], [44, 86], [36, 96], [80, 78], [92, 72], [74, 94]].map(([x, y]) => `<rect x="${x}" y="${y}" width="5" height="5" fill="${C.ink}" opacity=".35"/>`).join("")}`,

  pickaxe: `
    <path d="M28 100 L82 46" stroke="${C.ink}" stroke-width="15" stroke-linecap="square"/><path d="M28 100 L82 46" stroke="${C.dirt}" stroke-width="8" stroke-linecap="square"/>
    <path d="M38 22 Q80 14 104 56 L94 62 Q76 34 44 32Z" fill="${C.sky}" ${S}/>`,

  controller: `
    <path d="M30 38 h60 a22 22 0 0 1 21 28 l-8 28 a10 10 0 0 1 -17 4 l-12 -14 h-28 l-12 14 a10 10 0 0 1 -17 -4 l-8 -28 a22 22 0 0 1 21 -28z" fill="${C.cream}" ${S}/>
    <path d="M34 56 v16 M26 64 h16" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="82" cy="58" r="5" fill="${C.coral}" ${S}/><circle cx="92" cy="68" r="5" fill="${C.mint}" ${S}/>`,

  repo: `
    <rect x="16" y="34" width="88" height="62" rx="4" fill="${C.sunset}" ${S}/>
    <path d="M16 54 h88 M44 34 v62 M76 34 v62" ${S}/>
    <path d="M46 34 v-10 a14 10 0 0 1 28 0 v10" fill="none" ${S}/>
    <circle cx="30" cy="104" r="8" fill="${C.grey}" ${S}/><circle cx="90" cy="104" r="8" fill="${C.grey}" ${S}/>`,

  gta: `
    <path d="M8 76 v-10 l18 -6 l18 -16 h36 l18 16 h10 a6 6 0 0 1 6 6 v10z" fill="${C.pink}" ${S}/>
    <path d="M48 50 h28 l10 10 h-46z" fill="${C.sky}" ${S}/>
    <circle cx="32" cy="78" r="11" fill="${C.ink}" ${S}/><circle cx="32" cy="78" r="4" fill="${C.grey}"/><circle cx="92" cy="78" r="11" fill="${C.ink}" ${S}/><circle cx="92" cy="78" r="4" fill="${C.grey}"/>`,

  roblox: `
    <rect x="40" y="10" width="40" height="34" rx="3" fill="${C.yellow}" ${S}/><rect x="50" y="22" width="5" height="5" fill="${C.ink}"/><rect x="65" y="22" width="5" height="5" fill="${C.ink}"/>
    <rect x="34" y="46" width="52" height="36" fill="${C.sky}" ${S}/><rect x="18" y="46" width="14" height="34" fill="${C.yellow}" ${S}/><rect x="88" y="46" width="14" height="34" fill="${C.yellow}" ${S}/>
    <rect x="36" y="84" width="22" height="28" fill="${C.green}" ${S}/><rect x="62" y="84" width="22" height="28" fill="${C.green}" ${S}/>`,

  headphones: `
    <path d="M22 72 v-12 a38 38 0 0 1 76 0 v12" fill="none" stroke="${C.ink}" stroke-width="9" stroke-linecap="round"/>
    <rect x="12" y="62" width="24" height="40" rx="10" fill="${C.coral}" ${S}/><rect x="84" y="62" width="24" height="40" rx="10" fill="${C.coral}" ${S}/>`,

  boxingGloves: `
    <rect x="38" y="78" width="44" height="28" rx="5" fill="${C.cream}" ${S}/><path d="M50 86 h20 M50 96 h20" ${S}/>
    <path d="M34 34 a26 26 0 0 1 52 0 v36 a12 12 0 0 1 -12 12 h-28 a12 12 0 0 1 -12 -12z" fill="${C.coral}" ${S}/>
    <path d="M34 48 a11 11 0 0 0 -2 22 h6" fill="${C.coral}" ${S}/><path d="M46 22 q8 -6 18 -2" fill="none" stroke="${C.cream}" stroke-width="4" stroke-linecap="round"/>`,

  monsterPink: `
    <rect x="34" y="10" width="52" height="100" rx="9" fill="${C.pink}" ${S}/>
    <rect x="38" y="14" width="44" height="7" rx="3" fill="${C.grey}"/><rect x="38" y="99" width="44" height="7" rx="3" fill="${C.grey}"/>
    ${[46, 60, 74].map((x, i) => `<path d="M${x} ${32 + i * 2} l4 18 -5 6 6 26" fill="none" stroke="${C.cream}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`).join("")}`,

  gift: `
    <rect x="18" y="48" width="84" height="58" rx="4" fill="${C.coral}" ${S}/><rect x="12" y="34" width="96" height="18" rx="4" fill="${C.sunset}" ${S}/>
    <rect x="54" y="34" width="12" height="72" fill="${C.yellow}" ${S}/>
    <path d="M60 34 c-6 -18 -26 -20 -24 -8 c2 8 14 8 24 8 c10 0 22 0 24 -8 c2 -12 -18 -10 -24 8z" fill="${C.yellow}" ${S}/>`,
};

export const svg = (id, label = "") =>
  `<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false"${label ? ` data-draw="${id}"` : ""}>${drawings[id] ?? drawings.gift}</svg>`;

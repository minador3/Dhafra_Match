/**
 * Bespoke inline SVG illustrations tailored to each Al Dhafra producer category.
 * Eliminates fragile external image URLs and maintains visual cohesion.
 */

const PALETTES = {
  "dates-farms": {
    sky: "#efe5d1",
    duneBack: "#dcc49e",
    duneFront: "#c59f6d",
    accent: "#1e5b41",
    highlight: "#a85224"
  },
  "honey-food": {
    sky: "#f3e7cf",
    duneBack: "#e2c28b",
    duneFront: "#c99749",
    accent: "#8f4a1c",
    highlight: "#1e5b41"
  },
  "handcrafts": {
    sky: "#ede4d8",
    duneBack: "#d4b79c",
    duneFront: "#b27d58",
    accent: "#a85224",
    highlight: "#1e5b41"
  },
  "family-hosting": {
    sky: "#ece6d9",
    duneBack: "#cfd4c2",
    duneFront: "#9fb095",
    accent: "#1e5b41",
    highlight: "#a85224"
  }
};

export function createProducerIllustration(producer) {
  const palette = PALETTES[producer.category] || PALETTES["dates-farms"];

  const motifMap = {
    "dates-farms": `
      <g transform="translate(220, 48)">
        <path d="M20 132 C22 92, 26 68, 30 42" stroke="${palette.accent}" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path d="M30 42 C10 26, -8 30, -18 44" stroke="${palette.accent}" stroke-width="3.5" stroke-linecap="round" fill="none"/>
        <path d="M30 42 C14 18, -4 14, -14 22" stroke="${palette.accent}" stroke-width="3.5" stroke-linecap="round" fill="none"/>
        <path d="M30 42 C48 24, 66 28, 76 42" stroke="${palette.accent}" stroke-width="3.5" stroke-linecap="round" fill="none"/>
        <path d="M30 42 C46 16, 64 14, 74 22" stroke="${palette.accent}" stroke-width="3.5" stroke-linecap="round" fill="none"/>
        <circle cx="24" cy="54" r="4" fill="${palette.highlight}"/>
        <circle cx="35" cy="56" r="4" fill="${palette.highlight}"/>
      </g>
    `,
    "honey-food": `
      <g transform="translate(214, 58)">
        <polygon points="26,8 46,20 46,42 26,54 6,42 6,20" fill="none" stroke="${palette.accent}" stroke-width="3"/>
        <polygon points="62,28 82,40 82,62 62,74 42,62 42,40" fill="${palette.accent}" fill-opacity="0.16" stroke="${palette.accent}" stroke-width="3"/>
        <polygon points="26,54 46,66 46,88 26,100 6,88 6,66" fill="none" stroke="${palette.accent}" stroke-width="3"/>
      </g>
    `,
    "handcrafts": `
      <g transform="translate(190, 56)">
        <rect x="0" y="18" width="120" height="68" rx="8" fill="none" stroke="${palette.accent}" stroke-width="3"/>
        <path d="M18 18 L38 52 L18 86 M50 18 L70 52 L50 86 M82 18 L102 52 L82 86" stroke="${palette.accent}" stroke-width="3" fill="none"/>
        <circle cx="38" cy="52" r="4" fill="${palette.highlight}"/>
        <circle cx="70" cy="52" r="4" fill="${palette.highlight}"/>
      </g>
    `,
    "family-hosting": `
      <g transform="translate(205, 54)">
        <path d="M10 86 L45 34 L80 86 Z" fill="${palette.accent}" fill-opacity="0.14" stroke="${palette.accent}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M45 34 L45 86" stroke="${palette.accent}" stroke-width="2.5"/>
        <circle cx="45" cy="22" r="6" fill="${palette.highlight}"/>
      </g>
    `
  };

  const motif = motifMap[producer.category] || motifMap["dates-farms"];

  return `
    <svg viewBox="0 0 480 220" role="img" aria-label="${producer.name} in ${producer.area}">
      <rect width="480" height="220" fill="${palette.sky}" />
      <circle cx="388" cy="54" r="24" fill="${palette.highlight}" fill-opacity="0.22" />
      <path d="M0 156 Q 130 118, 260 150 T 480 138 L 480 220 L 0 220 Z" fill="${palette.duneBack}" />
      <path d="M0 176 Q 170 144, 320 174 T 480 162 L 480 220 L 0 220 Z" fill="${palette.duneFront}" />
      ${motif}
    </svg>
  `;
}

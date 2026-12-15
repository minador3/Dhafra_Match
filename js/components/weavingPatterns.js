/**
 * Serene Desert Weaving SVG motifs:
 * Repeating Al Sadu geometric bands, brand emblem, and fallback photo art.
 */

export function renderSaduStripSvg(width = 1200, height = 14) {
  const step = 28;
  const count = Math.ceil(width / step) + 1;
  const cy = height / 2;
  let pattern = "";

  for (let i = 0; i < count; i++) {
    const x = i * step;
    const cx = x + step / 2;
    pattern += `
      <polygon points="${cx - 9},${cy} ${cx},${cy - 4.5} ${cx + 9},${cy} ${cx},${cy + 4.5}"
        fill="none" stroke="#B57654" stroke-opacity="0.55" stroke-width="1.1"/>
      <polygon points="${cx - 3.5},${cy} ${cx},${cy - 2} ${cx + 3.5},${cy} ${cx},${cy + 2}"
        fill="#4B6B58" fill-opacity="0.55"/>
      <circle cx="${x}" cy="${cy}" r="1.4" fill="#C9A875" fill-opacity="0.8"/>
    `;
  }

  return `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
    <line x1="0" y1="1.5" x2="${width}" y2="1.5" stroke="#C9A875" stroke-opacity="0.45" stroke-width="0.8"/>
    <line x1="0" y1="${height - 1.5}" x2="${width}" y2="${height - 1.5}" stroke="#C9A875" stroke-opacity="0.45" stroke-width="0.8"/>
    ${pattern}
  </svg>`;
}

export function renderBrandEmblemSvg() {
  return `<svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
    <polygon points="14,2 26,14 14,26 2,14" stroke="#B57654" stroke-width="1.6" fill="#EAE1D2"/>
    <polygon points="14,7 21,14 14,21 7,14" stroke="#4B6B58" stroke-width="1.5" fill="#FFFCF6"/>
    <polygon points="14,11 17,14 14,17 11,14" fill="#B57654"/>
  </svg>`;
}

export const FALLBACK_ART_DATA_URI =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#F4EFE6"/>
          <stop offset="100%" stop-color="#DDD0BC"/>
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#bg)"/>
      <path d="M0 360 Q220 290 420 340 T800 310 L800 500 L0 500 Z" fill="#C9A875" fill-opacity="0.35"/>
      <path d="M0 410 Q280 355 560 400 T800 385 L800 500 L0 500 Z" fill="#B57654" fill-opacity="0.25"/>
    </svg>`
  );

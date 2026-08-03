// Provisional Connect logo (hexagon + wordmark). Swap for official SVG when available.
// #hexPath and #wordmark are animated by the hero intro (GSAP).
export const logoSVG = `
<svg viewBox="0 0 400 470" fill="none" xmlns="http://www.w3.org/2000/svg" class="logo" role="img" aria-label="Billboard Connect — Summit Buenos Aires">
  <defs>
    <linearGradient id="hexgrad" x1="44" y1="130" x2="356" y2="310" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#B537F2"/>
      <stop offset="0.5" stop-color="#6E5BF2"/>
      <stop offset="1" stop-color="#22B4E8"/>
    </linearGradient>
  </defs>
  <path id="hexPath" d="M200 40 L356 130 L356 310 L200 400 L44 310 L44 130 Z"
        stroke="url(#hexgrad)" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"
        pathLength="1" style="stroke-dasharray:1; stroke-dashoffset:1;"/>
  <circle id="hexDot" cx="200" cy="400" r="9" fill="#22B4E8"/>
  <g id="wordmark" style="opacity:0;">
    <text x="200" y="182" text-anchor="middle" fill="#fff" font-family="'Archivo Black',sans-serif" font-size="40" letter-spacing="-1">billboard<tspan font-size="15" dy="-18">AR</tspan></text>
    <text x="200" y="256" text-anchor="middle" fill="#fff" font-family="'Archivo Black',sans-serif" font-size="60" letter-spacing="2" textLength="300" lengthAdjust="spacingAndGlyphs">CONNECT</text>
    <text x="200" y="292" text-anchor="middle" fill="#c9c9d2" font-family="'Space Mono',monospace" font-size="13" letter-spacing="6">SUMMIT BUENOS AIRES</text>
  </g>
</svg>`

# Billboard Connect 2026 Landing — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Use the `threejs-*` and `frontend-design` skills during execution.

**Goal:** Build a static, deploy-ready (Hostinger → connect.billboard.ar) event landing for Billboard Connect 2026, faithful to Connect's aesthetic, with professional Three.js + GSAP animations throughout.

**Architecture:** Vite (vanilla) → builds to a static `dist/` uploadable to Hostinger. Three.js for 3D/light scenes (hero, reveal curtain, amplification diagram), GSAP + ScrollTrigger for scroll choreography, Lenis for smooth scroll. Data-driven speaker reveal via `panels.json`. Lazy-init WebGL per section for performance.

**Tech Stack:** HTML/CSS/JS (ES modules), Vite, three, gsap (+ScrollTrigger), lenis. No runtime backend (form posts to a service TBD).

**Verification model (frontend-adapted):** each task ends with (a) `npm run dev` renders the section, (b) **zero console errors**, (c) a visual check (I screenshot via the browser tool and/or send to Franco), (d) perf sanity on the hero. Commit after each green task.

---

## Phase 0 — Scaffold & Design System

### Task 0.1: Vite project scaffold
**Files:** Create `package.json`, `vite.config.js`, `index.html`, `src/main.js`, `src/styles/base.css`; dirs `src/{scenes,sections,lib,data}`, `public/assets/{brand,gallery,speakers}`.
- Step 1: `npm create vite@latest . -- --template vanilla` (in `Connect/`), clean boilerplate.
- Step 2: `npm i three gsap lenis` ; `npm i -D vite`.
- Step 3: `npm run dev` → blank page loads, no console errors.
- Step 4: Commit `chore: vite scaffold + deps`.

### Task 0.2: Design tokens + global CSS
**Files:** Create `src/styles/tokens.css`, `src/styles/base.css`, `public/assets/grain.svg`.
- Tokens: bg `#08080D`, surfaces, gradient stops magenta `#B537F2` → cyan `#22B4E8`, `--grain-opacity:.15`, spacing/type scale, easing `cubic-bezier(.16,1,.3,1)`.
- Grain overlay: fixed full-screen SVG-noise layer at low opacity (animated flicker).
- Verify: tokens applied to `<body>` (dark bg + visible grain), no console errors. Commit.

### Task 0.3: Typography + provisional logo
**Files:** `src/styles/fonts.css`, `src/components/logo.svg` (or inline SVG component).
- Web fonts: condensed heavy display (e.g. Anton/Archivo Expanded) + monospace (Space Mono). `@font-face` slots reserved for brand fonts.
- Recreate the **hexagon + "CONNECT" + "SUMMIT BUENOS AIRES"** as SVG with the gradient stroke; "billboard" as placeholder text until real asset arrives.
- Verify: logo renders crisp at multiple sizes. Commit.

### Task 0.4: Motion foundation (Lenis + GSAP + scene manager)
**Files:** `src/lib/scroll.js` (Lenis+ScrollTrigger sync), `src/lib/sceneManager.js` (lazy per-section WebGL via IntersectionObserver), `src/lib/reducedMotion.js`.
- Wire Lenis → ScrollTrigger.update; global reveal helper (`stagger .08, power2.out, start 'top 85%'`).
- `prefers-reduced-motion` guard that disables non-essential motion.
- Verify: a test element reveals on scroll; reduced-motion disables it. Commit.

## Phase 1 — Hero (first visible deliverable) 🎯
**Files:** `src/scenes/HeroScene.js`, `src/sections/hero.js`, `index.html` hero markup, `src/styles/hero.css`.
Skills: `threejs-fundamentals`, `threejs-lighting`, `threejs-postprocessing`, `threejs-shaders`, `threejs-animation`.

- **T1.1** Scene/camera/renderer + resize + grain shader pass (postprocessing). Verify: grainy dark canvas.
- **T1.2** Volumetric spotlights (SpotLight + cone/god-ray via postprocessing bloom) sweeping from top; selective shadows only on key light. Verify: light beams sweep, 60fps desktop.
- **T1.3** Hexagon draw-in (animated stroke) + wordmark "ignite" (mask/opacity reveal) via GSAP timeline. Verify: logo assembles on load.
- **T1.4** Particles/haze (Points, no shadows). Verify: subtle floating haze.
- **T1.5** GSAP scroll **camera rig** (scrub) → lights settle as user scrolls. Verify: scrubbed camera move.
- **T1.6** Hero DOM overlay: "24 de septiembre · Usina del Arte · Buenos Aires" + CTAs ("Ver line-up" / "Quiero ser sponsor") + optional countdown. Verify: content legible over scene.
- **T1.7** Mobile fallback (fewer particles / static gradient+grain if low perf) + reduced-motion. Verify: mobile viewport OK.
- **Commit** after each; screenshot hero → send to Franco for direction sign-off.

## Phase 2 — Speaker reveal (data-driven, 1 panel/week)
**Files:** `src/data/panels.json`, `src/sections/lineup.js`, `src/scenes/RevealCurtain.js`, `src/styles/lineup.css`.
- **T2.1** `panels.json` from ZIP1 content: 9 panels {título, horario, moderador, speakers[{nombre,empresa,cargo,bio,foto}], revealDate, locked}. Optimize speaker photos → `public/assets/speakers/`.
- **T2.2** Card grid + locked card (blur + animated grain + hex-lock pulse + shimmer teaser + mono countdown to next reveal).
- **T2.3** Reveal animation: light-curtain (two spotlights part) + shader dissolve of blur + photos in (scale/parallax) + name typewriter/char-stagger + particle burst.
- **T2.4** Progress bar "N/9" (gradient) + email capture ("Enterate primero").
- **T2.5** Hover: 3D tilt + traced gradient border. Reveal state driven by date compare (locked until revealDate).
- Verify each: renders, unlocking a panel plays full animation, no console errors. Commit per task.

## Phase 3 — Recap 2025 + galería
**Files:** `src/sections/recap.js`, `src/scenes/Gallery.js`, optimize ZIP2 photos → `public/assets/gallery/`.
- Stats count-up (+300…); cinematic gallery (parallax 3D + light leaks + grain); hover ripple/displacement (shader); pinned horizontal "film strip" (GSAP pin+scrub, Ken Burns); closing-show highlight (La T y la M) with stage glow.

## Phase 4 — Experiencia + Edición 2026
**Files:** `src/sections/experience.js`, `src/sections/edition2026.js`.
- Icon blocks (Paneles/Workshops/Networking/After Connect) with reveal + light accents; Usina del Arte block ("damos un paso más").

## Phase 5 — Marcas + Amplificación
**Files:** `src/sections/brands.js`, `src/scenes/Amplification.js`.
- 4 pillars (Presencia/Experiencias/Relacionamiento/Amplificación) hover-light cards; metrics count-up (+10M/+150M/+5M/+15) with glow pulse; **Amplification diagram** (brand center → beams/particles radiating to IG/YouTube/TikTok/prensa/influencers) as pinned scroll-built scene (`threejs-geometry` points/lines + bloom).

## Phase 6 — Empresas + Testimonios + CTA/Form
**Files:** `src/sections/companies.js`, `src/sections/testimonials.js`, `src/sections/cta.js`.
- Logo grid (pending logos); testimonials (empresas/speakers/asistentes); CTA form (nombre, empresa, ejecutivo dropdown → brand team; mediakit download; sticky CTA). Form target TBD.

## Phase 7 — Polish, performance, mobile, deploy
- Global perf pass (lazy WebGL, dispose scenes offscreen, texture sizes), mobile QA, a11y (contrast, focus, reduced-motion), Lighthouse; `npm run build` → upload `dist/` to Hostinger (connect.billboard.ar). Deploy notes in README.

## Pending from client (non-blocking; provisional meanwhile)
Logo SVG/PNG + brand fonts; company logos; testimonials copy; mediakit PDF; form endpoint; confirm 2026 speaker photos vs 2025.

## Out of scope (later)
Landing Comercial/Sponsors (separate page); Approach B full-immersive in `experiments/approach-b/`.

# Billboard Connect 2026 — Rediseño Corporativo (v2) · Design + Plan

**Fecha:** 2026-08-03 (pm) · **Estado:** Aprobado (Franco; feedback de Gonza Luzza) · **Deadline:** miércoles (activación web)

## 1. Pivot
Gonza (Billboard) revisó el hero v1 (luces de escenario): *"esas luces yo las sacaría… es un evento muy corporativo, no es un festival"*. Debe transmitir **auditorio y speakers**. Referencia ideal: **billboardlatinmusicweek.com** (oscuro premium, fotografía protagonista, tipografía bold, CTAs directos). También: BOmm, Endeavor, Social Media Day, Women in Music.

**Se mantiene:** identidad Connect (oscuro, gradiente magenta→cyan, hexágono, grano sutil), Three.js en toda la página (sobrio), **reveal semanal de paneles**, stack (Vite + three + gsap + lenis), deploy estático a Hostinger.

**Se va:** show de luces, bloom alto, coreografía de ignición. (Preservado en git `34aeeb1`; experimento "full-immersive B" descartado.)

## 2. Decisiones del cliente (2026-08-03)
- **Hero:** fotos 2025 con profundidad 3D (threejs-textures), overlay oscuro + grano; movimiento lentísimo.
- **Fecha/lugar:** "24 de septiembre · Buenos Aires" — venue como **config editable** (confirmación pendiente).
- **CTAs Participá/Marcas:** formulario simple en la landing → mail Billboard (endpoint configurable; fallback mailto). 
- CTA primario del hero: **"VER SPEAKERS"** (no "line-up"). **Countdown obligatorio** en el primer scroll.

## 3. Estructura v2
1. **Nav sticky** — logo + Speakers · Agenda · 2025 · Participá · Marcas + CTA "Participá"
2. **Hero** — foto auditorio 2025 con capas de profundidad (Ken Burns lento + parallax mouse) + lockup + tagline + **24 SEP · Buenos Aires** + **countdown** (D/H/M/S, mono) + [VER SPEAKERS] [QUIERO SER SPONSOR]
3. **Qué es Connect** — texto institucional + 4 indicadores count-up (900 asistentes esperados · paneles · networking · workshops)
4. **Speakers** — grilla por panel; revelados: cards con foto (grayscale→color hover), nombre, cargo/empresa, chip de panel; bloqueados: card oscura elegante (hex outline + "PRÓXIMAMENTE" + fecha), **1 panel/semana** vía `panels.json` (revealDate); progreso "N de 9 anunciados" + captura de mail "Enterate primero"
5. **Agenda** — 9 bloques temáticos con chips de color (sin horarios firmes: "agenda completa próximamente")
6. **Así fue 2025** — stats (+300 asistentes, 1ª edición, pitch A&R) + galería de fotos con parallax 3D sutil
7. **Participá** — 3 caminos: Industria / Estudiantes / Músicos → form por segmento
8. **Marcas** — pilares (Presencia/Experiencias/Relacionamiento/Amplificación) + métricas (@billboardar: +10M/+150M/+5M/+15) + logos empresas + form → ejecutivo brand
9. **Footer** — contactos, redes, legal

## 4. Three.js (sobrio, siempre)
- **Hero:** planos con texturas de foto (SRGBColorSpace, anisotropy) en 2-3 capas de profundidad; zoom 1.00→1.06 en ~18s yoyo; parallax de cámara con mouse ±1.5%; hexágono wireframe fino con gradiente, rotación lentísima, como acento lateral; SIN bloom o ≤0.25; grano global (overlay existente).
- **Galería 2025:** tira de planos-foto en canvas, desplazamiento horizontal scroll-driven (GSAP scrub), micro-tilt por posición.
- **Acentos:** línea/red de nodos sutil en "Participá" (metáfora conectar), count-ups GSAP, reveals fade+rise (patrón librería: stagger .08, power2.out).
- Skills: `threejs-textures` (cargado), `threejs-animation`, `threejs-geometry`, `threejs-fundamentals`; `postprocessing` solo si el grano/viñeta lo pide.
- Perf: pixelRatio ≤1.75 (1.25 mobile), texturas ≤2048px, JPEG q~78 (~1600w hero, ~900w gallery, ~600w speakers), lazy-init por sección, `prefers-reduced-motion` → estados finales.

## 5. Datos
- `src/data/config.js` — EVENT_DATE (2026-09-24T12:00-03:00), CITY "Buenos Aires", VENUE "" (editable), FORM_ENDPOINT "" (fallback mailto brandpartnerships@billboard.ar), mails por segmento.
- `src/data/panels.json` — 9 paneles del ZIP 2025 {id, titulo, chipColor, moderador, speakers[{nombre, cargo, empresa, bio, foto?}], revealDate, estado}. Lanzamiento: panel 1 (Artista & Productor: Luana Figueredo + Estani, hay fotos) revelado; resto semanal. Sin foto → placeholder iniciales+hex.
- Fotos: curaduría visual de `Fotos_General` (thumbnails → Read → elegir ~10-14), optimización con Pillow a `public/assets/{hero,gallery}/`; speakers desde `reference/0- 2025/` a `public/assets/speakers/`.

## 6. Plan de ejecución (orden, commits por fase)
1. Design doc (este) — commit
2. Assets: Pillow, extracción selectiva, curaduría visual, optimización — commit
3. Config + panels.json + fonts (Archivo body) — commit
4. Hero v2 (PhotoDepthScene + countdown + nav) — **verificar con captura** — commit
5. Speakers + reveal — verificar — commit
6. Qué es + Agenda + 2025 galería — verificar — commit
7. Participá + Marcas + forms + footer — verificar — commit
8. Mobile/reduced-motion/perf pass + `npm run build` → guía de deploy Hostinger — commit

## 7. Verificación
Cada fase: dev server sin errores de consola + captura de frame vía pipeline (save-server puerto 61999) + revisión visual propia antes de reportar. Countdown testeado con fecha mock. Forms: validación + fallback mailto verificado.

## 8. Pendientes del cliente (no bloquean)
Venue confirmado · SVG/fuentes oficiales del logo · endpoint de forms (Formspree/otro) · logos empresas 2025 · testimonios · mediakit PDF · charla con Sol (mañana) puede traer ajustes.

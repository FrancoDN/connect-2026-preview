# Billboard Connect 2026 — Landing (Evento) · Design Doc

**Fecha:** 2026-08-03 · **Estado:** Aprobado por el cliente (Franco) · **Autor:** Claude + Franco

## 1. Objetivo
Landing del evento **Billboard Connect 2026** ("Summit Buenos Aires"), fiel a la identidad visual de Connect, con **animaciones profesionales de Three.js** a lo largo de toda la página. Enfoque **A ("Escenario en la oscuridad")**: Three.js donde suma impacto (hero, reveal de speakers, amplificación) + cuerpo 2D rápido con grano y gradiente.

## 2. Datos del evento
- **Fecha:** 24 de septiembre de 2026
- **Lugar:** Usina del Arte, Buenos Aires
- **Escala:** ~900 asistentes esperados (2025 = 1ª edición, +300 asistentes, 20/11/2025, CDI – Parque de Innovación)
- Logo mantiene subtítulo "SUMMIT BUENOS AIRES".

## 3. Hosting / entrega
Sitio **estático** (HTML + CSS + JS, Three.js + GSAP incluidos). Deploy a **`connect.billboard.ar`** (subdominio en Hostinger) vía File Manager/FTP. Sin backend obligatorio (el form puede ir a un endpoint/servicio; a definir).

## 4. Sistema visual
- **Fondo:** casi-negro azulado `#08080D` (evitar `#000000` puro). Base `#050506`, elevado `#0a0a0c`.
- **Gradiente firma:** magenta `#B537F2` → violeta → cyan `#22B4E8`.
- **Grano/ruido:** siempre encima (shader en escenas 3D, SVG/CSS noise en el resto, `--grain-opacity: ~0.15`).
- **Tipografía:** display condensada pesada (títulos tipo "CONNECT") + **monospace** (labels, horarios, bajadas). Sustitutos web hasta tener las fuentes oficiales; **pendiente: fuentes de marca**.
- **Motivos:** hexágono, líneas de gradiente, chips de color por panel (como el cronograma de IG).
- **Easing base:** `cubic-bezier(0.16, 1, 0.3, 1)` (expo.out) para movimientos premium.

## 5. Stack técnico
- **Three.js** (WebGL): luces de escenario, reveal de logo, cortinas, partículas, diagrama de amplificación.
- **GSAP + ScrollTrigger:** coreografía por scroll (reveals, count-ups, secciones pinned, **camera rig** scroll-driven — NO OrbitControls para reveals scripteados).
- **Lenis:** smooth scroll con inercia.
- **Grano:** shader / SVG noise.
- Skills instalados: `threejs-{animation,lighting,postprocessing,shaders,geometry,materials,textures,interaction,loaders,fundamentals}` + `ui-ux-pro-max`.

## 6. Arquitectura de secciones (Landing Evento)
1. **Hero** — reveal de logo con luces de escenario (Three.js) + fecha/lugar + CTAs ("Ver line-up" / "Quiero ser sponsor"). Countdown opcional.
2. **¿Qué es Connect?** + 4 indicadores (900 asistentes · paneles · networking · workshops).
3. **LINE-UP 2026 — el reveal** (pieza central; ver §7).
4. **Así fue 2025** — stats (+300, pitch A&R…) + galería (fotos ZIP2).
5. **Un recorrido por la experiencia** — Paneles / Workshops / Networking / After Connect.
6. **La edición 2026** — Usina del Arte, "damos un paso más".
7. **Oportunidades para marcas + Amplificación** (anotación #2; ver §8).
8. **Empresas participantes** — grilla de logos.
9. **Testimonios** — empresas / speakers / asistentes.
10. **CTA final** — "Formá parte de Connect 2026" + formulario (nombre, empresa, desplegable de ejecutivo → equipo brand) + descargar mediakit. CTA sticky.

## 7. Mecánica de reveal de speakers (1 panel/semana)
- **Data-driven:** un archivo (`panels.json`) con los **9 paneles** (título, horario, moderador, speakers {nombre, empresa, cargo, bio, foto}, `revealDate`, `locked`). Fuente: ZIP1 (`reference/0- 2025/`). Actualizar el reveal = editar ese archivo.
- **Bloqueado:** card borrosa, grano animado, hex-candado pulsante, shimmer teaser periódico, countdown en mono al próximo reveal.
- **Desbloqueo (semanal):** cortina de luz (2 spotlights se abren) → dissolve del blur (shader) → fotos entran (scale+parallax) → nombre en typewriter/char-stagger → burst de partículas → spotlight sobre el panel.
- **Estado:** barra de progreso con gradiente "N / 9 paneles" + captura de mail "Enterate primero".
- **Hover speaker:** tilt 3D, borde gradiente trazado, glint.
- Line-up 2026 = los 9 paneles del ZIP (decisión del cliente): De la idea a la canción; Producción Mix & Master; Management Artístico; Derechos de Autor; Distribución Digital/Farolatino; Artistas & Repertorio; Marketing/Booking; Videoclips & Narrativa Audiovisual; Cómo conectar con la Audiencia Digital.

## 8. Oportunidades para marcas + Amplificación (anotación #2)
- 4 pilares: **Presencia / Experiencias / Relacionamiento / Amplificación** (cards que se encienden en hover).
- **Métricas oficiales** con count-up + pulso de glow: **+10M seguidores · +150M alcance mensual · +5M interacciones mensuales · +15 países** (@billboardar).
- **Diagrama "Amplificación":** logo de marca al centro, haces/partículas que irradian a íconos (IG, YouTube, TikTok, prensa, influencers) — sección pinned que se arma con el scroll. Contenido: nota en billboard.ar, posteos @billboardar, aftermovie/YouTube, TikTok, newsletter + **prensa presente** + **influencers/creadores asistentes**.

## 9. Capa de animación global
Smooth scroll (Lenis); reveals con stagger (`power2.out`, `start 'top 85%'`); parallax de capas decorativas (scrub, `yPercent 8-12`, nunca en texto); grano vivo; spotlight que sigue el cursor; hexágono como progreso de scroll; wipes de luz entre secciones.

## 10. Performance & accesibilidad
- Un canvas WebGL compartido; **lazy-init por sección** (IntersectionObserver).
- **Selective shadows** (sombras solo en luz clave + meshes hero; nunca en partículas).
- Mobile: menos partículas, sin blur pesado, o fallback CSS/video.
- Respetar `prefers-reduced-motion` (desactivar animaciones no esenciales).
- Objetivo: fluido en celu de gama media; buen LCP (hero no debe bloquear el render inicial).

## 11. Assets & contenido
- **ZIP1** → `reference/0- 2025/`: fotos + bios + descripción de 9 paneles (por panel). Extraído.
- **ZIP2** (`Fotos_General`, ~1GB, ~76 fotos hi-res): pendiente extraer + **optimizar para web** (galería/fondos).
- **Pendiente del cliente:** logo en **SVG/PNG** (hexágono + "billboard CONNECT"), **fuentes oficiales**, logos de empresas participantes, testimonios, mediakit (PDF), destino del formulario.

## 12. Fuera de alcance (por ahora)
- **Landing Comercial/Sponsors** (se hace después, como página aparte ej. `/marcas`).
- **Approach B** (full-immersive 3D): se construye luego en `Connect/experiments/approach-b/` para comparar.

## 13. Orden de construcción
1. Scaffold del proyecto + sistema de diseño (tokens, grano, fuentes, logo SVG provisorio).
2. **Hero** (prototipo andando para validar dirección). ← primer entregable visible
3. Reveal de speakers (data-driven + animaciones).
4. Recap 2025 + galería.
5. Experiencia + edición 2026.
6. Oportunidades para marcas + amplificación.
7. Empresas + testimonios + CTA/form.
8. Pulido, performance, mobile, deploy a Hostinger.

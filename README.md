# Billboard Connect 2026 — Landing

Landing del evento (24 de septiembre 2026 · Buenos Aires) para **connect.billboard.ar**.
Stack: Vite + Three.js + GSAP + Lenis. Sitio 100% estático — no necesita Node en el hosting.

## Comandos

```bash
npm install        # una sola vez
npm run dev        # desarrollo (localhost)
npm run build      # genera dist/ listo para subir
npm run preview    # prueba local del build
```

## 🚀 Deploy a Hostinger (connect.billboard.ar)

1. `npm run build` → queda todo en `dist/`
2. Entrar a **hPanel → Dominios → connect.billboard.ar → Administrador de archivos**
   (o FTP con las credenciales del subdominio)
3. Subir **el contenido de `dist/`** (no la carpeta `dist` en sí) a la raíz del subdominio
   (`public_html/` del subdominio). Deben quedar `index.html` y `assets/` en la raíz.
4. Listo. No hay backend ni base de datos.

> Tip: para actualizar, volver a subir `index.html` y `assets/` pisando lo anterior.

## ✏️ Edición de contenido (sin tocar código)

### Revelar un panel (el ritual semanal)
Editar [`src/data/panels.json`](src/data/panels.json): cada panel tiene `revealDate`
(formato `AAAA-MM-DD`). Cuando la fecha llega, el panel aparece automáticamente con
sus speakers **en la próxima visita** — pero como el sitio es estático, conviene:
1. Ajustar la fecha (o adelantarla) si hace falta
2. `npm run build`
3. Subir `dist/` de nuevo

También se pueden editar nombres, cargos, bios y fotos ahí mismo.
Fotos de speakers: JPG 600×750 en `public/assets/speakers/`, y en el JSON va el
nombre de archivo sin extensión (`"foto": "luana-figueredo"`).

### Fecha, venue, mails, métricas
Todo en [`src/data/config.js`](src/data/config.js):
- `VENUE`: hoy está vacío — al confirmarse, completar (ej. `'Usina del Arte'`) y aparece solo
- `EVENT_DATE`: objetivo del countdown
- `FORM_ENDPOINT`: URL de Formspree u otro servicio de forms. **Vacío = fallback mailto**
  (abre el correo del visitante hacia `BRAND_EMAIL`)
- `EXECUTIVES`: el desplegable del form comercial
- `METRICS` / `INDICATORS`: los números de las secciones

### Fotos de hero y galería
`public/assets/hero/` (hero-main / hero-mobile / about-bg) y `public/assets/gallery/` (g1…g8).
Reemplazar por otros JPG manteniendo los nombres. Recomendado: ~1900px de ancho el hero,
~1100px la galería, calidad 75-80.

## Estructura

```
src/
  data/config.js      ← datos editables del evento
  data/panels.json    ← paneles + speakers + fechas de reveal
  scenes/             ← escenas Three.js (hero fotográfico, tira de galería)
  sections/           ← lógica por sección (hero, speakers, contenido, galería)
  lib/                ← scroll suave + reveals (GSAP), forms
  styles/             ← tokens de diseño + estilos
public/assets/        ← fotos optimizadas y marca
docs/plans/           ← design docs y planes
reference/            ← material fuente (NO se deploya; está en .gitignore)
```

## Pendientes conocidos

- **Logo oficial**: los SVG recibidos el 03/08 vienen con un raster parcial adentro
  (solo media silueta del hexágono). Pedir re-export vectorial. Mientras tanto el
  lockup está recreado en HTML/SVG.
- `FORM_ENDPOINT` sin configurar (los forms abren mailto).
- Logos de empresas participantes 2025 y testimonios: secciones previstas en el
  design doc, se agregan cuando haya material.

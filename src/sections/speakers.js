import data from '../data/panels.json'
import { wireForm } from '../lib/forms.js'

const MESES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC']

function fmtReveal(dateStr) {
  const d = new Date(dateStr + 'T00:00:00-03:00')
  return `${d.getDate()} ${MESES[d.getMonth()]}`
}

function initials(nombre) {
  return nombre
    .replace(/[“”"]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
}

const HEX_SVG = `
<svg class="hex" viewBox="0 0 40 44" aria-hidden="true">
  <defs>
    <linearGradient id="lockhex" x1="0" y1="0" x2="40" y2="44" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#B537F2"/>
      <stop offset="1" stop-color="#22B4E8"/>
    </linearGradient>
  </defs>
  <path d="M20 2 L37 12 L37 32 L20 42 L3 32 L3 12 Z" fill="none" stroke="url(#lockhex)" stroke-width="2" stroke-linejoin="round"/>
  <circle cx="20" cy="42" r="2.2" fill="#22B4E8"/>
</svg>`

function speakerCard(sp) {
  const media = sp.foto
    ? `<img src="/assets/speakers/${sp.foto}.jpg" alt="${sp.nombre}" loading="lazy" />`
    : `<div class="ph" aria-hidden="true">${initials(sp.nombre)}</div>`
  return `
  <figure class="speaker-card">
    <div class="speaker-card__media">${media}</div>
    <figcaption>
      <p class="name">${sp.nombre}</p>
      <p class="role">${sp.cargo}</p>
      <p class="org">${sp.empresa}</p>
    </figcaption>
  </figure>`
}

export function initSpeakers() {
  const root = document.getElementById('panels-root')
  if (!root) return

  const now = new Date()
  const panels = [...data.panels].sort((a, b) => a.orden - b.orden)
  const revealed = panels.filter((p) => new Date(p.revealDate + 'T00:00:00-03:00') <= now)
  const locked = panels.filter((p) => new Date(p.revealDate + 'T00:00:00-03:00') > now)

  // progreso
  const fill = document.getElementById('progress-fill')
  const label = document.getElementById('progress-label')
  label.textContent = `${revealed.length} de ${panels.length} paneles anunciados`
  requestAnimationFrame(() => {
    fill.style.width = `${(revealed.length / panels.length) * 100}%`
  })

  // paneles revelados
  const revealedHTML = revealed
    .map(
      (p) => `
    <article class="panel-block reveal">
      <div class="panel-block__head">
        <span class="chip" style="background:${p.chip}">Panel ${String(p.orden).padStart(2, '0')}</span>
        <h3 class="panel-block__title">${p.titulo}</h3>
        <p class="panel-block__mod">Modera: ${p.moderador}</p>
      </div>
      <div class="speaker-grid">${p.speakers.map(speakerCard).join('')}</div>
    </article>`
    )
    .join('')

  // paneles bloqueados
  const lockedHTML = locked.length
    ? `
    <div class="locked-grid">
      ${locked
        .map(
          (p) => `
        <div class="locked-card reveal">
          ${HEX_SVG}
          <h4>Panel ${String(p.orden).padStart(2, '0')} · Próximamente</h4>
          <p>Se anuncia el ${fmtReveal(p.revealDate)}</p>
          <i class="shimmer" aria-hidden="true"></i>
        </div>`
        )
        .join('')}
    </div>`
    : ''

  root.innerHTML = revealedHTML + lockedHTML

  // captura de mail
  wireForm(document.getElementById('subscribe-form'), document.getElementById('subscribe-msg'), {
    subject: 'Suscripción anuncios Connect 2026',
  })
}

import data from '../data/panels.json'
import { wireForm } from '../lib/forms.js'
import { asset } from '../lib/asset.js'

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

function speakerCard(sp) {
  const media = sp.foto
    ? `<img src="${asset(`assets/speakers/${sp.foto}.jpg`)}" alt="${sp.nombre}" loading="lazy" />`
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

// Tabs per panel (mockup UX): revealed tabs show the speaker row,
// locked tabs show a dashed "Próximamente" slot with the reveal date.
export function initSpeakers() {
  const root = document.getElementById('panels-root')
  if (!root) return

  const now = new Date()
  const panels = [...data.panels].sort((a, b) => a.orden - b.orden)
  const isRevealed = (p) => new Date(p.revealDate + 'T00:00:00-03:00') <= now
  const revealedCount = panels.filter(isRevealed).length

  // progreso
  const fill = document.getElementById('progress-fill')
  const label = document.getElementById('progress-label')
  label.textContent = `${revealedCount} de ${panels.length} paneles anunciados`
  requestAnimationFrame(() => {
    fill.style.width = `${(revealedCount / panels.length) * 100}%`
  })

  root.innerHTML = `
    <div class="ptabs" role="tablist" aria-label="Paneles"></div>
    <h3 class="panel-title" id="panel-title"></h3>
    <div class="speaker-row" id="panel-view"></div>`

  const tabsEl = root.querySelector('.ptabs')
  const titleEl = root.querySelector('#panel-title')
  const viewEl = root.querySelector('#panel-view')

  tabsEl.innerHTML = panels
    .map((p, i) => {
      const locked = !isRevealed(p)
      return `<button class="ptab${locked ? ' is-locked' : ''}" role="tab" data-i="${i}"
        aria-selected="false">Panel ${String(p.orden).padStart(2, '0')}</button>`
    })
    .join('')

  const tabs = [...tabsEl.querySelectorAll('.ptab')]

  function select(i) {
    const p = panels[i]
    tabs.forEach((t, ti) => {
      t.classList.toggle('is-active', ti === i)
      t.setAttribute('aria-selected', ti === i ? 'true' : 'false')
    })
    titleEl.textContent = p.titulo
    if (isRevealed(p)) {
      viewEl.innerHTML = p.speakers.map(speakerCard).join('')
    } else {
      viewEl.innerHTML = `
        <div class="locked-slot">
          <h4>Próximamente</h4>
          <p>Se anuncia el ${fmtReveal(p.revealDate)}</p>
        </div>`
    }
  }

  tabs.forEach((t) => t.addEventListener('click', () => select(Number(t.dataset.i))))
  select(0)

  // captura de mail
  wireForm(document.getElementById('subscribe-form'), document.getElementById('subscribe-msg'), {
    subject: 'Suscripción anuncios Connect 2026',
  })
}

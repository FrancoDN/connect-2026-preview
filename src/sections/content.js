import data from '../data/panels.json'
import { CONFIG } from '../data/config.js'
import { gsap, ScrollTrigger, reduceMotion } from '../lib/scroll.js'
import { wireForm } from '../lib/forms.js'

// -------- indicadores (Qué es) + count-ups sobrios
export function initAbout() {
  const root = document.getElementById('indicators')
  root.innerHTML = CONFIG.INDICATORS.map(
    (i) => `
    <div class="indicator">
      <b data-count="${i.value}" data-suffix="${i.suffix}">${i.display ?? '0'}</b>
      <span>${i.label}</span>
    </div>`
  ).join('')
  countUps(root)
}

// -------- agenda
export function initAgenda() {
  const root = document.getElementById('agenda-root')
  const panels = [...data.panels].sort((a, b) => a.orden - b.orden)
  root.innerHTML = panels
    .map(
      (p) => `
    <li class="agenda__item reveal">
      <span class="agenda__num">${String(p.orden).padStart(2, '0')}</span>
      <span class="agenda__dot" style="background:${p.chip}"></span>
      <span class="agenda__title">${p.titulo}</span>
      <span class="agenda__mod">Modera: ${p.moderador}</span>
    </li>`
    )
    .join('')
}

// -------- métricas de marcas
export function initBrands() {
  const row = document.getElementById('metrics-row')
  row.innerHTML = CONFIG.METRICS.map(
    (m) => `
    <div class="metric">
      <b data-count="${m.value}" data-suffix="${m.suffix}">0</b>
      <span>${m.label}</span>
    </div>`
  ).join('')
  countUps(row)

  const exec = document.getElementById('brand-exec')
  exec.innerHTML =
    `<option value="">Sin preferencia</option>` +
    CONFIG.EXECUTIVES.map((e) => `<option>${e}</option>`).join('')

  wireForm(document.getElementById('brand-form'), document.getElementById('brand-msg'), {
    subject: 'Propuesta comercial — Connect 2026',
  })
}

// -------- participá
export function initJoin() {
  const select = document.getElementById('join-segment')
  document.querySelectorAll('[data-segment]').forEach((btn) => {
    btn.addEventListener('click', () => {
      select.value = btn.dataset.segment
      document.getElementById('join-form').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' })
    })
  })
  wireForm(document.getElementById('join-form'), document.getElementById('join-msg'), {
    subject: 'Quiero participar — Connect 2026',
  })
}

// -------- 2025 stats
export function initStats() {
  countUps(document.getElementById('stats-2025'))
}

// -------- helper: count-up on enter (GSAP, power2.out)
function countUps(scope) {
  scope.querySelectorAll('[data-count]').forEach((el) => {
    const target = Number(el.dataset.count)
    const suffix = el.dataset.suffix || ''
    const prefix = el.dataset.prefix || ''
    if (el.textContent !== '0' && isNaN(Number(el.textContent))) return // display fijo (ej. "Networking")
    if (reduceMotion) {
      el.textContent = prefix + target + suffix
      return
    }
    const obj = { v: 0 }
    gsap.to(obj, {
      v: target,
      duration: 1.4,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 90%' },
      onUpdate: () => (el.textContent = prefix + Math.round(obj.v) + suffix),
    })
  })
}

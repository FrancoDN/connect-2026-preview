import { gsap } from '../lib/scroll.js'
import { HeroScene } from '../scenes/HeroScene.js'
import { CONFIG } from '../data/config.js'

function pad(n) {
  return String(Math.max(0, n)).padStart(2, '0')
}

function startCountdown() {
  const target = new Date(CONFIG.EVENT_DATE).getTime()
  const d = document.getElementById('cd-d')
  const h = document.getElementById('cd-h')
  const m = document.getElementById('cd-m')
  const s = document.getElementById('cd-s')
  const tick = () => {
    const diff = target - Date.now()
    if (diff <= 0) {
      d.textContent = '00'
      h.textContent = '00'
      m.textContent = '00'
      s.textContent = '00'
      return
    }
    d.textContent = pad(Math.floor(diff / 86400000))
    h.textContent = pad(Math.floor(diff / 3600000) % 24)
    m.textContent = pad(Math.floor(diff / 60000) % 60)
    s.textContent = pad(Math.floor(diff / 1000) % 60)
  }
  tick()
  setInterval(tick, 1000)
}

export function initHero() {
  // fecha/lugar desde config (venue se agrega solo cuando esté confirmado)
  const meta = document.getElementById('hero-meta')
  const parts = [CONFIG.DATE_LABEL, CONFIG.VENUE, CONFIG.CITY].filter(Boolean)
  meta.textContent = parts.join(' · ')

  startCountdown()

  let scene = null
  const canvas = document.getElementById('hero-canvas')
  if (canvas) {
    try {
      scene = new HeroScene(canvas)
    } catch (err) {
      console.error('HeroScene failed:', err)
    }
  }

  // entrada sobria del contenido
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduce) {
    gsap.set('.reveal-hero, .hero__scroll', { opacity: 1, y: 0 })
  } else {
    gsap.from('.reveal-hero', {
      opacity: 0,
      y: 26,
      duration: 0.8,
      stagger: 0.12,
      ease: 'power2.out',
      delay: 0.25,
    })
    gsap.from('.hero__scroll', { opacity: 0, duration: 0.8, delay: 1.3 })
  }

  // nav: fondo al scrollear
  const nav = document.getElementById('nav')
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 30)
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()

  return scene
}

import { gsap } from 'gsap'
import { HeroScene } from '../scenes/HeroScene.js'
import { logoSVG } from '../components/logo.js'

export function initHero() {
  const canvas = document.getElementById('hero-canvas')
  const logoEl = document.getElementById('hero-logo')
  if (logoEl) logoEl.innerHTML = logoSVG

  let scene = null
  if (canvas) {
    try {
      scene = new HeroScene(canvas)
    } catch (err) {
      console.error('HeroScene failed to init:', err)
    }
  }

  const hex = document.getElementById('hexPath')
  const wordmark = document.getElementById('wordmark')
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // Reduced motion → jump to final state, no timeline.
  if (reduce) {
    if (hex) hex.style.strokeDashoffset = '0'
    if (wordmark) wordmark.style.opacity = '1'
    if (scene) scene.uniforms.uReveal.value = 1
    gsap.set('.hero__meta, .hero__cta, .hero__scroll', { opacity: 1 })
    return
  }

  // Intro choreography: lights rise → hexagon draws in → wordmark ignites → content up.
  const tl = gsap.timeline({ defaults: { ease: 'power2.out' } })
  if (scene) tl.to(scene.uniforms.uReveal, { value: 1, duration: 1.6 }, 0)
  if (hex) tl.to(hex, { strokeDashoffset: 0, duration: 1.8, ease: 'power1.inOut' }, 0.2)
  if (wordmark) tl.to(wordmark, { opacity: 1, duration: 1.2 }, 1.1)
  tl.from('.hero__meta', { opacity: 0, y: 18, duration: 0.8 }, 1.5)
    .from('.hero__cta', { opacity: 0, y: 18, duration: 0.8 }, 1.7)
    .from('.hero__scroll', { opacity: 0, duration: 0.8 }, 2.05)

  return scene
}

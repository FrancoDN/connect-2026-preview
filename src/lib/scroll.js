import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function initScroll() {
  if (reduceMotion) return null
  const lenis = new Lenis({ lerp: 0.11 })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time) => lenis.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
  return lenis
}

// Section reveals: fade + rise with stagger (library pattern: power2.out, top 85%)
export function initReveals() {
  const els = document.querySelectorAll('.reveal')
  if (reduceMotion) {
    els.forEach((el) => (el.style.opacity = 1))
    return
  }
  els.forEach((el) => {
    gsap.from(el, {
      opacity: 0,
      y: 26,
      duration: 0.65,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 88%' },
    })
  })
}

export { gsap, ScrollTrigger }

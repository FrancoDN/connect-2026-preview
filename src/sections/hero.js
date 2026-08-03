import { gsap } from 'gsap'
import { HeroScene } from '../scenes/HeroScene.js'

const DOM_BITS = '.hero__lockup, .hero__meta, .hero__cta, .hero__scroll'

export function initHero() {
  const canvas = document.getElementById('hero-canvas')
  let scene = null
  if (canvas) {
    try {
      scene = new HeroScene(canvas)
    } catch (err) {
      console.error('HeroScene failed to init:', err)
    }
  }

  // WebGL unavailable → show content plainly over the CSS background.
  if (!scene) {
    gsap.set(DOM_BITS, { opacity: 1, y: 0, filter: 'blur(0px)' })
    return { scene: null, tl: null }
  }

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const [L, R] = scene.rigs

  if (reduce) {
    // Jump straight to the final lit state — no show.
    for (const rig of scene.rigs) {
      rig.aim.z = rig.final.z
      rig.coneMat.uniforms.uIntensity.value = 0.42
      rig.baseIntensity = 320
      rig.head.scale.setScalar(1)
    }
    scene.hexEdges.forEach((e) => (e.scale.y = 1))
    scene.hexDots.forEach((d) => d.scale.setScalar(1))
    scene.bottomDot.scale.setScalar(1)
    scene.camDolly.z = scene.portraitZ
    scene.sway.value = 1
    gsap.set(DOM_BITS, { opacity: 1, y: 0, filter: 'blur(0px)', scale: 1 })
    return { scene, tl: null }
  }

  gsap.set('.hero__lockup', { opacity: 0, filter: 'blur(12px)', scale: 0.97 })
  gsap.set('.hero__meta, .hero__cta', { opacity: 0, y: 22 })
  gsap.set('.hero__scroll', { opacity: 0 })

  // ---------------------------------------------------------- the show
  const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } })

  // 1 · fixtures power on, one after the other
  tl.to(L.coneMat.uniforms.uIntensity, { value: 1, duration: 0.5, ease: 'power4.out' }, 0.2)
    .to(L, { baseIntensity: 750, duration: 0.5, ease: 'power4.out' }, 0.2)
    .to(L.head.scale, { x: 1, y: 1, z: 1, duration: 0.35, ease: 'back.out(3)' }, 0.2)
    .to(R.coneMat.uniforms.uIntensity, { value: 1, duration: 0.5, ease: 'power4.out' }, 0.55)
    .to(R, { baseIntensity: 750, duration: 0.5, ease: 'power4.out' }, 0.55)
    .to(R.head.scale, { x: 1, y: 1, z: 1, duration: 0.35, ease: 'back.out(3)' }, 0.55)

  // 2 · beams sweep the stage, crossing each other
  tl.to(L.aim, { z: 1.08, duration: 1.8 }, 0.35)
    .to(R.aim, { z: -1.08, duration: 1.8 }, 0.65)

  // 3 · converge on the lockup
  tl.to(L.aim, { z: L.final.z, duration: 0.9, ease: 'power3.inOut' }, 2.45)
    .to(R.aim, { z: R.final.z, duration: 0.9, ease: 'power3.inOut' }, 2.45)

  // camera dollies in through the haze
  tl.to(scene.camDolly, { z: scene.portraitZ, duration: 3.4, ease: 'power2.inOut' }, 0.5)

  // 4 · the hexagon traces itself, edge by edge, dots popping at each vertex
  scene.hexEdges.forEach((edge, i) => {
    tl.to(edge.scale, { y: 1, duration: 0.32, ease: 'power3.out' }, 2.8 + i * 0.12)
  })
  scene.hexDots.forEach((dot, i) => {
    tl.to(dot.scale, { x: 1, y: 1, z: 1, duration: 0.3, ease: 'back.out(3)' }, 2.98 + i * 0.12)
  })
  tl.to(scene.bottomDot.scale, { x: 1, y: 1, z: 1, duration: 0.4, ease: 'back.out(2.5)' }, 3.85)

  // 5 · the sign takes over: moving heads pull back so the neon is the star
  tl.to([L.coneMat.uniforms.uIntensity, R.coneMat.uniforms.uIntensity], { value: 0.42, duration: 1.3, ease: 'power2.inOut' }, 3.55)
    .to(L, { baseIntensity: 320, duration: 1.3, ease: 'power2.inOut' }, 3.55)
    .to(R, { baseIntensity: 320, duration: 1.3, ease: 'power2.inOut' }, 3.55)

  // wordmark ignites with a bloom flash, bloom settles lower
  tl.to(scene.bloom, { strength: 1.75, duration: 0.16, ease: 'power2.in' }, 3.9)
    .to(scene.bloom, { strength: 0.75, duration: 0.9, ease: 'power2.out' }, 4.06)
    .to('.hero__lockup', { opacity: 1, filter: 'blur(0px)', scale: 1, duration: 0.85, ease: 'power2.out' }, 3.92)

  // 6 · idle sway takes over, content rises
  tl.to(scene.sway, { value: 1, duration: 1.6, ease: 'power1.inOut' }, 3.4)
  tl.to('.hero__meta', { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' }, 4.35)
    .to('.hero__cta', { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' }, 4.55)
    .to('.hero__scroll', { opacity: 0.7, duration: 0.7, ease: 'power2.out' }, 4.85)

  return { scene, tl }
}

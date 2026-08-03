import { GalleryScene } from '../scenes/GalleryScene.js'
import { ScrollTrigger, reduceMotion } from '../lib/scroll.js'

const URLS = Array.from({ length: 8 }, (_, i) => `/assets/gallery/g${i + 1}.jpg`)

export function initGallery() {
  const canvas = document.getElementById('gallery-canvas')
  const fallback = document.getElementById('gallery-fallback')
  const section = document.getElementById('gallery')
  const small = window.innerWidth < 720

  const useFallback = () => {
    canvas.style.display = 'none'
    fallback.classList.add('active')
    fallback.innerHTML = URLS.map((u) => `<img src="${u}" alt="Billboard Connect 2025" loading="lazy" />`).join('')
  }

  if (small || reduceMotion) {
    useFallback()
    return null
  }

  let scene = null
  try {
    scene = new GalleryScene(canvas, URLS)
  } catch (err) {
    console.error('GalleryScene failed:', err)
    useFallback()
    return null
  }

  ScrollTrigger.create({
    trigger: section,
    start: 'top bottom',
    end: 'bottom top',
    scrub: 0.6,
    onUpdate: (self) => {
      scene.progress = self.progress
    },
  })
  return scene
}

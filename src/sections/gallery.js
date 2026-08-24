import { PhotoSphere } from '../scenes/PhotoSphere.js'
import { reduceMotion } from '../lib/scroll.js'
import { asset } from '../lib/asset.js'

const COUNT = 27
const MOBILE_COUNT = 18
const sphereUrl = (i) => asset(`assets/sphere/s${i + 1}.jpg`)
const largeUrl = (i) => asset(`assets/sphere/l${i + 1}.jpg`)

// ---------------- lightbox (created once, on demand)
let lightbox = null
function openLightbox(index) {
  if (!lightbox) {
    lightbox = document.createElement('div')
    lightbox.className = 'lightbox'
    lightbox.innerHTML = `
      <button class="lightbox__close" aria-label="Cerrar">×</button>
      <figure><img alt="Billboard Connect 2025" /><figcaption></figcaption></figure>`
    document.body.appendChild(lightbox)
    const close = () => lightbox.classList.remove('is-open')
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.closest('.lightbox__close')) close()
    })
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close()
    })
  }
  const img = lightbox.querySelector('img')
  const cap = lightbox.querySelector('figcaption')
  img.src = largeUrl(index)
  cap.textContent = `Billboard Connect 2025 · ${index + 1}/${COUNT}`
  lightbox.classList.add('is-open')
}

export function initGallery() {
  const canvas = document.getElementById('gallery-canvas')
  const fallback = document.getElementById('gallery-fallback')

  const useFallback = () => {
    canvas.style.display = 'none'
    fallback.classList.add('active')
    fallback.innerHTML = Array.from({ length: 8 }, (_, i) => `<img src="${asset(`assets/gallery/g${i + 1}.jpg`)}" alt="Billboard Connect 2025" loading="lazy" />`).join('')
  }

  if (reduceMotion) {
    useFallback()
    return null
  }

  const n = window.innerWidth < 768 ? MOBILE_COUNT : COUNT
  const urls = Array.from({ length: n }, (_, i) => sphereUrl(i))

  try {
    return new PhotoSphere(canvas, urls, { onSelect: openLightbox })
  } catch (err) {
    console.error('PhotoSphere failed:', err)
    useFallback()
    return null
  }
}

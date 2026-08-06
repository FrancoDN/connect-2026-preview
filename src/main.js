import './styles/tokens.css'
import './styles/base.css'

import { Cache } from 'three'
import { initScroll, initReveals } from './lib/scroll.js'

Cache.enabled = true // reuse texture fetches across scenes (threejs-loaders)
import { initHero } from './sections/hero.js'
import { initSpeakers } from './sections/speakers.js'
import { initAbout, initAgenda, initBrands, initJoin, initStats } from './sections/content.js'
import { initGallery } from './sections/gallery.js'
import { initMenu } from './lib/menu.js'

initScroll()
initMenu()
const heroScene = initHero()
initAbout()
initSpeakers()
initAgenda()
initStats()
const galleryScene = initGallery()
initJoin()
initBrands()
initReveals()

// dev hook para captura/verificación visual
window.__hero = { scene: heroScene, gallery: galleryScene }

console.log('%cBillboard Connect 2026 — corporate v2', 'color:#22B4E8; font-weight:bold')

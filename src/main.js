import './styles/tokens.css'
import './styles/base.css'
import { initHero } from './sections/hero.js'

// Exposed for dev tooling (frame capture / debugging).
window.__hero = initHero()

console.log('%cBillboard Connect 2026 — dev', 'color:#22B4E8; font-weight:bold')

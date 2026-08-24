import * as THREE from 'three'
import { asset } from '../lib/asset.js'

// Corporate hero: 2025 auditorium photo with slow Ken Burns + mouse depth
// parallax. The official Connect lockup lives in the DOM on top. No bloom.
export class HeroScene {
  constructor(canvas) {
    this.canvas = canvas
    this.isMobile = window.innerWidth < 768

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.25 : 1.75))
    this.renderer.outputColorSpace = THREE.SRGBColorSpace

    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color('#edeff3') // matches the light photo panel
    this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 60)
    this.camera.position.set(0, 0, 10)

    this.mouse = { x: 0, y: 0 }
    this.imgAspect = 1.5

    // --- photo plane (texture per threejs-textures: SRGB + anisotropy)
    const loader = new THREE.TextureLoader()
    const src = asset(this.isMobile ? 'assets/hero/hero-mobile.jpg' : 'assets/hero/hero-main.jpg')
    this.photoMat = new THREE.MeshBasicMaterial({ color: 0x777788 }) // dark placeholder until load
    this.photo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.photoMat)
    this.scene.add(this.photo)
    loader.load(src, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace
      tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy()
      this.imgAspect = tex.image.width / tex.image.height
      this.photoMat.map = tex
      this.photoMat.color.set(0xffffff)
      this.photoMat.needsUpdate = true
      this._fitCover()
    })

    this._onResize = this._resize.bind(this)
    this._onMove = (e) => {
      this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1
      this.mouse.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('resize', this._onResize)
    if (!this.isMobile) window.addEventListener('pointermove', this._onMove)

    this.clock = new THREE.Clock()
    this.reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    this._resize()

    this._running = true
    this._tick = this._animate.bind(this)
    requestAnimationFrame(this._tick)
  }

  _fitCover() {
    // scale photo plane so it covers the camera frustum at z=0 (dist 10)
    const dist = this.camera.position.z
    const viewH = 2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * dist
    const viewW = viewH * this.camera.aspect
    let w = viewW
    let h = w / this.imgAspect
    if (h < viewH) {
      h = viewH
      w = h * this.imgAspect
    }
    // margin so parallax/zoom never reveals edges
    this.baseScale = { x: w * 1.2, y: h * 1.2 }
    this.photo.scale.set(this.baseScale.x, this.baseScale.y, 1)
    // gentle framing bias: keep the speakers (right half of the photo) clear
    // of the headline and their faces safe from the wide-screen top crop
    const spareX = (this.baseScale.x - viewW) / 2
    const spareY = (this.baseScale.y - viewH) / 2
    this.shiftX = Math.min(this.baseScale.x * 0.065, spareX * 0.85)
    this.shiftY = -spareY * 0.3
    this.photo.position.x = this.shiftX
    this.photo.position.y = this.shiftY
  }

  _resize() {
    const w = this.canvas.clientWidth || window.innerWidth
    const h = this.canvas.clientHeight || window.innerHeight
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this._fitCover()
  }

  _animate() {
    if (!this._running) return
    const t = this.clock.getElapsedTime()

    // Ken Burns: imperceptible breathing zoom
    if (!this.reduce && this.baseScale) {
      const k = 1 + Math.sin(t * 0.07) * 0.022 + 0.024
      this.photo.scale.set(this.baseScale.x * k, this.baseScale.y * k, 1)
    }

    // depth parallax: photo drifts opposite the cursor, around its base shift
    const px = (this.shiftX || 0) - this.mouse.x * 0.16
    const py = (this.shiftY || 0) + this.mouse.y * 0.1
    this.photo.position.x += (px - this.photo.position.x) * 0.04
    this.photo.position.y += (py - this.photo.position.y) * 0.04

    this.renderer.render(this.scene, this.camera)
    requestAnimationFrame(this._tick)
  }

  dispose() {
    this._running = false
    window.removeEventListener('resize', this._onResize)
    window.removeEventListener('pointermove', this._onMove)
    this.renderer.dispose()
  }
}

import * as THREE from 'three'

const COL = {
  magenta: new THREE.Color('#B537F2'),
  violet: new THREE.Color('#6E5BF2'),
  cyan: new THREE.Color('#22B4E8'),
}

function gradientAt(t) {
  const c = new THREE.Color()
  if (t < 0.5) c.lerpColors(COL.magenta, COL.violet, t * 2)
  else c.lerpColors(COL.violet, COL.cyan, (t - 0.5) * 2)
  return c
}

// Corporate hero: 2025 auditorium photo with slow Ken Burns + mouse depth
// parallax, and a thin brand hexagon floating as a 3D accent. No bloom.
export class HeroScene {
  constructor(canvas) {
    this.canvas = canvas
    this.isMobile = window.innerWidth < 768

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.25 : 1.75))
    this.renderer.outputColorSpace = THREE.SRGBColorSpace

    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color('#050508')
    this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 60)
    this.camera.position.set(0, 0, 10)

    this.mouse = { x: 0, y: 0 }
    this.imgAspect = 1.5

    // --- photo plane (texture per threejs-textures: SRGB + anisotropy)
    const loader = new THREE.TextureLoader()
    const src = this.isMobile ? '/assets/hero/hero-mobile.jpg' : '/assets/hero/hero-main.jpg'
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

    // --- thin brand hexagon accent (hidden on mobile)
    this.hex = this._buildHexagon(1.45, 0.022)
    this.hex.position.set(2.7, 0.15, 2.0)
    this.hex.visible = !this.isMobile
    this.scene.add(this.hex)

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

  _buildHexagon(R, tube) {
    const group = new THREE.Group()
    const verts = []
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 2 + (i * Math.PI) / 3
      verts.push(new THREE.Vector3(Math.cos(a) * R, Math.sin(a) * R, 0))
    }
    const up = new THREE.Vector3(0, 1, 0)
    for (let i = 0; i < 6; i++) {
      const a = verts[i]
      const b = verts[(i + 1) % 6]
      const dir = b.clone().sub(a)
      const len = dir.length()
      const mid = a.clone().add(b).multiplyScalar(0.5)
      const t = (mid.x / R + 1) / 2
      const geo = new THREE.CylinderGeometry(tube, tube, len, 10, 1)
      geo.translate(0, len / 2, 0)
      const mesh = new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({ color: gradientAt(t), transparent: true, opacity: 0.75 })
      )
      mesh.position.copy(a)
      mesh.quaternion.setFromUnitVectors(up, dir.clone().normalize())
      group.add(mesh)
    }
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(tube * 3.4, 14, 14),
      new THREE.MeshBasicMaterial({ color: COL.cyan, transparent: true, opacity: 0.9 })
    )
    dot.position.copy(verts[3])
    group.add(dot)
    return group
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
    this.baseScale = { x: w * 1.12, y: h * 1.12 }
    this.photo.scale.set(this.baseScale.x, this.baseScale.y, 1)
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

    // depth parallax: photo drifts opposite the cursor, hexagon with it (closer = more)
    const px = -this.mouse.x * 0.16
    const py = this.mouse.y * 0.1
    this.photo.position.x += (px - this.photo.position.x) * 0.04
    this.photo.position.y += (py - this.photo.position.y) * 0.04
    if (this.hex.visible) {
      const hx = 2.7 + this.mouse.x * 0.22
      const hy = 0.15 - this.mouse.y * 0.14 + (this.reduce ? 0 : Math.sin(t * 0.5) * 0.05)
      this.hex.position.x += (hx - this.hex.position.x) * 0.05
      this.hex.position.y += (hy - this.hex.position.y) * 0.05
      if (!this.reduce) this.hex.rotation.y = t * 0.22
    }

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

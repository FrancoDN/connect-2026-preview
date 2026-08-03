import * as THREE from 'three'

// Horizontal 3D photo strip, scrubbed by page scroll (cover-flow-lite tilt).
export class GalleryScene {
  constructor(canvas, urls) {
    this.canvas = canvas
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
    this.renderer.outputColorSpace = THREE.SRGBColorSpace

    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60)
    this.camera.position.set(0, 0, 8)

    this.group = new THREE.Group()
    this.scene.add(this.group)

    this.progress = 0 // 0..1 driven by ScrollTrigger
    this.planes = []
    this.totalW = 0

    const loader = new THREE.TextureLoader()
    const H = 3.3
    const GAP = 0.34
    let x = 0
    let loaded = 0
    urls.forEach((url, i) => {
      loader.load(url, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace
        tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy()
        const aspect = tex.image.width / tex.image.height
        const w = H * aspect
        const mesh = new THREE.Mesh(
          new THREE.PlaneGeometry(w, H),
          new THREE.MeshBasicMaterial({ map: tex })
        )
        mesh.userData.order = i
        this.planes.push(mesh)
        this.group.add(mesh)
        loaded++
        if (loaded === urls.length) this._layout(H, GAP)
      })
    })

    this._onResize = this._resize.bind(this)
    window.addEventListener('resize', this._onResize)
    this._resize()

    this._running = true
    this._tick = this._animate.bind(this)
    requestAnimationFrame(this._tick)
  }

  _layout(H, GAP) {
    this.planes.sort((a, b) => a.userData.order - b.userData.order)
    let x = 0
    for (const p of this.planes) {
      const w = p.geometry.parameters.width
      p.position.x = x + w / 2
      x += w + GAP
    }
    this.totalW = x - GAP
  }

  _viewWidth() {
    const viewH = 2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * this.camera.position.z
    return viewH * this.camera.aspect
  }

  _resize() {
    const w = this.canvas.clientWidth || 1
    const h = this.canvas.clientHeight || 1
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
  }

  _animate() {
    if (!this._running) return
    if (this.totalW > 0) {
      const vw = this._viewWidth()
      const start = vw / 2 - 1.2
      const end = -(this.totalW - vw / 2) + 1.2
      const targetX = start + (end - start) * this.progress
      this.group.position.x += (targetX - this.group.position.x) * 0.08

      // subtle cover-flow tilt by distance from center
      for (const p of this.planes) {
        const wx = p.position.x + this.group.position.x
        const n = THREE.MathUtils.clamp(wx / (vw * 0.6), -1, 1)
        p.rotation.y = -n * 0.16
        p.position.z = -Math.abs(n) * 0.55
      }
    }
    this.renderer.render(this.scene, this.camera)
    requestAnimationFrame(this._tick)
  }

  dispose() {
    this._running = false
    window.removeEventListener('resize', this._onResize)
    this.renderer.dispose()
  }
}

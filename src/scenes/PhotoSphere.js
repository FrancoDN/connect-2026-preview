import * as THREE from 'three'

// Draggable 3D sphere of event photos.
// - Fibonacci distribution on the sphere, photos facing outward
// - Drag to spin (with inertia), gentle auto-rotation when idle
// - Raycast hover (scale up + cursor) and click → onSelect(index)
export class PhotoSphere {
  constructor(canvas, urls, { onSelect } = {}) {
    this.canvas = canvas
    this.onSelect = onSelect
    this.isMobile = window.innerWidth < 768

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.25 : 1.75))
    this.renderer.outputColorSpace = THREE.SRGBColorSpace

    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 60)
    this.camera.position.set(0, 0, this.isMobile ? 11.4 : 10.2)

    this.group = new THREE.Group()
    this.scene.add(this.group)

    this.R = this.isMobile ? 3.5 : 4.15
    this.planes = []
    this.raycaster = new THREE.Raycaster()
    this.pointerNDC = new THREE.Vector2(2, 2) // offscreen until first move
    this.hovered = null

    // rotation state: drag targets + inertia + idle spin
    this.rot = { x: -0.08, y: 0.6 }
    this.target = { x: -0.08, y: 0.6 }
    this.vel = { x: 0, y: 0 }
    this.dragging = false
    this.lastInteraction = 0

    this._loadPhotos(urls)
    this._bind()

    this.clock = new THREE.Clock()
    this._resize()
    this._running = true
    this._tick = this._animate.bind(this)
    requestAnimationFrame(this._tick)
  }

  _loadPhotos(urls) {
    const loader = new THREE.TextureLoader()
    const N = urls.length
    const H = this.isMobile ? 1.5 : 1.62
    const golden = Math.PI * (3 - Math.sqrt(5))

    urls.forEach((url, i) => {
      // fibonacci sphere point
      const t = (i + 0.5) / N
      const y = 1 - 2 * t
      const r = Math.sqrt(Math.max(0, 1 - y * y))
      const phi = golden * i
      const P = new THREE.Vector3(Math.cos(phi) * r, y, Math.sin(phi) * r).multiplyScalar(this.R)

      loader.load(url, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace
        tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy()
        const aspect = tex.image.width / tex.image.height
        // curved patch: project plane vertices onto the sphere surface so
        // each photo wraps the globe instead of floating flat on it
        const geo = new THREE.PlaneGeometry(H * aspect, H, 12, 9)
        const pos = geo.attributes.position
        for (let vi = 0; vi < pos.count; vi++) {
          const x = pos.getX(vi)
          const yv = pos.getY(vi)
          const k = this.R / Math.sqrt(x * x + yv * yv + this.R * this.R)
          pos.setXYZ(vi, x * k, yv * k, this.R * k - this.R)
        }
        const mesh = new THREE.Mesh(
          geo,
          new THREE.MeshBasicMaterial({
            map: tex,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0,
          })
        )
        mesh.position.copy(P)
        mesh.lookAt(P.clone().multiplyScalar(2)) // face outward
        mesh.rotateZ((Math.random() - 0.5) * 0.09) // subtle human jitter
        const s = 0.92 + Math.random() * 0.16
        mesh.scale.setScalar(s)
        mesh.userData = { index: i, baseScale: s, appear: 0 }
        this.group.add(mesh)
        this.planes.push(mesh)
      })
    })
  }

  _bind() {
    const el = this.canvas
    this._down = (e) => {
      this.dragging = true
      this.moved = 0
      this.px = e.clientX
      this.py = e.clientY
      this.lastInteraction = performance.now()
      el.setPointerCapture?.(e.pointerId)
    }
    this._move = (e) => {
      const rect = el.getBoundingClientRect()
      this.pointerNDC.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      )
      if (!this.dragging) return
      const dx = e.clientX - this.px
      const dy = e.clientY - this.py
      this.px = e.clientX
      this.py = e.clientY
      this.moved += Math.abs(dx) + Math.abs(dy)
      this.target.y += dx * 0.0052
      this.target.x = THREE.MathUtils.clamp(this.target.x + dy * 0.0038, -0.62, 0.62)
      this.vel.y = dx * 0.0052
      this.vel.x = dy * 0.0038
      this.lastInteraction = performance.now()
    }
    this._up = (e) => {
      if (!this.dragging) return
      this.dragging = false
      this.lastInteraction = performance.now()
      // click (not a drag) → select hovered
      if (this.moved < 7 && this.hovered && this.onSelect) {
        this.onSelect(this.hovered.userData.index)
      }
    }
    this._leave = () => {
      this.pointerNDC.set(2, 2)
    }
    el.addEventListener('pointerdown', this._down)
    window.addEventListener('pointermove', this._move)
    window.addEventListener('pointerup', this._up)
    el.addEventListener('pointerleave', this._leave)
    el.style.touchAction = 'pan-y' // vertical page scroll still works over canvas

    this._onResize = this._resize.bind(this)
    window.addEventListener('resize', this._onResize)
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
    const now = performance.now()

    // inertia after release
    if (!this.dragging) {
      this.target.y += this.vel.y
      this.target.x = THREE.MathUtils.clamp(this.target.x + this.vel.x, -0.62, 0.62)
      this.vel.y *= 0.945
      this.vel.x *= 0.945
      // gentle idle spin after 2.5s without touching
      if (now - this.lastInteraction > 2500) this.target.y += 0.0011
    }
    this.rot.x += (this.target.x - this.rot.x) * 0.09
    this.rot.y += (this.target.y - this.rot.y) * 0.09
    this.group.rotation.set(this.rot.x, this.rot.y, 0)

    // hover raycast (skip while dragging)
    let hit = null
    if (!this.dragging && this.pointerNDC.x < 1.5) {
      this.raycaster.setFromCamera(this.pointerNDC, this.camera)
      const intersects = this.raycaster.intersectObjects(this.planes, false)
      // only front-hemisphere planes are pickable (visible side)
      hit = intersects.find((i) => i.object.getWorldPosition(new THREE.Vector3()).z > 0)?.object || null
    }
    if (hit !== this.hovered) {
      this.hovered = hit
      this.canvas.style.cursor = hit ? 'pointer' : this.dragging ? 'grabbing' : 'grab'
    }
    if (!hit) this.canvas.style.cursor = this.dragging ? 'grabbing' : 'grab'

    // per-plane: fade in on load, dim the far side, hover scale
    const v = new THREE.Vector3()
    for (const p of this.planes) {
      const ud = p.userData
      if (ud.appear < 1) {
        ud.appear = Math.min(1, ud.appear + 0.03)
      }
      const z = p.getWorldPosition(v).z
      const depth = THREE.MathUtils.mapLinear(z, -this.R, this.R, 0.14, 1)
      p.material.opacity = depth * ud.appear
      const targetS = ud.baseScale * (p === this.hovered ? 1.14 : 1)
      const s = p.scale.x + (targetS - p.scale.x) * 0.14
      p.scale.setScalar(s)
    }

    this.renderer.render(this.scene, this.camera)
    requestAnimationFrame(this._tick)
  }

  dispose() {
    this._running = false
    const el = this.canvas
    el.removeEventListener('pointerdown', this._down)
    window.removeEventListener('pointermove', this._move)
    window.removeEventListener('pointerup', this._up)
    el.removeEventListener('pointerleave', this._leave)
    window.removeEventListener('resize', this._onResize)
    this.planes.forEach((p) => {
      p.geometry.dispose()
      p.material.map?.dispose()
      p.material.dispose()
    })
    this.renderer.dispose()
  }
}

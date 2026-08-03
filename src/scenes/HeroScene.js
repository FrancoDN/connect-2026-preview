import * as THREE from 'three'

// Fullscreen clip-space quad (ignores camera) → atmospheric stage-light background.
const vert = /* glsl */ `
  varying vec2 vUv;
  void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`

const frag = /* glsl */ `
  precision highp float;
  uniform float uTime; uniform vec2 uRes; uniform vec2 uMouse; uniform float uReveal;
  varying vec2 vUv;

  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  // A spotlight: soft radial glow near the source + a downward beam (god-ray-ish).
  vec3 beam(vec2 uv, vec2 src, vec3 col){
    float d = distance(uv, src);
    float glow = pow(max(0.0, 1.0 - d * 1.5), 3.0);
    vec2 dir = uv - src;
    float spread = abs(dir.x) / max(0.02, 0.10 + dir.y * 0.9);
    float b = smoothstep(1.0, 0.0, spread) * clamp(1.0 - dir.y * 0.7, 0.0, 1.0) * step(0.0, dir.y);
    return col * (glow * 0.9 + b * 0.6);
  }

  void main(){
    vec2 uv = vUv;
    float ar = uRes.x / max(1.0, uRes.y);
    vec2 auv = vec2(uv.x * ar, uv.y);

    vec2 s1 = vec2((0.34 + 0.13 * sin(uTime * 0.28)) * ar, 0.06);
    vec2 s2 = vec2((0.66 + 0.13 * cos(uTime * 0.24)) * ar, 0.04);

    vec3 col = vec3(0.0);
    col += beam(auv, s1, vec3(0.71, 0.22, 0.95)); // magenta
    col += beam(auv, s2, vec3(0.13, 0.70, 0.91)); // cyan

    vec2 mm = vec2(uMouse.x * ar, uMouse.y);
    col += vec3(0.45, 0.5, 0.65) * pow(max(0.0, 1.0 - distance(auv, mm) * 1.7), 3.0) * 0.25;

    vec3 base = mix(vec3(0.035, 0.035, 0.06), vec3(0.015, 0.015, 0.028), uv.y);
    col = base + col * uReveal;

    float vig = smoothstep(1.15, 0.35, distance(uv, vec2(0.5)));
    col *= vig;

    float g = hash(uv * uRes * 0.6 + uTime);
    col += (g - 0.5) * 0.05;

    gl_FragColor = vec4(col, 1.0);
  }
`

export class HeroScene {
  constructor(canvas) {
    this.canvas = canvas
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))

    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100)
    this.camera.position.z = 6
    this.clock = new THREE.Clock()

    this.uniforms = {
      uTime: { value: 0 },
      uRes: { value: new THREE.Vector2(1, 1) },
      uMouse: { value: new THREE.Vector2(0.5, 0.85) },
      uReveal: { value: 0 },
    }

    const quad = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        uniforms: this.uniforms,
        depthTest: false,
        depthWrite: false,
      })
    )
    quad.renderOrder = -1
    this.scene.add(quad)

    // Floating haze particles that catch the light.
    const N = 350
    const pos = new Float32Array(N * 3)
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 12
      pos[i * 3 + 1] = (Math.random() - 0.5) * 8
      pos[i * 3 + 2] = (Math.random() - 0.5) * 4
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    this.points = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        size: 0.055,
        color: 0x9fb4ff,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
      })
    )
    this.scene.add(this.points)

    this._onResize = this.resize.bind(this)
    this._onMove = this.onMove.bind(this)
    window.addEventListener('resize', this._onResize)
    window.addEventListener('pointermove', this._onMove)
    this.resize()

    this._running = true
    this._raf = this.animate.bind(this)
    requestAnimationFrame(this._raf)
  }

  onMove(e) {
    const r = this.canvas.getBoundingClientRect()
    this.uniforms.uMouse.value.set(
      (e.clientX - r.left) / r.width,
      1.0 - (e.clientY - r.top) / r.height
    )
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth
    const h = this.canvas.clientHeight || window.innerHeight
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this.uniforms.uRes.value.set(w, h)
  }

  animate() {
    if (!this._running) return
    this.uniforms.uTime.value = this.clock.getElapsedTime()
    this.points.rotation.y += 0.0004
    this.points.rotation.x += 0.0001
    this.renderer.render(this.scene, this.camera)
    requestAnimationFrame(this._raf)
  }

  dispose() {
    this._running = false
    window.removeEventListener('resize', this._onResize)
    window.removeEventListener('pointermove', this._onMove)
    this.renderer.dispose()
  }
}

import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'

// ------------------------------------------------------------------
// Volumetric beam shader — additive cone, hot core + soft edge,
// distance falloff and animated haze streaks. Apex at group origin.
// ------------------------------------------------------------------
const beamVert = /* glsl */ `
  varying vec3 vPos;
  varying vec3 vNormalV;
  varying vec3 vViewPos;
  void main() {
    vPos = position;
    vNormalV = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vViewPos = mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`

// Classic fake-volumetric cone: brightness from how frontally we view the
// surface (silhouette fades out, center glows) + falloff along the throw.
// Front + back faces stack additively → natural hot core.
const beamFrag = /* glsl */ `
  precision highp float;
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uTime;
  uniform float uHeight;
  varying vec3 vPos;
  varying vec3 vNormalV;
  varying vec3 vViewPos;

  float hash(vec3 p) {
    return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164))) * 43758.5453);
  }

  void main() {
    float t = clamp(-vPos.y / uHeight, 0.0, 1.0);          // 0 apex -> 1 base
    float axial = pow(1.0 - t, 1.45);                       // fade with throw
    axial *= smoothstep(0.0, 0.04, t);                      // soften apex point

    vec3 V = normalize(-vViewPos);
    float facing = abs(dot(normalize(vNormalV), V));
    float volume = pow(facing, 1.8);                        // soft edges, hot center

    // subtle animated haze streaks drifting down the beam
    float streaks = 0.85 + 0.15 * hash(vec3(
      floor(vPos.x * 6.0),
      floor(vPos.y * 2.0 - uTime * 1.6),
      floor(vPos.z * 6.0)
    ));

    float a = volume * axial * streaks * uIntensity * 0.9;
    gl_FragColor = vec4(uColor * (0.75 + 0.5 * volume), a);
  }
`

const COL = {
  magenta: new THREE.Color('#B537F2'),
  violet: new THREE.Color('#6E5BF2'),
  cyan: new THREE.Color('#22B4E8'),
}

function gradientAt(t) {
  // 0 -> magenta, 0.5 -> violet, 1 -> cyan (left/right of the lockup)
  const c = new THREE.Color()
  if (t < 0.5) c.lerpColors(COL.magenta, COL.violet, t * 2)
  else c.lerpColors(COL.violet, COL.cyan, (t - 0.5) * 2)
  return c
}

export class HeroScene {
  constructor(canvas) {
    this.canvas = canvas
    const isMobile = window.innerWidth < 768

    // -------------------------------------------------- renderer
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75))
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.1
    this.renderer.outputColorSpace = THREE.SRGBColorSpace

    // -------------------------------------------------- scene & camera
    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color('#050508')
    this.scene.fog = new THREE.FogExp2('#050508', 0.03)

    this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 120)
    this.camDolly = { z: 14.8 }
    this.camera.position.set(0, 1.3, this.camDolly.z)
    this.lookTarget = new THREE.Vector3(0, 1.5, 0)
    this.mouse = { x: 0, y: 0 }

    // -------------------------------------------------- stage floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(90, 60),
      new THREE.MeshStandardMaterial({ color: '#0b0b13', roughness: 0.32, metalness: 0.25 })
    )
    floor.rotation.x = -Math.PI / 2
    floor.position.y = -2.2
    this.scene.add(floor)

    // dim fill so the black isn't dead + violet back wash for depth
    this.scene.add(new THREE.AmbientLight('#20203a', 0.65))
    const wash = new THREE.PointLight('#4433aa', 55, 40, 1.8)
    wash.position.set(0, 2.4, -5)
    this.scene.add(wash)

    // -------------------------------------------------- moving-head light rigs
    this.rigs = [
      this._makeRig(COL.magenta, -4.6, +0.76), // left fixture, converges right
      this._makeRig(COL.cyan, +4.6, -0.76), // right fixture, converges left
    ]

    // -------------------------------------------------- neon hexagon (3D)
    this._buildHexagon()

    // -------------------------------------------------- dust in the beams
    const N = isMobile ? 220 : 420
    const pos = new Float32Array(N * 3)
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 14
      pos[i * 3 + 1] = -2.2 + Math.random() * 8.4
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6
    }
    const dustGeo = new THREE.BufferGeometry()
    dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    this.dust = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({
        size: 0.045,
        color: '#aab4ff',
        transparent: true,
        opacity: 0.32,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
    this.scene.add(this.dust)

    // -------------------------------------------------- post: bloom
    this.composer = new EffectComposer(this.renderer)
    this.composer.addPass(new RenderPass(this.scene, this.camera))
    this.bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.9, 0.55, 0.15)
    this.composer.addPass(this.bloom)
    this.composer.addPass(new OutputPass())

    // -------------------------------------------------- state driven by GSAP
    this.sway = { value: 0 } // 0 during intro, 1 = idle moving-head sway

    this.clock = new THREE.Clock()
    this._onResize = this._resize.bind(this)
    this._onMove = (e) => {
      this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1
      this.mouse.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('resize', this._onResize)
    if (!isMobile) window.addEventListener('pointermove', this._onMove)
    this._resize()

    this._running = true
    this._tick = this._animate.bind(this)
    requestAnimationFrame(this._tick)
  }

  // One moving-head: group at hanging point → volumetric cone + real SpotLight.
  _makeRig(color, x, finalAimZ) {
    const H = 10.8
    const R = 2.7
    const group = new THREE.Group()
    group.position.set(x, 6.4, 0.5)

    const coneGeo = new THREE.ConeGeometry(R, H, 48, 24, true)
    coneGeo.translate(0, -H / 2, 0) // apex at origin, beam hangs down
    const coneMat = new THREE.ShaderMaterial({
      vertexShader: beamVert,
      fragmentShader: beamFrag,
      uniforms: {
        uColor: { value: color.clone() },
        uIntensity: { value: 0 },
        uTime: { value: 0 },
        uHeight: { value: H },
        uRadius: { value: R },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
    group.add(new THREE.Mesh(coneGeo, coneMat))

    // real light → pools on the floor + lights the hexagon
    const light = new THREE.SpotLight(color, 0, 40, Math.atan(R / H) * 1.25, 0.55, 1.35)
    light.position.set(0, 0, 0)
    light.target.position.set(0, -H, 0)
    group.add(light)
    group.add(light.target)

    // glowing fixture head
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 16, 16),
      new THREE.MeshBasicMaterial({ color: color.clone(), toneMapped: false })
    )
    head.scale.setScalar(0.001)
    group.add(head)

    this.scene.add(group)
    const rig = {
      group,
      coneMat,
      light,
      head,
      aim: { z: x < 0 ? -0.55 : 0.55, x: -0.05 }, // GSAP tweens these
      final: { z: finalAimZ, x: -0.05 },
      baseIntensity: 0, // GSAP tweens this; RAF applies flicker on top
      phase: Math.random() * Math.PI * 2,
    }
    group.rotation.z = rig.aim.z
    group.rotation.x = rig.aim.x
    return rig
  }

  // Pointy-top hexagon of neon tubes + vertex dots, gradient left→right.
  _buildHexagon() {
    const R = 2.05
    const center = new THREE.Vector3(0, 1.55, 0)
    this.hexGroup = new THREE.Group()
    this.hexGroup.position.copy(center)

    const verts = []
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 2 + (i * Math.PI) / 3
      verts.push(new THREE.Vector3(Math.cos(a) * R, Math.sin(a) * R, 0))
    }

    this.hexEdges = []
    this.hexDots = []
    const up = new THREE.Vector3(0, 1, 0)

    for (let i = 0; i < 6; i++) {
      const a = verts[i]
      const b = verts[(i + 1) % 6]
      const dir = b.clone().sub(a)
      const len = dir.length()

      const mid = a.clone().add(b).multiplyScalar(0.5)
      const t = (mid.x / R + 1) / 2 // 0 = left, 1 = right
      const color = gradientAt(t) // left magenta → right cyan (like the logo)

      const geo = new THREE.CylinderGeometry(0.05, 0.05, len, 12, 1)
      geo.translate(0, len / 2, 0) // pivot at start vertex
      const mesh = new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({ color, toneMapped: false })
      )
      mesh.position.copy(a)
      mesh.quaternion.setFromUnitVectors(up, dir.clone().normalize())
      mesh.scale.y = 0.001
      this.hexGroup.add(mesh)
      this.hexEdges.push(mesh)

      const dotT = (a.x / R + 1) / 2
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 16, 16),
        new THREE.MeshBasicMaterial({ color: gradientAt(dotT), toneMapped: false })
      )
      dot.position.copy(a)
      dot.scale.setScalar(0.001)
      this.hexGroup.add(dot)
      this.hexDots.push(dot)
    }

    // signature accent: bigger cyan dot on the bottom vertex (index 3)
    const bottom = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 20, 20),
      new THREE.MeshBasicMaterial({ color: COL.cyan.clone(), toneMapped: false })
    )
    bottom.position.copy(verts[3])
    bottom.scale.setScalar(0.001)
    this.hexGroup.add(bottom)
    this.bottomDot = bottom

    this.scene.add(this.hexGroup)
  }

  _resize() {
    const w = this.canvas.clientWidth || window.innerWidth
    const h = this.canvas.clientHeight || window.innerHeight
    this.renderer.setSize(w, h, false)
    this.composer.setSize(w, h)
    this.bloom.resolution.set(w, h)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    // portrait: pull back so the hexagon fits with margin
    this.portraitZ = this.camera.aspect < 0.8 ? 13.2 : 10.5
  }

  _animate() {
    if (!this._running) return
    const t = this.clock.getElapsedTime()

    // beams: GSAP-driven aim + idle moving-head sway
    for (const rig of this.rigs) {
      rig.coneMat.uniforms.uTime.value = t
      const s = this.sway.value
      rig.group.rotation.z = rig.aim.z + Math.sin(t * 0.5 + rig.phase) * 0.085 * s
      rig.group.rotation.x = rig.aim.x + Math.cos(t * 0.37 + rig.phase) * 0.05 * s
      // subtle live flicker on the real light
      if (rig.baseIntensity > 0) {
        rig.light.intensity = rig.baseIntensity * (0.96 + 0.04 * Math.sin(t * 13 + rig.phase * 7))
      }
    }

    // hexagon breathes
    this.hexGroup.rotation.y = Math.sin(t * 0.24) * 0.035
    const pulse = 1 + Math.sin(t * 1.15) * 0.004
    this.hexGroup.scale.setScalar(pulse)

    // dust drifts
    this.dust.rotation.y = t * 0.014
    this.dust.position.y = Math.sin(t * 0.18) * 0.12

    // camera: dolly (GSAP) + mouse parallax, always looking at the lockup
    const px = this.mouse.x * 0.55
    const py = 1.3 - this.mouse.y * 0.28
    this.camera.position.x += (px - this.camera.position.x) * 0.045
    this.camera.position.y += (py - this.camera.position.y) * 0.045
    this.camera.position.z = this.camDolly.z
    this.camera.lookAt(this.lookTarget)

    this.composer.render()
    requestAnimationFrame(this._tick)
  }

  dispose() {
    this._running = false
    window.removeEventListener('resize', this._onResize)
    window.removeEventListener('pointermove', this._onMove)
    this.renderer.dispose()
  }
}

import { lazy, memo, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
const DebreDamoChairCanvas = lazy(() => import('./DebreDamoChairCanvas'))

type Point = [number, number, number]
type Face = { points: Point[]; color: Point }
const tau = Math.PI * 2
const noise = (x: number, y: number) => {
  const value = Math.sin(x * 67.13 + y * 51.71) * 43758.5453
  return value - Math.floor(value)
}
const tint = (color: Point, n: number): Point => color.map(c => Math.max(12, Math.min(245, c + n))) as Point

function addBox(faces: Face[], cx: number, cy: number, cz: number, sx: number, sy: number, sz: number, base: Point) {
  const hx = sx / 2, hy = sy / 2, hz = sz / 2
  const v: Point[] = [
    [cx - hx, cy - hy, cz - hz], [cx + hx, cy - hy, cz - hz],
    [cx + hx, cy + hy, cz - hz], [cx - hx, cy + hy, cz - hz],
    [cx - hx, cy - hy, cz + hz], [cx + hx, cy - hy, cz + hz],
    [cx + hx, cy + hy, cz + hz], [cx - hx, cy + hy, cz + hz],
  ]
  const quads: [number, number, number, number][] = [
    [0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7],
    [1, 5, 6, 2], [3, 2, 6, 7], [4, 5, 1, 0],
  ]
  quads.forEach((q, idx) => {
    faces.push({ points: q.map(i => v[i]), color: tint(base, (idx - 2.5) * 7) })
  })
}

function wanzaTimber(work: number): Face[] {
  const faces: Face[] = []
  const wanza: Point = [138, 82, 44]
  const beeswax: Point = [168, 106, 58]
  const grainDark: Point = [98, 56, 30]

  if (work === 1) {
    // Hand-Carved Wanza Coffee Table with stepped Debre Damo rim
    addBox(faces, 0, 0.24, 0, 1.56, 0.11, 1.04, wanza)
    addBox(faces, 0, 0.31, 0, 1.38, 0.04, 0.86, beeswax)
    addBox(faces, 0, 0.16, 0, 1.32, 0.09, 0.84, grainDark)
    for (const sx of [-0.58, 0.58]) for (const sz of [-0.34, 0.34]) {
      addBox(faces, sx, -0.26, sz, 0.14, 0.88, 0.14, wanza)
      addBox(faces, sx, -0.66, sz, 0.18, 0.08, 0.18, beeswax)
    }
    addBox(faces, 0, -0.34, 0, 1.08, 0.08, 0.12, grainDark)
    return faces
  }

  if (work === 2) {
    // Ceremonial Stepped Stool carved from solid Wanza wood
    addBox(faces, 0, 0.34, 0, 1.16, 0.12, 0.86, beeswax)
    addBox(faces, 0, 0.22, 0, 1.02, 0.1, 0.74, wanza)
    // Stepped Debre Damo side supports
    for (const sx of [-0.38, 0.38]) {
      addBox(faces, sx, -0.14, 0, 0.14, 0.64, 0.58, wanza)
      addBox(faces, sx, -0.44, 0, 0.2, 0.1, 0.68, grainDark)
    }
    addBox(faces, 0, -0.16, 0, 0.68, 0.12, 0.16, beeswax)
    addBox(faces, 0, -0.46, 0, 0.96, 0.09, 0.24, wanza)
    return faces
  }

  // Work 0: Debre Damo Chair with authentic stepped monastery crest & edges
  // Seat & stepped apron
  addBox(faces, 0, -0.16, 0.05, 1.08, 0.11, 0.96, beeswax)
  addBox(faces, 0, -0.26, 0.05, 0.96, 0.09, 0.86, wanza)
  // Front & back legs with stepped foot blocks
  for (const sx of [-0.42, 0.42]) {
    for (const sz of [-0.34, 0.4]) {
      addBox(faces, sx, -0.62, sz, 0.12, 0.82, 0.12, wanza)
      addBox(faces, sx, -0.98, sz, 0.16, 0.08, 0.16, grainDark)
    }
    // Side stretchers
    addBox(faces, sx, -0.66, 0.03, 0.08, 0.08, 0.72, beeswax)
  }
  addBox(faces, 0, -0.66, 0.4, 0.74, 0.08, 0.08, grainDark)

  // Tall backrest stiles with stepped finials
  for (const sx of [-0.42, 0.42]) {
    addBox(faces, sx, 0.42, -0.38, 0.12, 1.18, 0.12, wanza)
    addBox(faces, sx, 1.04, -0.38, 0.16, 0.08, 0.15, beeswax)
  }
  // Stepped Debre Damo crest & crossbars (mirroring monastery stone-and-wood tiers)
  addBox(faces, 0, 0.92, -0.38, 0.96, 0.14, 0.11, beeswax)
  addBox(faces, 0, 1.04, -0.38, 0.62, 0.1, 0.11, wanza)
  addBox(faces, 0, 1.13, -0.38, 0.34, 0.09, 0.11, beeswax)
  // Central carved Debre Damo cross-rail & stepped vertical splats
  addBox(faces, 0, 0.4, -0.38, 0.78, 0.13, 0.09, grainDark)
  addBox(faces, 0, 0.64, -0.38, 0.16, 0.44, 0.09, beeswax)
  addBox(faces, -0.21, 0.64, -0.38, 0.1, 0.38, 0.08, wanza)
  addBox(faces, 0.21, 0.64, -0.38, 0.1, 0.38, 0.08, wanza)
  addBox(faces, 0, 0.14, -0.38, 0.78, 0.11, 0.09, wanza)
  return faces
}

function textile(work: number): Face[] {
  const n = 56, m = 80, faces: Face[] = []
  const width = [1.82, 1.38, 1.96][work]
  const point = (u: number, v: number): Point => {
    const wave = Math.cos(u * tau * 2.7 + v * 1.2)
    return [u * width + Math.sin(v * 5) * .09 + v * .16, 1.16 - v * 2.46 + Math.cos(u * 7) * .103, wave * (.13 + .17 * v) + .26 * (1 - v) ** 2 + .15 * u]
  }
  const fiber: Point = [219, 206, 172], clay: Point = [143, 61, 40], charcoal: Point = [77, 55, 44]
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const u = i / n - .5, v = j / m
    const bands = work === 1 ? [12, 34, 57] : [63, 7]
    const d = Math.min(...bands.map(b => Math.abs(j - b)))
    const diamond = Math.abs(i % 12 - 6) + Math.abs((j + 4) % 12 - 6)
    const base = d === 5 || d === 7 || i === 0 || i === n - 1 ? charcoal : d < 5 && (diamond < 6 || d === 4) ? clay : fiber
    faces.push({ points: [point(u, v), point(u + 1/n, v), point(u + 1/n, v + 1/m), point(u, v + 1/m)], color: tint(base, (noise(i, j) - .5) * 19 - (i % 2) * 3) })
  }
  for (let i = 0; i < n; i++) for (const edge of [0, 1]) {
    const u = (i + .15) / n - .5, w = .50 / n
    const end = edge + (edge ? 1 : -1) * (.031 + noise(i, edge) * .029)
    faces.push({ points: [point(u, edge), point(u + w, edge), point(u + w + .009, end), point(u + .009, end)], color: tint(fiber, (noise(i, edge) - .5) * 33) })
  }
  return faces
}

function vessel(maker: number, work: number): Face[] {
  const faces: Face[] = [], steps = 64
  const outer: [number, number][] = (maker === 1
    ? [[0, -1], [.42, -1], [.57, -.88], [.77, -.54], [.86, -.06], [.78, .35], [.53, .68], [.36, .79], [.38, .95], [.44, 1]]
    : [[0, -1], [.46, -1], [.59, -.91], [.64, -.70], [.74, -.12], [.92, .86], [.96, 1]]) as [number, number][]
  const profile = [...outer, ...outer.slice(1).reverse().map(([r, y], i, a): [number, number] => [Math.max(0, r - .055), y + (i === a.length - 1 ? .14 : -.025)]), [0, -.84] as [number, number]]
  const squash = work === 1 ? .49 : work === 2 ? 1.16 : .84
  const widen = work === 1 ? 1.23 : work === 2 ? .82 : 1
  const base: Point = maker === 1 ? [172, 96, 64] : [179, 150, 99]
  for (let row = 0; row < profile.length - 1; row++) {
    const [r0, y0] = profile[row], [r1, y1] = profile[row + 1]
    const sub = Math.max(1, Math.ceil(Math.abs(y1 - y0) * (maker === 2 ? 19 : 12)))
    const point = (i: number, k: number): Point => {
      const t = k / sub, a = i / steps * tau
      const r = (r0 + (r1 - r0) * t) * widen * (1 + .027 * Math.cos(a * 3) + .021 * Math.sin(a + .9))
      const y = (y0 + (y1 - y0) * t) * squash
      return [Math.cos(a) * r, y + .014 * Math.sin(a * 3) * r, Math.sin(a) * r]
    }
    for (let k = 0; k < sub; k++) for (let i = 0; i < steps; i++) {
      const y = y0 + (y1 - y0) * k / sub
      const mark = maker === 2 ? (Math.abs(i % 16 - 8) + Math.abs(Math.round(y * 12) % 8) < 7) : (Math.abs(y - .35) < .085 || Math.abs(y + .38) < .055)
      faces.push({ points: [point(i, k), point(i + 1, k), point(i + 1, k + 1), point(i, k + 1)], color: tint(base, (noise(i, row * 20 + k) - .5) * 17 + (maker === 2 && k % 2 ? 10 : 0) - (mark ? 37 : 0)) })
    }
  }
  return faces
}

function leather(work: number): Face[] {
  const faces: Face[] = [], w = [1.02, .82, .62][work], h = [1, .87, 1.13][work], n = 38
  const surface = (u: number, v: number, side: number): Point => [u * w, v * h, side * (.075 + .145 * (1 - u * u) * (1 - v * v)) + .09 * Math.sin(u * 2 + v)]
  for (const side of [-1, 1]) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const u = -1 + i * 2/n, v = -1 + j * 2/n
    const d = 2/n
    const stitch = ((i === 2 || i === n - 3) && j % 2 === 0) || ((j === 2 || j === n - 3) && i % 2 === 0)
    const base: Point = stitch ? [200, 161, 113] : j > 27 && side === 1 ? [99, 53, 34] : [125, 72, 42]
    faces.push({ points: [surface(u, v, side), surface(u+d,v,side), surface(u+d,v+d,side), surface(u,v+d,side)], color: tint(base, (noise(i, j) - .5) * 17) })
    if (side === 1) {
      const edge = i === 0 || i === n - 1 ? (i === 0 ? -1 : 1) : null
      if (edge !== null) faces.push({ points: [surface(edge,v,1), surface(edge,v+d,1), surface(edge,v+d,-1), surface(edge,v,-1)], color: [76, 45, 31] })
      const end = j === 0 || j === n - 1 ? (j === 0 ? -1 : 1) : null
      if (end !== null) faces.push({ points: [surface(u,end,1), surface(u+d,end,1), surface(u+d,end,-1), surface(u,end,-1)], color: [76, 45, 31] })
    }
  }
  return faces
}

const ArtifactModel = memo(function ArtifactModel({
  maker,
  work,
  angle,
  tilt = 0,
  yOffset = 0,
  trackContact = true,
  interactive = trackContact,
  onStageReady,
}: {
  maker: number
  work: number
  angle: number
  tilt?: number
  yOffset?: number
  trackContact?: boolean
  interactive?: boolean
  onStageReady?: () => void
}) {
  const [glbFallback, setGlbFallback] = useState(false)
  const useChairGlb = maker === 0 && work === 0 && !glbFallback
  const handleFallback = useCallback(() => {
    setGlbFallback(true)
    onStageReady?.()
  }, [onStageReady])
  const canvas = useRef<HTMLCanvasElement>(null)
  const mesh = useMemo(() => {
    if (useChairGlb) return []
    if (maker === 0) return wanzaTimber(work)
    if (maker === 3) return textile(work)
    if (maker === 4) return leather(work)
    return vessel(maker, work)
  }, [maker, useChairGlb, work])
  const framing = useMemo(() => {
    let minX = Infinity, maxX = -Infinity
    let minY = Infinity, maxY = -Infinity
    let minZ = Infinity, maxZ = -Infinity
    for (const face of mesh) for (const [x, y, z] of face.points) {
      minX = Math.min(minX, x); maxX = Math.max(maxX, x)
      minY = Math.min(minY, y); maxY = Math.max(maxY, y)
      minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z)
    }
    const center: Point = [(minX + maxX) / 2, (minY + maxY) / 2, (minZ + maxZ) / 2]
    let maxR = 0
    for (const face of mesh) for (const [x, y, z] of face.points) {
      maxR = Math.max(maxR, Math.hypot(x - center[0], y - center[1], z - center[2]))
    }
    return { center, maxR: Math.max(0.5, maxR) }
  }, [mesh])
  const draw = useRef<() => void>(() => {})

  useEffect(() => {
    if (useChairGlb) return
    const node = canvas.current
    if (!node) return
    const ctx = node.getContext('2d')
    if (!ctx) return
    draw.current = () => {
      const { clientWidth: w, clientHeight: h } = node
      if (!w || !h) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      if (node.width !== Math.round(w * dpr) || node.height !== Math.round(h * dpr)) {
        node.width = Math.round(w * dpr)
        node.height = Math.round(h * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      const a = angle / 360 * tau + (maker === 3 ? -.3 : .35)
      const c = Math.cos(a), s = Math.sin(a)
      const elevation = (maker === 3 ? .14 : .26) + (tilt * tau) / 360
      const ce = Math.cos(elevation), se = Math.sin(elevation)
      const camZ = 12
      const maxExtent = framing.maxR * (camZ / Math.max(5, camZ - framing.maxR))
      const scale = (Math.min(w, h) * 0.39) / maxExtent
      const [cx, cy, cz] = framing.center
      const project = ([x, y, z]: Point): Point => {
        const dx = x - cx, dy = y - cy, dz = z - cz
        const rx = dx * c + dz * s, rz = dz * c - dx * s
        return [rx, dy * ce - rz * se, dy * se + rz * ce]
      }
      const faces = mesh.map(({ points, color }) => {
        const p = points.map(project)
        return { p, color, depth: p.reduce((sum, pt) => sum + pt[2], 0) / p.length }
      }).sort((a, b) => a.depth - b.depth)
      let contact = 0
      const shiftY = Math.max(-0.08 * h, Math.min(0.08 * h, yOffset))
      for (const { p, color } of faces) {
        const u = p[1].map((v, i) => v - p[0][i])
        const v = p[3].map((v, i) => v - p[0][i])
        const n = [u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]]
        const facing = n[2] < 0 ? -1 : 1
        const normalLength = Math.hypot(...n) || 1
        const light = .78 + .26 * Math.max(-.47, facing * (-.42*n[0] + .55*n[1] + .72*n[2]) / normalLength)
        const perspective = (z: number) => scale * camZ / (camZ - z)
        ctx.beginPath()
        p.forEach(([x,y,z], i) => {
          const k = perspective(z)
          const screenY = h / 2 + shiftY - y * k
          contact = Math.max(contact, screenY)
          if (i === 0) ctx.moveTo(w / 2 + x * k, screenY)
          else ctx.lineTo(w / 2 + x * k, screenY)
        })
        ctx.closePath()
        ctx.fillStyle = ctx.strokeStyle = `rgb(${color.map(value => Math.round(value * light)).join(' ')})`
        ctx.lineWidth = .55
        ctx.stroke()
        ctx.fill()
      }
      if (trackContact) {
        const contactTarget = (node.closest('.artifact-product-swap') as HTMLElement | null) ?? node.parentElement
        contactTarget?.style.setProperty('--artifact-contact-y', `${contact + 2}px`)
        onStageReady?.()
      }
    }
    draw.current()
  }, [angle, framing, maker, mesh, onStageReady, tilt, trackContact, useChairGlb, yOffset])

  useEffect(() => {
    if (useChairGlb || !canvas.current) return
    const observer = new ResizeObserver(() => draw.current())
    observer.observe(canvas.current)
    return () => observer.disconnect()
  }, [useChairGlb])

  if (useChairGlb) {
    return (
      <Suspense fallback={null}>
        <DebreDamoChairCanvas
          angle={angle}
          tilt={tilt}
          yOffset={yOffset}
          trackContact={trackContact}
          interactive={interactive}
          onFirstRender={onStageReady}
          onFallback={handleFallback}
        />
      </Suspense>
    )
  }

  return <canvas ref={canvas} aria-hidden="true" className="artifact-model-canvas pointer-events-none absolute inset-0 size-full" />
})

export default ArtifactModel

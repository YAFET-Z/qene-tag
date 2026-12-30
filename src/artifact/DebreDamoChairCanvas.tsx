import { memo, useEffect, useRef, useState } from 'react'
import {
  AgXToneMapping,
  Box3,
  BufferAttribute,
  type BufferGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  Material,
  MathUtils,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  RepeatWrapping,
  Scene,
  SRGBColorSpace,
  type Texture,
  Vector3,
  WebGLRenderer,
} from 'three'
import chairModelUrl from './debre-damo-chair.glb?url'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const TAU = Math.PI * 2
const CAMERA_FOV = 32
const CAMERA_DISTANCE = 3.95
const DEFAULT_AZIMUTH = 0.35
const DEFAULT_ELEVATION = 0.26
const SNAPSHOT_SIZE = 256
const EXPECTED_GLB_BYTES = 2_595_296

type ChairAsset = {
  model: Group
  samplePoints: Vector3[]
}

type StageEngine = {
  renderer: WebGLRenderer
  scene: Scene
  camera: PerspectiveCamera
  shiftGroup: Group
  tiltGroup: Group
  spinGroup: Group
  envTexture: Texture
  currentSize: { w: number; h: number; dpr: number }
  attachedModel: Group | null
  lastPose: { w: number; h: number; angle: number; tilt: number; yOffset: number } | null
}

let assetPromise: Promise<ChairAsset> | null = null
let cachedAsset: ChairAsset | null = null
let warmedUp = false
let loadingProgress = 0
const progressListeners = new Set<(pct: number) => void>()
let engine: StageEngine | null = null
const thumbnailCache = new Map<string, HTMLCanvasElement>()

function emitProgress(pct: number) {
  const clamped = Math.max(loadingProgress, Math.min(100, pct))
  loadingProgress = clamped
  for (const listener of progressListeners) listener(clamped)
}

export function getCachedChairAsset(): ChairAsset | null {
  return cachedAsset
}

async function yieldToMain() {
  const win = window as Window & { scheduler?: { yield?: () => Promise<void> } }
  if (win.scheduler?.yield) {
    await win.scheduler.yield()
    return
  }
  await new Promise<void>(resolve => setTimeout(resolve, 0))
}

/**
 * Computes welded 3D neighborhood cavity/crevice occlusion per vertex so carved
 * backrest geometry, leg rosettes, stepped grooves, and cushion tufts have crisp depth.
 */
function computeMeshCavityAO(geometry: BufferGeometry, strength: number, minAO: number) {
  const posAttr = geometry.getAttribute('position')
  const normAttr = geometry.getAttribute('normal')
  if (!posAttr || !normAttr || posAttr.count === 0) return

  const count = posAttr.count
  const indexAttr = geometry.getIndex()
  const canonMap = new Map<number | string, number>()
  const vertToCanon = new Int32Array(count)
  const canonPositions: number[] = []
  const canonNormals: number[] = []
  const canonCounts: number[] = []

  for (let i = 0; i < count; i++) {
    const x = posAttr.getX(i)
    const y = posAttr.getY(i)
    const z = posAttr.getZ(i)
    const qx = Math.round(x * 10000)
    const qy = Math.round(y * 10000)
    const qz = Math.round(z * 10000)
    const key =
      qx > -65536 && qx < 65536 && qy > -65536 && qy < 65536 && qz > -65536 && qz < 65536
        ? (qx + 65536) * 17179869184 + (qy + 65536) * 131072 + (qz + 65536)
        : `${qx}_${qy}_${qz}`
    let cid = canonMap.get(key)
    if (cid === undefined) {
      cid = canonCounts.length
      canonMap.set(key, cid)
      canonPositions.push(x, y, z)
      canonNormals.push(normAttr.getX(i), normAttr.getY(i), normAttr.getZ(i))
      canonCounts.push(1)
    } else {
      canonNormals[cid * 3] += normAttr.getX(i)
      canonNormals[cid * 3 + 1] += normAttr.getY(i)
      canonNormals[cid * 3 + 2] += normAttr.getZ(i)
      canonCounts[cid] += 1
    }
    vertToCanon[i] = cid
  }

  const uniqueCount = canonCounts.length
  for (let c = 0; c < uniqueCount; c++) {
    const nx = canonNormals[c * 3]
    const ny = canonNormals[c * 3 + 1]
    const nz = canonNormals[c * 3 + 2]
    const len = Math.hypot(nx, ny, nz) || 1
    canonNormals[c * 3] = nx / len
    canonNormals[c * 3 + 1] = ny / len
    canonNormals[c * 3 + 2] = nz / len
  }

  const pos = new Float32Array(canonPositions)
  const smooth = new Float32Array(pos)
  const nextPos = new Float32Array(uniqueCount * 3)
  const deg = new Float32Array(uniqueCount)
  const edgeLenSum = new Float32Array(uniqueCount)

  const triCount = indexAttr ? Math.floor(indexAttr.count / 3) : Math.floor(count / 3)
  const getV = (idx: number) => vertToCanon[indexAttr ? indexAttr.getX(idx) : idx]

  for (let pass = 0; pass < 3; pass++) {
    nextPos.fill(0)
    deg.fill(0)
    if (pass === 0) edgeLenSum.fill(0)

    for (let t = 0; t < triCount; t++) {
      const a = getV(t * 3)
      const b = getV(t * 3 + 1)
      const c = getV(t * 3 + 2)
      const pairs: [number, number][] = [
        [a, b],
        [b, c],
        [c, a],
      ]
      for (const [u, v] of pairs) {
        if (u === v) continue
        const ux = smooth[u * 3], uy = smooth[u * 3 + 1], uz = smooth[u * 3 + 2]
        const vx = smooth[v * 3], vy = smooth[v * 3 + 1], vz = smooth[v * 3 + 2]
        nextPos[u * 3] += vx
        nextPos[u * 3 + 1] += vy
        nextPos[u * 3 + 2] += vz
        deg[u] += 1

        nextPos[v * 3] += ux
        nextPos[v * 3 + 1] += uy
        nextPos[v * 3 + 2] += uz
        deg[v] += 1

        if (pass === 0) {
          const d = Math.hypot(vx - ux, vy - uy, vz - uz)
          edgeLenSum[u] += d
          edgeLenSum[v] += d
        }
      }
    }

    for (let c = 0; c < uniqueCount; c++) {
      const d = deg[c]
      if (d > 0) {
        smooth[c * 3] = smooth[c * 3] * 0.25 + (nextPos[c * 3] / d) * 0.75
        smooth[c * 3 + 1] = smooth[c * 3 + 1] * 0.25 + (nextPos[c * 3 + 1] / d) * 0.75
        smooth[c * 3 + 2] = smooth[c * 3 + 2] * 0.25 + (nextPos[c * 3 + 2] / d) * 0.75
      }
    }
  }

  const aoArray = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    const cid = vertToCanon[i]
    const avgEdge = deg[cid] > 0 ? edgeLenSum[cid] / deg[cid] : 0.01
    const scale = Math.max(0.0025, avgEdge)
    const dx = pos[cid * 3] - smooth[cid * 3]
    const dy = pos[cid * 3 + 1] - smooth[cid * 3 + 1]
    const dz = pos[cid * 3 + 2] - smooth[cid * 3 + 2]
    const signedCurv =
      (dx * canonNormals[cid * 3] + dy * canonNormals[cid * 3 + 1] + dz * canonNormals[cid * 3 + 2]) / scale
    const ao =
      signedCurv < 0
        ? Math.max(minAO, 1.0 + signedCurv * strength)
        : Math.min(1.05, 1.0 + signedCurv * 0.05)
    aoArray[i] = ao
  }

  geometry.setAttribute('aCavity', new BufferAttribute(aoArray, 1))
}

/**
 * Analytical-gradient 3D value noise (zero dFdx/dFdy quad aliasing) with distance
 * anti-aliasing fade, producing clean satin wood fibers and fine leather pebbles.
 */
const GLSL_ANALYTICAL_NOISE = /* glsl */ `
float qineHash3(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

// Returns vec4(value in [0,1], d/dx, d/dy, d/dz)
vec4 qineNoiseDeriv(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  vec3 du = 30.0 * f * f * (f * (f - 2.0) + 1.0);

  float a = qineHash3(i);
  float b = qineHash3(i + vec3(1.0, 0.0, 0.0));
  float c = qineHash3(i + vec3(0.0, 1.0, 0.0));
  float d = qineHash3(i + vec3(1.0, 1.0, 0.0));
  float e = qineHash3(i + vec3(0.0, 0.0, 1.0));
  float f1 = qineHash3(i + vec3(1.0, 0.0, 1.0));
  float g = qineHash3(i + vec3(0.0, 1.0, 1.0));
  float h = qineHash3(i + vec3(1.0, 1.0, 1.0));

  float k0 = a;
  float k1 = b - a;
  float k2 = c - a;
  float k3 = e - a;
  float k4 = a - b - c + d;
  float k5 = a - c - e + g;
  float k6 = a - b - e + f1;
  float k7 = -a + b + c - d + e - f1 - g + h;

  float val = k0 + k1 * u.x + k2 * u.y + k3 * u.z + k4 * u.x * u.y + k5 * u.y * u.z + k6 * u.z * u.x + k7 * u.x * u.y * u.z;
  vec3 grad = du * vec3(
    k1 + k4 * u.y + k6 * u.z + k7 * u.y * u.z,
    k2 + k5 * u.z + k4 * u.x + k7 * u.z * u.x,
    k3 + k6 * u.x + k5 * u.y + k7 * u.x * u.y
  );
  return vec4(val, grad);
}

vec3 qineApplyAnalyticalBump(vec3 viewNormal, vec3 chairGrad, mat3 chairToNormalMat, float strength) {
  vec3 viewGrad = chairToNormalMat * chairGrad;
  vec3 surfGrad = viewGrad - dot(viewGrad, viewNormal) * viewNormal;
  return normalize(viewNormal - surfGrad * strength);
}
`

function createWanzaWoodMaterial(
  baseMap: Texture | null,
  grainAxis: Vector3,
  variantKey: string,
): MeshStandardMaterial {
  const mat = new MeshStandardMaterial({
    name: `M_Wanza_Wood_${variantKey}`,
    map: baseMap,
    color: new Color(0xffffff),
    roughness: 0.4,
    metalness: 0.0,
    envMapIntensity: 0.62,
    side: DoubleSide,
  })

  mat.customProgramCacheKey = () => `wanza-wood-v3-${variantKey}`
  mat.onBeforeCompile = shader => {
    shader.uniforms.uGrainAxis = { value: grainAxis }

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        attribute float aCavity;
        attribute vec3 aChairPos;
        varying float vCavity;
        varying vec3 vChairPos;
        varying mat3 vChairToViewNormal;
        `,
      )
      .replace(
        '#include <begin_vertex>',
        /* glsl */ `
        #include <begin_vertex>
        vCavity = aCavity;
        vChairPos = aChairPos;
        vChairToViewNormal = normalMatrix;
        `,
      )

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        uniform vec3 uGrainAxis;
        varying float vCavity;
        varying vec3 vChairPos;
        varying mat3 vChairToViewNormal;
        ${GLSL_ANALYTICAL_NOISE}
        `,
      )
      .replace(
        '#include <map_fragment>',
        /* glsl */ `
        #include <map_fragment>
        // Wood fiber coordinate stretched cleanly along each member's grain axis
        vec3 qineFiberScale = mix(vec3(26.0, 26.0, 26.0), vec3(3.6, 3.6, 3.6), uGrainAxis);
        vec3 qinePoreScale = mix(vec3(115.0, 115.0, 115.0), vec3(18.0, 18.0, 18.0), uGrainAxis);

        float qinePixelFootprint = length(fwidth(vChairPos));
        float qineFiberFade = 1.0 - smoothstep(0.008, 0.038, qinePixelFootprint * 26.0);
        float qinePoreFade = 1.0 - smoothstep(0.006, 0.025, qinePixelFootprint * 115.0);

        vec4 qineWarp = qineNoiseDeriv(vChairPos * qineFiberScale * 0.55 + vec3(1.7, 3.1, 0.9));
        vec3 qineAcross = vChairPos * (vec3(1.0) - uGrainAxis * 0.88);
        float qineRingPhase = length(qineAcross * 22.0) + qineWarp.x * 3.8;
        float qineRings = 0.5 + 0.5 * sin(qineRingPhase * 3.14159);

        vec4 qineFiber = qineNoiseDeriv(vChairPos * qineFiberScale + vec3(qineWarp.x * 0.9));
        vec4 qinePore = qineNoiseDeriv(vChairPos * qinePoreScale);

        float qineWoodPattern = mix(qineRings, qineFiber.x, 0.52);
        float qineFineGrain = mix(0.5, qinePore.x, qinePoreFade);

        // Warm deep roasted chestnut Wanza tone matching Blender studio finish
        vec3 qineRichTone = mix(vec3(0.68, 0.57, 0.50), vec3(1.04, 0.92, 0.84), mix(0.5, qineWoodPattern, qineFiberFade));
        float qinePoreContrast = mix(0.90, 1.05, qineFineGrain);
        float qineAO = clamp(vCavity, 0.44, 1.05);
        diffuseColor.rgb *= qineRichTone * qinePoreContrast * qineAO;
        `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        /* glsl */ `
        #include <roughnessmap_fragment>
        float qineRecessMatte = (1.0 - clamp(vCavity, 0.45, 1.0)) * 0.22;
        roughnessFactor = clamp(0.34 + (0.5 - qineWoodPattern) * 0.10 + (0.5 - qineFineGrain) * 0.08 + qineRecessMatte, 0.26, 0.64);
        `,
      )
      .replace(
        '#include <normal_fragment_maps>',
        /* glsl */ `
        #include <normal_fragment_maps>
        vec3 qineWoodGrad = (qineFiber.yzw * qineFiberScale * 0.45 * qineFiberFade) + (qinePore.yzw * qinePoreScale * 0.55 * qinePoreFade);
        normal = qineApplyAnalyticalBump(normal, qineWoodGrad, vChairToViewNormal, 0.0022);
        `,
      )
  }

  return mat
}

function createLeatherMaterial(isStrap: boolean): MeshStandardMaterial {
  const mat = new MeshStandardMaterial({
    name: isStrap ? 'M_Black_Leather_Strap' : 'M_Black_Leather_Cushion',
    color: isStrap ? new Color(0x090a0c) : new Color(0x101216),
    roughness: isStrap ? 0.64 : 0.4,
    metalness: 0.0,
    envMapIntensity: isStrap ? 0.42 : 0.78,
    side: DoubleSide,
  })

  mat.customProgramCacheKey = () => (isStrap ? 'black-leather-strap-v3' : 'black-leather-cushion-v3')
  mat.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        attribute float aCavity;
        attribute vec3 aChairPos;
        varying float vCavity;
        varying vec3 vChairPos;
        varying mat3 vChairToViewNormal;
        `,
      )
      .replace(
        '#include <begin_vertex>',
        /* glsl */ `
        #include <begin_vertex>
        vCavity = aCavity;
        vChairPos = aChairPos;
        vChairToViewNormal = normalMatrix;
        `,
      )

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        varying float vCavity;
        varying vec3 vChairPos;
        varying mat3 vChairToViewNormal;
        ${GLSL_ANALYTICAL_NOISE}
        `,
      )
      .replace(
        '#include <map_fragment>',
        /* glsl */ `
        #include <map_fragment>
        float qinePixelFootprint = length(fwidth(vChairPos));
        float qinePebbleFreq = ${isStrap ? '95.0' : '125.0'};
        float qinePebbleFade = 1.0 - smoothstep(0.005, 0.024, qinePixelFootprint * qinePebbleFreq);

        vec4 qinePebble = qineNoiseDeriv(vChairPos * qinePebbleFreq);
        float qineSmoothGrain = mix(0.5, qinePebble.x, qinePebbleFade);
        float qineAO = clamp(vCavity, 0.36, 1.04);

        diffuseColor.rgb *= mix(0.90, 1.08, qineSmoothGrain) * qineAO;
        `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        /* glsl */ `
        #include <roughnessmap_fragment>
        float qineBaseRough = ${isStrap ? '0.64' : '0.37'};
        float qineCreaseRough = (1.0 - clamp(vCavity, 0.4, 1.0)) * 0.22;
        roughnessFactor = clamp(qineBaseRough + (0.5 - qineSmoothGrain) * 0.18 + qineCreaseRough, 0.26, 0.80);
        `,
      )
      .replace(
        '#include <normal_fragment_maps>',
        /* glsl */ `
        #include <normal_fragment_maps>
        vec3 qineLeatherGrad = qinePebble.yzw * qinePebbleFreq * qinePebbleFade;
        normal = qineApplyAnalyticalBump(normal, qineLeatherGrad, vChairToViewNormal, ${isStrap ? '0.0011' : '0.0017'});
        `,
      )
  }

  return mat
}

/**
 * Builds a dark-surround studio softbox environment scene for PMREM reflections so
 * polished cushion tufts and carved wood bevels catch crisp softbox highlights
 * without washing out shadows.
 */
function createStudioEnvironment(): Scene {
  const envScene = new Scene()
  envScene.background = new Color(0x0b0908)

  const addPanel = (
    color: number,
    intensity: number,
    pos: [number, number, number],
    look: [number, number, number],
    size: [number, number],
  ) => {
    const mesh = new Mesh(
      new PlaneGeometry(size[0], size[1]),
      new MeshBasicMaterial({
        color: new Color(color).multiplyScalar(intensity),
        side: DoubleSide,
      }),
    )
    mesh.position.set(...pos)
    mesh.lookAt(...look)
    envScene.add(mesh)
  }

  // Overhead diffused studio softbox (creates the soft sheen across the leather cushion top)
  addPanel(0xfff8f0, 3.2, [0, 6.0, 0.8], [0, 0, 0], [5.5, 4.2])
  // Front-left key softbox strip
  addPanel(0xfff3e5, 2.8, [-4.5, 3.0, 4.0], [0, 0, 0], [3.2, 4.5])
  // Subtle right cool-neutral fill card
  addPanel(0xdbe6f6, 1.05, [5.0, 1.8, 2.5], [0, 0, 0], [3.4, 3.8])
  // Warm back rim strip for silhouette separation
  addPanel(0xffd7b0, 2.1, [1.5, 2.8, -5.0], [0, 0, 0], [4.2, 2.6])

  return envScene
}

function populateChairPositionAttribute(
  geometry: BufferGeometry,
  worldMatrix: Matrix4,
  center: Vector3,
  invRadius: number,
) {
  const posAttr = geometry.getAttribute('position')
  if (!posAttr) return
  const out = new Float32Array(posAttr.count * 3)
  const temp = new Vector3()
  for (let i = 0; i < posAttr.count; i++) {
    temp.fromBufferAttribute(posAttr, i).applyMatrix4(worldMatrix).sub(center).multiplyScalar(invRadius)
    out[i * 3] = temp.x
    out[i * 3 + 1] = temp.y
    out[i * 3 + 2] = temp.z
  }
  geometry.setAttribute('aChairPos', new BufferAttribute(out, 3))
}

function buildSamplePoints(root: Group): Vector3[] {
  const points: Vector3[] = []
  const temp = new Vector3()
  root.updateMatrixWorld(true)

  root.traverse(obj => {
    if (!(obj instanceof Mesh)) return
    const pos = obj.geometry.getAttribute('position')
    if (!pos) return
    const stride = Math.max(1, Math.floor(pos.count / 16))
    for (let i = 0; i < pos.count; i += stride) {
      temp.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld)
      points.push(temp.clone())
    }
    if (pos.count > 0) {
      temp.fromBufferAttribute(pos, pos.count - 1).applyMatrix4(obj.matrixWorld)
      points.push(temp.clone())
    }
  })

  if (points.length === 0) {
    const box = new Box3().setFromObject(root)
    for (const x of [box.min.x, box.max.x]) {
      for (const y of [box.min.y, box.max.y]) {
        for (const z of [box.min.z, box.max.z]) {
          points.push(new Vector3(x, y, z))
        }
      }
    }
  }

  return points
}

async function normalizeChairModel(rawScene: Group): Promise<ChairAsset> {
  rawScene.updateMatrixWorld(true)

  const box = new Box3().setFromObject(rawScene)
  const center = box.getCenter(new Vector3())

  let woodMap: Texture | null = null
  rawScene.traverse(obj => {
    if (!(obj instanceof Mesh) || woodMap) return
    const matList = Array.isArray(obj.material) ? obj.material : [obj.material]
    for (const mat of matList) {
      if (mat instanceof MeshStandardMaterial && mat.map) {
        woodMap = mat.map
        woodMap.colorSpace = SRGBColorSpace
        woodMap.wrapS = RepeatWrapping
        woodMap.wrapT = RepeatWrapping
        woodMap.anisotropy = 8
        woodMap.needsUpdate = true
        break
      }
    }
  })

  const woodVertMat = createWanzaWoodMaterial(woodMap, new Vector3(0, 1, 0), 'vertical')
  const woodXMat = createWanzaWoodMaterial(woodMap, new Vector3(1, 0, 0), 'rail-x')
  const woodZMat = createWanzaWoodMaterial(woodMap, new Vector3(0, 0, 1), 'rail-z')
  const leatherCushionMat = createLeatherMaterial(false)
  const leatherStrapMat = createLeatherMaterial(true)

  const temp = new Vector3()
  let maxRadiusSq = 0
  const meshes: Mesh[] = []

  rawScene.traverse(obj => {
    if (!(obj instanceof Mesh)) return
    meshes.push(obj)
    const pos = obj.geometry.getAttribute('position')
    if (!pos) return
    for (let i = 0; i < pos.count; i++) {
      temp.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld)
      maxRadiusSq = Math.max(maxRadiusSq, temp.distanceToSquared(center))
    }
  })

  const radius = Math.max(0.1, Math.sqrt(maxRadiusSq))
  const invRadius = 1 / radius
  let sliceStart = performance.now()

  for (const obj of meshes) {
    obj.castShadow = true
    obj.receiveShadow = true
    populateChairPositionAttribute(obj.geometry, obj.matrixWorld, center, invRadius)

    const name = obj.name || ''
    const isStrap = name.startsWith('Strap')
    const isCushion = name.includes('Seat_Cushion')
    const isLeather =
      isStrap ||
      isCushion ||
      (obj.material instanceof MeshStandardMaterial && obj.material.name === 'M_Black_Leather')

    if (isStrap) {
      computeMeshCavityAO(obj.geometry, 0.35, 0.55)
      obj.material = leatherStrapMat
    } else if (isLeather) {
      computeMeshCavityAO(obj.geometry, 0.95, 0.38)
      obj.material = leatherCushionMat
    } else {
      const isCarving = name.includes('Carving') || name.includes('Front_Leg')
      computeMeshCavityAO(obj.geometry, isCarving ? 1.15 : 0.72, 0.42)
      if (name.includes('Rail_Front') || name.includes('Rail_Rear')) {
        obj.material = woodXMat
      } else if (name.includes('Rail_Side')) {
        obj.material = woodZMat
      } else {
        obj.material = woodVertMat
      }
    }

    if (performance.now() - sliceStart >= 14) {
      await yieldToMain()
      sliceStart = performance.now()
    }
  }

  const normalized = new Group()
  rawScene.position.sub(center)
  normalized.add(rawScene)
  normalized.scale.setScalar(invRadius)
  normalized.updateMatrixWorld(true)

  return {
    model: normalized,
    samplePoints: buildSamplePoints(normalized),
  }
}

async function fetchGlbBuffer(
  url: string,
  onFraction: (fraction: number) => void,
): Promise<ArrayBuffer> {
  const response = await fetch(url, { priority: 'high' } as RequestInit)
  if (!response.ok) {
    throw new Error(`Failed to fetch chair GLB (${response.status})`)
  }

  const contentEncoding = response.headers.get('content-encoding')
  const headerLength = Number(response.headers.get('content-length'))
  const totalBytes = !contentEncoding && headerLength > 0 ? headerLength : EXPECTED_GLB_BYTES

  if (!response.body) {
    const buffer = await response.arrayBuffer()
    onFraction(1)
    return buffer
  }

  const reader = response.body.getReader()
  const chunks: Uint8Array[] = []
  let received = 0

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    if (value) {
      chunks.push(value)
      received += value.byteLength
      onFraction(Math.min(0.99, received / totalBytes))
    }
  }

  const merged = new Uint8Array(received)
  let offset = 0
  for (const chunk of chunks) {
    merged.set(chunk, offset)
    offset += chunk.byteLength
  }
  onFraction(1)
  return merged.buffer
}

function loadChairAsset(): Promise<ChairAsset> {
  if (cachedAsset) {
    emitProgress(Math.max(loadingProgress, 95))
    return Promise.resolve(cachedAsset)
  }
  if (!assetPromise) {
    emitProgress(15)
    assetPromise = fetchGlbBuffer(chairModelUrl, fraction => {
      emitProgress(15 + fraction * 70)
    })
      .then(buffer => {
        emitProgress(86)
        return new GLTFLoader().parseAsync(buffer, '')
      })
      .then(async gltf => {
        emitProgress(91)
        const normalized = await normalizeChairModel(gltf.scene)
        cachedAsset = normalized
        emitProgress(95)
        return normalized
      })
      .catch(error => {
        assetPromise = null
        throw error
      })
  }
  return assetPromise
}

/**
 * Fetches, parses, and warms up the WebGL stage for the Debre Damo Chair GLB,
 * reporting real byte and GPU-readiness progress from 15% to 100%.
 */
export async function preloadDebreDamoChair(onProgress?: (pct: number) => void): Promise<void> {
  if (onProgress) {
    progressListeners.add(onProgress)
    if (loadingProgress > 0) onProgress(loadingProgress)
  }
  try {
    const asset = await loadChairAsset()
    if (!warmedUp) {
      try {
        const stageEngine = getStageEngine()
        const { renderer, scene, camera } = stageEngine
        if (stageEngine.currentSize.w === 0) {
          renderer.setPixelRatio(1)
          renderer.setSize(SNAPSHOT_SIZE, SNAPSHOT_SIZE, false)
          stageEngine.currentSize = { w: SNAPSHOT_SIZE, h: SNAPSHOT_SIZE, dpr: 1 }
        }
        attachChairToEngine(stageEngine, asset)
        applyPose(stageEngine, stageEngine.currentSize.w, stageEngine.currentSize.h, 0, 0, 0)
        renderer.compile(scene, camera)
        renderer.render(scene, camera)
        warmedUp = true
      } catch {
        // Ignore WebGL warmup errors so ArtifactModel can fall back to 2D rendering.
      }
    }
    emitProgress(100)
  } finally {
    if (onProgress) progressListeners.delete(onProgress)
  }
}

function getStageEngine(): StageEngine {
  if (engine) return engine

  const renderer = new WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = AgXToneMapping
  renderer.toneMappingExposure = 0.96
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  renderer.setClearColor(0x000000, 0)

  const canvas = renderer.domElement
  canvas.setAttribute('aria-hidden', 'true')
  canvas.className = 'artifact-model-canvas pointer-events-none absolute inset-0 size-full'
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault()
  })

  const pmrem = new PMREMGenerator(renderer)
  const studioEnv = createStudioEnvironment()
  const envTarget = pmrem.fromScene(studioEnv, 0.015)
  studioEnv.traverse(obj => {
    if (obj instanceof Mesh) {
      obj.geometry.dispose()
      if (obj.material instanceof Material) obj.material.dispose()
    }
  })
  pmrem.dispose()

  const scene = new Scene()
  scene.environment = envTarget.texture
  scene.environmentIntensity = 0.72

  const camera = new PerspectiveCamera(CAMERA_FOV, 1, 0.1, 20)
  camera.position.set(0, 0, CAMERA_DISTANCE)
  camera.lookAt(0, 0, 0)

  const hemiLight = new HemisphereLight(0xfff5e8, 0x3b1b0a, 0.36)
  scene.add(hemiLight)

  const shadowSize = typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches ? 1024 : 2048
  const keyLight = new DirectionalLight(0xfff5e8, 2.4)
  keyLight.position.set(-2.4, 4.4, 3.8)
  keyLight.castShadow = true
  keyLight.shadow.mapSize.set(shadowSize, shadowSize)
  keyLight.shadow.camera.near = 1.0
  keyLight.shadow.camera.far = 10.0
  keyLight.shadow.camera.left = -0.85
  keyLight.shadow.camera.right = 0.85
  keyLight.shadow.camera.top = 0.85
  keyLight.shadow.camera.bottom = -0.85
  keyLight.shadow.bias = -0.00012
  keyLight.shadow.normalBias = 0.0035
  keyLight.shadow.radius = 1.5
  scene.add(keyLight)

  const fillLight = new DirectionalLight(0xdce6f5, 0.68)
  fillLight.position.set(3.2, 1.5, 2.6)
  scene.add(fillLight)

  const rimLight = new DirectionalLight(0xffdfc2, 1.35)
  rimLight.position.set(1.4, 2.4, -3.5)
  scene.add(rimLight)

  const shiftGroup = new Group()
  const tiltGroup = new Group()
  const spinGroup = new Group()
  tiltGroup.add(spinGroup)
  shiftGroup.add(tiltGroup)
  scene.add(shiftGroup)

  engine = {
    renderer,
    scene,
    camera,
    shiftGroup,
    tiltGroup,
    spinGroup,
    envTexture: envTarget.texture,
    currentSize: { w: 0, h: 0, dpr: 1 },
    attachedModel: null,
    lastPose: null,
  }
  return engine
}

function attachChairToEngine(stageEngine: StageEngine, asset: ChairAsset) {
  if (stageEngine.attachedModel === asset.model) return
  if (stageEngine.attachedModel) {
    stageEngine.spinGroup.remove(stageEngine.attachedModel)
  }
  const maxAniso = Math.min(8, stageEngine.renderer.capabilities.getMaxAnisotropy())
  asset.model.traverse(obj => {
    if (!(obj instanceof Mesh)) return
    const matList = Array.isArray(obj.material) ? obj.material : [obj.material]
    for (const mat of matList) {
      if (mat instanceof MeshStandardMaterial && mat.map) {
        mat.map.anisotropy = maxAniso
      }
    }
  })
  stageEngine.spinGroup.add(asset.model)
  stageEngine.attachedModel = asset.model
}

function applyPose(
  stageEngine: StageEngine,
  w: number,
  h: number,
  angle: number,
  tilt: number,
  yOffset: number,
) {
  const azimuth = (angle / 360) * TAU + DEFAULT_AZIMUTH
  const elevation = DEFAULT_ELEVATION + (tilt * TAU) / 360
  const shiftY = Math.max(-0.08 * h, Math.min(0.08 * h, yOffset))
  const visibleHeight = 2 * CAMERA_DISTANCE * Math.tan(MathUtils.degToRad(CAMERA_FOV / 2))

  stageEngine.shiftGroup.position.y = -(shiftY / Math.max(1, h)) * visibleHeight
  stageEngine.tiltGroup.rotation.x = elevation
  stageEngine.spinGroup.rotation.y = azimuth
  stageEngine.camera.aspect = w / Math.max(1, h)
  stageEngine.camera.updateProjectionMatrix()
}

function computeContactY(
  stageEngine: StageEngine,
  samplePoints: Vector3[],
  h: number,
): number {
  stageEngine.shiftGroup.updateMatrixWorld(true)
  stageEngine.camera.updateMatrixWorld()

  const projected = new Vector3()
  let maxScreenY = 0
  for (const pt of samplePoints) {
    projected.copy(pt).applyMatrix4(stageEngine.spinGroup.matrixWorld).project(stageEngine.camera)
    const screenY = (1 - projected.y) * 0.5 * h
    if (screenY > maxScreenY) maxScreenY = screenY
  }
  return Math.min(h * 0.98, maxScreenY + 2)
}

function renderThumbnailSnapshot(
  asset: ChairAsset,
  angle: number,
  tilt: number,
  yOffset: number,
): HTMLCanvasElement {
  const key = `${angle}|${tilt}|${yOffset}`
  const existing = thumbnailCache.get(key)
  if (existing) return existing

  const stageEngine = getStageEngine()
  const { renderer, scene, camera, currentSize } = stageEngine
  const prevW = currentSize.w
  const prevH = currentSize.h
  const prevDpr = currentSize.dpr

  attachChairToEngine(stageEngine, asset)
  renderer.setPixelRatio(1)
  renderer.setSize(SNAPSHOT_SIZE, SNAPSHOT_SIZE, false)
  applyPose(stageEngine, SNAPSHOT_SIZE, SNAPSHOT_SIZE, angle, tilt, yOffset)
  renderer.render(scene, camera)

  const snapshot = document.createElement('canvas')
  snapshot.width = SNAPSHOT_SIZE
  snapshot.height = SNAPSHOT_SIZE
  snapshot.getContext('2d')?.drawImage(renderer.domElement, 0, 0, SNAPSHOT_SIZE, SNAPSHOT_SIZE)
  thumbnailCache.set(key, snapshot)

  if (prevW > 0 && prevH > 0) {
    renderer.setPixelRatio(prevDpr)
    renderer.setSize(prevW, prevH, false)
    if (renderer.domElement.isConnected && stageEngine.lastPose) {
      const { w, h, angle: a, tilt: t, yOffset: y } = stageEngine.lastPose
      applyPose(stageEngine, w, h, a, t, y)
      renderer.render(scene, camera)
    }
  }

  return snapshot
}

function paintThumbnailCanvas(
  canvas: HTMLCanvasElement,
  snapshot: HTMLCanvasElement,
) {
  const { clientWidth: w, clientHeight: h } = canvas
  if (!w || !h) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const pw = Math.round(w * dpr)
  const ph = Math.round(h * dpr)
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw
    canvas.height = ph
  }
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)
  ctx.drawImage(snapshot, 0, 0, w, h)
}

function InteractiveChairStage({
  angle,
  tilt,
  yOffset,
  trackContact,
  onFirstRender,
  onFallback,
}: {
  angle: number
  tilt: number
  yOffset: number
  trackContact: boolean
  onFirstRender?: () => void
  onFallback: () => void
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const assetRef = useRef<ChairAsset | null>(getCachedChairAsset())
  const poseRef = useRef({ angle, tilt, yOffset, trackContact })
  const visibleRef = useRef(true)
  const dirtyRef = useRef(true)
  const firstRenderSentRef = useRef(false)
  const onFirstRenderRef = useRef(onFirstRender)
  onFirstRenderRef.current = onFirstRender
  const [ready, setReady] = useState(() => getCachedChairAsset() !== null)

  poseRef.current = { angle, tilt, yOffset, trackContact }

  const drawFrame = useRef<() => void>(() => {})
  drawFrame.current = () => {
    const host = hostRef.current
    const asset = assetRef.current
    if (!host || !asset) return
    if (!visibleRef.current || document.hidden) {
      dirtyRef.current = true
      return
    }

    const w = host.clientWidth
    const h = host.clientHeight
    if (!w || !h) return

    let stageEngine: StageEngine
    try {
      stageEngine = getStageEngine()
    } catch {
      onFallback()
      return
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const { renderer, scene, camera, currentSize } = stageEngine
    if (currentSize.w !== w || currentSize.h !== h || currentSize.dpr !== dpr) {
      renderer.setPixelRatio(dpr)
      renderer.setSize(w, h, false)
      currentSize.w = w
      currentSize.h = h
      currentSize.dpr = dpr
    }

    attachChairToEngine(stageEngine, asset)
    const { angle: a, tilt: t, yOffset: y, trackContact: track } = poseRef.current
    applyPose(stageEngine, w, h, a, t, y)
    stageEngine.lastPose = { w, h, angle: a, tilt: t, yOffset: y }
    renderer.render(scene, camera)
    dirtyRef.current = false

    if (track) {
      const contact = computeContactY(stageEngine, asset.samplePoints, h)
      const contactTarget = (host.closest('.artifact-product-swap') as HTMLElement | null) ?? host.parentElement
      contactTarget?.style.setProperty('--artifact-contact-y', `${contact.toFixed(1)}px`)
    }

    if (!firstRenderSentRef.current) {
      firstRenderSentRef.current = true
      onFirstRenderRef.current?.()
    }
  }

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    let cancelled = false
    let stageEngine: StageEngine
    try {
      stageEngine = getStageEngine()
    } catch {
      onFallback()
      return
    }

    const canvas = stageEngine.renderer.domElement
    host.appendChild(canvas)

    const onContextRestored = () => {
      drawFrame.current()
    }
    canvas.addEventListener('webglcontextrestored', onContextRestored)

    const onVisibility = () => {
      if (!document.hidden && visibleRef.current && dirtyRef.current) {
        drawFrame.current()
      }
    }
    document.addEventListener('visibilitychange', onVisibility)

    const io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(
          entries => {
            const visible = entries.some(entry => entry.isIntersecting)
            visibleRef.current = visible
            if (visible && dirtyRef.current && !document.hidden) {
              drawFrame.current()
            }
          },
          { rootMargin: '120px' },
        )
      : null
    io?.observe(host)

    const ro = new ResizeObserver(() => drawFrame.current())
    ro.observe(host)

    const syncAsset = getCachedChairAsset()
    if (syncAsset) {
      assetRef.current = syncAsset
      setReady(true)
      drawFrame.current()
    } else {
      loadChairAsset()
        .then(asset => {
          if (cancelled) return
          assetRef.current = asset
          setReady(true)
          drawFrame.current()
        })
        .catch(() => {
          if (!cancelled) onFallback()
        })
    }

    return () => {
      cancelled = true
      io?.disconnect()
      ro.disconnect()
      canvas.removeEventListener('webglcontextrestored', onContextRestored)
      document.removeEventListener('visibilitychange', onVisibility)
      if (canvas.parentElement === host) {
        host.removeChild(canvas)
        stageEngine.lastPose = null
      }
    }
  }, [onFallback])

  useEffect(() => {
    if (assetRef.current) drawFrame.current()
  }, [angle, tilt, yOffset, trackContact])

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full transition-opacity duration-200 motion-reduce:transition-none"
      style={{ opacity: ready ? 1 : 0 }}
    />
  )
}

function StaticChairThumbnail({
  angle,
  tilt,
  yOffset,
  onFallback,
}: {
  angle: number
  tilt: number
  yOffset: number
  onFallback: () => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const snapshotRef = useRef<HTMLCanvasElement | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    loadChairAsset()
      .then(asset => {
        if (cancelled) return
        try {
          const snapshot = renderThumbnailSnapshot(asset, angle, tilt, yOffset)
          snapshotRef.current = snapshot
          setReady(true)
          if (canvasRef.current) paintThumbnailCanvas(canvasRef.current, snapshot)
        } catch {
          onFallback()
        }
      })
      .catch(() => {
        if (!cancelled) onFallback()
      })
    return () => {
      cancelled = true
    }
  }, [angle, tilt, yOffset, onFallback])

  useEffect(() => {
    const node = canvasRef.current
    if (!node) return
    const ro = new ResizeObserver(() => {
      if (snapshotRef.current) paintThumbnailCanvas(node, snapshotRef.current)
    })
    ro.observe(node)
    return () => ro.disconnect()
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="artifact-model-canvas pointer-events-none absolute inset-0 size-full transition-opacity duration-150 motion-reduce:transition-none"
      style={{ opacity: ready ? 1 : 0 }}
    />
  )
}

const DebreDamoChairCanvas = memo(function DebreDamoChairCanvas({
  angle,
  tilt = 0,
  yOffset = 0,
  trackContact = true,
  interactive = true,
  onFirstRender,
  onFallback,
}: {
  angle: number
  tilt?: number
  yOffset?: number
  trackContact?: boolean
  interactive?: boolean
  onFirstRender?: () => void
  onFallback: () => void
}) {
  if (!interactive) {
    return <StaticChairThumbnail angle={angle} tilt={tilt} yOffset={yOffset} onFallback={onFallback} />
  }
  return (
    <InteractiveChairStage
      angle={angle}
      tilt={tilt}
      yOffset={yOffset}
      trackContact={trackContact}
      onFirstRender={onFirstRender}
      onFallback={onFallback}
    />
  )
})

export default DebreDamoChairCanvas

// Adapted from webgl-exp/01-meadow/src/meadow/noise.js.
// Seeded randomness and the CPU-side noise the layout and the weather read.

// A small, fast seeded generator (0..1). The same seed always lays out the same meadow.
export function seededRandom(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 1831565813) >>> 0
    let x = state
    x = Math.imul(x ^ (x >>> 15), x | 1)
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61)
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
}

// Integer lattice hash (0..1) for value noise; `seed` picks an independent noise field.
function hash3(x: number, y: number, seed: number) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 2246822519)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

function valueNoise(x: number, y: number, seed: number) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  let fx = x - ix
  let fy = y - iy
  fx = fx * fx * (3 - 2 * fx)
  fy = fy * fy * (3 - 2 * fy)
  const a = hash3(ix, iy, seed)
  const b = hash3(ix + 1, iy, seed)
  const c = hash3(ix, iy + 1, seed)
  const d = hash3(ix + 1, iy + 1, seed)
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy
}

// Two octaves of value noise.
export const fbm = (x: number, y: number, seed: number) => valueNoise(x, y, seed) * 0.65 + valueNoise(x * 2.3, y * 2.3, seed + 7) * 0.35

export function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

const mod289 = (x: number) => x - Math.floor(x / 289) * 289
const permute = (x: number) => mod289((x * 34 + 1) * x)

// 2D simplex noise, matching `snoise` in WIND_FRAG so the CPU reads the same wind the GPU draws.
export function simplex(x: number, y: number) {
  const G2 = 0.211324865405187
  const s = (x + y) * 0.366025403784439
  let i = Math.floor(x + s)
  let j = Math.floor(y + s)
  const t = (i + j) * G2
  const x0 = x - i + t
  const y0 = y - j + t
  const i1 = +(x0 > y0)
  const j1 = 1 - i1
  i = mod289(i)
  j = mod289(j)
  const corner = (p: number, dx: number, dy: number) => {
    let m = Math.max(0.5 - dx * dx - dy * dy, 0)
    m *= m
    m *= m
    const f = p * 0.024390243902439
    const gx = 2 * (f - Math.floor(f)) - 1
    const h = Math.abs(gx) - 0.5
    const a0 = gx - Math.floor(gx + 0.5)
    return m * (1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h)) * (a0 * dx + h * dy)
  }
  return 130 * (
    corner(permute(permute(j) + i), x0, y0)
    + corner(permute(permute(j + j1) + i + i1), x0 + G2 - i1, y0 + G2 - j1)
    + corner(permute(permute(j + 1) + i + 1), x0 - 0.577350269189626, y0 - 0.577350269189626)
  )
}

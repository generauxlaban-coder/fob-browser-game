export const SEED = 20261220

function stream(seed) {
  let a = seed | 0
  return function() {
    a = a + 0x6D2B79F5 | 0
    let t = Math.imul(a ^ a >>> 15, 1 | a)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}

export function nudge(i) {
  const rand = stream(SEED + i)
  const big = rand() < 1 / 8
  const span = big ? 0.21 : 0.10
  const yaw = (rand() * 2 - 1) * span
  const dx = (rand() * 2 - 1) * 0.35
  const dz = (rand() * 2 - 1) * 0.35
  return { yaw, dx, dz }
}

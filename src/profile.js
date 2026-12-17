import { deck, doorX, ease } from './apron.js'

// All visible edges in the entrance use the same cross section. The center
// section has nearly vertical sides and rounded shoulders and belly.
export const center = 1.955,
  height = (center - deck) * Math.SQRT2,
  halfWidth = 0.483
export const noseGearX = -5.34
export const shellZ = (v) => Math.pow(Math.max(0, 1 - Math.abs(v) ** 3.55), 1 / 3.55)
export const threshold = shellZ(Math.SQRT1_2)
export const openFraction = (s, seconds) =>
  s.f.kind === 'cancel' || s.openAt == null || s.result
    ? 0
    : ease((s.elapsed - s.openAt) / 2.12) * (1 - ease((seconds - 1.45) / 2.78))
export const doorOutline = (y) => shellZ((y - center) / height)
export const foreX = doorX - halfWidth,
  aftX = doorX + halfWidth

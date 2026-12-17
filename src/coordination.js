import { initNetwork, advanceNetwork } from './network.js'
import { searchBusy } from './cases.js'
import { createNeighbor, advanceNeighbor } from './neighbor.js'
import { gateX, gates } from './layout.js'

// The schedule, employee and both manifests are part of the one saved assignment.
// Values here are first-playtest tuning. Neighbour work never spends contract flights.
export const otherX = (s) => gateX(s, gates.indexOf(s.neighbor.f.gate))
export const responseWindow = 23
export const supportTime = 43
export const transferTime = 13
const boardingHome = (n) => (n?.sentAt ?? -Infinity) + supportTime
export const homeTime = (s) =>
  Math.max(boardingHome(s.neighbor), s.neighbor?.arrivalHomeAt ?? -Infinity)
export const away = (s) => s.neighbor != null && s.neighbor.elapsed < homeTime(s)
export const available = (s) =>
  !!s.neighbor &&
  !s.cover &&
  !(s.connectionJob?.until > s.elapsed) &&
  !(s.dispatch?.blocked && s.dispatch?.jam?.choice === 'mina') &&
  !searchBusy(s) &&
  !(s.groups?.rush?.minaUntil > s.elapsed) &&
  !s.neighbor.choice &&
  s.neighbor.elapsed < responseWindow &&
  ['arrival', 'boarding'].includes(s.stage)

export function ensureRoster(s) {
  if (s.result || s.c.gates < 2) return
  if (s.neighbor) return initNetwork(s)
  s.neighbor = createNeighbor(s)
  if (s.neighbor) {
    s.neighbor.income = 0
    if (s.elapsed) advanceRoster(s, s.elapsed)
    initNetwork(s)
  }
}
export function coordinate(s, choice) {
  if (!available(s) || !['keep', 'send'].includes(choice)) return false
  const n = s.neighbor
  n.choice = choice
  if (choice === 'send') {
    n.sentAt = n.elapsed
    n.origin = s.stage === 'arrival' ? [-2.95, -1.52] : [-2.38, -4.46]
  }
  s.event++
  return true
}
export function advanceRoster(s, dt) {
  const n = s.neighbor
  if (!n || dt <= 0) return
  advanceNetwork(s, dt)
  const before = n.departures || 0
  // A check already in progress keeps its duration. Split long frames on both
  // walks so only checks started with Mina at the reader get her help.
  if (n.sentAt != null) {
    const begin = n.sentAt + transferTime,
      end = boardingHome(n) - transferTime
    for (const at of [begin, end]) {
      if (dt <= 0 || n.elapsed >= at) continue
      const step = Math.min(dt, at - n.elapsed)
      n.expedite = n.elapsed >= begin
      advanceNeighbor(n, s.c, step)
      dt -= step
    }
    n.expedite = n.elapsed >= begin && n.elapsed < end
  }
  if (dt > 0) advanceNeighbor(n, s.c, dt)
  if (n.departures > before) s.event++
}
export function supportPose(s) {
  const n = s.neighbor
  if (!away(s)) return null
  const arrival = n.arrivalSentAt != null && n.elapsed < n.arrivalHomeAt
  const t = n.elapsed - (arrival ? n.arrivalSentAt : n.sentAt),
    gate = otherX(s)
  // Walk around the left of the counter, using the uninterrupted aisle.
  const out = t < transferTime,
    back = n.elapsed > homeTime(s) - transferTime
  const spot = arrival ? [gate + 0.28, 1.6] : [gate + 1.08, -1.3]
  if (!out && !back) return [...spot, Math.PI / 2, 'Wave']
  const origin = out
    ? arrival
      ? n.arrivalOrigin
      : n.origin
    : s.stage === 'arrival'
      ? [-2.95, -1.52]
      : [-2.38, -4.46]
  const pts = [
    origin,
    ...(origin[1] < -3 ? [[-5.27, -4.85]] : []),
    [-5.27, 0.94],
    [spot[0], 0.94],
    spot,
  ]
  const len = (i) => Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
  let d =
    (pts.slice(1).reduce((a, _, i) => a + len(i + 1), 0) * (out ? t : homeTime(s) - n.elapsed)) /
    transferTime
  for (let j = 1; j < pts.length; j++) {
    const l = len(j)
    if (d > l && j < pts.length - 1) {
      d -= l
      continue
    }
    const [a, b] = pts[j - 1],
      dx = pts[j][0] - a,
      dz = pts[j][1] - b
    return [a + (dx * d) / l, b + (dz * d) / l, Math.atan2(dx, dz) + (back ? Math.PI : 0), 'Walk']
  }
}

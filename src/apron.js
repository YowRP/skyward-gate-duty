import { bridgePath } from './jetRoute.js'
// Shared physical coordinates for the stand, floor markings, mobile stairs and passenger paths.
export const yaw = 0.28,
  doorX = -3.53,
  deck = 1.08,
  run = 2.24,
  riseCount = 7,
  landing = 2.1,
  liftX = -4.93
export const ease = (x) => ((x = Math.max(0, Math.min(1, x))), x * x * (3 - 2 * x))
export function stand(s) {
  const big = s.c.bought.includes('gate') || s.f.gate !== 'A1'
  return { x: 4, z: big ? -18.7 : -16.92, scale: big ? 1.19 : 1 }
}
export function point(s, x, z) {
  const st = stand(s)
  return [
    st.x + (x * Math.cos(yaw) + z * Math.sin(yaw)) * st.scale,
    st.z + (z * Math.cos(yaw) - x * Math.sin(yaw)) * st.scale,
  ]
}
export function taxiTime(s) {
  if (s.report || s.stage !== 'closed' || (s.noShows && !s.bagClearance)) return 0
  return Math.max(0, 16 - (s.departure - s.elapsed))
}
// Two tangent arcs join the angled parking position to the straight taxi lane.
// Keep the service road clear for the baggage tug, including at the larger stand.
export const laneZ = -22.45
export function taxiPath(st, distance) {
  const radius = 12
  const turn = Math.acos((1 + Math.cos(yaw) + (laneZ - st.z) / radius) / 2)
  const first = radius * (yaw + turn)
  const second = radius * turn
  const a = yaw - Math.min(distance, first) / radius
  const b = a + Math.min(Math.max(distance - first, 0), second) / radius
  return {
    x:
      st.x +
      radius * (2 * Math.sin(a) - Math.sin(yaw) - Math.sin(b)) -
      Math.max(0, distance - first - second),
    z: st.z + radius * (2 * Math.cos(a) - Math.cos(yaw) - Math.cos(b)),
    yaw: b,
  }
}
// Each traveler owns a position on the route. Scanning starts the walk, the cabin threshold completes it.
export function acrossApron(s, p, dt) {
  const st = stand(s),
    wheel = p.id === 7
  if (!p.apron && s.f.international) {
    p.apron = bridgePath(p)
    p.y = 0
  }
  if (!p.apron) {
    const [gx, gz] = point(s, doorX, landing + run + 0.45)
    const path = [
      [2.28, -7.68, 0, 'exit', 1.3],
      [gx, gz, 0, 'apron', 1.45],
    ]
    const local = (x, z, y, phase, speed) =>
      path.push([...point(s, x, z), y * st.scale, phase, speed])
    if (wheel) {
      local(liftX, 3.35, 0, 'apron', 1.31)
      local(liftX, 1.57, 0, 'liftIn', 0.98)
      local(liftX, 1.57, deck, 'lift', 0.56)
      local(doorX, 1.57, deck, 'liftOut', 0.98)
    } else {
      local(doorX, landing + run, 0, 'apron', 1.08)
      local(doorX, landing, deck, 'stairs', 0.89)
      local(doorX, 1.57, deck, 'platform', 0.91)
    }
    local(doorX, 0.15, deck, 'cabin', 1.06)
    p.apron = path
    p.y = 0
  }
  const [x, z, y, phase, speed] = p.apron[0]
  p.phase = phase
  const dx = x - p.x,
    dz = z - p.z,
    dy = y - p.y,
    d = Math.hypot(dx, dz, dy)
  const level = p.y / st.scale / deck
  // At the top landing, a traveler leaving the side lift has priority.
  if (!wheel && phase === 'stairs' && level > 0.55 && ['lift', 'liftOut'].includes(s.ps[7].phase)) {
    p.walk = false
    return false
  }
  if (
    phase === 'liftOut' &&
    s.ps.some(
      (q) =>
        q !== p &&
        q.state === 'passing' &&
        ['platform', 'cabin'].includes(q.phase) &&
        q.z > point(s, doorX, 0.84)[1],
    )
  ) {
    p.walk = false
    return false
  }
  // Stops for the platform lift propagate back down the stairs. Only follow
  // earlier scans on the same path, so a merge never waits on its own tail.
  let advance = speed * dt
  if (!wheel && !s.f.international && phase !== 'exit') {
    for (const q of s.ps) {
      if (q.id === 7 || q.state !== 'passing' || !(q.scannedAt < p.scannedAt)) continue
      if (Math.abs(q.z - p.z) > 1.2) continue
      const gap = Math.hypot(q.x - p.x, q.z - p.z, (q.y || 0) - p.y)
      advance = Math.min(advance, gap - 0.96)
    }
    if (advance <= 1e-6) {
      p.walk = false
      return false
    }
  }
  p.walk = phase !== 'lift'
  const goal = phase === 'lift' ? yaw + Math.PI / 2 : Math.atan2(dx, dz)
  const turn = Math.atan2(Math.sin(goal - p.angle), Math.cos(goal - p.angle))
  p.angle += Math.sign(turn) * Math.min(Math.abs(turn), dt * 6.7)
  const k = Math.min(1, advance / Math.max(0.00001, d))
  p.x += dx * k
  p.z += dz * k
  p.y += dy * k
  if (k === 1) p.apron.shift()
  if (p.apron.length) return false
  p.phase = 'inside'
  p.walk = false
  return true
}

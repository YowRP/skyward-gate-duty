// These coordinates are relative to the assigned gate. Leave a full body width
// between the employee, the monitor and the lane behind the counter.
export const atComputer = (s) =>
  s.pose.z < -4.19 && s.pose.z >= -6.21 && s.pose.x > -2.66 && s.pose.x < 0.87
export const deskRoute = (key) => [-1.04, -4.88, key, [key === 'ops' ? -0.36 : -1.68, -3.29]]

// Mina accompanies the walk, waits by the left end as the player rounds it,
// then turns towards the computer. Walks on the following day are independent.
export function escortPose(s, panel) {
  if (
    s.guided === false ||
    s.skippedTraining ||
    s.cover ||
    s.stage !== 'arrival' ||
    s.checkIn === 'waiting'
  )
    return
  if (s.c.day === 2 && !s.c.learned?.early) return [-2.23, -4.86]
  if (s.c.day !== 1) return
  const { x, z } = s.pose
  if (z > 10.3) return [1.02, 10.85]
  if (z > 8.2) return [0.7, Math.max(6.4, z - 1.8)]
  if (z > 2.55) return [0.7 - Math.min(1, (8.2 - z) / 3) * 2.66, z - 1.85]
  if (z > -1.85) return [-1.96 - (2.55 - z) * 0.55, z - 1.34]
  if (z > -4.36) return [-4.68, Math.max(-5.2, z - 1.42)]
  if (atComputer(s) || panel === 'desk') return [-0.62, -4.19]
  return [Math.max(-4.68, Math.min(-2.25, x + 0.58)), -5.38]
}

export const firstDemo = (s) =>
  !!(
    s.readerDemo &&
    s.stage === 'boarding' &&
    s.guided !== false &&
    !s.skippedTraining &&
    !s.c.learned?.firstScan &&
    s.c.day === 1
  )
export function startDemo(s) {
  if (
    s.stage === 'boarding' &&
    s.c.day === 1 &&
    s.guided !== false &&
    !s.skippedTraining &&
    !s.c.learned?.firstScan
  )
    s.readerDemo = { until: s.elapsed + 12 }
}
// Continue animating the actual first traveler. Reserve exactly the seconds
// spent in this demo, even across a long render frame. Opening a live record,
// skipping the lesson or leaving the scanner ends this one-time concession.
export function stepDuty(s, dt, panel, tick) {
  if (!s.readerDemo) return tick(s, dt)
  if (!firstDemo(s) || panel || s.ramp || s.watchNeighbor) delete s.readerDemo
  while (s.readerDemo && dt > 1e-7) {
    const step = Math.min(dt, 0.1, Math.max(0, s.readerDemo.until - s.elapsed))
    if (step <= 1e-7) {
      delete s.readerDemo
      break
    }
    s.deadline += step
    s.departure += step
    tick(s, step)
    dt -= step
    if (s.ps.some((p) => p.scannedAt != null) || s.elapsed >= s.readerDemo.until - 1e-7)
      delete s.readerDemo
  }
  if (dt > 1e-7) tick(s, dt)
}

export const tipForProgress = (s, panel) => {
  if (s.checkIn === 'waiting') return panel === 'staff' || !s.exploring ? 'clockIn' : 'staff'
  if (s.result)
    return panel === 'terms'
      ? 'terms'
      : s.result.unlocked
        ? 'opening'
        : s.c.works === 'gate' || s.c.bought.includes('gate')
          ? 'contract'
          : 'expand'
  if (s.stage === 'arrival') {
    if (!panel && !atComputer(s)) return 'desk'
    if (s.c.day === 1 && !s.c.learned?.flightList) return 'flightList'
    if (s.groups?.lesson && !s.groups.dismissed)
      return s.f.international ? 'international' : 'groups'
    if (s.dispatch?.fault) return 'reader'
    if (s.dispatch && !s.dispatch.ramp) return 'rampReady'
    if (s.dispatch && !s.dispatch.cabin) return 'cabinReady'
    return s.f.kind === 'cancel' ? 'cancel' : 'open'
  }
  if (s.stage === 'cancel') return 'book'
  if (s.stage === 'closed') return 'departureView'
  if (s.dispatch?.blocked && !s.dispatch.waitUntil) return s.dispatch.jam ? 'paperJam' : 'holdQueue'
  if (s.groups?.fault && !s.groups.fault.solved) return 'recovery'
  if (s.earlyNews && !s.earlyNews.first) return 'radioOrder'
  if (s.delay && !s.updated) return 'delay'
  if (s.ps.some((p) => p.issue === 'seats')) return panel === 'seats' ? 'seat' : 'seats'
  if (
    !s.assistance &&
    !s.reminded &&
    s.ps.some((p) => p.issue === 'medical' || p.issue === 'assist')
  )
    return 'assistance'
  if (s.ps.some((p) => p.issue === 'missing')) return s.cover ? 'search' : 'page'
  if (s.ps.some((p) => p.issue)) return 'assistance'
  if (s.ps.every((p) => p.state === 'aboard'))
    return s.dispatch && !s.dispatch.checked ? 'checkFlight' : 'manifest'
  return 'firstScan'
}

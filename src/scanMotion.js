import { noPhone } from './cases.js'
import { surgeHeld } from './surge.js'

export const readerPad = { x: 1.827, y: 1.029, z: -3.486 }
export const groupGlass = { x: 3.568, z: -3.632 }
const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x))

// Never substitute a phone for a paper-only traveler. The printed seat
// conflict is tied to the order of admission, not a fixed character ID.
export function deviceFor(s, p) {
  if (
    s?.dispatch?.kind === 'seat' ||
    (s?.c && noPhone(s, p)) ||
    (s?.groups?.support === 'brief' && p.id === 10)
  )
    return 'paper'
  return (p.id * 7 + (s?.f?.day ?? s?.c?.day ?? 0)) % 3 === 1 ? 'phone' : 'paper'
}
export function readerFault(s) {
  if (s.dispatch?.fault) return 'fault'
  if (s.stage !== 'boarding') return null
  if (s.aisleUntil > s.elapsed || s.incident?.until > s.elapsed) return 'aisle'
  if (surgeHeld(s, -1)) return 'crew'
  if (s.dispatch?.blocked) return s.dispatch.jam ? 'jam' : s.dispatch.kind
  return null
}

// Every gesture follows simulation time. The contact lasts through the
// optical read, but a hold invites the guest to withdraw and check the pass.
export function queueGesture(s, p) {
  if (!s || s.stage !== 'boarding' || p.id == null) return null
  const scan = p.state === 'scan',
    time = s.elapsed
  if (p.state === 'passing') {
    const age = time - p.scannedAt
    if (!(age >= 0 && age < 0.54)) return null
    return { reach: 1 - smooth(age / 0.23), check: 1 - smooth(age / 0.54), stress: 0, pose: 0 }
  }
  if (!scan && !['approach', 'queued'].includes(p.state)) return null
  if (!scan && (Math.abs(2.28 - p.x) > 0.49 || p.z > 5.42)) return null
  const stop = readerFault(s)
  const since = s.dispatch?.blocked ? s.dispatch.stopped : (s.surge?.current?.at ?? s.incident?.at)
  const held = stop ? Math.max(0, time - (since ?? s.openAt ?? time)) : 0
  const row = Math.max(0, Math.round((p.z + 3.3) / 1.06))
  const pose = time * (1.26 + (p.id % 4) * 0.095) + p.id * 4.713
  const heat = stop ? smooth((held - 0.31 * row) / 3) : 0
  const delay = smooth((time - (s.openAt ?? time) - 8 - row * 0.71) / 18)
  const stress = (p.walk ? 0.23 : 1) * Math.max(heat, (row > 1 && row < 6 ? 0.27 : 0) * delay)
  if (!scan) {
    const check = Math.max(
      0.8 * smooth((-0.5 - p.z) / 2.6),
      stress * smooth((Math.sin(pose) + 0.37) / 1.12),
    )
    return stress || check ? { reach: 0, check, stress, pose } : null
  }
  const until = p.scanUntil ?? p.clearAt ?? time
  const lift = smooth((time - until + 0.905) / 0.312)
  const withdraw = stop ? smooth(held / 0.41) : 0
  // A retry is a deliberate second gesture after the crew has answered.
  const clearance =
    s.dispatch?.waitUntil ?? s.surge?.current?.until ?? s.aisleUntil ?? s.incident?.until
  const retry = stop && clearance != null ? smooth((time - clearance + 0.55) / 0.43) : 0
  return { reach: Math.max(lift * (1 - withdraw), retry), check: 1, stress, pose }
}

// The international stream swipes as it walks. A child uses the lower
// section of the same tall glass, a fraction of a step later.
export function glassTap(pose, size) {
  if (!pose.read || pose.phase !== 'terminal' || Math.abs(pose.x - 4.05) > 0.08) return 0
  const span = 0.417 * size
  const side = pose.x - groupGlass.x - 0.078 - 0.21 * size
  const z = groupGlass.z + 0.012 + Math.sqrt(Math.max(0.018, span * span - side * side))
  const distance = pose.z - z
  return distance >= 0
    ? 1 - smooth((distance - 0.035) / 0.249)
    : 1 - smooth((-distance - 0.036) / 0.248)
}

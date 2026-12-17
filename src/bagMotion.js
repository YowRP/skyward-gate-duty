// Render the handling timeline from simulation time. No visibility change
// or completed gesture can mark a case loaded or a traveler accounted for.
import { ease, point, stand } from './apron.js'
import { jetPoint, jetService } from './jetRoute.js'
import { period, drop, beltDuration, bagStart, returnPeriod } from './bags.js'

const mix = (a, b, t) => a + (b - a) * t
const pi = Math.PI
const radius = 0.482
const beltX = 3.79 + radius
const cartX = 6.02 - radius
const planeZ = 4.28
export const trolleySize = 10

// Load a partial trolley from the top first. A lower case always supports
// each upper one. Return the cases bottom first in the reverse slot order.
export function slot(i) {
  return { z: 3.31 + Math.min(i, 9 - i) * 0.48, y: i < 5 ? 1.01 : 0.666 }
}
export function loadSlot(i, total) {
  const page = Math.floor(i / trolleySize)
  const used = Math.min(trolleySize, total - page * trolleySize)
  return trolleySize - used + (i % trolleySize)
}
const waitPose = {
  x: 5.03,
  z: 4.12,
  facing: -1.88,
  reach: 0,
  bend: 0,
  walking: false,
}
function carry(x, z, facing, y, reach, bend, walking) {
  return {
    x,
    z,
    facing,
    reach,
    bend,
    walking,
    bag: [x + Math.sin(facing) * radius, y, z + Math.cos(facing) * radius],
  }
}

// Walking and lifting are separate beats. Never rotate a bag over the next
// one on the trolley or swing it through the conveyor's guard rail.
export function transferPose(i, t, next = Math.min(i + 1, 9)) {
  const a = slot(i),
    b = slot(next)
  // Pull straight back until the case clears the next slot, then turn
  // toward the belt. The reversed motion seats it squarely on return.
  const aside = 0.45 * ease((t - 0.59) / 0.53) + 0.55 * ease((t - 1.03) / 1.14)
  const forward = ease((t - 1.02) / 1.15),
    back = ease((t - 2.98) / (period - 2.98))
  const swing = ease((t - 1.04) / 0.81) - ease((t - 2.86) / 0.64)
  const facing = pi / 2 - pi * swing
  const x = mix(cartX, beltX, aside - back)
  const z = mix(mix(a.z, planeZ, forward), b.z, back)
  const top = Math.max(a.y + 0.024, 0.985)
  const y = mix(a.y, top, ease((t - 0.31) / 0.4)) - (top - 0.823) * ease((t - 2.04) / (drop - 2.04))
  const bend =
    ease(t / 0.3) - ease((t - 0.31) / 0.43) + ease((t - 2.03) / 0.44) - ease((t - drop) / 0.38)
  const reach = ease(t / 0.296) - ease((t - drop) / 0.39)
  return carry(x, z, facing, y, reach, bend, (aside > 0 && aside < 1) || (back > 0 && back < 1))
}

function step(a, b, progress) {
  const k = ease(progress)
  return {
    x: mix(a.x, b.x, k),
    z: mix(a.z, b.z, k),
    facing: mix(a.facing, b.facing, k),
    reach: a.reach * (1 - k),
    bend: a.bend * (1 - k),
    walking: k > 0 && k < 1,
  }
}
const atReader = { x: beltX, z: planeZ, facing: -pi / 2, reach: 0, bend: 0 }
export function loadWorker(turn, count, t, relative = false) {
  if (!count) return waitPose
  const last = turn === count - 1
  const time = relative ? t : t - bagStart(turn)
  const i = loadSlot(turn, count)
  const next = last ? i : loadSlot(turn + 1, count)
  if (last && time >= drop + 0.39) return step(atReader, waitPose, (time - drop - 0.39) / 1.04)
  if (time < 0) return step(waitPose, transferPose(i, 0), time + 1)
  const pose = transferPose(i, time, next)
  if (!last && turn % 10 === 9 && time > period) pose.walking = false
  return pose
}

export function returnWorker(turn, t) {
  const i = 9 - (turn % 10)
  if (t >= returnPeriod) return step(transferPose(i, 0), waitPose, (t - returnPeriod) / 1.56)
  if (t < beltDuration - 0.57) {
    const prev = turn ? transferPose(9 - ((turn - 1) % 10), 0) : waitPose
    return step(prev, atReader, (t - 0.04) / 1.64)
  }
  const elapsed = drop + beltDuration - t
  const pose = transferPose(i, Math.max(0, Math.min(drop, elapsed)))
  if (t < beltDuration) pose.bend = pose.reach = ease((t - beltDuration + 0.57) / 0.544)
  return pose
}

// The next empty return trolley rolls into the same pocket after every
// ten pieces. All luggage on the departing one shares its exact transform.
export function cartShift(deck, clock, backwards, last = false) {
  const start = backwards ? deck * 10 * returnPeriod : bagStart(deck * 10)
  const end = backwards ? (deck + 1) * 10 * returnPeriod : bagStart((deck + 1) * 10) - 4
  const inTime = backwards ? start + 1.67 : start - 1.87
  const arrive = deck ? ease((clock - inTime) / (backwards ? 1.54 : 1.87)) : 1
  const leave = last ? 0 : ease((clock - end) / (backwards ? 1.62 : 2.11))
  const approach = deck ? 1 - ease((clock - inTime + 4) / 3.8) : 0
  const gone = last ? 0 : ease((clock - end - 1.65) / 3)
  return { x: 1.54 * (1 - arrive) + 6.5 * (gone + approach), z: 3.21 * leave }
}

export function isReturnShot(s) {
  const o = s.offload
  return !!(
    s.stage === 'closed' &&
    !s.report &&
    o?.started != null &&
    o.indices?.length &&
    (!o.cleared || (o.finished != null && s.elapsed - o.finished < 3))
  )
}

export function handlingCamera(cam, s) {
  const jet = !!s.f.international
  const at = jet ? (x, z) => jetPoint(jetService, x, z) : (x, z) => point(s, x, z)
  const scale = jet ? 1 : stand(s).scale
  const ret = isReturnShot(s)
  const t = ret && s.offload.started != null ? s.elapsed - s.offload.started : 0
  // A single slow dolly from the hold to the worker, then keep both palms,
  // the intake and the cart inside the center third on narrow screens.
  const pan = ret ? ease((t - 0.52) / 3.34) : 0.53
  const portrait = ease((1.1 - cam.aspect) / 0.7)
  const [x, z] = at(4.37 - 1.07 * pan + portrait * 0.16, 7.63 - 0.52 * pan + portrait * 2.35)
  const [a, b] = at(4.53 + 0.47 * pan, 3.43 + 0.71 * pan)
  cam.position.set(x, (2.41 + 0.36 * pan + portrait * 0.38) * scale, z)
  cam.lookAt(a, (1.13 + (jet ? 0.21 : 0.08) * (1 - pan) - 0.09 * pan) * scale, b)
}

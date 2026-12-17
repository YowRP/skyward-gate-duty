// The five readers face the gallery. The same route timings drive admission
// and the walk from the lounge, including after a mid-walk save.
import { partyTime } from './groupPA.js'
import { bridge } from './jetRoute.js'
import { buildLoungePaths, arrivalAt, loungeWalk } from './loungePaths.js'
export const laneX = (i) => 5.93 + 1.3 * i
export const scanX = 4.05
export const laneFront = 3.05
export const lanePitch = 0.619
export const routeColors = [0x147966, 0x94436b, 0x245eaa, 0x945826, 0x685593]

// Each queue occupies a contiguous span in the live group manifest.
// Earlier saved shifts had five full queues and no explicit spans.
export const fullTeam = 22
export const teamSize = (team) => team?.size ?? fullTeam
export const teamOffset = (team) => team.offset ?? team.id * fullTeam
export const transferStart = (team) => teamSize(team) - 8
const walks = buildLoungePaths(laneX, laneFront)
export const walkFor = (groups, p) =>
  groups.dispersed && !p.inbound && walks.get(fullTeam * p.team + p.teamIndex)
export function reachesReader(g, t) {
  if (!g.dispersed || t.released === 0) return g.byHand ? (partyTime(g, t) ?? Infinity) : 0
  const next = g.people[teamOffset(t) + t.released]
  return arrivalAt(g, next, walkFor(g, next))
}

const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x))
// Linear in the middle of the merge, easing at both ends. Keep each
// group's longitudinal spacing through the shared scanner.
function merge(t) {
  const r = 0.13
  if (t <= 0) return 0
  if (t >= 1) return 1
  if (t < r) return (t * t) / (2 * r * (1 - r))
  if (t > 1 - r) return 1 - (1 - t) ** 2 / (2 * r * (1 - r))
  return (t - 0.5 * r) / (1 - r)
}

const doorX = bridge.x + 0.37
const sillZ = bridge.start
const bridgeEnd = bridge.landing
const cabinY = bridge.y
const scanZ = -2.71
const sync = (v) => Math.max(0, Math.min(1, v))

function approachX(x, age) {
  return x + (scanX - x) * merge((age - 0.61) / 4.69)
}
function pathX(age) {
  return scanX + (doorX - scanX) * smooth((age - 0.36) / 2.26)
}

// Beyond the glass bridge the two streams share a narrow cabin entrance.
// Let whichever person is about to reach the sill first go through, using
// the covered connector to adjust the other traveler's stride. Flight state
// remains authoritative even if no scene was drawn during this interval.
function cabinPose(pose, p, age, direct) {
  const planned = p.scannedAt + 15.14
  let crossing = 15.14
  for (const q of direct) {
    if (q.scannedAt == null) continue
    // The individual lane reaches the threshold after its bridge and
    // platform walks. Never let both streams converge on the same point.
    const delta = planned - (q.scannedAt + 14.22)
    if (Math.abs(delta) < 0.6) crossing += (delta < 0 ? -0.6 : 0.6) - delta
  }
  pose.phase = 'cabin'
  pose.y = cabinY
  const remaining = Math.max(0, crossing - age)
  const inside = Math.max(0, age - crossing)
  const distance = ((bridgeEnd - bridge.end) * remaining) / (crossing - 14)
  pose.z = bridge.end + distance - 1.25 * inside
  pose.x = bridge.x + 0.37 * smooth(distance / 0.68) - 0.49 * inside
  pose.angle += 0.36 * smooth((age - 14) * 3)
  pose.stride += 1.25 * (15.14 - crossing) * smooth(age - 14)
}

// A second coach of the swim team is already in the gallery. They hold at
// the rear until the front party clears. With a reader outage,
// the front stops moving, so the actual line at D grows as the back joins.
const secondCoach = 12
const transferGap = 0.7
const entryTime = 1.4
export const arrivalWindow = entryTime + transferGap * 7 + 0.65

function pending(event, at) {
  return !!event && (!event.choice || event.until > at)
}

// One source of truth for the manager, light, sign, pressure gesture and
// signage hit target. A transfer bulletin never takes D's reader offline.
export function laneSignal(g, team, at) {
  const transfer = g.fault?.kind === 'transfer'
  if (team === 1 && pending(g.rush?.seats, at)) return 'seats'
  if (team === 2) {
    if (g.rush?.late && at < g.rush.late.at + arrivalWindow) return 'arrivals'
    if (transfer && pending(g.fault, at)) return 'maps'
    if (pending(g.rush?.late, at)) return 'connect'
  }
  if (team === 3 && !transfer && pending(g.fault, at)) return 'reader'
  if (
    team === 4 &&
    g.fault?.choice === 'borrow' &&
    g.teams[team].released < teamSize(g.teams[team])
  )
    return 'sharing'
  return null
}

export function needsDecision(g, signal) {
  if (signal === 'reader' || signal === 'maps') return !g.fault.choice
  if (signal === 'seats') return !g.rush.seats.choice
  if (signal === 'arrivals' || signal === 'connect') return !g.rush.late.choice
  return false
}

// The headline, the manager asking for assistance and the tap target
// agree even while another team's accepted solution is still in progress.
export function headlineTeam(g, signals) {
  if (signals[2] === 'arrivals') return 2
  const live = [3, 1, 2].find((i) => needsDecision(g, signals[i]))
  return live ?? [3, 1, 2].find((i) => signals[i])
}

// Shift a line toward its provisional slot while closing speed falls for
// the last 70 cm. The tail follows the person ahead through every release.
function rejoin(pose, remaining, distance, speed) {
  const eased = remaining < 0.7 ? (remaining * remaining) / 1.4 : remaining - 0.35
  const stride = sync(remaining / 0.7)
  pose.z += eased
  pose.stride += distance
  pose.pace = Math.max(pose.pace, stride)
  pose.hurry = stride * Math.min(1, speed - 0.72)
  pose.joining = remaining > 0.03
}

// The transfer hall turns through ninety degrees behind the sliding
// doors. Each booking enters in sequence through the same opening, even
// when the clock fast-forwards or the player reloads a mid-transfer save.
function connectionWalk(pose, p, age, team) {
  const t = age - (p.teamIndex - transferStart(team)) * transferGap
  if (t <= 0) {
    pose.outside = true
    return
  }
  const walk = t * 1.94
  const target = pose.z
  const edgeX = laneX(2)
  const radius = 0.66
  const turn = (sync((walk - 0.965) / ((radius * Math.PI) / 2)) * Math.PI) / 2
  if (turn < Math.PI / 2) {
    pose.x = edgeX - radius * (1 - Math.sin(turn)) - Math.max(0, 0.965 - walk)
    pose.z = 17.184 + radius * Math.cos(turn)
    pose.angle = Math.PI / 2 + turn
    pose.stride = walk
    pose.pace = 1
    pose.hurry = 1
    pose.joining = true
    return
  }
  const remaining = 17.184 + 0.965 + (radius * Math.PI) / 2 + 0.35 - walk - target
  if (remaining <= 0) return
  rejoin(pose, remaining, walk, 1.94)
  const keep = smooth(remaining)
  const swing = (walk - 2) * 1.57 + (p.id % 2) * Math.PI
  pose.x += keep * (0.125 * Math.sin(swing))
  pose.angle += keep * 0.115 * Math.cos(swing)
}

function collectCoach(pose, p, at, groups) {
  const held = laneFront + p.teamIndex * lanePitch
  const since = groups.fault ? at - groups.fault.at - (p.teamIndex - secondCoach) * 0.85 : -1
  if (since <= 0) {
    pose.joining = held - pose.z > 0.03
    pose.z = held
    pose.stride = 0
    pose.pace = 0
    return
  }
  const distance = since * 1.36
  const remaining = held + 0.35 - distance - pose.z
  if (remaining <= 0) return
  rejoin(pose, remaining, distance, 1.36)
}

function react(pose, p, groups, at) {
  const signal = laneSignal(groups, p.team, at)
  if (signal === 'seats' && p.teamIndex >= 6 && p.teamIndex < 10) {
    // The family and two volunteers compare passes at row seven.
    pose.concern = smooth((at - groups.rush.seats.at) / 1.18)
    pose.family = true
  } else if (signal === 'reader' && !pose.joining) {
    const age = at - groups.fault.at
    const row = p.teamIndex - groups.teams[3].released
    pose.concern = smooth((age - row * 0.32) / 1.44)
    pose.atFront = row === 0
    pose.concern *= 0.6 + 0.4 * smooth(age / 7)
  } else if (
    (signal === 'maps' || signal === 'connect') &&
    p.teamIndex >= transferStart(groups.teams[2]) &&
    !pose.joining
  ) {
    pose.concern = 0.78
  }
  if (!pose.concern) return
  pose.angle += pose.concern * (pose.atFront ? 0.37 : 0.18 * Math.sin(1.7 * at + p.id))
}

export function queueAtReader(g, team, at) {
  let count = 0
  const t = g.teams[team]
  const start = teamOffset(t)
  for (let i = start; i < start + teamSize(t); i++) {
    const p = g.people[i]
    if (p.state !== 'waiting') continue
    const pose = groupPose(g, p, at)
    if (!pose.outside && !pose.joining) count++
  }
  return count
}

export function groupPose(groups, p, time, frozenAt = null, direct = []) {
  const index = p.teamIndex
  const lane = laneX(p.team)
  const at = p.state === 'passing' ? time : (frozenAt ?? time)
  const pose = {
    x: lane,
    y: 0,
    z: laneFront,
    angle: Math.PI,
    pace: 0,
    read: 0,
    stride: 0,
    sit: 0,
    pitch: 0,
    phase: 'terminal',
    hurry: 0,
    concern: 0,
  }
  const walk = walkFor(groups, p)
  const priorDistance = walk?.length || 0
  if (p.scannedAt != null) {
    const age = sync((at - p.scannedAt) / p.passingTime) * 16
    pose.phase = 'bridge'
    pose.stride = priorDistance + 7 + age * 1.24 + (lane - scanX) * 0.31
    if (age < 3) {
      pose.x = pathX(age)
      pose.z = scanZ - 1 + (sillZ - scanZ + 1) * (age / 3)
      const lateral = (pathX(age + 0.08) - pathX(age - 0.08)) / 0.16
      pose.angle += Math.atan2(-lateral, 1.13)
      pose.read = 1 - smooth(age / 0.46)
    } else if (age < 14) {
      const t = (age - 3) / 11
      pose.x = doorX
      pose.z = sillZ + (bridgeEnd - sillZ) * t
      pose.y = cabinY * t
      pose.pitch = Math.atan2(cabinY, sillZ - bridgeEnd)
    } else cabinPose(pose, p, age, direct)
    pose.pace = 1
    return pose
  }
  if (p.startedAt != null) {
    const age = Math.max(0, at - p.startedAt)
    const approach = Math.min(6, age)
    pose.x = approachX(lane, age)
    pose.z = laneFront + (scanZ - laneFront) * (approach / 6) - sync(age - 6)
    const lateral = (approachX(lane, age + 0.08) - approachX(lane, age - 0.08)) / 0.16
    pose.angle +=
      Math.atan2(-lateral, 0.96) + 0.115 * Math.sin(p.id * 0.711) * (1 - smooth(age / 0.4))
    pose.read = smooth((age - 5.13) / 0.74)
    pose.pace = frozenAt == null ? 1 : 0
    // Speed depends on the distance to the common reader. The incoming
    // transfers and swimmers lean in, then slow to present their cards.
    pose.hurry = sync(Math.abs(lateral) * 0.51) * (p.team === 0 ? 0.35 : 1)
    pose.stride = priorDistance + age + (lane - pose.x) * 0.31
    return pose
  }
  // Space ripples back from a release. The rear of the line doesn't move
  // the instant the first person's pass is checked. Each gap closes once.
  const own = groups.teams[p.team]
  let rows = index
  for (let i = Math.min(index, own.released) - 1; i >= 0; i--) {
    const ahead = groups.people[teamOffset(own) + i]
    const k = (at - ahead.startedAt - 0.14 - 0.103 * (index - i)) / 0.96
    if (k >= 1) {
      rows -= i + 1
      break
    }
    if (k <= 0) continue
    rows -= smooth(k)
    pose.pace = frozenAt == null ? 3 * k * (1 - k) : 0
  }
  // Leave clearance between C's last traveler and the sliding doors.
  const pitch = p.team === 2 ? 0.605 : lanePitch
  pose.stride = (index - rows) * pitch
  pose.z += rows * pitch
  pose.x += 0.062 * Math.sin(p.id * 11.83) * sync(rows)
  pose.angle += 0.115 * Math.sin(p.id * 0.711)
  if (groups.dispersed && index === 0) {
    // The first five are already near a reader. Some face a colleague or
    // turn to a friend before stepping forward to show their passes.
    const call = partyTime(groups, own)
    const turn = call == null ? 0 : smooth((at - call - p.team * 0.21) / 1.15)
    pose.z += (1 - turn) * [0.06, 0.44, 0.19, 0.03, 0.55][p.team]
    pose.x += (1 - turn) * [0.15, -0.09, 0.17, -0.2, 0.07][p.team]
    pose.angle += (1 - turn) * [1.02, -1.48, 0.52, -0.36, 1.73][p.team]
    pose.pace = 1.9 * turn * (1 - turn)
  }
  if (walk) loungeWalk(pose, groups, p, walk, at, frozenAt != null, laneFront)
  if (groups.rush) {
    if (p.team === 2 && index >= transferStart(own)) {
      connectionWalk(pose, p, groups.rush.late ? at - groups.rush.late.at : -1, own)
    }
    if (!groups.dispersed && p.team === 3 && index >= secondCoach) collectCoach(pose, p, at, groups)
    if (!pose.outside && frozenAt == null) react(pose, p, groups, at)
    if (frozenAt != null) pose.pace = pose.hurry = 0
  }
  return pose
}

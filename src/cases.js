// Case events share the shift clock and manifest. Store facts and timestamps,
// never translated text, timers or screen coordinates, in the save.
import { join, notice, trust, finalCall } from './state.js'
import { shiftNumber } from './career.js'
import { away } from './coordination.js'
import { gates, gateX, sideAisle, hallZ } from './layout.js'

const training = (s) => s.c.day === 1
export const noPhone = (s, p) => !training(s) && ((s.f.plan?.signal ?? s.c.day) + p.id) % 4 === 2
const unreachablePA = (s, p) =>
  shiftNumber(s.c) >= 4 && ((s.f.plan?.signal ?? s.c.day) + p.id) % 3 === 1
export function initCases(s) {
  s.cases ??= { phone: null, dispatch: null, hold: null, notes: [], areasFor: null }
  if (s.f.kind === 'cancel') s.cases.supply ??= supply(s)
  return s.cases
}

function log(s, type, id, area) {
  const record = { type, id, area, t: s.clock }
  initCases(s).notes.push(record)
  notice(s, 'case', id)
  Object.assign(s.notice.at(-1), record)
}
export const searchBusy = (s) => s.stage === 'boarding' && !!s.cases?.dispatch
export function caseBusy(s) {
  if (searchBusy(s)) {
    notice(s, 'case', s.cases.dispatch.id)
    Object.assign(s.notice.at(-1), { type: 'busy', area: s.cases.dispatch.area })
  }
}
export function resolvePA(s, p) {
  if (p.issue !== 'missing') return
  if (training(s) || (p.called > 1 && !unreachablePA(s, p))) {
    join(s, p, 'call')
    notice(s, 'call', p.id)
  } else if (unreachablePA(s, p) && p.called >= 2) {
    log(s, 'unheard', p.id)
  } else notice(s, s.f.kind === 'medical' ? 'silence' : 'reply', p.id)
}

// Short, unobstructed walks within the reported area. Reports give a zone,
// not a live position. Stop long enough for a nearby player to speak.
const walks = [
  [1.45, -1.22],
  [1.38, 1.16],
  [-1.9, -0.73],
  [0.52, -1.63],
  [1.18, 0.37],
]
export function moveMissing(s, p, dt, time) {
  if (training(s) || !walks[p.area] || Math.hypot(p.x - s.pose.x, p.z - s.pose.z) < 2.55)
    return [p.x, p.z]
  const [dx, dz] = walks[p.area]
  const phase = (time - s.openAt + p.id * 1.79) % 18
  return phase < 9 ? p.home : [p.home[0] + dx, p.home[1] + dz]
}

export const searchAreas = (s) => (gates.indexOf(s.f.gate) > 1 ? [4, 1, 2, 3] : [0, 1, 2, 3])
function route(s, area) {
  const points = [
    [-2.38, -4.46],
    [-2.38, -5.35],
    [sideAisle, -5.35],
  ]
  if (area === 2) return [...points, [sideAisle, -3.42], [-6.12, -3.42]]
  if (area === 4) return [...points, [sideAisle, -0.18], [-6.14, -0.18]]
  points.push([sideAisle, hallZ])
  if (area === 0) return [...points, [gateX(s) - 6.3, hallZ], [gateX(s) - 7.6, 1.74]]
  if (area === 1) return [...points, [4.04, hallZ], [4.04, 4.38], [6.48, 4.38]]
  return [...points, [8.43, hallZ], [8.43, -2.66]]
}
const segment = (pts, i) => Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
const speed = 1.64
function seconds(pts) {
  return pts.slice(1).reduce((total, _, i) => total + segment(pts, i + 1) / speed, 0)
}
export const travelTime = (s, area) => Math.ceil(seconds(route(s, area)) * 2 + 2)
export function searchPose(s) {
  const d = s.cases?.dispatch
  if (!d || s.elapsed >= d.back) return null
  const reverse = s.elapsed >= d.check
  const pts = d.points
  let dist = (reverse ? d.back - s.elapsed : s.elapsed - d.sent) * speed
  for (let i = 1; i < pts.length; i++) {
    const len = segment(pts, i)
    if (dist > len) {
      dist -= len
      continue
    }
    const [x, z] = pts[i - 1],
      dx = pts[i][0] - x,
      dz = pts[i][1] - z
    return [
      x + (dx * dist) / len,
      z + (dz * dist) / len,
      Math.atan2(dx, dz) + (reverse ? Math.PI : 0),
      'Walk',
    ]
  }
  const [x, z] = pts.at(-1)
  return [x, z, Math.atan2(s.ps[d.id].x - x, s.ps[d.id].z - z), 'Idle']
}

export function caseAction(s, arg) {
  if (s.stage !== 'boarding' || training(s) || typeof arg !== 'string') return false
  const match = /^(phone|staff|witness|areas|send|hold)-(\d)(?:-([0-4]))?$/.exec(arg)
  if (!match) return false
  const [, action, who, zone] = match,
    id = +who,
    p = s.ps[id]
  if (p?.issue !== 'missing') return false
  const c = initCases(s)
  if (action === 'phone') {
    if (noPhone(s, p) || c.phone || p.dialed) return false
    p.dialed = true
    c.phone = { id, due: s.elapsed + 5 }
    log(s, 'dial', id)
  } else if (action === 'staff' || action === 'witness') {
    if (c.notes.some((note) => note.type === action && note.id === id)) return false
    // Staff relay the concourse; a witness remembers what the person did.
    log(s, action, id, p.area)
  } else if (action === 'areas' || action === 'send') {
    if (
      s.cover ||
      s.connectionJob?.until > s.elapsed ||
      away(s) ||
      c.dispatch ||
      s.groups?.rush?.minaUntil > s.elapsed
    )
      return false
    if (action === 'areas') {
      c.areasFor = c.areasFor === id ? null : id
      s.event++
      return true
    }
    const area = Number(zone)
    if (!searchAreas(s).includes(area)) return false
    const points = route(s, area),
      travel = seconds(points)
    c.dispatch = {
      id,
      area,
      points,
      sent: s.elapsed,
      check: s.elapsed + travel + 2,
      back: s.elapsed + travel * 2 + 2,
      checked: false,
    }
    c.areasFor = null
    log(s, 'sent', id, area)
  } else {
    if (c.hold || !finalCall(s)) return false
    // A tight onward slot has no room for a hold. A granted hold costs
    // punctuality even when the traveler ultimately misses the flight.
    const granted = s.c.day % 3 !== 0
    c.hold = { id, granted, at: s.elapsed }
    if (granted) {
      s.deadline += 20
      s.departure += 20
      trust(s, 1, -2)
    }
    log(s, granted ? 'held' : 'denied', id)
  }
  return true
}

export function nextCaseAt(s) {
  const d = s.cases?.dispatch
  return Math.min(s.cases?.phone?.due ?? Infinity, d ? (d.checked ? d.back : d.check) : Infinity)
}
export function tickCases(s) {
  const c = s.cases
  if (!c || s.stage !== 'boarding') return
  if (c.phone && s.elapsed >= c.phone.due) {
    const p = s.ps[c.phone.id]
    c.phone = null
    if (p.issue !== 'missing') log(s, 'already', p.id)
    else if ((p.id + s.c.day) % 5 === 0) log(s, 'voicemail', p.id)
    else {
      join(s, p, 'phone')
      log(s, 'answered', p.id)
    }
  }
  const d = c.dispatch
  if (!d) return
  if (!d.checked && s.elapsed >= d.check) {
    d.checked = true
    const p = s.ps[d.id]
    if (p.issue !== 'missing') log(s, 'already', d.id)
    else if (p.area === d.area) {
      join(s, p, 'guide')
      log(s, 'located', d.id, d.area)
    } else log(s, 'empty', d.id, d.area)
  }
  if (s.elapsed >= d.back) {
    c.dispatch = null
    log(s, 'back', d.id)
  }
}

// Each overnight choice reserves one transfer place, one bed and one seat
// on the morning service. No draft can spend a resource twice.
function supply(s) {
  if (s.f.plan?.supply) return { ...s.f.plan.supply }
  const n = Math.max(0, Math.floor((shiftNumber(s.c) - 3) / 5))
  if (!n) return { tonight: 4, bus: 5, taxi: 1, beds: 6, onward: 6, round: 0 }
  return [
    { tonight: 4, bus: 6, taxi: 2, beds: 7, onward: 6, round: n },
    { tonight: 5, bus: 5, taxi: 2, beds: 6, onward: 7, round: n },
    { tonight: 4, bus: 6, taxi: 1, beds: 7, onward: 7, round: n },
  ][n % 3]
}
export function resources(s) {
  const cap = s.cases?.supply ?? supply(s)
  const used = Object.values(s.arrangements)
  const count = (key) => used.filter((k) => k === key).length
  const overnight = count('bus') + count('taxi')
  return {
    ...cap,
    tonight: cap.tonight - count('tonight'),
    bus: cap.bus - count('bus'),
    taxi: cap.taxi - count('taxi'),
    beds: cap.beds - overnight,
    onward: cap.onward - overnight,
  }
}
export function inventory(s) {
  const { tonight, bus, taxi } = resources(s)
  return { tonight, bus, taxi }
}
function valid(s) {
  const r = resources(s)
  return (
    Math.min(r.tonight, r.bus, r.taxi, r.beds, r.onward) >= 0 &&
    s.arrangements[7] !== 'bus' &&
    s.arrangements[8] === s.arrangements[9] &&
    Object.entries(s.arrangements).every(
      ([key, val]) =>
        /^[0-9]$/.test(key) && !!s.ps[key] && ['tonight', 'bus', 'taxi'].includes(val),
    )
  )
}
export const completePlan = (s) => s.ps.every((p) => s.arrangements[p.id] != null) && valid(s)
function draft(s, id, choice) {
  if (s.stage !== 'cancel' || s.report || !Number.isInteger(id) || !s.ps[id]) return null
  const next = { ...s.arrangements }
  for (const key of id >= 8 ? [8, 9] : [id]) {
    if (choice === 'clear') delete next[key]
    else next[key] = choice
  }
  return valid({ ...s, arrangements: next }) ? next : null
}
export const canPlan = (s, id, choice) => !!draft(s, id, choice)
export function plan(s, id, choice) {
  const next = draft(s, id, choice)
  if (!next) return false
  s.arrangements = next
  return true
}

// These are preferences only. Accessibility and dependent support above
// are hard limits irrespective of the projected satisfaction result.
export function preference(s, id) {
  const n = (s.cases?.supply ?? supply(s)).round
  if (!n) return id === 3 ? 'tonight' : null
  if (id >= 8) return n % 2 ? 'tonight' : 'overnight'
  if (id === 7) return 'overnight'
  if (id === 3) return 'tonight'
  return (id + n) % 4 === 0 ? 'overnight' : 'tonight'
}
export function preferenceScore(s) {
  let met = 0,
    total = 0
  for (const p of s.ps) {
    const want = preference(s, p.id)
    if (!want) continue
    total++
    const picked = s.arrangements[p.id]
    if (want === 'tonight' ? picked === 'tonight' : picked === 'bus' || picked === 'taxi') met++
  }
  return { met, total }
}
export function fairness(s) {
  const { met, total } = preferenceScore(s)
  return 2 + Math.round((4 * met) / Math.max(1, total))
}

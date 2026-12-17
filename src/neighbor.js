// The neighboring service owns its clock, manifest and queue. Positions are in
// the gate's local space so that its apron route matches the player's stand.
import { gates } from './layout.js'
import { acrossApron, stand } from './apron.js'
import { partner } from './career.js'
import { turnFlight, turnWalk } from './turnaround.js'
import { neighborBookings } from './bookings.js'
import { initBags, syncBags, capacity, loadCount } from './bags.js'

const manifest = [
  // Name, local name, waiting position, time after opening, walking speed
  ['Nils Berg', '尼尔斯', -5.85, 0.09, 5.8, 1.13],
  ['Zoë Bell', '佐伊', -2.05, 1.3, 5.6, 1.23],
  ['Lin Qiao', '林乔', 5.39, 0.29, 16, 1.19],
  ['Eli Khan', '伊莱', 8.15, 0.14, 16.4, 1.24],
  ['Ben Cho', '本', 3.12, 3.95, 4.1, 1.12],
  ['Ada Ito', '艾达', 4.03, 6.09, 19.7, 1.17],
  ['Sam Reed', '山姆', -1.5, 3.93, 33, 1.23],
  ['Tara Cole', '塔拉', 4.07, 1.33, 0, 1.09],
  ['Leo Tan', '利奥', -4.85, 4.47, 33.4, 1.16],
  ['Vera Meyer', '维拉', -1.83, 6.88, 37, 1.02],
]
const lane = 2.28,
  join = 1.3,
  scanner = -3.3
const hz = 30,
  step = 1 / hz

export function createNeighbor(s) {
  if (s.c.gates < 2) return null
  const index = gates.indexOf(s.f.gate)
  const airline = partner(s.f.airline === 'aurora' ? 'pine' : 'aurora')
  const f = {
    gate: gates[index === 0 ? 1 : index - 1],
    airline: airline.id,
    day: s.c.day,
    number: airline.code + ' ' + (402 + (s.c.day || 1) * 7),
    port: airline.port === s.f.port ? (airline.port + 1) % 7 : airline.port,
    bookings: neighborBookings(s.c),
    capacity: airline.id === 'pine' ? 12 : 20,
  }
  const ps = manifest.slice(0, f.bookings).map(([name, zh, x, z], id) => ({
    id,
    name,
    zh,
    seat: 1 + Math.floor(id / 2) + (id % 2 ? 'B' : 'A'),
    x,
    z,
    y: 0,
    angle: Math.atan2(-1 - x, scanner - z),
    walk: false,
    state: 'waiting',
    phase: 'terminal',
  }))
  const flight = {
    f,
    ps,
    scale: stand({ c: s.c, f }).scale,
    queue: [],
    elapsed: 0,
    income: 0,
    departures: 0,
    playerPort: s.f.port,
    openAt: 10,
    departure: 102,
    stage: 'arrival',
    expedite: false,
  }
  initBags(flight)
  return flight
}

function walkTo(p, x, z, speed) {
  const dx = x - p.x,
    dz = z - p.z,
    d = Math.hypot(dx, dz)
  if (d < 1e-6) {
    p.walk = false
    return true
  }
  const turn = Math.atan2(dx, dz) - p.angle
  p.angle += Math.max(-6 * step, Math.min(6 * step, Math.atan2(Math.sin(turn), Math.cos(turn))))
  const k = Math.min(1, (speed * step) / d)
  p.x += k * dx
  p.z += k * dz
  p.walk = k !== 1
  return k === 1
}

function board(n, world, time) {
  for (const p of n.ps) {
    if (p.state === 'passing') {
      if (acrossApron(world, p, step)) {
        p.state = 'aboard'
        p.boardedAt = time
      }
      continue
    }
    const call = manifest[p.id][4] * (n.departures % 2 ? 0.92 : 1)
    if (p.state === 'waiting' && time >= n.openAt + call) p.state = 'approach'
    if (p.state === 'approach' && walkTo(p, lane, join, manifest[p.id][5])) {
      p.state = 'queued'
      n.queue.push(p.id)
    }
  }

  // Walk forward only into space the preceding traveler has already vacated.
  // Leave room for the lift user to clear the shared aircraft landing.
  let target = scanner
  for (const id of n.queue) {
    const p = n.ps[id]
    if (p.state === 'scan') {
      if (time >= p.clearAt && time >= (n.aisleUntil || 0)) {
        p.scannedAt = time
        if (p.helped) n.verified = (n.verified || 0) + 1
        p.state = 'passing'
        n.queue.shift()
        break
      }
    } else if (walkTo(p, lane, target, manifest[id][5]) && target === scanner) {
      p.state = 'scan'
      p.helped = n.expedite && time >= 23
      p.clearAt = time + (p.helped ? 1.38 : 2.48)
    }
    target = p.z + 1.18
  }
}

// Snapshot this flight before turnFlight replaces its passenger list. A
// report can be read while a different load is already waiting at this gate.
function departureRecord(n, amount, at) {
  syncBags(n)
  return {
    ...n.f,
    bookings: n.ps.length,
    checked: capacity(n),
    loaded: loadCount(n),
    aboard: n.ps.filter((p) => p.state === 'aboard').length,
    amount,
    at,
  }
}

export function advanceNeighbor(n, c, dt) {
  if (!n || !Number.isFinite(dt) || !(dt > 0)) return
  // A 0.5 save might already include the first movement fee.
  n.departures ??= n.stage === 'departed' ? 1 : 0
  n.income ??= 0
  if (n.departures && !n.lastDeparture) {
    n.lastDeparture = departureRecord(n, n.income, n.departure)
  }
  // Fixed substeps keep scans, door crossings and lift motion in order when
  // fast-forwarding or resuming from a save between animation frames.
  const first = Math.floor(n.elapsed * hz + 1e-8) + 1
  n.elapsed += dt
  const exact = Math.round(n.elapsed * hz) / hz
  if (Math.abs(n.elapsed - exact) < 1e-10) n.elapsed = exact
  const last = Math.floor(n.elapsed * hz + 1e-8)
  const world = { c, f: n.f, ps: n.ps }
  for (let frame = first; frame <= last; frame++) {
    const time = frame / hz
    if (n.stage === 'departed') {
      if (time < n.departure + 4) continue
      const bookings = neighborBookings(c, n.departures)
      turnFlight(n, c, manifest.slice(0, bookings))
      n.f.bookings = bookings
      n.f.day = c.day
      initBags(n)
      world.ps = n.ps
      world.f = n.f
    }
    if (n.turnedAt != null && time < n.openAt + 12) turnWalk(n, time)
    if (time >= n.departure) {
      n.stage = 'departed'
      const amount = n.f.gate === 'A1' && !c.bought.includes('gate') ? 10 : 18
      n.departures++
      n.income += amount
      n.lastDeparture = departureRecord(n, amount, time)
    } else if (time >= n.departure - 16) n.stage = 'closed'
    else if (time >= n.openAt) {
      n.stage = 'boarding'
      board(n, world, time)
    } else if (time >= n.parkedAt + 24) n.stage = 'service'
    else if (time >= n.parkedAt) n.stage = 'unloading'
  }
  syncBags(n)
}

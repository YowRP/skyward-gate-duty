import { deck, doorX, landing, run, point } from './apron.js'
import { partner } from './career.js'

const visitors = [
  ['Luca Rossi', '卢卡'],
  ['Mai Ono', '小野舞'],
  ['Zara Khan', '扎拉'],
  ['Tim Wren', '蒂姆'],
  ['David Kim', '金大卫'],
  ['Ari Yu', '俞安'],
  ['Ian Holt', '伊恩'],
]
const connections = [
  ['Kai Reed', '凯'],
  ['Ada Lee', '李艾达'],
  ['Jess Lim', '林洁'],
  ['Miro Haas', '米罗'],
  ['Yan Wu', '吴岩'],
  ['Lia Fox', '莉娅'],
  ['Chris Ray', '克里斯'],
  ['Maya Park', '朴玛雅'],
  ['Theo Ross', '西奥'],
  ['Luna Chan', '陈露娜'],
]
const entryOrder = [0, 3, 1, 2, 6, 9, 4, 5, 7, 8]

// Route segments carry their own speed and physical height. Everyone follows
// the same stair centreline. The return path bypasses the outbound scanners.
function path(points) {
  let at = 0
  return points.slice(1).map(([x, z, y, phase, speed], i) => {
    const [u, v, h] = points[i]
    const start = at
    at += Math.hypot(x - u, z - v, y - h) / speed
    return { start, end: at, u, v, h, x, z, y, phase, angle: Math.atan2(x - u, z - v) }
  })
}

function walk(p, route, t) {
  const q = route.find((a) => t < a.end) || route.at(-1)
  const k = Math.max(0, Math.min(1, (t - q.start) / (q.end - q.start)))
  p.x = q.u + (q.x - q.u) * k
  p.z = q.v + (q.z - q.v) * k
  p.y = q.h + (q.y - q.h) * k
  p.angle = q.angle
  p.phase = q.phase
  p.walk = t >= 0 && t < route.at(-1).end
  return t >= route.at(-1).end
}

// Arrivals and departures share a sheltered entrance at the rear of the hall.
// Stagger the departing passengers heading to their waiting places first.
export function turnFlight(n, c, manifest) {
  n.turnedAt = n.departure + 4
  n.parkedAt = n.turnedAt + 14
  n.openAt = n.parkedAt + 34
  n.departure = n.openAt + 88
  n.stage = 'inbound'
  const flight = partner(n.f.airline)
  const number = 402 + (c.day || 1) * 7 + 2 * n.departures
  n.from = { number: flight.code + ' ' + (number - 1), port: n.f.port }
  const next = (n.f.port + 2) % 7
  n.f = {
    ...n.f,
    number: flight.code + ' ' + number,
    port: next === n.playerPort ? (next + 1) % 7 : next,
  }
  n.queue = []
  n.ps = manifest.map(([first, local, x, z], id) => {
    const [name, zh] = n.departures % 2 ? connections[id] : [first, local]
    const p = {
      id,
      name,
      zh,
      x: -2.53,
      z: 9.27,
      y: 0,
      walk: false,
      angle: Math.PI,
      phase: 'terminal',
      hidden: true,
      state: 'waiting',
      seat: 1 + Math.floor(id / 2) + (id % 2 ? 'B' : 'A'),
    }
    p.enterAt = n.turnedAt + 0.5 + entryOrder[id] * 1.45
    p.approach = path([
      [-2.53, 9.27, 0],
      [-0.91, 9.27, 0, 'terminal', 1.18],
      [-0.91, 8.15, 0, 'terminal', 1.18],
      [x, z, 0, 'terminal', 1.18],
    ])
    return p
  })
  const world = { c, f: n.f }
  const local = (z, y, phase, speed) => [...point(world, doorX, z), y * n.scale, phase, speed]
  n.returnPath = path([
    local(0.12, deck),
    local(1.47, deck, 'cabin', 1.02),
    local(landing, deck, 'platform', 1.04),
    local(landing + run, 0, 'stairs', 0.94),
    local(landing + run + 0.45, 0, 'apron', 1.07),
    [2.28, -7.67, 0, 'apron', 1.34],
    [2.28, -6.26, 0, 'exit', 1.29],
    [3.83, -4.91, 0, 'terminal', 1.28],
    [3.83, -1.81, 0, 'terminal', 1.29],
    [1.18, 2.22, 0, 'terminal', 1.32],
    [0.88, 8.46, 0, 'terminal', 1.32],
    [0.88, 9.27, 0, 'vestibule', 1.24],
    [2.53, 9.27, 0, 'vestibule', 1.18],
  ])
  n.arrived = 0
  n.arrivals = visitors.slice(0, 6 + (n.departures % 2)).map(([name, zh], id) => ({
    id,
    name,
    zh,
    phase: 'inside',
    exitAt: n.parkedAt + 4.5 + id * 1.65,
  }))
}

export function turnWalk(n, time) {
  for (const p of n.ps)
    if (p.approach && time >= p.enterAt) {
      p.hidden = false
      if (walk(p, p.approach, time - p.enterAt)) {
        delete p.approach
        p.angle = Math.atan2(-1 - p.x, -3.3 - p.z)
      }
    }
  for (const p of n.arrivals) {
    if (p.phase === 'arrived' || time < p.exitAt) continue
    if (walk(p, n.returnPath, time - p.exitAt)) p.phase = 'arrived'
    if (!p.throughAt && p.z >= -6.94) {
      p.throughAt = time
      n.arrived++
      n.allArrivals=(n.allArrivals||0)+1
    }
  }
}

import { partyTime } from './groupPA.js'
// Precompute a walk for each possible member of each B1 party. These are
// floor locations and distances only. The saved announcement and release
// timestamps determine their progress, including after a mid-walk reload.
const clamp = (t) => Math.max(0, Math.min(1, t))
function smooth(t) {
  const u = clamp(t)
  return u * u * (3 - 2 * u)
}
const mix = (a, b, k) => a + (b - a) * k
const noise = (i) => Math.sin(217.114 * (i + 0.923))
const heading = (a, b) => Math.atan2(b.x - a.x, b.z - a.z)
const blend = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k

// The near parties are within earshot of the gate, talking in pairs and
// small knots. Their lane destinations differ even within a conversation.
const gallery = [
  [
    [5.45, 4.46],
    [6.63, 4.93],
    [8.08, 4.63],
    [9.64, 4.42],
    [11.41, 5.12],
  ],
  [
    [6.18, 5.87],
    [5.12, 5.45],
    [9.07, 5.04],
    [10.69, 4.32],
    [10.59, 5.64],
  ],
  [
    [5.71, 7.17],
    [7.64, 5.76],
    [7.38, 7.09],
    [9.66, 6.76],
    [11.11, 7.08],
  ],
  [
    [6.04, 8.89],
    [6.92, 8.48],
    [8.45, 7.56],
    [8.86, 9.07],
    [10.89, 8.64],
  ],
]
function galleryHome(team, i, lane) {
  const [x, z] = gallery[i - 1][team]
  const face =
    i < 3
      ? [
          [5.83, 5.19],
          [5.83, 5.19],
          [8.21, 5.24],
          [10.33, 4.88],
          [10.33, 4.88],
        ][team]
      : [
          [6.42, 8.12],
          [6.42, 8.12],
          [8.21, 7.97],
          [8.92, 7.88],
          [9.72, 7.6],
        ][team]
  return {
    x,
    z,
    angle: Math.atan2(face[0] - x, face[1] - z),
    path: [{ x: lane, z: Math.max(3.52 + 0.62 * i, z - 1.02) }],
  }
}

// Three open aisles between the benches. A separate stream for each
// destination peels away across the back of the gallery. A crosses behind
// B, B behind C, etc., keeping the diagonal across the queues clear.
const homes = []
function cluster(x, z, n, aisle) {
  const phase = homes.length
  for (let i = 0; i < n; i++) {
    const dx = (i - (n - 1) / 2) * 0.97
    const dz = n === 3 ? (i === 1 ? -0.36 : 0.24) : i ? 0.23 : -0.23
    const side = noise(phase) < 0 ? -1 : 1
    const ox = dx + noise(phase + 2 * i) * 0.095
    const oz = dz * side + noise(phase + 3 * i) * 0.09
    homes.push({
      x: x + ox,
      z: z + oz,
      aisle,
      angle: n === 1 ? -1.85 + noise(phase) : Math.atan2(-ox, -oz) + 0.27 * noise(phase + i),
    })
  }
}
// People beside the west lounge windows and at the mouth of the gallery.
for (const [x, z, n] of [
  [13.42, 11.64, 2],
  [13.15, 13.89, 2],
  [13.64, 16.96, 3],
  [13.29, 19.2, 2],
  [13.54, 21.61, 2],
  [13.6, 24.23, 3],
])
  cluster(x, z, n, null)
const counts = [3, 2, 1, 3, 2, 3, 2, 2, 3]
for (const [row, aisle] of [12.18, 18, 23.58].entries()) {
  for (let i = 0; i < 9; i++) {
    const x = 16.95 + i * 2.022 + 0.39 * noise(i + row * 22)
    const z = aisle + (i % 2 === 0 ? -1 : 1) * (1.01 + 0.066 * noise(i + row * 11))
    cluster(x, z, counts[(i + row * 4) % counts.length], aisle)
  }
}
function cost(a) {
  return a.x + (a.aisle == null ? Math.abs(a.z - 13) : Math.abs(a.aisle - 13)) + 0.45 * noise(a.z)
}
homes.sort((a, b) => cost(a) - cost(b))

// Reserve a cushion for one or two people in each small party beside a
// bench. Keep each person in their own aisle. Walking starts from the floor
// beyond the cushion, after the seated-to-standing weight transfer.
const standZ = 1.1
const seatedZ = 0.493
const riseTime = 1.12
for (const bankZ of [15, 21]) {
  for (const bankX of [18, 24, 30]) {
    for (const facing of [-1, 1]) {
      const places = [-1.5, -0.5, 0.5, 1.5].map((i) => bankX + i * 0.916)
      for (const h of homes) {
        const depth = (h.z - bankZ) * facing
        if (!h.aisle || h.seat || depth < 1.1 || depth > 2.4 || Math.abs(h.x - bankX) > 1.8)
          continue
        const slot = places.findIndex((x) => Math.abs(x - h.x) < 0.48)
        if (slot < 0) continue
        h.x = places.splice(slot, 1)[0]
        h.z = bankZ + standZ * facing
        h.angle = facing === 1 ? 0 : Math.PI
        h.seat = facing
        if (places.length === 2) break
      }
    }
  }
}

// Reserve the ends of the three east aisles for actual bookings. One
// visitor is at the window, one at the shelves, and one walks into each
// store. Leave the middle of each doorway free on the way back to B1.
for (const [shop, aisle, center, delay, side] of [
  ['altitude', 12.18, 12.97, 0.68, 1],
  ['cacao', 18, 18.9, 3.42, -1],
  ['nore', 23.58, 24.83, 1.93, -1],
]) {
  const visitors = homes.filter((h) => h.aisle === aisle && !h.seat).sort((a, b) => b.x - a.x)
  const window = visitors[0]
  const shelf = visitors[aisle === 12.18 ? 1 : 2]
  const entering = visitors[aisle === 12.18 ? 3 : 1]
  Object.assign(window, {
    shop,
    center,
    x: 34.5 + 0.18 * noise(center),
    z: center + 1.73 * side,
    angle: Math.PI / 2 + 0.15 * side,
  })
  Object.assign(shelf, {
    shop,
    center,
    x: 37.5 + 0.26 * noise(center),
    z: center + 1.14,
    angle: 0.17,
  })
  Object.assign(entering, {
    shop,
    center,
    x: 37.68,
    z: center - 1.21,
    angle: Math.PI - 0.23,
    entry: { x: 33.94, z: center - 0.77, delay },
  })
}

function journey(home, lane, front) {
  const points = [home, ...home.path, { x: lane, z: front }]
  const path = []
  let length = 0
  for (let j = 1; j < points.length; j++) {
    const a = points[j - 1],
      b = points[j]
    const d = Math.hypot(b.x - a.x, b.z - a.z)
    if (d < 1e-6) continue
    path.push({ a, b, d, begin: length, end: length + d, angle: heading(a, b) })
    length += d
  }
  return { home, path, length }
}

// Space the walks through the shared aisle once when laying out the hall.
// Each path tests a few nearby departure instants against walkers already
// using the aisle. No crowd-wide collision search in the render loop.
function stagger(route, previous, timetable) {
  const ticks = 5
  const plan = []
  for (let k = 0; k < route.duration * ticks; k++) {
    const d = route.length * traveled(k / ticks, route.duration)
    const { a, b, begin, d: len } = route.path.find((seg) => d <= seg.end)
    const x = mix(a.x, b.x, (d - begin) / len)
    const z = mix(a.z, b.z, (d - begin) / len)
    if (z < 9.95) break
    plan.push({ x, z })
  }
  const ideal = Math.round(route.delay * ticks)
  let best = Infinity
  for (let j = 0; j <= 50; j++) {
    const at = ideal + (j % 2 ? 1 : -1) * Math.ceil(j / 2)
    if (at < 2) continue
    if (at / ticks + route.duration < previous.delay + previous.duration + 1.9) continue
    let cost = j * 0.001
    for (let k = 0; k < plan.length && cost < best; k++) {
      const neighbors = timetable[at + k]
      if (!neighbors) continue
      const { x, z } = plan[k]
      for (const q of neighbors) {
        const d = (q.x - x) ** 2 + (q.z - z) ** 2
        if (d < 0.5) cost += (0.5 - d) ** 2
      }
    }
    if (cost >= best) continue
    route.delay = at / ticks
    best = cost
    if (cost < 0.001) break
  }
  const start = Math.round(route.delay * ticks)
  for (let k = 0; k < plan.length; k++) (timetable[start + k] ??= []).push(plan[k])
}
export function buildLoungePaths(laneX, front) {
  const slots = new Map()
  const timetable = []
  // The shuttle party crosses these aisles after coming through the doors.
  for (let tick = 265; tick < 315; tick++) {
    for (let i = 0; i < 8; i++) {
      const z = 17.18 - (tick / 5 - 53.03 - i * 0.7) * 1.94
      if (z < 16.3 && z > 9.9) (timetable[tick] ??= []).push({ x: laneX(2), z })
    }
  }
  let next = 0
  for (let i = 1; i < 22; i++) {
    for (let offset = 0; offset < 5; offset++) {
      const team = (offset + 2 * i) % 5
      if (team === 2 && i >= 14) continue // last eight use the transfer portal
      const lane = laneX(team)
      let home
      if (i < 5) home = galleryHome(team, i, lane)
      else {
        const { x, z, angle, aisle, seat, shop, center, entry } = homes[next++]
        const path = []
        const across = 15.29 - team * 0.985 + 0.085 * noise(i * 7 + team)
        const junction = 15.16 + 0.14 * noise(i * 23 + team)
        if (aisle != null) {
          const walkZ = aisle + 0.35 * noise(14 * i + team)
          if (shop && x > 35) {
            path.push({ x: 35.29, z: mix(center, z, 0.51) })
          }
          path.push(
            { x: shop ? 33.13 : x - 0.39, z: walkZ },
            { x: junction, z: walkZ },
            { x: junction, z: across },
          )
        } else if (z > 16) {
          path.push({ x: 14.91, z: z - 0.48 }, { x: 14.91, z: across })
        } else path.push({ x: 12.75, z: across })
        path.push({ x: lane, z: across })
        home = { x, z, angle, path, seat, shop, center, entry }
      }
      const route = journey(home, lane, front)
      const key = team * 22 + i
      // Vary walking speeds and the time to finish a conversation. Faster
      // walkers may catch their party, but cannot begin a scan ahead of it.
      const speed = 1.34 + 0.12 * noise(key + 4) + 0.055 * noise(key + 11)
      const duration = route.length / speed + 0.38
      const target = i * 4.48 - 1.72 + 0.77 * noise(key)
      const delay = Math.max(0.44 + 0.94 * (noise(key) + 1), target - duration)
      const plan = { ...route, duration, delay }
      if (i >= 5) stagger(plan, slots.get(key - 1), timetable)
      slots.set(key, plan)
    }
  }
  return slots
}

function startTime(g, p, route) {
  if (g.callAt == null) return Infinity
  const at = partyTime(g, g.teams[p.team]) + route.delay
  // When nobody is checking passes, leave the next wave in the lounge
  // rather than sending a queue of twenty across a public doorway.
  if (p.teamIndex < 12 || p.team === 2) return at
  const offset = g.teams[p.team].offset ?? p.team * 22
  const ahead = g.people[offset + p.teamIndex - 12]
  if (ahead.startedAt == null) return Infinity
  return Math.max(at, ahead.startedAt + (route.home.seat ? riseTime : 0.67))
}

export function arrivalAt(g, p, route) {
  return route ? startTime(g, p, route) + route.duration : 0
}

// Ease at both ends and preserve distance traveled for gait animation.
function traveled(t, duration) {
  const ramp = 0.38
  if (t <= 0) return 0
  if (t >= duration) return 1
  if (t < ramp) return (t * t) / (2 * ramp * (duration - ramp))
  if (t > duration - ramp) return 1 - traveled(duration - t, duration)
  return (t - ramp / 2) / (duration - ramp)
}
// One customer per staffed counter at a time. The shelf shopper goes first,
// the new arrival after the call. The person outside is only window shopping.
// Use the same clock for the till, the bag in their hand and this round trip.
export function paymentAt(g, home) {
  if (!home?.shop || home.x < 35) return Infinity
  const offset = { altitude: 0, cacao: 2.2, nore: 1.1 }[home.shop]
  return (home.entry ? (g.callAt ?? Infinity) + 22.4 : 13.5) + offset
}
function counterWalk(pose, home, age, frozen) {
  if (age <= -3.3 || age >= 3.7) return
  const shelf = { x: home.x, z: home.z }
  const till = { x: 38.49, z: home.center + (home.entry ? -0.39 : 0.39) }
  const returning = age > 0
  const t = returning ? 3.7 - age : age + 3.3
  const k = traveled(t, 1.77)
  pose.x = mix(home.x, till.x, k)
  pose.z = mix(home.z, till.z, k)
  const facing = returning ? heading(till, shelf) : heading(shelf, till)
  pose.angle = blend(
    blend(pose.angle, facing, smooth(t / 0.44)),
    Math.PI / 2,
    smooth((t - 1.18) / 0.68),
  )
  pose.pace = frozen ? 0 : clamp(Math.min(t, 1.77 - t) / 0.38)
  pose.stride = (returning ? 2 - k : k) * Math.hypot(till.x - home.x, till.z - home.z)
  pose.payment = smooth((age + 1.34) / 0.66) * smooth((1.42 - age) / 0.96)
}
export function loungeWalk(pose, g, p, route, at, frozen, front) {
  const t = at - startTime(g, p, route)
  const { home, path, length, duration } = route
  const distance = length * traveled(t, duration)
  const behind = length - distance - (pose.z - front)
  if (behind <= 0.001) {
    pose.stride = length - (pose.z - front)
    return
  }
  pose.joining = true
  pose.stride = distance
  if (t <= 0) {
    pose.x = home.x
    pose.z = home.z
    if (home.seat) {
      pose.sit = 1 - smooth(1 + t / riseTime)
      const habit = (p.look ?? p.id) % 5
      if (habit < 4 && t < -riseTime) {
        pose.reading = ['book', 'phone', 'phone', 'tablet'][habit]
        pose.attention = smooth((-t - riseTime) / 0.94)
      }
      pose.z -= home.seat * (standZ - seatedZ) * pose.sit
      pose.angle = home.angle
    } else if (home.shop) {
      const { entry } = home
      const age = entry ? at - entry.delay : Infinity
      if (age < 3.75) {
        const k = traveled(age, 3.75)
        pose.x = mix(entry.x, home.x, k)
        pose.z = mix(entry.z, home.z, k)
        pose.stride = k * Math.hypot(home.x - entry.x, home.z - entry.z)
        pose.angle = blend(heading(entry, home), home.angle, smooth((age - 3.1) / 0.65))
        pose.pace = frozen ? 0 : clamp(Math.min(age, 3.75 - age) / 0.38)
        return
      }
      pose.browse = home.shop
      pose.angle = home.angle + 0.21 * Math.sin(0.76 * at + p.id)
      pose.pace = 0
      counterWalk(pose, home, at - paymentAt(g, home), frozen)
      return
    } else pose.angle = home.angle + 0.13 * Math.sin(1.41 * at + p.id)
    pose.pace = 0
    return
  }
  let i = 0
  while (i < path.length - 1 && distance > path[i].end) i++
  const seg = path[i]
  const k = clamp((distance - seg.begin) / seg.d)
  const after = path[i + 1]
  const before = path[i - 1]
  let angle = seg.angle
  if (before) angle = blend(before.angle, angle, smooth(0.5 + (distance - seg.begin) / 0.67))
  if (after) angle = blend(angle, after.angle, smooth(0.5 + (distance - seg.end) / 0.67))
  const settle = smooth(behind / 0.42)
  pose.x = mix(pose.x, mix(seg.a.x, seg.b.x, k), settle)
  pose.z = mix(seg.a.z, seg.b.z, k)
  pose.angle = blend(home.angle, blend(pose.angle, angle, settle), smooth(t / 0.34))
  pose.pace = frozen ? 0 : Math.min(1, t / 0.36, behind / 0.44)
}

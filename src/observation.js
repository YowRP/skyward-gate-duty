import { group, box, soft, rod, label, words, shade, batch, pi } from './shapes.js'
import { marks } from './honours.js'
import { pacifica } from './jet.js'
import { aircraft } from './aircraft.js'
import { gates, gateX } from './layout.js'
import { partner } from './career.js'
import { deckPose, deckSeats } from './staffSpaces.js'

const reduceMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
const ink = 0x102f48,
  blue = 0x295b70,
  snow = 0xebece5,
  teal = 0x027772,
  gold = 0xffb937
function car(scene, paint, bus = false) {
  const g = group(scene)
  const w = bus ? 6.4 : 3.4,
    h = bus ? 1.45 : 0.74,
    d = bus ? 1.92 : 1.48
  soft(g, paint, 0, h * 0.62 + 0.12, 0, w, h, d, 0.14)
  soft(g, ink, 0, h * 1.19 + 0.16, 0, bus ? w - 0.24 : w * 0.65, h * 0.84, d - 0.15, 0.18)
  box(g, paint, 0, h * 1.63 + 0.16, 0, bus ? w - 0.27 : w * 0.53, 0.09, d - 0.16)
  if (bus)
    for (let i = -2; i <= 2; i++)
      box(g, paint, i * 1.03, h * 1.22 + 0.16, 0, 0.063, h * 0.81, d - 0.12)
  else if (paint === gold) box(g, snow, 0, 1.53, 0, 0.45, 0.21, 0.59)
  for (const sign of [-1, 1]) {
    box(g, 0xfff7db, w * 0.5, h * 0.66 + 0.15, 0.32 * d * sign, 0.029, 0.174, 0.24, 'lit')
    for (const i of [-1, 1]) {
      rod(g, 0x17232d, w * 0.313 * i, 0.335, d * 0.48 * sign, 0.342, 0.194).rotation.x = pi / 2
      rod(g, 0xd8dad5, w * 0.313 * i, 0.335, d * 0.51 * sign, 0.173, 0.21).rotation.x = pi / 2
    }
  }
  shade(g, 0, 0, w * 1.5, d * 1.64, 0.79, 0.075)
  batch(g)
  return g
}
// Keep entrances, curbside travelers and the arrival view on the same side
// of Summit Hall and the retail wing as each new bay opens.
export function arrivalSetback(bay) {
  return bay === 6 || bay === 7 ? 11.19 : 0
}

// A seated lookout over each stand, open once the airport goes
// international. All fixtures are up on the roof beyond the public floor.
function skyDeck(g, x, gate, zh) {
  const q = group(g, x, 5.98, 0)
  box(q, ink, 0, 0, -5.71, 23.92, 0.18, 5.59)
  for (let i = 0; i < 20; i++)
    box(q, i % 2 ? 0xbc7a47 : 0xc98852, 0, 0.119, -3.11 - 0.27 * i, 23.92, 0.063, 0.261)
  for (let j = -3; j <= 2; j++) {
    const u = (j + 0.5) * 3.8
    box(q, 0x7f9ca5, u, 0.613, -8.419, 0.043, 0.962, 0.071)
    box(q, gold, u, 0.172, -8.42, 0.07, 0.059, 0.087)
    box(q, ink, u, 1.101, -8.415, 0.547, 0.046, 0.058)
    box(q, gold, u, 1.128, -8.415, 0.542, 0.018, 0.058)
  }
  box(q, snow, 0, 0.248, -8.415, 23.94, 0.037, 0.09)
  // Frameless panes leave each sightline open. Seat numbers match the
  // walk controls, with a broad aisle behind the chairs.
  for (const [i, u] of deckSeats.entries()) {
    const seat = group(q, u, 0, -7.535)
    seat.rotation.y = Math.atan2(u - 3.65, 12)
    box(seat, ink, 0, 0.351, 0, 0.608, 0.4, 0.498)
    soft(seat, teal, 0, 0.556, 0, 0.759, 0.16, 0.713, 0.074)
    soft(seat, teal, 0, 0.881, 0.339, 0.779, 0.849, 0.154, 0.063).rotation.x = 0.135
    box(seat, 0xf7c582, 0, 1.215, 0.469, 0.672, 0.034, 0.023)
    label(
      seat,
      0,
      1.026,
      0.445,
      0.38,
      0.211,
      words('0' + (i + 1), 0.794, '#ffe7a3', '#103649'),
      96,
    ).rotation.x = 0.135
    shade(seat, 0, 0, 1.77, 1.5, 0.53, 0.163)
    for (let d of [-1, 1]) {
      box(seat, ink, d * 0.412, 0.633, 0, 0.048, 0.329, 0.436)
      box(seat, 0xe3ac71, d * 0.412, 0.801, 0, 0.093, 0.053, 0.59)
    }
    const table = group(seat, 0.738, 0, -0.428)
    rod(table, ink, 0, 0.507, 0, 0.056, 0.742)
    rod(table, 0xce9458, 0, 0.892, 0, 0.289, 0.069)
    rod(table, gold, 0, 0.868, 0, 0.294, 0.041)
    rod(table, snow, 0, 1.019, 0, 0.068, 0.186, 0.092)
    rod(table, teal, 0, 1.043, 0, 0.089, 0.077, 0.094)
    rod(table, ink, 0, 1.12, 0, 0.097, 0.032)
  }
  for (const d of [-1, 1]) {
    const p = group(q, 10.53 * d, 0, -5.337)
    rod(p, ink, 0, 0.659, 0, 0.04, 1.16)
    box(p, teal, 0, 1.512, 0, 2.642, 0.632, 0.11)
    label(
      p,
      0,
      1.51,
      0.062,
      2.53,
      0.556,
      words(gate + (zh ? ' 观景台' : ' Sky deck'), 0.66, '#ffe3a6', null),
      256,
    )
  }
}

// Optional exterior details are allocated only while the observation camera is open.
export function exterior(root, s, zh) {
  const q = group(root),
    c = s.c
  const width = 24 * c.gates,
    mid = gateX(s) + width / 2 - 12
  const building = group(q)
  // Route landside traffic around the new 18 m-deep hall. Only this
  // observation layer owns the curb and roadway, never the flight floor.
  const extra = c.gates >= 6 ? 10.9 : 0
  const road = group(building, 0, 0, extra)
  box(road, 0x6f7a7c, mid, -0.018, 28, width + 130, 0.048, 14)
  for (let i = -17; i <= 17; i++) box(road, snow, mid + i * 7, 0.018, 28, 3.1, 0.018, 0.152)
  for (const side of [-1, 1])
    box(road, gold, mid, 0.036, 28 + side * 6.24, width + 128, 0.043, 0.135)
  box(building, 0xd7cdbb, mid, 0.09, 18 + extra / 2, width + 1.6, 0.224, 6.2 + extra)
  if (extra) {
    const wing = group(building, gateX(s, 5), 0, 0)
    box(wing, 0xd7cdbb, 27, 0.09, 29.98, 30, 0.224, 4.14)
    box(wing, ink, 23.9, 3.1, 27.96, 24.16, 6.21, 0.22)
    for (let i = 0; i < 12; i++) {
      box(wing, blue, 12.9 + i * 2, 2.65, 28.088, 1.92, 4.71, 0.092)
      box(wing, 0x5592a1, 12.9 + i * 2, 3.86, 28.144, 1.91, 1.93, 0.058)
    }
    for (const x of [11.7, 36]) box(wing, blue, x, 3.04, 22.45, 0.14, 6.08, 11.12)
    box(wing, teal, 23.9, 5.57, 28.151, 24.23, 0.71, 0.229)
    box(wing, snow, 23.9, 6.186, 28, 24.38, 0.22, 0.62)
    // The arcade annex gets a low roof until the full B3 frontage opens.
    if (c.gates < 8) {
      box(wing, snow, 39.12, 3.547, 18.94, 6.32, 0.24, 18.18)
      box(wing, blue, 39.12, 1.694, 27.94, 6.32, 3.39, 0.18)
      box(wing, ink, 42.12, 1.694, 18.94, 0.18, 3.39, 18.18)
      for (let i = 0; i < 7; i++) box(wing, teal, 42.221, 1.73, 11.58 + 2.426 * i, 0.04, 2.63, 2.29)
      label(
        wing,
        39.12,
        2.24,
        28.062,
        4.67,
        0.91,
        words(zh ? '云峰商街' : 'SUMMIT SHOPS', 0.61, '#ffe8b0', '#103747'),
      )
    } else {
      box(wing, snow, 48, 5.771, 22.492, 24.23, 0.356, 11.31)
      box(wing, ink, 48, 2.85, 27.964, 24, 5.7, 0.23)
      box(wing, teal, 48, 5.391, 28.152, 24.11, 0.441, 0.244)
      box(wing, blue, 60.02, 2.841, 22.49, 0.12, 5.732, 11.31)
      for (let i = 0; i < 12; i++) box(wing, blue, 36.97 + i * 2, 2.65, 28.101, 1.9, 4.71, 0.072)
    }
    for (let k = 0; k < 3; k++) {
      const z = 12.97 + k * 5.93
      box(wing, ink, 23.9, 6.86, z, 24.14, 0.092, 2.23)
      for (let n = 0; n < 16; n++)
        box(wing, 0x5592a1, 12.725 + 1.49 * n, 6.948, z, 1.427, 0.112, 2.023)
    }
    if (c.gates === 6)
      label(
        wing,
        23.9,
        3.92,
        28.198,
        11,
        1.55,
        words(zh ? 'B1    云峰候机厅' : 'B1   SUMMIT HALL', 0.68, '#ffe8b0', '#103747'),
      )
  }
  for (let a = 0; a < c.gates; a++) {
    const x = gateX(s, a)
    if (extra) skyDeck(building, x, gates[a], zh)
    const setback = arrivalSetback(a)
    const front = setback ? group(building, 0, 0, setback) : building
    const finish = c.facilities?.[gates[a]]
    const accent = finish === 'glacier' ? 0x37ace7 : finish === 'cedar' ? 0xcd7132 : teal
    box(building, snow, x, 5.79, 4.84, 24, 0.34, 25.51)
    box(building, ink, x, 5.91, 17.32, 24, 0.31, 0.54)
    box(building, accent, x, 5.44, 17.275, 24, 0.61, 0.416)
    box(building, ink, x, 2.55, 16.88, 24, 5.2, 0.35)
    for (let j = -5.5; j < 6; j++) {
      box(building, blue, x + j * 2, 2.55, 17.12, 1.904, 4.73, 0.033)
      box(building, 0x5592a1, x + j * 2, 3.87, 17.165, 1.895, 1.93, 0.044)
    }
    box(building, 0x123648, x, 6, 3.15, 18, 0.25, 9)
    for (let j = -5; j <= 5; j++) box(building, 0x699fb4, x + j * 1.6, 6.17, 3.17, 1.5, 0.1, 8.63)
    for (const k of [-1, 1]) box(building, snow, x, 6.27, 3.15 + k * 1.48, 18, 0.163, 0.111)
    for (let j = -11; j <= 11; j += 2)
      box(building, 0xb2c1c9, x + j, 5.99, 12.69, 0.113, 0.124, 8.22)
    label(
      front,
      x,
      3.92,
      17.22,
      11,
      1.55,
      words(
        a === 0
          ? marks[c.airport?.logo || 0] +
              '   ' +
              (c.airport?.name || (zh ? '雪岭机场' : 'Alpine Regional'))
          : a === 5
            ? zh
              ? 'B1   国际出发'
              : 'B1   INTERNATIONAL'
            : gates[a] + '  ·  ' + (zh ? '出发' : 'DEPARTURES'),
        0.68,
        '#ffe8b0',
        '#103747',
      ),
    )
    box(front, ink, x, 1.62, 17.3, 5.22, 2.99, 0.21)
    for (let j = -1; j <= 1; j += 2)
      box(front, 0x3a7085, x + j * 1.23, 1.63, 17.41, 2.34, 2.82, 0.095)
    for (const side of [-1, 1]) {
      const sideX = x + side * 5.12
      label(
        front,
        sideX,
        1.77,
        17.37,
        3.37,
        0.82,
        words(
          side < 0 ? (zh ? '到达  ←' : '←  Arrivals') : zh ? '出发  →' : 'Departures  →',
          0.54,
          '#ffffff',
          '#0f334a',
        ),
      )
      for (let j = 0; j < 6; j++) {
        const bx = x + side * (1.22 + j * 1.17)
        rod(front, ink, bx, 0.714, 21.13, 0.113, 1.052)
        rod(front, gold, bx, 1.134, 21.13, 0.119, 0.096)
        rod(front, snow, bx, 1.25, 21.13, 0.108, 0.034, 0.108, 'lit')
      }
      for (let j = 0; j < 10; j++)
        box(front, 0xad753e, x + side * (0.48 + j * 0.78), 2.926, 19.03, 0.075, 0.055, 3.58)
      for (const k of [7.2, 9.65]) {
        const px = x + side * k,
          pz = 18.08
        rod(front, ink, px, 0.61, pz, 0.426, 0.84, 0.51)
        rod(front, gold, px, 0.96, pz, 0.52, 0.052)
        rod(front, 0x724632, px, 1.1, pz, 0.09, 0.5)
        for (let layer = 0; layer < 3; layer++) {
          const y = 1.47 + layer * 0.331,
            rad = 0.54 - layer * 0.09
          rod(front, 0x14554e, px, y, pz, rad, 0.78, 0.064)
          rod(front, 0xdbf5ef, px, y + 0.125, pz, rad * 0.748, 0.593, 0.026)
        }
      }
      for (let j = 0; j < 5; j++)
        box(front, 0x322b27, x + side * (8.01 + j * 0.36), 2.048, 17.25, 0.14, 3.82, 0.3)
    }
    box(front, snow, x, 3.06, 18.94, 16, 0.24, 3.91)
    for (const j of [-7, -3, 3, 7]) rod(front, 0x9aacae, x + j, 1.6, 20.31, 0.12, 3)
    box(front, accent, x, 2.941, 20.92, 16, 0.34, 0.1)
    if (front === building && extra) {
      for (let j = 0; j < 6; j++) {
        const at = x + (j - 2.5) * 3.3
        rod(building, ink, at, 0.71, 31.46, 0.114, 1.006)
        rod(building, gold, at, 1.096, 31.46, 0.119, 0.074)
      }
    }
    for (let i = 0; i < 7; i++) box(road, snow, x - 9, 0.04, 21.6 + i * 1.93, 2.3, 0.015, 0.76)
    for (let j = -2; j <= 2; j++) {
      const px = x + j * 4.4
      box(road, 0x525f65, px, 0.001, 38.64, 4.41, 0.035, 6.8)
      box(road, snow, px - 2.1, 0.022, 38.64, 0.081, 0.021, 6.72)
      if ((a + j + 5) % 4) {
        const parked = car(road, [ink, teal, snow, 0xc24938][(j + a + 6) % 4])
        parked.position.set(px, 0.015, 38.4)
        parked.rotation.y = -pi / 2
      }
    }
    // Permanent glazed arrivals frontage on the landside of each expanded gate.
    for (const j of [-1, 1]) box(building, blue, x + j * 11.89, 2.65, 13.44, 0.23, 5.3, 6.87)
  }
  batch(building)
  const cars = [car(q, gold), car(q, teal, true), car(q, snow)]
  const route = width + 76
  return (t) => {
    cars.forEach((o, i) => {
      const sign = i === 2 ? -1 : 1
      o.rotation.y = sign === 1 ? 0 : pi
      o.position.set(
        mid +
          sign * (((t * (i === 2 ? 6.2 : 4.5) + route * (i * 0.34 + 0.41)) % route) - route / 2),
        0.022,
        extra + (sign === 1 ? 24.14 + i * 2.4 : 30.81),
      )
    })
  }
}
export function gallery(root, id) {
  const g = group(root)
  // Place the collectible far above the scenery, using the actual detailed flight model.
  g.position.y = 57
  const model = id === 'pacifica' ? pacifica(g) : aircraft(g, 0, 0, id)
  if (id === 'pacifica') model.plane.scale.setScalar(0.38)
  model.update(0, 0, 0, { x: 0, z: 0, yaw: 0 })
  const base = group(g)
  for (const [r, y, color] of [
    [10, -0.53, ink],
    [9.9, -0.39, gold],
    [9.84, -0.25, blue],
    [9.4, -0.136, ink],
  ])
    rod(base, color, 0, y, 0, r, 0.16)
  shade(base, 0, 0, 24, 11, 0.74, -0.034)
  const air = partner(id)
  label(
    base,
    0,
    -0.043,
    7.41,
    7.28,
    1.31,
    words(air?.brand || 'SKYWARD', 0.69, '#ffdd8b', null),
  ).rotation.x = -pi / 2
  return g
}
export function observe(cam, s, game, t, narrow) {
  const mode = game.lookout
  if (mode === 'arriving') {
    const x = gateX(s, game.bay)
    const u = game.arrival.time / game.arrival.duration
    const p = u * u * (3 - 2 * u),
      long = game.arrival.duration > 3
    const offset = arrivalSetback(game.bay)
    const depth = (narrow ? 35.8 : 33.4) + offset
    cam.position.set(
      x + (long ? 17.9 - 19.8 * p : -6.2 + 4.1 * p),
      long ? 19.9 - 16.1 * p : 5.2 - 1.4 * p,
      depth + (long ? 12 * (1 - p) : 2.3 * (1 - p)),
    )
    cam.lookAt(x, 2.1 + (1 - p) * 0.35, offset + (long ? 9 + 8.5 * p : 17.5))
  } else if (mode === 'awards' || mode === 'models') {
    const x = mode === 'awards' ? -2.86 : 2.86
    cam.position.set(x + 0.062 * Math.cos(t), 1.142, narrow ? 13.73 : 14.63)
    cam.lookAt(x, 0.877, 15.96)
  } else if (mode === 'fleet') {
    const angle = game.bearing + 0.27,
      dist = narrow ? 24 : 15
    cam.position.set(dist * Math.sin(angle), 57 + game.elevation, dist * Math.cos(angle))
    cam.lookAt(0, 58, 0)
  } else if (mode === 'staffFit') {
    const side = s.c.staffRoom?.last === 'lockers' ? -1 : 1
    const away = narrow ? 1.91 : -0.42
    cam.position.set(-side * away, 1.512, 12.84)
    cam.lookAt(side * 4.056, 1.529, 13.273)
  } else if (mode === 'deck' && s.c.gates >= 6) {
    const x = gateX(s, game.bay)
    const jet = game.bay === 5 && s.f.international
    const eye = deckPose(game, t, reduceMotion?.matches)
    cam.position.set(x + eye.x, eye.y, eye.z)
    const shift = eye.down
    const distance = jet ? -24.72 : -18.7
    const target = jet ? (narrow ? 4.7 : 9.6) : narrow ? 0.88 : 3.65
    cam.lookAt(
      x + eye.x * (1 - shift) + target * shift,
      (jet ? 0.297 : 1.374) * (1 - shift) + (jet ? 3.68 : 2.149) * shift,
      distance,
    )
  } else if (mode === 'apron') {
    const x = gateX(s, game.bay)
    if (game.bay === 5 && s.f.international) {
      cam.position.set(x - (narrow ? 56 : 24), narrow ? 32 : 10.5, -8.6)
      cam.lookAt(x + 9, 3.35, -27)
      return
    }
    cam.position.set(x - 9, 12.8, -32)
    cam.lookAt(x + 3, 1.91, -15.54)
  } else if (mode === 'entrance') {
    const x = gateX(s, game.bay)
    const offset = arrivalSetback(game.bay)
    cam.position.set(x + 10, 6.62, 33.61 + offset)
    cam.lookAt(x, 2.86, 17.52 + offset)
  } else {
    const spread = Math.min(3, s.c.gates),
      h = 22 + spread * (narrow ? 12 : 6)
    const x =
      gateX(s, game.bay) +
      (game.bay === 0 ? 1 : game.bay === s.c.gates - 1 ? -1 : 0) * (spread - 1) * 9
    cam.position.set(x + 7.4 + Math.sin(t * 0.18) * 2.39, h, 29 + spread * 5.2)
    cam.lookAt(x, 0, 2.5)
  }
}

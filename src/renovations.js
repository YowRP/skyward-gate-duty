import { deliveryFrame, finished, hits, impact, unveiling } from './buildTime.js'
import {
  group,
  box,
  soft,
  rod,
  ball,
  glow,
  between,
  shade,
  batch,
  label,
  words,
  pi,
  random,
} from './shapes.js'
import { ease } from './apron.js'
import { gateX, gates } from './layout.js'
const pine = 0x104842,
  ink = 0x14354a,
  gold = 0xe8b85b,
  ivory = 0xffebc8,
  light = 0xffe6a5,
  oak = 0xaa5a34,
  red = 0xb53932
// A project is assembled on its actual site, with independent moving layers.
// Forward in each site's local space points into the hall.
function site(s, key) {
  const a = gateX(s)
  return {
    wing: [gateX(s, s.c.gates - 1) - 1, -3.3, 0],
    gate: [a - 0.43, -3.35, 0],
    cafe: [a - 10.82, 2.14, pi / 2],
    hall: [a - 6.8, 9.39, pi],
  }[key]
}
function station(parent, s, key) {
  const [x, z, yaw] = site(s, key)
  const obj = group(parent, x, 0, z)
  obj.rotation.y = yaw
  return obj
}
function marble(g, x, z, h) {
  rod(g, pine, x, h * 0.5, z, 0.168, h)
  for (let j = 0; j < 15; j++) {
    const a = (2 * pi * j) / 15
    rod(
      g,
      j % 2 ? gold : oak,
      x + 0.159 * Math.cos(a),
      h * 0.5,
      z + 0.159 * Math.sin(a),
      0.019,
      h - 0.14,
    )
  }
  for (let y of [0.1, h - 0.15]) rod(g, gold, x, y, z, 0.225, 0.16, 0.225, 'gold')
  for (let y of [0.25, h - 0.29]) rod(g, light, x, y, z, 0.2, 0.04, 0.2, 'lit')
}
function pendant(g, x, z, low, r = 0.135) {
  rod(g, gold, x, (low + 4.05) / 2, z, 0.012, 4.05 - low)
  rod(g, gold, x, low + 0.114, z, 0.053, 0.087)
  ball(g, light, x, low, z, r, r, r, 'lit')
  glow(g, x, low, z, 3.8 * r)
}
function gate(layers, zh) {
  const [base, frame, crown, finish, sign] = layers
  for (let d of [-1, 1]) {
    for (let j = 0; j < 3; j++) marble(frame, 3.81 * d, -0.64 + j * 0.57, 4.36)
    for (let j = 0; j < 4; j++) {
      const col = group(crown, d * (3.58 - 0.2 * j), 3.93 - 0.18 * j, 0.59)
      box(col, gold, 0, 0, 0, 0.13, 1.03, 0.17).rotation.z = d * -0.79
    }
    for (let j = 0; j < 3; j++) pendant(finish, d * (2.52 + 0.305 * j), 0.66, 3.34 - 0.24 * j)
    for (let k = 0; k < 2; k++)
      box(base, k ? gold : pine, d * (3.62 + k * 0.14), 0.022, 1.82, k ? 0.03 : 0.16, 0.022, 5.67)
  }
  soft(crown, pine, 0, 4.234, 0, 8.35, 0.5, 2.61, 0.16)
  soft(crown, gold, 0, 4.01, 0, 8.33, 0.072, 2.57, 0.035)
  soft(crown, light, 0, 3.958, 0, 8.17, 0.061, 2.43, 0.029, 'lit')

  for (let i = 0; i < 31; i++) {
    const x = (i - 15) * 0.265,
      y = 4.52 + 0.36 * Math.cos(x * 0.91)
    box(
      crown,
      i % 2 ? oak : 0xda9e55,
      x,
      y - 0.088,
      0,
      0.21,
      0.32 + 0.35 * Math.cos(x * 0.91) + 0.33,
      2.4,
    )
  }
  soft(sign, gold, 0, 3.41, 1.26, 4.75, 1.15, 0.157, 0.135)
  soft(sign, ink, 0, 3.41, 1.337, 4.69, 1.066, 0.121, 0.119)
  label(
    sign,
    0,
    3.41,
    1.405,
    4.42,
    0.92,
    words(zh ? 'A1    ·    出发大厅' : 'A1    ·    DEPARTURES', 0.493, '#ffe8ab', null),
  )
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 0.42
    ball(sign, light, x, 2.787, 1.272, 0.034, 0.034, 0.033, 'lit')
    glow(sign, x, 2.787, 1.32, 0.184)
  }
  // An additional illuminated side counter for passenger assistance.
  const kiosk = group(base, 4.72, 0, 0.31)
  soft(kiosk, pine, 0, 0.51, 0, 1.015, 1.02, 0.87, 0.093)
  soft(kiosk, gold, 0, 1.042, 0, 1.08, 0.065, 0.948, 0.026)
  box(kiosk, light, 0, 0.145, 0.442, 0.947, 0.046, 0.04, 'lit')
  rod(kiosk, gold, 0, 1.28, 0, 0.05, 0.42)
  soft(kiosk, ink, 0, 1.46, 0, 0.836, 0.534, 0.128, 0.06)
  label(kiosk, 0, 1.47, 0.069, 0.762, 0.372, words(zh ? '协助' : 'HELP', 0.59, '#fff4cc'))
  label(kiosk, 0, 0.618, 0.441, 0.78, 0.55, words('i', 0.95, '#ffe6ac', null, 'Fraunces'))
}
function bake(layers, zh) {
  const [base, pillars, crown, finish, sign] = layers
  for (let d of [-1, 1]) {
    marble(pillars, d * 3.04, 1.668, 3.96)
    for (let j = 0; j < 3; j++)
      pendant(finish, (1.82 + j * 0.34) * d, 1.913, 2.99 - j * 0.142, 0.095)
  }
  for (let i = -10; i <= 10; i++) {
    const x = i * 0.306,
      col = i % 2 ? ivory : red
    const sheet = box(crown, col, x, 3.87, 1.02, 0.31, 0.136, 2.46)
    sheet.rotation.x = 0.235
    box(crown, col, x, 3.497, 2.18, 0.308, 0.175, 0.088)
    rod(crown, col, x, 3.416, 2.18, 0.154, 0.089).rotation.x = pi / 2
  }
  soft(sign, gold, 0, 3.56, 2.31, 3.58, 0.76, 0.124, 0.14)
  soft(sign, pine, 0, 3.56, 2.386, 3.49, 0.69, 0.11, 0.14)
  label(
    sign,
    0,
    3.55,
    2.46,
    3.32,
    0.59,
    words(zh ? '松岭 · 面包工坊' : 'Bakery & Brunch', 0.65, '#fff0cb', null, 'Fraunces', 650),
  )
  for (let i = -13; i <= 13; i++)
    box(base, i % 2 ? 0xb2542f : 0x8c422a, i * 0.211, 0.61, 1.776, 0.2, 0.89, 0.113)
  box(base, light, 0, 0.128, 1.827, 5.64, 0.042, 0.051, 'lit')
  label(
    finish,
    0,
    0.613,
    1.85,
    3,
    0.371,
    words(zh ? '全日早午餐' : 'A L L   D A Y    B R U N C H', 0.7, '#fff0cd', '#194e43'),
  )
  for (let d of [-1, 1])
    for (let j = 0; j < 2; j++) {
      const x = d * (1.54 + j * 0.65)
      rod(base, gold, x, 0.37, 2.26, 0.046, 0.68)
      rod(base, pine, x, 0.72, 2.26, 0.244, 0.134)
      rod(base, gold, x, 0.08, 2.26, 0.21, 0.073)
      shade(base, x, 2.26, 0.73, 0.63)
    }
}
function lounge(layers, zh) {
  const [floor, body, roof, finish, sign] = layers
  soft(body, gold, 0, 1.911, 0.033, 5.87, 3.75, 0.12, 0.05)
  label(
    body,
    0,
    1.954,
    0.104,
    5.73,
    3.47,
    (c, w, h) => {
      const sky = c.createLinearGradient(0, 0, 0, h)
      sky.addColorStop(0, '#0d3543')
      sky.addColorStop(0.55, '#447275')
      sky.addColorStop(1, '#f3af5e')
      c.fillStyle = sky
      c.fillRect(0, 0, w, h)
      const rng = random(549)
      for (let i = 0; i < 89; i++) {
        c.fillStyle = '#ffd88b'
        const r = rng() * 1.7 + 1
        c.fillRect(w * rng(), rng() * h * 0.54, r, r)
      }
      c.fillStyle = '#ffda94'
      c.beginPath()
      c.arc(w * 0.48, h * 0.421, h * 0.147, 0, pi * 2)
      c.fill()
      for (let n = 0; n < 4; n++) {
        const a = h * (0.32 + n * 0.106)
        c.beginPath()
        c.moveTo(0, h)
        for (let i = 0; i <= 160; i++) {
          const y =
            a +
            h *
              (Math.sin(i * 0.089 + n) * 0.057 +
                0.159 * Math.abs(Math.sin(i * 0.061 + n * 0.79)) +
                0.095 * Math.abs(Math.sin(i * 0.013 + n)) +
                0.027 * rng())
          c.lineTo((w * i) / 160, y)
        }
        c.lineTo(w, h)
        c.fillStyle = ['#b37d57', '#50686a', '#214b51', '#103a39'][n]
        c.fill()
        c.lineWidth = 3
        c.strokeStyle = '#efc483'
        c.stroke()
      }
    },
    1024,
  )
  soft(floor, pine, 0, 0.028, 1.18, 6.45, 0.028, 3.24, 0.01)
  for (const x of [-2.95, 2.95]) {
    marble(body, x, 1.905, 3.92)
    for (let j = 0; j < 7; j++) box(body, oak, x, 1.97, 0.25 + j * 0.221, 0.07, 3.9, 0.087)
  }
  for (const x of [-2, -1, 0, 1, 2]) {
    const seat = group(body, x, 0, 0.629)
    soft(seat, 0xb4663f, 0, 0.66, -0.179, 0.98, 1.02, 0.354, 0.116)
    soft(seat, 0xd68c5b, 0, 0.39, 0.197, 0.98, 0.273, 0.845, 0.1)
    soft(seat, x % 2 ? pine : ivory, 0.148, 0.756, 0.12, 0.46, 0.454, 0.193, 0.079).rotation.z =
      0.31
    rod(finish, gold, x, 0.36, 1.522, 0.048, 0.645)
    rod(finish, ivory, x, 0.7, 1.522, 0.32, 0.082)
    rod(finish, pine, x, 0.823, 1.531, 0.078, 0.168, 0.08)
    pendant(finish, x, 1.659, 2.41 + 0.2 * Math.cos(x * pi), 0.17)
  }
  soft(roof, oak, 0, 3.94, 1, 6.66, 0.3, 2.65, 0.11)
  box(roof, light, 0, 3.756, 1, 6.47, 0.065, 2.47, 'lit')
  soft(sign, pine, 0, 3.497, 2.151, 5.89, 0.672, 0.25, 0.144)
  label(
    sign,
    0,
    3.5,
    2.29,
    5.59,
    0.581,
    words(zh ? '云端休息室' : 'The Sky Lounge', 0.77, '#ffe398', null, 'Fraunces', 650),
  )
}
// One suspended canopy over the actual boarding desk. Nothing occupies the public aisle.
export function gateCanopy([base, frame, crown, finish, sign], index, zh) {
  for (const d of [-1, 1]) {
    soft(base, 0x977349, d * 1.76, 0.085, 0.62, 0.08, 0.17, 0.07, 0.02)
    for (const depth of [-0.77, 0.68]) {
      rod(frame, ink, 2.39 * d, 4.823, depth, 0.046, 1.55)
      rod(frame, gold, 2.39 * d, 5.42, depth, 0.079, 0.31)
    }
    box(crown, gold, d * 2.874, 3.996, 0, 0.073, 0.086, 2.15)
    for (const x of [1.16, 2.22]) {
      rod(finish, light, d * x, 3.86, -0.24, 0.109, 0.026, 0.109, 'lit')
      glow(finish, d * x, 3.84, -0.24, 0.4)
    }
    box(sign, ink, d * 1.63, 3.854, 1.052, 0.036, 0.348, 0.039)
  }
  soft(crown, pine, 0, 4.056, 0, 5.83, 0.257, 2.22, 0.088)
  soft(crown, gold, 0, 3.927, 0, 5.8, 0.05, 2.19, 0.022)
  soft(crown, light, 0, 3.887, 0, 5.62, 0.045, 2.02, 0.018, 'lit')
  for (let i = -19; i <= 19; i++) box(crown, oak, 0.139 * i, 3.862, 0, 0.102, 0.046, 1.91)
  soft(sign, gold, 0, 3.281, 1.108, 4.68, 1.138, 0.13, 0.064)
  soft(sign, ink, 0, 3.281, 1.157, 4.624, 1.075, 0.12, 0.059)
  label(sign, -1.562, 3.281, 1.225, 1.302, 0.964, words(gates[index], 0.722, '#ffdb7d', null))
  box(sign, gold, -0.82, 3.28, 1.222, 0.017, 0.69, 0.015)
  label(
    sign,
    0.698,
    3.281,
    1.225,
    2.76,
    0.852,
    words(zh ? '出发' : 'Departures', 0.452, '#fff5db', null),
  )
}
// A battery tug delivers the workbench before the crew fits the sign.
function delivery(rig, v) {
  const tug = group(rig, 0, 0, v),
    wheels = [],
    brakes = [],
    backups = []
  soft(tug, gold, 0, 0.395, 0, 1.43, 0.395, 0.89, 0.084)
  soft(tug, ink, 0, 0.214, 0, 1.55, 0.116, 0.91, 0.039)
  soft(tug, pine, -0.21, 0.632, 0, 0.82, 0.248, 0.835, 0.042)
  soft(tug, ivory, -0.21, 0.775, 0, 0.847, 0.065, 0.851, 0.023)
  for (const d of [-1, 1]) {
    for (const i of [-1, 1]) {
      rod(tug, 0x152737, 0.464 * i, 0.191, 0.455 * d, 0.187, 0.15).rotation.x = pi / 2
      const wheel = group(tug, 0.464 * i, 0.191, 0.545 * d)
      rod(wheel, 0xdad9c8, 0, 0, 0, 0.114, 0.042).rotation.x = pi / 2
      for (let spoke = 0; spoke < 3; spoke++)
        box(wheel, ink, 0, 0, d * 0.024, 0.026, 0.192, 0.01).rotation.z = (spoke * pi) / 3
      rod(wheel, gold, 0, 0, d * 0.028, 0.046, 0.021).rotation.x = pi / 2
      wheels.push(wheel)
    }
    box(tug, light, 0.724, 0.432, d * 0.263, 0.022, 0.073, 0.164, 'lit')
    brakes.push(box(tug, 0xff3c22, -0.68, 0.422, d * 0.447, 0.08, 0.086, 0.015, 'lit'))
    backups.push(box(tug, 0xfff6cb, -0.58, 0.422, d * 0.447, 0.076, 0.086, 0.015, 'lit'))
    for (let j = 0; j < 4; j++)
      box(tug, ink, 0.17 * j - 0.24, 0.421, d * 0.449, 0.072, 0.128, 0.016).rotation.z = -0.47
    const face = group(tug, -0.22, 0.647, 0.42 * d)
    face.rotation.y = d === 1 ? 0 : pi
    label(face, 0, 0, 0.012, 0.745, 0.193, words('SKYWARD', 0.57, '#ffecb5', null))
  }
  rod(tug, ink, -0.398, 0.884, 0, 0.034, 0.22)
  rod(tug, 0xff9412, -0.398, 1.045, 0, 0.069, 0.121, 0.069, 'lit')
  box(tug, ink, -1.055, 0.265, 0, 0.75, 0.057, 0.06)
  rod(tug, gold, -1.21, 0.261, 0, 0.047, 0.136)
  const beacon = glow(tug, -0.398, 1.07, 0, 0.55, '#ffab12')
  shade(tug, 0, 0, 2, 1.4, 0.55)
  return (t, motion) => {
    tug.visible = motion.visible
    tug.position.x = motion.x + 2.55
    for (const wheel of wheels) wheel.rotation.z = motion.wheel
    for (const light of brakes) light.visible = motion.brake
    for (const light of backups) light.visible = motion.reverse
    if (beacon) beacon.visible = Math.cos(18 * t) > -0.4
  }
}
export function projects(root, s, zh, bought, block) {
  const stages = []
  for (const key of bought) {
    const site = station(root, s, key)
    const layers = Array.from({ length: 5 }, () => group(site))
    if (key === 'wing') gateCanopy(layers, s.c.gates - 1, zh)
    else ({ gate, cafe: bake, hall: lounge })[key](layers, zh)
    for (const l of layers) batch(l)
    if (key === s.c.works) stages.push(...layers)
    if (key === 'hall') block(site.position.x, 8.39, 6, 2.279)
    if (key === 'gate') {
      const x = site.position.x
      block(x + 4.72, -3.04, 1.09, 0.96)
      for (let d of [-1, 1]) block(x + d * 3.81, -3.35, 0.44, 1.51)
    }
    if (key === 'cafe')
      for (const d of [-1, 1]) block(site.position.x + 2.26, 2.14 + d * 1.875, 0.54, 1.18)
  }
  if (!s.c.works) return () => {}
  const rig = station(root, s, s.c.works)

  const key = s.c.works,
    v = benchZ(key)
  const [base, frame, crown, finish, sign] = stages
  const [sx, sy, sz, sw, sh] = {
    wing: [0, 3.281, 1.11, 4.68, 1.138],
    gate: [0, 3.41, 1.34, 4.75, 1.15],
    cafe: [0, 3.56, 2.388, 3.58, 0.76],
    hall: [0, 3.497, 2.151, 5.89, 0.672],
  }[key]
  // The same sign lies face-up on the bench and is then hoisted into place.
  const load = group(rig)
  load.add(sign)
  sign.position.set(-sx, -sy, -sz)
  const drive = delivery(rig, v)
  const bench = group(rig, 0, 0, v)
  soft(bench, 0x8a502d, 0, 0.555, 0, 3.52, 0.106, 0.93, 0.029)
  for (const d of [-1, 1]) {
    box(bench, 0xdca453, 0, 0.566, d * 0.455, 3.49, 0.056, 0.038)
    for (const z of [-0.34, 0.34]) {
      between(bench, ink, [1.19 * d, 0.535, z], [1.44 * d, 0.077, z], 0.051)
      rod(bench, ink, 1.44 * d, 0.091, z, 0.094, 0.089).rotation.x = pi / 2
    }
    box(bench, gold, 1.35 * d, 0.208, 0, 0.09, 0.087, 0.808)
  }
  box(bench, ink, 0, 0.263, 0, 2.75, 0.099, 0.099)
  shade(bench, 0, 0, 4.81, 1.82, 0.6)
  // Keep sightlines to hands and tools open at the center of the site.
  const towers = group(rig, 0, 0, v - 1.14)
  const cables = [],
    winches = [],
    hooks = []
  for (const d of [-1, 1]) {
    const tower = group(towers, 2.95 * d, 0, 0)
    for (const x of [-0.36, 0.36]) {
      rod(tower, ink, x, 2.21, 0, 0.038, 4.42)
      rod(tower, gold, x, 0.09, 0, 0.102, 0.18)
      box(tower, ink, x, 0.04, 0, 0.215, 0.073, 0.81)
    }
    for (let j = 0; j < 11; j++) box(tower, 0x93a2af, 0, j * 0.405 + 0.219, 0, 0.749, 0.04, 0.06)
    for (let j = 0; j < 4; j++)
      between(
        tower,
        gold,
        [(j % 2 ? -1 : 1) * 0.36, j * 1.019 + 0.21, 0.044],
        [(j % 2 ? 1 : -1) * 0.36, (j + 1) * 1.019 + 0.21, 0.044],
        0.032,
      )
    const guard = group(tower, 0, 0, 0.35)
    box(guard, gold, 0, 0.53, 0, 1.07, 0.21, 0.103)
    for (let j = -2; j <= 2; j++)
      box(guard, ink, j * 0.206, 0.53, 0.061, 0.098, 0.225, 0.015).rotation.z = -0.42
    for (let side of [-1, 1]) rod(guard, ink, side * 0.468, 0.279, 0, 0.036, 0.555)
    rod(tower, 0xffa424, 0, 4.572, 0, 0.081, 0.19, 0.079, 'lit')
    glow(tower, 0, 4.58, 0, 0.56)
    const reach = Math.min(-1.14, sz - v) - 0.127
    box(towers, ink, d * 1.315, 4.39, 1.14 + (reach + 0.127) * 0.5, 0.085, 0.13, 0.127 - reach)
    const x = d * 1.315
    const trolley = group(rig, x, 4.34, v)
    box(trolley, gold, 0, 0, 0, 0.316, 0.276, 0.284)
    box(trolley, ink, 0, -0.047, 0.143, 0.322, 0.078, 0.034)
    box(trolley, light, 0, -0.047, 0.165, 0.202, 0.036, 0.018, 'lit')
    winches.push(trolley)
    const cable = rod(rig, ink, x, 3.22, v, 0.014, 1)
    const hook = group(rig, x, 0, v)
    soft(hook, gold, 0, 0.058, 0, 0.119, 0.186, 0.087, 0.029)
    box(hook, ink, 0, 0.087, 0.042, 0.125, 0.054, 0.038)
    cables.push(cable)
    hooks.push(hook)
  }
  box(towers, gold, 0, 4.38, 0, 6.72, 0.175, 0.158)
  box(towers, ink, 0, 4.481, 0, 6.62, 0.046, 0.164)
  batch(towers)
  batch(bench)

  const rng = random(143)
  const flashes = [-1, 1].map((d) => {
    const m = group(rig, d * 0.791, 0.821, v)
    glow(m, 0, 0, 0, 0.68, '#ffae27')
    const chips = Array.from({ length: 9 }, (_, j) => {
      const flake = box(
        m,
        [0xfff9cc, 0xffa723, 0xe4a756][j % 3],
        0,
        0,
        0,
        0.027,
        0.068,
        0.023,
        'lit',
      )
      return [flake, rng() * pi * 2, 0.18 + rng() * 0.239, rng() * 0.27]
    })
    return { m, chips }
  })
  const sparks = Array.from({ length: 84 }, (_, i) => {
    const o = box(
      rig,
      [0xffc451, 0xffef9f, 0xe83635, 0x019774][i % 4],
      0,
      0,
      0,
      0.087,
      0.148,
      0.023,
      'lit',
    )
    return [o, i % 2 ? 1 : -1, rng() * 2 * pi, rng() * 2.81 + 1.36, rng() * 3.4 + 4.5]
  })
  return (time) => {
    const t = time ?? finished
    const q = (start, duration) => ease((t - start) / duration)
    // Each individual structure stays visible after its own installation.
    base.visible = t > 1.58
    base.scale.y = Math.max(0.001, q(1.58, 1.45))
    frame.visible = t > 4.33
    frame.scale.y = Math.max(0.001, q(4.33, 2.15))
    if (key === 'wing') frame.position.y = 5.6 * (1 - frame.scale.y)
    const roof = q(6.31, 1.84)
    crown.visible = roof > 0
    if (key === 'cafe') {
      crown.scale.z = Math.max(0.001, roof)
    } else {
      crown.scale.x = Math.max(0.001, roof)
      crown.position.y = 0.6 * (1 - roof)
    }
    const finishing = q(9.09, 1.23)
    finish.visible = finishing > 0
    finish.position.y = 0.55 * (1 - finishing)
    const leaving = q(9.7, 0.72)
    towers.visible = t < 10.43
    towers.scale.y = Math.max(0.001, 0.225 + 0.775 * q(0.18, 1.44) - leaving)
    const motion = deliveryFrame(t, key)
    bench.visible = motion.visible
    bench.position.x = motion.x
    drive(t, motion)
    const lift = q(5.78, 2.76),
      hang = q(8.27, 1.37),
      flat = 1 - q(6.54, 1.47)
    const startScale = 3.05 / sw
    load.rotation.x = (-flat * pi) / 2
    load.position.set(
      motion.loadX,
      sy * lift +
        (key === 'wing' || key === 'gate' ? 0.715 : 0.684) * (1 - lift) +
        0.19 * Math.sin(pi * lift),
      v + (sz - v) * hang,
    )
    load.scale.setScalar(startScale + (1 - startScale) * q(7.05, 2.23))
    for (let i = 0; i < 2; i++) {
      const cable = cables[i],
        hook = hooks[i]
      winches[i].position.z = cable.position.z = hook.position.z = load.position.z
      winches[i].position.y = 4.34 * towers.scale.y
      winches[i].visible = t > 0.253 && t < 9.91
      const end = load.position.y + Math.cos(load.rotation.x) * sh * 0.46 * load.scale.y + 0.068
      const drop = q(4.21, 1.39) - q(9.42, 0.28)
      const len = 0.09 + drop * Math.max(0, 4.21 - end)
      cable.visible = hook.visible = t > 1.67 && t < 9.72
      cable.scale.y = len
      cable.position.y = 4.29 - len / 2
      hook.position.y = 4.29 - len
      const { m, chips } = flashes[i]
      const age = Math.min(
        ...hits.map((_, j) => {
          const dt = t - impact(i, j)
          return dt < 0 ? 10 : dt
        }),
      )
      m.visible = age < 0.34
      if (m.visible) {
        const f = age / 0.34
        m.children[0].scale.setScalar(0.74 * (1 - f) ** 3)
        for (const [bit, r, w, h] of chips) {
          bit.position.set(Math.sin(r) * w * f, (0.25 + h) * Math.sin(f * pi), Math.cos(r) * w * f)
          bit.scale.set(0.026 * (1 - f), 0.076 * (1 - f), 0.022 * (1 - f))
          bit.rotation.z = r + f * 4
        }
      }
    }
    const a = t - unveiling + 0.25
    for (let [o, d, angle, r, h] of sparks) {
      o.visible = a > 0 && a < 2.6
      if (!o.visible) continue
      o.position.set(
        d * (2.93 - 1.49 * a) + Math.cos(angle) * r * a * 0.45,
        1.01 + h * a - 3.9 * a * a,
        v - 0.52 + Math.sin(angle) * a * 1.5,
      )
      o.rotation.set(angle + a * 7, angle * 5, a * 9)
    }
  }
}
function benchZ(key) {
  return key === 'wing' ? 3.03 : key === 'gate' ? 2.05 : 3.14
}
export function crewPose(s, t, i) {
  const [x, z, a] = site(s, s.c.works)
  const d = i ? 1 : -1,
    entry = ease(t / 1.32),
    retreat = ease((t - 5.77) / 1.42),
    exit = ease((t - 11.34) / 1.95)
  const u =
    d *
      (0.831 + 2.12 * (1 - entry) + 0.894 * retreat + (s.c.works === 'wing' ? 1.13 : 3.36) * exit) +
    0.205 * (1 - retreat)
  const v = benchZ(s.c.works) - 0.595 - 0.274 * retreat
  const yaw =
    d *
    (-1.57 * (1 - ease((t - 0.92) / 0.51)) +
      1.57 * ease((t - 5.72) / 0.56) -
      3.87 * ease((t - 6.85) / 0.83) +
      2.28 * ease((t - 9.44) / 0.98) +
      1.57 * ease((t - 11.2) / 0.51))
  const motion =
    t < 1.35 || (t > 5.85 && t < 7.38) || t > 11.32 ? 'Walk' : t >= 10.07 ? 'Wave' : 'Idle'
  return [
    x + u * Math.cos(a) + v * Math.sin(a),
    z - u * Math.sin(a) + v * Math.cos(a),
    a + yaw,
    motion,
  ]
}
export function projectCamera(cam, s, t, narrow) {
  const key = s.c.works
  const [x, z, a] = site(s, key)
  const close = ease((t - 0.56) / 1.17) * (1 - ease((t - 4.62) / 1.87))
  const wide = ease((t - 8.34) / 2.14)
  const isTall = cam.aspect < 0.8
  const radius = key === 'wing' ? 8.76 : key === 'cafe' ? 8.52 : 9.01
  const dist = radius + (narrow ? 2.79 : 0) - wide * 0.29
  const focus = benchZ(key)
  const front = dist * (1 - close) + (focus + (isTall ? 4.46 : 2.16)) * close
  const side =
    (key === 'wing' ? -2.28 : -1.59) * (1 - ease(t / 1.47)) +
    (0.48 - 0.86 * ease(t / 9)) * (1 - close) +
    close * (0.62 - 1.15 * ease((t - 1.38) / 3.79))
  const high = 2.48 - close * 0.63 + 0.78 * (1 - wide) * (1 - close)
  cam.position.set(
    x + Math.sin(a) * front + Math.cos(a) * side,
    high,
    z + Math.cos(a) * front - Math.sin(a) * side,
  )
  const look = 0.91 + (focus - 0.91) * close
  cam.lookAt(
    x + Math.sin(a) * look,
    (1 - close) * (key === 'hall' ? 1.72 : 2.04) + close * 0.94,
    z + Math.cos(a) * look,
  )
}

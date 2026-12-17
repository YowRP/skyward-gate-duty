import { aircraft } from './aircraft.js'
import { ease } from './apron.js'
import { box, group, rod, glow, batch, label, words, shade, pi } from './shapes.js'

const ink = 0x102e47,
  white = 0xf5f7ed,
  yellow = 0xffbf49,
  blue = 0x206f8b
export const turnPeriod = 98

// Distances along a continuous painted path. Bay 3 is a pull-through
// remote stand. Its return loop and separate taxi exit avoid pushback.
export function outbound(distance) {
  const arc = Math.min(pi, distance / 32)
  if (arc < pi)
    return { x: -835 + 32 * Math.cos(arc), z: -126 - 32 * Math.sin(arc), yaw: -pi / 2 - arc }
  const straight = distance - pi * 32
  if (straight < 96) return { x: -867, z: -126 + straight, yaw: (-3 * pi) / 2 }
  const entry = Math.min(pi / 2, (straight - 96) / 30)
  return {
    x: -837 - 30 * Math.cos(entry),
    z: -30 + 30 * Math.sin(entry),
    yaw: (-3 * pi) / 2 + entry,
  }
}
const loopLength = 32 * pi + 96 + 15 * pi

export function standFrame(clock, approach, takeoff) {
  const t = clock % turnPeriod
  const index = Math.floor(clock / turnPeriod) % 3
  const service = ['cargo', 'vip', 'passengers'][index]
  if (t < 26) return { ...approach(t), service }
  // Dispatch holds arriving cargo until the previous aircraft's tail has
  // cleared the bay. Other rotations can make the turn with no such hold.
  const busy = index === 0
  const previous = busy ? -803 - 0.43 * Math.max(0, t - 28) ** 2 : null
  const start = busy ? 38 : 34
  const stop = busy ? 48 : 44
  const depart = 60
  const base = {
    service,
    seconds: t,
    height: 0,
    gear: 0,
    arrival: true,
    pitch: 0,
    y: 0,
    previous,
    parked: false,
    waiting: false,
    truck: 0,
  }
  if (t < start) {
    const z = -77 + (77 + approach(26).z) * Math.max(0, 1 - (t - 26) / 8) ** 2
    return { ...base, x: -803, z, yaw: -pi / 2, waiting: t >= 34 }
  }
  if (t < depart) {
    const parked = t >= stop
    return {
      ...base,
      x: -803,
      z: -77 - 49 * ease((t - start) / 10),
      yaw: -pi / 2,
      parked,
      truck: ease((t - stop - 0.78) / 3.88) * (1 - ease((t - 54.8) / 3.9)),
    }
  }
  if (t < 82) {
    const k = t - depart
    // Integrate a four-second acceleration, followed by steady taxi.
    const distance = (loopLength * (k < 4 ? (k * k) / 8 : k - 2)) / 20
    return { ...base, ...outbound(distance), previous: null }
  }
  const seconds = t - 82
  const q = takeoff(seconds)
  return { ...q, x: -837 - q.x, z: 0, yaw: -pi, arrival: false, seconds, service, previous: null }
}

function apronMarks(root) {
  const g = group(root)
  box(g, 0x7f8c96, -835, -0.052, -123, 119, 0.067, 102)
  box(g, 0x647282, -867, -0.031, -51, 17, 0.04, 59)
  box(g, 0x647282, -854, -0.034, -26, 38, 0.041, 18)
  box(g, 0x647282, -1026, -0.04, -126, 288, 0.043, 22)
  box(g, yellow, -1030, 0.013, -126, 288, 0.009, 0.22)
  box(g, yellow, -803, 0.015, -97.75, 0.207, 0.01, 57.5)
  for (let i = 0; i < 65; i++) {
    const a = outbound((loopLength * i) / 65),
      b = outbound((loopLength * (i + 1)) / 65)
    const piece = box(
      g,
      yellow,
      (a.x + b.x) / 2,
      0.018,
      (a.z + b.z) / 2,
      0.24,
      0.009,
      Math.hypot(b.x - a.x, b.z - a.z) + 0.075,
    )
    piece.rotation.y = Math.atan2(b.x - a.x, b.z - a.z)
  }
  for (const x of [-824, -782]) {
    box(g, white, x, 0.008, -119.5, 0.172, 0.013, 47)
    box(g, 0xed6f4a, x + (x < -803 ? -0.28 : 0.28), 0.008, -119.5, 0.184, 0.013, 47)
  }
  for (const z of [-96, -143]) box(g, white, -803, 0.008, z, 42.1, 0.013, 0.166)
  for (const z of [-94, -93.44, -92.88]) box(g, yellow, -803, 0.016, z, 10, 0.012, 0.271)
  for (let i = 0; i < 4; i++)
    box(g, white, -780.23 + i * 1.58, 0.009, -137.75, 0.22, 0.008, 11.96).rotation.y = -0.375
  box(g, yellow, -803, 0.023, -137.85, 4.27, 0.009, 0.409)
  const sign = group(g, -777, 0, -150)
  sign.rotation.y = 0.538
  box(sign, ink, 0, 3.045, 0, 9.7, 3.01, 0.188)
  for (const x of [-4.088, 4.088]) rod(sign, ink, x, 1.073, 0, 0.147, 2.148)
  label(sign, 0, 3.083, 0.11, 9.533, 2.741, words('R3', 0.803, '#ffdc83', '#17334c'), 256)
  box(sign, yellow, 0, 4.537, 0, 9.77, 0.101, 0.225, 'lit')
  for (let i = 0; i < 5; i++) {
    const x = -802 + i * 11.47
    box(g, 0x817569, x, 1.142, -174.4, 10.214, 2.284, 2.36)
    for (let j = 0; j < 13; j++)
      box(g, 0xb19169, x - 4.66 + j * 0.779, 1.148, -173.14, 0.166, 2.174, 0.118)
  }
  batch(g)
}

function groundPower(scene) {
  const truck = group(scene)
  const fixed = group(truck)
  box(fixed, ink, 0, 0.479, 0, 5.21, 0.317, 2.14)
  box(fixed, blue, -1.693, 1.32, 0, 1.871, 1.388, 2.196)
  box(fixed, white, -1.688, 2.121, 0, 1.941, 0.166, 2.29)
  box(fixed, ink, -1.801, 1.639, 0, 1.747, 0.684, 2.217)
  box(fixed, yellow, 0.895, 1.212, 0, 3.327, 1.29, 2.099)
  box(fixed, white, 0.896, 1.911, 0, 3.411, 0.11, 2.129)
  for (const d of [-1, 1]) {
    box(fixed, white, -1.27, 1.686, d * 1.115, 0.088, 0.841, 0.08)
    box(fixed, 0xffe7a1, -2.644, 0.891, d * 0.867, 0.102, 0.233, 0.257, 'lit')
    for (const x of [-1.626, 1.476]) {
      rod(fixed, ink, x, 0.434, 1.059 * d, 0.427, 0.321).rotation.x = pi / 2
      rod(fixed, white, x, 0.434, 1.23 * d, 0.221, 0.052).rotation.x = pi / 2
    }
    for (let i = 0; i < 6; i++)
      box(fixed, ink, 1.102 + i * 0.223, 1.429, d * 1.056, 0.117, 0.532, 0.038)
  }
  shade(fixed, 0, 0, 8.3, 3.7, 0.73, 0.055)
  rod(fixed, yellow, -1.24, 2.327, 0, 0.129, 0.262, 0.082, 'lit')
  const lamp = glow(truck, -1.24, 2.467, 0, 1.526, '#ffbf51')
  const cable = rod(truck, ink, 0, 0.648, 0, 0.058, 1)
  batch(fixed)
  return (q) => {
    truck.visible = q.truck != null
    if (!truck.visible) return
    truck.position.set(-766 - 30.5 * q.truck, 0, -135)
    lamp.visible = q.seconds % 0.894 < 0.42
    // The ground lead reaches the forward service panel only while parked.
    const a = ease((q.truck - 0.955) / 0.045)
    cable.visible = a > 0
    cable.rotation.z = 1.173
    cable.scale.y = 2.384 * a
    cable.position.set(-2.479 - a * 1.098, 1.363 + a * 0.462, 0)
  }
}

export function remoteBay(scene) {
  apronMarks(scene)
  const previous = aircraft(scene, -803, -126, 'pine')
  const truck = groundPower(scene)
  const signal = group(scene, -792, 1.075, -93)
  rod(signal, ink, 0, -0.512, 0, 0.092, 1.079)
  box(signal, ink, 0, 0, 0, 2.76, 1.315, 0.127)
  const red = box(signal, 0xff5243, 0, 0, 0.083, 2.36, 0.328, 0.047, 'lit')
  const green = group(signal, 0, 0, 0.079)
  for (const d of [-1, 1])
    box(green, 0x68fdb8, d * 0.353, 0, 0, 0.966, 0.213, 0.028, 'lit').rotation.z = -d * 0.611
  return (q) => {
    const occupied = q.previous != null && q.previous > -837
    previous.plane.visible = q.previous != null && q.previous > -1062
    if (previous.plane.visible)
      previous.update(q.seconds, q.seconds - 21.8, 0, { x: q.previous, z: -126, yaw: 0 })
    truck(q)
    red.visible = occupied
    green.visible = !occupied
  }
}

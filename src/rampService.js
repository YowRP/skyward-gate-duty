import { group, soft, rod, between, box, ball, batch, label, words, glow, shade, pi } from './shapes.js'
import { ease, yaw } from './apron.js'

const white = 0xfff6dd,
  ink = 0x19344a,
  steel = 0x95abba,
  gold = 0xffb521
const teal = 0x0b786c,
  blue = 0x1262aa

// Fuel and catering use the same marked service pocket at different times.
// The forward lane stays clear for people on the stairs and lift.
export function servicePose(n) {
  const t = n.elapsed - n.parkedAt
  const fueling = t >= 15
  const time = t - (fueling ? 15 : 2.3)
  const duration = fueling ? 18.6 : 12.7
  const parked = ease(time / 3) - ease((time - duration + 3) / 3)
  const connected = ease((time - 3.18) / 1.86) - ease((time - duration + 5.1) / 1.86)
  const walk = ease((t - 2.3) / 3.7) - ease((t - 29.7) / 3.7)
  return {
    t,
    fueling,
    time,
    duration,
    parked,
    connected,
    walk,
    x: 8.95 - 3.49 * walk,
    z: 2.13 + walk * 0.94,
    facing: t > 29.7 ? 1.91 : -1.3,
    visible: t >= 2.3 && t < 33.6,
  }
}

function vehicle(root, fuel, zh) {
  const truck = group(root)
  const frame = group(truck)
  const paint = fuel ? blue : teal
  soft(frame, ink, 0, 0.39, 0, 1.45, 0.29, 4.21, 0.07)
  soft(frame, white, 0, 0.72, 1.56, 1.57, 0.65, 1.26, 0.095)
  soft(frame, ink, 0, 1.27, 1.54, 1.49, 0.65, 1.19, 0.134)
  soft(frame, 0x47718b, 0, 1.29, 2.089, 1.34, 0.46, 0.12, 0.05)
  box(frame, white, 0, 1.25, 2.16, 0.034, 0.5, 0.028)
  soft(frame, paint, 0, 1.604, 1.54, 1.59, 0.148, 1.34)
  soft(frame, paint, 0, 0.83, 1.61, 1.59, 0.149, 1.218)
  box(frame, ink, 0, 0.59, 2.18, 0.77, 0.23, 0.038)
  for (let i = 0; i < 3; i++) box(frame, steel, 0, 0.524 + i * 0.064, 2.207, 0.62, 0.022, 0.023)
  for (const d of [-1, 1]) {
    for (const z of [-1.42, -0.77, 1.54]) {
      rod(frame, 0x252937, d * 0.678, 0.294, z, 0.294, 0.235).rotation.z = pi / 2
      rod(frame, steel, d * 0.795, 0.294, z, 0.165, 0.035).rotation.z = pi / 2
      rod(frame, ink, d * 0.821, 0.294, z, 0.085, 0.036).rotation.z = pi / 2
    }
    soft(frame, 0xffe49b, d * 0.59, 0.625, 2.19, 0.193, 0.115, 0.053, 0.028, 'lit')
    box(frame, white, d * 0.724, 1.277, 1.81, 0.058, 0.657, 0.05)
    box(frame, ink, d * 0.84, 1.255, 2.02, 0.25, 0.032, 0.036)
    soft(frame, ink, d * 0.958, 1.317, 2.005, 0.1, 0.23, 0.093, 0.029)
    box(frame, gold, d * 0.745, 0.494, -0.48, 0.046, 0.072, 2.88)
  }
  shade(frame, 0, 0, 3.55, 6.21, 0.77)
  rod(frame, gold, 0, 1.74, 1.39, 0.082, 0.172, 0.074, 'lit')
  const flash = glow(truck, 0, 1.78, 1.49, 0.69)
  const cargo = group(truck)
  const legs = []
  const brand = fuel ? (zh ? '航油服务' : 'JET FUEL') : zh ? '云端配餐' : 'SKY KITCHEN'
  if (fuel) {
    rod(cargo, white, 0, 1.178, -0.638, 0.713, 2.56).rotation.x = pi / 2
    for (const z of [-1.89, 0.61]) ball(cargo, steel, 0, 1.178, z, 0.707, 0.707, 0.193)
    for (const z of [-1.58, 0.29]) rod(cargo, paint, 0, 1.178, z, 0.723, 0.105).rotation.x = pi / 2
    for (const z of [-1.17, -0.33]) rod(cargo, ink, 0, 1.89, z, 0.228, 0.093)
    box(cargo, paint, 0, 1.17, -0.68, 1.465, 0.406, 1.721)
    box(cargo, ink, 0.715, 0.681, -0.633, 0.186, 0.44, 1.21)
    for (const z of [-0.97, -0.712, -0.456])
      rod(cargo, white, 0.809, 0.764, z, 0.073, 0.027).rotation.z = pi / 2
  } else {
    soft(cargo, white, 0, 0.686, -0.7, 1.612, 1.358, 2.659, 0.053)
    box(cargo, teal, 0, 0.699, -0.7, 1.623, 0.459, 2.682)
    box(cargo, gold, 0, 0.388, -0.7, 1.625, 0.054, 2.68)
    box(cargo, steel, 0, 0.027, -0.7, 1.654, 0.108, 2.711)
    for (const d of [-1, 1])
      for (const s of [-1, 1]) {
        const leg = box(
          truck,
          d === 1 ? steel : ink,
          0.704 * d + 0.039 * s,
          0,
          -0.668,
          0.065,
          0.069,
          1.976,
        )
        legs.push({ leg, s })
      }
  }
  for (const d of [-1, 1]) {
    const text = label(
      cargo,
      d * (fuel ? 0.74 : 0.828),
      fuel ? 1.18 : 0.706,
      -0.683,
      fuel ? 1.54 : 2.25,
      0.348,
      words(brand, 0.81, '#fffbea', null),
      256,
    )
    text.rotation.y = (d * pi) / 2
  }
  batch(cargo)
  batch(frame)
  return { truck, flash, cargo, legs }
}

export function rampService(root, n, st, zh) {
  const base = group(root, st.x, 0, st.z)
  base.rotation.y = yaw
  base.scale.setScalar(st.scale)
  const kitchen = vehicle(base, false, zh)
  const tanker = vehicle(base, true, zh)
  const pantry = group(base, 3.99, 1.25, 0.908)
  pantry.rotation.y = 0.146
  soft(pantry, ink, 0, 0.483, 0, 0.987, 1.025, 0.115, 0.047)
  const hatch = group(pantry, 0, 0.989, 0.068)
  box(hatch, white, 0, -0.5, 0, 0.987, 1.012, 0.068)
  box(hatch, teal, 0, -0.73, 0, 0.991, 0.075, 0.075)
  const bridge = group(base, 4, 1.247, 1.72)
  box(bridge, steel, 0, 0, -0.443, 1.01, 0.092, 0.965)
  for (const x of [-0.488, 0.488]) box(bridge, gold, x, 0.093, -0.439, 0.038, 0.15, 0.94)
  const crate = group(base, 4, 1.37, 1.5)
  soft(crate, teal, 0, 0, 0, 0.682, 0.208, 0.452, 0.036)
  box(crate, white, 0, 0.105, 0, 0.709, 0.032, 0.46)
  const hose = group(base, 4.05, 0, 1.782)
  const joint = n.f.airline === 'aurora' ? 3.137 : 1.484
  const pts = [
    [0, 0.95, 0],
    [-0.31, 0.365, 0.051],
    [-0.8, 0.16, 0.272],
    [-1.31, 0.368, 0.628],
    [-1.63, 0.893, 0.872],
    [-2.02, joint, 1.17],
  ]
  for (let i = 1; i < pts.length; i++) {
    between(hose, ink, pts[i - 1], pts[i], 0.058)
    ball(hose, ink, ...pts[i], 0.059)
  }
  rod(hose, gold, -2.02, joint - 0.08, 1.17, 0.094, 0.21)
  batch(hose)
  return () => {
    const p = servicePose(n)
    base.visible = p.visible
    if (!p.visible) return
    kitchen.truck.visible = !p.fueling
    tanker.truck.visible = p.fueling
    const { truck, flash } = p.fueling ? tanker : kitchen
    const turn = (1 - p.parked) * pi * 0.5
    truck.position.x = 4.05 + 3.6 * (1 - Math.cos(turn)) + 3.3 * (1 - p.parked) ** 5
    truck.position.z = 3.82 + 3.6 * Math.sin(turn)
    truck.rotation.y = turn
    flash.visible = p.time % 0.75 < 0.39
    hose.visible = p.fueling && p.connected > 0.01
    hose.scale.set(p.connected, p.connected, 1)
    pantry.visible = !p.fueling && p.parked > 0.88
    hatch.rotation.x = -1.85 * ease(p.connected * 2)
    bridge.visible = !p.fueling && p.connected > 0.62
    bridge.scale.z = ease((p.connected - 0.62) / 0.38)
    crate.visible = !p.fueling && p.connected === 1
    crate.position.z = 1.86 - (1.21 * ((p.time - 5.04) % 0.85)) / 0.85
    if (!p.fueling) {
      const h = 0.657 + 0.581 * p.connected
      kitchen.cargo.position.y = h
      for (const { leg, s } of kitchen.legs) {
        leg.position.y = (0.54 + h) / 2
        leg.rotation.x = s * Math.asin((h - 0.54) / 1.976)
      }
    }
  }
}

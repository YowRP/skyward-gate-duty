import { openFraction, threshold } from './profile.js'
import * as T from 'three'
import { group, pi, rod, soft, box, between, shade, label, words, batch, ball, glow } from './shapes.js'
import {
  yaw,
  doorX,
  deck,
  run,
  riseCount,
  landing,
  liftX,
  stand,
  point,
  taxiTime,
  ease,
} from './apron.js'
const navy = 0x183655,
  white = 0xf4f4e8,
  gold = 0xffb543,
  dark = 0x273447,
  steel = 0x8498a9
export function passengersBridge(root, s) {
  const st = stand(s)
  const base = group(root, st.x, 0, st.z)
  base.rotation.y = yaw
  base.scale.setScalar(st.scale)
  const pivot = group(base, doorX, deck, threshold)
  const truck = group(pivot, 0, -deck, -threshold)
  // An articulated stair attaches directly to the lower door frame.
  const step = run / riseCount
  const tread = deck / riseCount
  for (let i = 0; i < riseCount; i++) {
    const y = deck - i * tread,
      z = landing + (i + 0.5) * step
    box(truck, steel, 0, y - 0.093, z, 0.998, 0.177, step + 0.005)
    box(truck, white, 0, y - 0.02, z, 1.025, 0.04, step)
    box(truck, 0x394f63, 0, y + 0.002, z - 0.016, 0.907, 0.007, step * 0.725)
    for (const groove of [-0.074, 0, 0.074])
      box(truck, 0x526678, 0, y + 0.006, z - 0.016 + groove, 0.867, 0.004, 0.011)
    for (const edge of [-1, 1]) {
      box(truck, navy, edge * 0.504, y - 0.082, z, 0.038, 0.182, step + 0.008)
      box(truck, 0xffdf96, edge * 0.433, y - 0.085, z + step * 0.51, 0.064, 0.022, 0.007, 'lit')
    }
    box(truck, gold, 0, y + 0.002, z + step * 0.44, 1.011, 0.009, 0.036)
  }
  box(
    truck,
    0x66778a,
    0,
    deck - 0.042,
    (landing + threshold) / 2,
    1.02,
    0.082,
    landing - threshold + 0.026,
  )
  const length = landing - threshold
  for (let n = 0; n < 10; n++)
    box(truck, 0x8fa0b0, 0, deck + 0.002, threshold + ((n + 0.5) * length) / 10, 0.976, 0.009, 0.068)
  box(truck, 0x98a5ab, 0, deck + 0.009, threshold + 0.031, 0.949, 0.016, 0.064)
  for (const d of [-1, 1]) {
    box(truck, navy, d * 0.509, deck - 0.067, threshold + length / 2, 0.035, 0.14, length)
    rod(truck, steel, d * 0.31, deck - 0.032, threshold + 0.03, 0.04, 0.159).rotation.z = pi / 2
  }
  box(truck, 0xa9b6bd, 0, 0.04, landing + run, 1.03, 0.08, 0.175)
  for (const d of [-1, 1]) {
    const x = 0.513 * d
    box(truck, dark, x * 0.892, 0.02, landing + run, 0.145, 0.04, 0.184)
    between(truck, steel, [x, deck - 0.121, 1.121], [x, deck - 0.412, landing + 0.31], 0.039)
    between(truck, navy, [x, deck - 0.412, landing + 0.31], [x, deck - 0.157, landing + 0.432], 0.037)
    between(truck, navy, [x, deck - 0.058, landing], [x, 0.112, landing + run], 0.05)
    const z0 = landing - 0.05,
      z1 = landing + run - 0.064
    const top = deck + 0.91,
      bottom = tread + 0.91
    for (const j of [0, 2, 4, 6]) {
      const foot = deck - j * tread,
        z = z0 + ((z1 - z0) * j) / 6
      rod(truck, white, x, foot + 0.435, z, 0.022, 0.95)
      rod(truck, steel, x, foot + 0.04, z, 0.048, 0.138)
      ball(truck, navy, x, foot + 0.91, z, 0.031)
    }
    between(truck, navy, [x, top, z0], [x, bottom, z1], 0.029)
    between(truck, gold, [x, top - 0.36, z0], [x, bottom - 0.36, z1], 0.016, 'lit')

    for (const z of [1.41, 1.9])
      ball(truck, gold, x + d * 0.028, deck - 0.061, z, 0.042, 0.028, 0.042, 'lit')
  }
  rod(truck, white, 0.513, deck + 0.44, 1.13, 0.022, 0.94)
  between(truck, navy, [0.513, deck + 0.91, 1.13], [0.513, deck + 0.91, landing - 0.05], 0.029)
  between(truck, gold, [0.513, deck + 0.55, 1.13], [0.513, deck + 0.55, landing - 0.05], 0.016, 'lit')
  const stairShade = shade(base, doorX, 2.54, 2.28, 4.8, 0.54)
  batch(truck)
  // The left landing rail slides clear of the side lift when it docks.
  const rail = group(truck, -0.513, deck, landing - 0.05)
  rod(rail, white, 0, 0.44, -0.92, 0.022, 0.94)
  between(rail, navy, [0, 0.91, -0.92], [0, 0.91, 0], 0.029)
  between(rail, gold, [0, 0.55, -0.92], [0, 0.55, 0], 0.016, 'lit')
  const lift = group(base, liftX, 0, 1.54),
    platform = group(lift, 0, 0.01, 0)
  shade(lift, 0, 0, 2.82, 2.3, 0.59)
  const footShade = shade(base, doorX, landing + run - 0.14, 2.18, 1.27, 0.55)
  box(lift, navy, 0, 0.077, 0, 1.39, 0.145, 1.29)
  const chassis = group(lift)
  box(platform, steel, 0, -0.04, 0, 1.51, 0.08, 1.32)
  for (let i of [-1, 1]) {
    rod(platform, gold, -0.68, 0.464, 0.58 * i, 0.033, 0.97)
    box(platform, navy, -0.66, 0.56, 0.56 * i, 0.054, 0.4, 0.065)
    for (const d of [-1, 1]) {
      rod(chassis, dark, 0.556 * d, 0.113, 0.638 * i, 0.113, 0.116).rotation.x = pi / 2
      rod(chassis, steel, 0.556 * d, 0.113, 0.698 * i, 0.068, 0.015).rotation.x = pi / 2
    }
    for (let k = -2; k <= 2; k++)
      box(chassis, gold, k * 0.119, 0.079, i * 0.651, 0.062, 0.131, 0.013).rotation.z = -0.48
  }
  batch(chassis)
  box(platform, gold, -0.68, 0.933, 0, 0.065, 0.065, 1.23)
  box(platform, navy, -0.68, 0.607, 0, 0.055, 0.375, 1.18)
  label(platform, 0, -0.002, 0.667, 0.96, 0.13, words('SKYWARD', 0.68, '#16364e', '#ffc150'))
  const ramp = box(platform, steel, 0.74, -0.008, 0, 0.234, 0.032, 0.942)
  const arms = []
  for (const sign of [-1, 1]) {
    const side = group(lift, 0, 0, sign * 0.493)
    const pair = [-1, 1].map((d) =>
      box(side, d === 1 ? navy : gold, 0, 0, d * 0.043, 1.303, 0.083, 0.058),
    )
    rod(side, steel, 0, 0, 0, 0.094, 0.192).rotation.x = pi / 2
    arms.push({ side, pair })
  }
  const marks = group(root)
  const [gx, gz] = point(s, doorX, landing + run + 0.46)
  for (const d of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const u = i / 9
      box(
        marks,
        white,
        2.28 + u * (gx - 2.28) + d * 1.02,
        0.003,
        -7.21 + (gz + 7.21) * u,
        0.096,
        0.009,
        0.26,
      )
    }
  }
  for (let i = 0; i < 5; i++) box(marks, white, 2.28, 0.004, -7.15 - i * 0.43, 1.58, 0.008, 0.18)
  for (let d of [-1, 1])
    for (let j of [0, 1]) {
      const x = 2.28 + d * 1.29,
        z = -7.82 - j * 1.75
      box(marks, dark, x, 0.045, z, 0.36, 0.09, 0.36)
      rod(marks, 0xef6228, x, 0.292, z, 0.153, 0.477, 0.024)
      rod(marks, white, x, 0.327, z, 0.091, 0.086, 0.064)
    }
  batch(marks)
  return () => {
    const t = taxiTime(s)
    base.visible = !s.result && t < 6.3 && s.f.kind !== 'cancel'
    const p = s.ps[7]
    platform.position.y =
      p.phase === 'lift' ? p.y / st.scale : p.phase === 'liftOut' || p.phase === 'cabin' ? deck : 0.122
    const rise = Math.max(0, platform.position.y - 0.169)
    for (const { side, pair } of arms) {
      side.position.y = 0.091 + rise / 2
      const angle = Math.asin(rise / 1.303)
      pair[0].rotation.z = -angle
      pair[1].rotation.z = angle
    }
    const dock = ease((platform.position.y - 0.68) / (deck - 0.68))
    ramp.position.x = 0.586 + dock * 0.218
    rail.scale.z = 1 - 0.993 * dock
    rail.visible = dock < 0.985
    const amount = openFraction(s, t)
    pivot.visible = amount > 0.015
    pivot.rotation.x = (amount - 1) * 1.93
    pivot.scale.set(0.84 + 0.16 * amount, 0.417 + 0.583 * amount, 0.417 + 0.583 * amount)
    stairShade.visible = amount > 0.69
    footShade.visible = amount > 0.92
    // Bring the lift alongside after its traveler has scanned. It is in
    // position before the traveler reaches the foot of the stairs.
    const arrival = p.scannedAt == null ? 0 : ease((s.elapsed - p.scannedAt) / 5.75)
    lift.visible = arrival > 0 && t < 4
    lift.position.x = liftX - 11 * (1 - arrival) - 12 * ease((t - 0.08) / 3.7)
  }
}

export function gateDoors(g, root, s) {
  // Cut the sill, mullion and handrail around the opening.
  for (const [a, b] of [
    [-12, 1.36],
    [3.21, 12],
  ]) {
    box(g, steel, (a + b) / 2, 0.14, -7, b - a, 0.074, 0.128)
    box(g, gold, (a + b) / 2, 0.92, -6.817, b - a, 0.032, 0.042)
  }
  const panes = []
  for (const d of [-1, 1]) {
    const pane = group(root, 2.28 + 0.446 * d, 0, -6.946)
    for (const k of [-1, 1]) box(pane, navy, k * 0.426, 1.45, 0, 0.04, 2.9, 0.046)
    box(pane, steel, 0, 0.16, 0, 0.865, 0.215, 0.045)
    box(pane, gold, 0, 0.965, 0, 0.86, 0.083, 0.044)
    box(pane, navy, 0, 1.41, 0, 0.86, 0.174, 0.03)
    label(pane, 0, 1.41, 0.018, 0.779, 0.145, words(d > 0 ? '» »' : '« «', 0.88, '#fcd797', null))
    const glass = new T.Mesh(
      new T.PlaneGeometry(0.84, 2.84),
      new T.MeshBasicMaterial({
        transparent: true,
        color: 0xaed4f1,
        opacity: 0.19,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    )
    glass.userData.unique = true
    glass.position.y = 1.45
    pane.add(glass)
    panes.push(pane)
  }
  const lamp = box(root, 0x98ffda, 2.28, 2.827, -6.65, 1.64, 0.043, 0.041, 'lit')
  return () => {
    let gap = 0
    if (s.stage === 'boarding') gap = ease((s.elapsed - s.openAt) / 1.09)
    else if (s.closed != null && !s.report)
      gap = (s.groups?[...s.ps,...s.groups.people]:s.ps).some((p) => p.state === 'passing' && p.z > -7.68)
        ? 1
        : 1 - ease((s.elapsed - s.closed) / 1.12)
    panes.forEach((o, i) => (o.position.x = 2.28 + (i * 2 - 1) * (0.446 + gap * 0.943)))
    lamp.visible = gap > 0.5
  }
}

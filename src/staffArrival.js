// The pedestrian entrance is attached to the same floor as the gate, not
// the optional observation diorama. Move its shutters by approach distance
// so one-tap walks, free movement and reduced-motion users share clearance.
import { MeshBasicMaterial } from 'three'
import { actor } from './actors.js'
import { group, box, soft, rod, ball, pi, shade, words, label, batch } from './shapes.js'
import { marks } from './honours.js'
const navy = 0x102d45,
  deep = 0x123840,
  sky = 0x517f95,
  green = 0x006b65,
  gold = 0xf3a941,
  cream = 0xffefd4,
  timber = 0xad6533
const glazing = new MeshBasicMaterial({
  color: 0x81cbe5,
  transparent: true,
  opacity: 0.24,
  depthWrite: false,
})
const clamp = (x) => Math.max(0, Math.min(1, x))
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
function planter(g, x, z, season) {
  const base = group(g, x, 0, z)
  // Limestone rectangular planters stand outside the walkable pavement.
  soft(base, cream, 0, 0.32, 0, 0.802, 0.624, 1.982, 0.068)
  box(base, 0x45392e, 0, 0.631, 0, 0.716, 0.037, 1.861)
  box(base, gold, 0, 0.129, 0, 0.816, 0.056, 1.993)
  for (const k of [-1, 0, 1]) {
    const h = k === 0 ? 1.666 : 1.155,
      z = 0.583 * k
    rod(base, 0x563625, 0, 0.867, z, 0.05, 0.52)
    for (let i = 0; i < 3; i++)
      rod(
        base,
        i % 2 ? 0x117269 : 0x155749,
        0,
        0.756 + h * (0.22 + i * 0.236),
        z,
        0.396 - i * 0.046,
        h * 0.65,
        0.022,
      )
    if (season)
      for (let i = 0; i < 8; i++) {
        const th = i * 2.4,
          r = 0.31 - i * 0.017
        ball(
          base,
          i % 3 ? 0xffda91 : 0xde3a28,
          r * Math.cos(th),
          0.909 + i * h * 0.109,
          z + r * Math.sin(th),
          i % 3 ? 0.038 : 0.074,
          0.049,
          0.044,
          i % 3 ? 'lit' : 'soft',
        )
      }
  }
  shade(base, 0, 0, 2.7, 3.3, 0.42, 0.021)
}
function curbVehicle(root, bus) {
  const g = group(root),
    color = bus ? 0x09807c : gold,
    length = bus ? 6.26 : 3.98
  soft(g, color, 0, 0.723, 0, length, 0.772, 1.743, 0.157)
  soft(
    g,
    navy,
    bus ? 0 : 0.088,
    bus ? 1.461 : 1.226,
    0,
    bus ? 6.087 : 2.54,
    bus ? 1.168 : 0.756,
    1.57,
    0.208,
  )
  soft(g, color, 0, bus ? 2.044 : 1.575, 0, bus ? 6.083 : 2.093, 0.126, 1.633, 0.06)
  if (bus) for (let i = -3; i <= 3; i++) box(g, cream, i * 0.756, 1.516, 0, 0.064, 1.038, 1.577)
  else {
    soft(g, cream, 0, 1.716, 0, 0.512, 0.168, 0.525, 0.038)
    label(g, 0, 1.716, -0.267, 0.458, 0.142, words('TAXI', 0.82, '#102e44', null), 96).rotation.y =
      pi
  }
  for (const side of [-1, 1]) {
    box(g, cream, 0, 0.928, 0.868 * side, length * 0.945, 0.108, 0.024)
    box(g, 0xffe19d, length * 0.5, 0.745, 0.499 * side, 0.044, 0.178, 0.395, 'lit')
    for (const i of [-1, 1]) {
      const x = i * length * 0.33
      rod(g, 0x1c2d39, x, 0.352, 0.799 * side, 0.354, 0.245).rotation.x = pi / 2
      rod(g, 0xbbcbd2, x, 0.352, 0.929 * side, 0.183, 0.042).rotation.x = pi / 2
    }
  }
  shade(g, 0, 0, length * 1.68, 3.531, 0.61, 0.027)
  batch(g)
  return g
}
function buildEntry(g, s, zh) {
  const hall = group(g)
  const indoor = s.f.gate === 'B2',
    link = s.f.gate === 'B3'
  const summit = s.f.gate === 'B1'
  const a = s.c.airport
  const name = a?.name || (zh ? '雪岭机场' : 'Alpine Regional')
  const logo = marks[a?.logo || 0]
  const season = s.c.day % 36 <= 12
  const dz = link ? 11.19 : 0
  const curb = group(hall, 0, 0, dz)
  // The B2 door is built directly into the existing lounge, which already
  // has its own pavement, glazing, seats and roof.
  if (!indoor) {
    // At B1 the covered drive ends before Summit's return wall. Its cars
    // and even the painted lane dividers must stay out of the rear lounge.
    const edge = summit ? 11.39 : 34
    box(curb, 0x7c898c, (edge - 34) / 2, -0.024, 26.51, 34 + edge, 0.046, 7)
    box(curb, 0x436363, 0, 0.04, 31.21, 68, 0.206, 3.1)
    for (let i = -6; i <= 6; i++) {
      if (i * 5 + 1.41 > edge) continue
      box(curb, cream, i * 5, 0.002, 26.53, 2.82, 0.014, 0.1)
      const h = 1.34 + Math.sin(i * 2.13) * 0.65
      for (const k of [-1.75, 0, 1.75]) {
        rod(curb, timber, i * 5 + k, h * 0.5, 31.5, 0.147, h)
        for (let j = 0; j < 3; j++)
          rod(
            curb,
            j === 1 ? 0x265453 : 0x20504c,
            i * 5 + k,
            h + 1.11 + j * 0.719,
            31.54,
            0.973 - j * 0.143,
            2.02,
            0.058,
          )
      }
    }
    for (let n = 0; n < 4; n++) box(curb, cream, 0, 0.013, 23.98 + n * 0.713, 2.47, 0.016, 0.386)
    for (const d of [-1, 1]) {
      const columns = (summit && d > 0) || (link && d < 0) ? 4 : 7
      box(curb, 0x2c6578, (4.38 + columns * 0.868) * d, 2.725, 16.602, columns * 1.736, 5.421, 0.27)
      for (let j = 0; j < columns; j++) {
        box(curb, sky, d * (5.243 + j * 1.736), 3.426, 16.758, 1.611, 2.61, 0.061)
        box(curb, navy, d * (5.243 + j * 1.736), 1.414, 16.745, 1.617, 1.279, 0.086)
      }
      box(curb, deep, 2.957 * d, 1.719, 16.72, 3.272, 3.466, 0.184)
      for (let j = 0; j < 17; j++)
        box(
          curb,
          j % 3 ? timber : 0xcd8444,
          (1.635 + j * 0.177) * d,
          1.686,
          16.827,
          0.123,
          3.316,
          0.073,
        )
      planter(curb, 4.87 * d, 19.383, season)
      const pot = group(curb, d * 3.11, 0, 17.482)
      pot.scale.set(0.92, 0.862, 0.512)
      planter(pot, 0, 0, season)
      for (const x of [1.768, 3.997]) {
        box(curb, navy, d * x, 1.8, 16.947, 0.196, 1.271, 0.14)
        box(curb, 0xffdc89, d * x, 1.8, 17.038, 0.094, 1.162, 0.067, 'lit')
        for (const y of [1.193, 2.407]) box(curb, gold, d * x, y, 17.012, 0.209, 0.074, 0.194)
      }
      rod(curb, navy, 4.729 * d, 1.86, 21.802, 0.134, 3.72)
      for (const y of [0.262, 2.794]) rod(curb, gold, 4.729 * d, y, 21.802, 0.145, 0.106)
      box(curb, gold, d * 1.3, 0.007, 19.913, 0.072, 0.016, 6.208)
      for (let j = 0; j < 4; j++) {
        const x = d * (1.755 + j * 0.948)
        rod(curb, navy, x, 0.387, 23.526, 0.123, 0.783)
        rod(curb, gold, x, 0.664, 23.526, 0.127, 0.158)
        rod(curb, cream, x, 0.77, 23.526, 0.132, 0.039)
      }
      for (let i = 0; i < 4; i++) {
        box(
          curb,
          0xffbd4d,
          d * 0.202,
          0.015,
          17.99 + i * 0.939,
          0.512,
          0.015,
          0.125,
          'lit',
        ).rotation.y = -d * 0.602
      }
    }
    for (let i = -5; i <= 5; i++)
      for (let j = 0; j < 5; j++)
        box(
          curb,
          (i + j) % 2 ? 0xd2c7ac : 0xe7dabe,
          i * 1.468,
          -0.034,
          17.391 + j * 1.373,
          1.462,
          0.071,
          1.368,
        )
    box(curb, green, 0, 0.005, 18.885, 2.562, 0.012, 4.633)
    box(
      curb,
      navy,
      summit ? -2.5 : link ? 2.5 : 0,
      4.64,
      16.59,
      summit || link ? 27.72 : 32.87,
      2.614,
      0.532,
    )
    box(curb, navy, 0, 3.676, 19.532, 17.493, 0.292, 5.775)
    for (let i = -18; i <= 18; i++)
      box(curb, i % 3 ? timber : 0xcd8243, i * 0.472, 3.503, 19.528, 0.433, 0.089, 5.721)
    for (const i of [-3.245, -1.629, 1.629, 3.245])
      box(curb, 0xffe49d, i, 3.445, 19.558, 0.071, 0.036, 5.762, 'lit')
    soft(curb, deep, 0, 2.999, 16.992, 8.694, 0.934, 0.308, 0.058)
    label(
      curb,
      0,
      3.059,
      17.16,
      7.94,
      0.746,
      words(logo + '  ' + name, 0.674, '#ffedc5', null),
      768,
    )
    if (link) {
      box(hall, green, 0, 0.006, 22.22, 4.218, 0.039, 11.54)
      box(hall, navy, 0, 3.06, 22.22, 4.218, 0.191, 11.54)
      for (const side of [-1, 1]) {
        box(hall, sky, 2.05 * side, 1.559, 22.23, 0.158, 3.18, 11.443)
        box(hall, gold, 1.387 * side, 0.031, 22.22, 0.051, 0.016, 11.53)
        for (let j = 0; j < 9; j++)
          box(hall, navy, 1.93 * side, 1.56, 17.14 + j * 1.318, 0.116, 3.13, 0.13)
      }
      for (let j = 0; j < 5; j++)
        box(hall, cream, 0, 2.95, 17.45 + 2.344 * j, 2.874, 0.052, 0.178, 'lit')
    }
  }
  const z = indoor ? 16.973 : 17.273
  const sign = group(curb, 0, 2.344, z)
  soft(sign, navy, 0, 0, 0, 2.742, 0.474, 0.119, 0.047)
  label(
    sign,
    0,
    0.013,
    0.064,
    2.611,
    0.391,
    words(zh ? '↑  员工通道' : '↑  Staff entrance', 0.746, '#ffdf98', null),
    384,
  )
  for (const side of [-1, 1]) {
    box(curb, navy, side * 1.332, 1.127, z, 0.128, 2.253, 0.129)
    box(curb, gold, side * 1.332, 1.133, z + 0.076, 0.052, 2.26, 0.022)
    box(curb, cream, side * 1.332, 1.693, z + 0.103, 0.066, 0.451, 0.02, 'lit')
  }
  batch(hall)
  const shutters = []
  for (const side of [-1, 1]) {
    const part = group(g, side * 0.619, 0, z + dz - 0.038)
    // Real glass lets players see the route before the leaves slide apart.
    soft(part, 0x163844, 0, 0.32, 0, 1.241, 0.631, 0.062, 0.015)
    for (const d of [-1, 1]) box(part, navy, d * 0.595, 1.33, 0, 0.05, 1.58, 0.069)
    box(part, navy, 0, 2.071, 0, 1.24, 0.069, 0.072)
    box(part, glazing, 0, 1.331, 0, 1.152, 1.42, 0.037)
    for (const y of [0.698, 0.753]) box(part, gold, 0, y, 0, 1.131, 0.023, 0.093)
    box(part, cream, 0, 1.268, 0, 1.13, 0.064, 0.094)
    batch(part)
    shutters.push(part)
  }
  const vehicles = indoor ? [] : [curbVehicle(g, false), curbVehicle(g, true)]
  return (t, p) => {
    const open = 1 - ease((Math.abs(p.z - z - dz) - 1.294) / 2.172)
    shutters.forEach((m, i) => (m.position.x = (i ? 1 : -1) * (0.619 + 1.304 * open)))
    for (const [i, m] of vehicles.entries()) {
      const x = ((t * (i ? 3.82 : 4.24) + i * 17.72 + 13.7) % 53) - 26.5
      m.position.set(i ? -x : x, 0, (i ? 28.27 : 25.04) + dz)
      m.rotation.y = i ? pi : 0
      m.visible = !summit || m.position.x < (i ? 8.14 : 9.31)
    }
  }
}

// Rui checks her locker and the duty board. Bo moves between the
// preparation notice and the radio dock, keeping the walkway clear.
export function colleaguePose(t, role) {
  const rui = role === 'rui'
  const p = (t + (rui ? 0 : 6.18)) % (rui ? 16 : 19)
  const u = ease((p - 3) / 3) - ease((p - 10) / 3)
  const z = (rui ? 14.41 : 11.83) + (rui ? -2.54 : 2.26) * u
  const turn = ease((p - 2.35) / 0.674) - ease((p - 5.87) / 0.837)
  const returning = ease((p - 9.28) / 0.773) - ease((p - 12.79) / 0.8)
  const face = rui
    ? -0.98 + turn * (-pi + 0.98) + returning * 0.98
    : 1.49 - turn * 1.49 + returning * (pi - 1.49)
  const x = rui ? -2.86 : 2.837
  const working = (p > 3 && p < 6) || (p > 10 && p < 13)
  const wave = p < 1.84 || (p > 14.61 && p < 15.65)
  return [x, z, wave ? (rui ? 0.87 : -1.13) : face, working ? 'Walk' : wave ? 'Wave' : 'Idle']
}
export function staffTeam(parent, s, zh) {
  const g = group(parent)
  const approach = buildEntry(g, s, zh)
  let rui, bo
  return (t, place, cam, game) => {
    g.visible =
      !game.lookout && !game.gala && Math.abs(cam.position.x) < 12 && cam.position.z > -6.7
    if (!g.visible) return
    approach(t, s.pose)
    if (cam.position.z < 6.9 || Math.abs(cam.position.x) > 8) {
      if (rui) rui.root.visible = bo.root.visible = false
      return
    }
    rui ??= actor(g, -1, null, ['Rui', '小芮', true, '#f28b52', '#263d58'])
    bo ??= actor(g, 4, 'guide')
    for (const [model, role] of [
      [rui, 'rui'],
      [bo, 'bo'],
    ]) {
      const [x, z, a, motion] = colleaguePose(t, role)
      const near = Math.hypot(s.pose.x - x, s.pose.z - z) < 0.81
      place(
        model,
        x,
        z,
        near ? Math.atan2(s.pose.x - x, s.pose.z - z) : a,
        near ? 'Idle' : motion,
        true,
      )
    }
  }
}

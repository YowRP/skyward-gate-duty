import { partner } from './career.js'
import { center, height, foreX, aftX, shellZ, noseGearX } from './profile.js'
import { cabinEntry } from './cabin.js'
import { ease, taxiPath } from './apron.js'
import * as T from 'three'
import {
  group,
  ball,
  mesh,
  box,
  soft,
  rod,
  pi,
  between,
  shade,
  glow,
  label,
  words,
  batch,
  canvas,
} from './shapes.js'
const jet = 0xf4f7f9,
  dark = 0x202735
// Leading edge, trailing edge, rise, station, thickness. Loft closed sections
// so the far wing still has a leading edge when seen from the windows.
function airfoil(parent, side, stations) {
  const contour = [
    [0, 0],
    [0.044, 0.328],
    [0.18, 0.542],
    [0.35, 0.56],
    [0.68, 0.348],
    [1, 0.029],
    [1, -0.028],
    [0.68, -0.163],
    [0.35, -0.335],
    [0.18, -0.362],
    [0.044, -0.237],
  ]
  const positions = [],
    indices = [],
    n = contour.length
  for (const [i, [front, rear, y, span, depth]] of stations.entries()) {
    contour.forEach(([u, v], j) => {
      positions.push(front + (rear - front) * u, y + depth * v, side * span)
      if (i) {
        const a = (i - 1) * n + j,
          b = (i - 1) * n + ((j + 1) % n)
        if (side === -1) indices.push(a, b, b + n, a, b + n, a + n)
        else indices.push(a, b + n, b, a, a + n, b + n)
      }
    })
  }
  const end = (stations.length - 1) * n
  for (let j = 1; j < n - 1; j++)
    if (side === 1) indices.push(end, end + j + 1, end + j)
    else indices.push(end, end + j, end + j + 1)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  mesh(
    parent,
    geo,
    new T.MeshLambertMaterial({ color: jet, side: T.DoubleSide }),
    0,
    0,
    0,
  ).userData.unique = true
}

// A short chromed slider, fork and a pair of rotating, recessed wheel hubs.
function undercarriage(parent, x, z, small, wheels) {
  const gear = group(parent, x, 0, z)
  const h = small ? 0.228 : 0.318,
    width = small ? 0.139 : 0.179
  const axle = group(gear, 0, h, 0)
  wheels.push(axle)
  const strut = group(gear)
  const socket = small ? 0.985 : 1.493
  if (small) {
    // The taxi light and steering collar sit on the stationary fork.
    rod(strut, 0x52697b, 0.02, 0.694, 0, 0.092, 0.086)
    ball(strut, 0x263748, -0.091, 0.662, 0, 0.104, 0.078, 0.088)
    ball(strut, 0xffebbd, -0.176, 0.662, 0, 0.021, 0.057, 0.066, 'lit')
  }
  rod(strut, 0x9aadb9, 0, h + 0.145, 0, 0.046, 0.29)
  between(strut, 0xe2e6e7, [0, h + 0.249, 0], [0.048, socket, 0], small ? 0.061 : 0.078)
  for (const y of [h + 0.24, h + 0.329])
    rod(strut, 0x536278, 0.004, y, 0, small ? 0.073 : 0.092, 0.036)
  between(
    strut,
    0x8d9da8,
    [0.03, h + 0.238, 0],
    [small ? 0.47 : 0.68, socket - 0.039, -z * 0.25],
    0.032,
  )
  between(strut, 0x596b7e, [0, h + 0.065, 0], [-0.137, h + 0.164, 0], 0.022)
  between(strut, 0xa5b6bc, [-0.137, h + 0.164, 0], [0, h + 0.277, 0], 0.021)
  if (!small) between(strut, 0xbfcbd0, [0, 0.72, 0], [0.265, 1.44, -z * 0.55], 0.04)
  for (const d of [-1, 1]) {
    const outer = width * 0.5 + 0.019
    between(strut, 0x9cafbc, [0, h, d * outer], [0, h + 0.175, d * 0.026], 0.034)
    between(
      strut,
      0x344858,
      [0.083, h + 0.18, d * 0.043],
      [0.113, socket - 0.026, d * 0.047],
      0.011,
    )
    const wheel = group(axle, 0, 0, d * (width * 0.5 + 0.045))
    const disc = (color, r, face, w) => {
      rod(wheel, color, 0, 0, d * face, r, w).rotation.x = pi / 2
    }
    disc(0x1c202b, h, 0, width * 0.76)
    disc(0x292f3c, h * 0.943, width * 0.374, width * 0.234)
    disc(0x141a28, h * 0.735, width * 0.484, 0.018)
    disc(0xc8d1d4, h * 0.576, width * 0.539, 0.028)
    disc(0x536375, h * 0.427, width * 0.614, 0.016)
    disc(0xd3dbda, h * 0.211, width * 0.655, 0.028)
    for (let i = 0; i < 6; i++) {
      const a = (i * pi) / 3
      rod(
        wheel,
        0xc0c9cb,
        h * 0.335 * Math.cos(a),
        h * 0.335 * Math.sin(a),
        d * (width * 0.615 + 0.008),
        h * 0.048,
        0.012,
      ).rotation.x = pi / 2
    }
    shade(strut, 0, d * 0.136, h * 1.72, 0.404, 0.93)
  }
  batch(axle)
  batch(strut)
  shade(gear, 0, 0, h * 4.8, h * 4.46, 0.72)
  return gear
}

// Loft the swept blades with a changing pitch, a cuff and two painted tip
// bands. One vertex-colour buffer per rotor includes both faces of every blade.
function rotor(parent, count, radius, trim) {
  const pos = [],
    colors = [],
    tri = []
  const sections = [
    // radius fraction, sweep, half chord, pitch, paint
    [0.124, 0, 0.053, 0.66, 0x82949f],
    [0.208, 0, 0.083, 0.56, 0x82949f],
    [0.215, 0, 0.086, 0.54, dark],
    [0.395, 0.017, 0.098, 0.38, dark],
    [0.645, 0.009, 0.087, 0.282, dark],
    [0.869, -0.026, 0.073, 0.215, 0x263642],
    [0.887, -0.032, 0.071, 0.201, 0xeef1ef],
    [0.903, -0.039, 0.07, 0.199, 0xeef1ef],
    [0.911, -0.042, 0.069, 0.188, trim],
    [0.981, -0.074, 0.057, 0.176, trim],
    [1, -0.085, 0.025, 0.161, trim],
    [1.004, -0.087, 0.001, 0.16, trim],
  ]
  for (let b = 0; b < count; b++) {
    const a = (2 * pi * b) / count + 0.16
    for (const [j, [r, sweep, w, pitch, color]] of sections.entries()) {
      const start = pos.length / 3
      const pigment = new T.Color(color)
      for (let k = 0; k < 8; k++) {
        const v = (pi * k) / 4,
          u = w * Math.cos(v),
          h = w * 0.255 * Math.sin(v)
        const y = r * radius,
          z = sweep + u * Math.cos(pitch) - h * Math.sin(pitch)
        pos.push(
          u * Math.sin(pitch) + h * Math.cos(pitch),
          y * Math.cos(a) - z * Math.sin(a),
          y * Math.sin(a) + z * Math.cos(a),
        )
        colors.push(pigment.r, pigment.g, pigment.b)
        if (j) {
          const m = start + k,
            l = start + ((k + 1) % 8)
          tri.push(m - 8, m, l, m - 8, l, l - 8)
        }
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setIndex(tri)
  geo.computeVertexNormals()
  mesh(
    parent,
    geo,
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
    0,
    0,
    0,
  ).userData.unique = true
}
function facet(g, points, col) {
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points.flat(), 3))
  let ix = []
  for (let i = 1; i < points.length - 1; i++) ix.push(0, i, i + 1)
  geo.setIndex(ix)
  geo.computeVertexNormals()
  const m = mesh(g, geo, new T.MeshLambertMaterial({ color: col, side: T.DoubleSide }), 0, 0, 0)
  m.userData.unique = true
}
export function aircraft(scene, x, z, airline) {
  const operator = partner(airline)
  const highWing = airline === 'aurora',
    pine = airline === 'pine'
  const navy = operator?.ink ?? 0x113961,
    amber = operator?.trim ?? 0xeaa544,
    bladeCount = operator?.blades ?? 5,
    bladeRadius = highWing ? 1.24 : 1.095
  const plane = group(scene, x, 0, z)
  plane.rotation.y = 0.28
  const body = group(plane, 0, 1.82, 0),
    spin = []
  const off = center - 1.82
  const rings = [
    [-7.68, 0, 0, -0.361],
    [-7.589, 0.196, 0.146, -0.339],
    [-7.285, 0.418, 0.293, -0.3],
    [-6.79, 0.651, 0.454, -0.243],
    [-6.31, 0.796, 0.62, -0.169],
    [-6.09, 0.864, 0.726, -0.107],
    [-5.49, 0.951, 1.065, 0.049],
    [-5.19, 0.984, 1.183, 0.107],
    [-4.84, 1, height, off],
    [foreX, 1, height, off],
    [aftX, 1, height, off],
    [2.51, 1, height, off],
    [3.36, 0.963, 1.121, 0.174],
    [4.32, 0.811, 0.879, 0.268],
    [5.51, 0.527, 0.531, 0.468],
    [7.24, 0.118, 0.148, 0.669],
    [7.55, 0, 0, 0.689],
  ]
  const side = (x, a) => {
    const blend = ease((x + 6.22) / 1.38) * (1 - ease((x - 2.55) / 2.5))
    return Math.sin(a) * (1 - blend) + Math.sign(Math.sin(a)) * shellZ(Math.cos(a)) * blend
  }
  const vert = [],
    idx = [],
    colors = []
  for (let i = 0; i < rings.length; i++) {
    let [xx, w, h, up] = rings[i]
    for (let j = 0; j <= 48; j++) {
      let a = (pi * j) / 24
      vert.push(xx, Math.cos(a) * h + up, side(xx, a) * w)
      const v = new T.Color(j >= 16 && j <= 32 ? 0xb9c6d2 : jet)
      colors.push(v.r, v.g, v.b)
      if (i && j && !(xx === aftX && j >= 7 && j <= 18)) {
        let a = i * 49 + j
        idx.push(a - 50, a - 49, a, a - 50, a, a - 1)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vert, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  mesh(
    body,
    geo,
    new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }),
    0,
    0,
    0,
  ).userData.unique = true
  const entry = cabinEntry(plane, navy, amber)
  const wheels = []
  const windows = group(body)
  const stripes = new Map()
  // Collect contiguous painted panels by pigment. A second active airframe
  // should not add a draw call at every individual station along its hull.
  const paint = (color, a, b, c, d) => {
    if (!stripes.has(color)) stripes.set(color, [])
    stripes.get(color).push(...a, ...b, ...c, ...a, ...c, ...d)
  }
  if (highWing) ball(body, jet, 0.54, 1.296, 0, 1.59, 0.228, 1.38)
  for (const s of [1, -1]) {
    const glass = [
      [
        [-5.39, 0.157, 0],
        [-4.99, 0.51, 0],
        [-4.87, 0.51, 0.45],
        [-5.2, 0.155, 0.455],
      ],
      [
        [-5.15, 0.153, 0.5],
        [-4.82, 0.51, 0.49],
        [-4.43, 0.55, 0.777],
        [-4.66, 0.16, 0.892],
      ],
      [
        [-4.59, 0.166, 0.89],
        [-4.36, 0.542, 0.795],
        [-4.19, 0.54, 0.853],
        [-4.19, 0.185, 0.992],
      ],
    ]
    // Follow the nose curvature so the fuselage cannot poke through a flat window.
    const point = ([oldX, y, z]) => {
      const x = oldX - 0.88
      y += 0.12
      const i = rings.findIndex((r) => r[0] >= x),
        a = rings[i - 1],
        b = rings[i]
      const at = (j) => a[j] + ((b[j] - a[j]) * (x - a[0])) / (b[0] - a[0])
      const angle = Math.atan2(z / at(1), (y - at(3)) / at(2))
      return [x, (at(2) + 0.021) * Math.cos(angle) + at(3), s * (at(1) + 0.026) * side(x, angle)]
    }
    for (const f of glass) {
      const mix = (a, b, k) => a.map((v, i) => v * (1 - k) + b[i] * k)
      const at = (u, v) => point(mix(mix(f[0], f[1], u / 5), mix(f[3], f[2], u / 5), v / 5))
      const pts = [],
        tint = [],
        tri = []
      for (let j = 0; j <= 5; j++)
        for (let k = 0; k <= 5; k++) {
          const start = pts.length / 3
          pts.push(...at(j, k))
          const col = new T.Color([0x162d43, 0x10324a, 0x15384e, 0x25546e, 0x456781, 0x233d50][j])
          tint.push(col.r, col.g, col.b)
          if (j && k) tri.push(start - 7, start - 6, start, start - 7, start, start - 1)
        }
      const panel = new T.BufferGeometry()
      panel.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
      panel.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
      panel.setIndex(tri)
      mesh(
        body,
        panel,
        new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
        0,
        0,
        0,
      ).userData.unique = true
    }
    for (let k = 0; k < 9; k++) {
      const xx = -2.44 + k * 0.599
      const glass = group(windows, xx, 0.18, s * 0.998)
      glass.scale.z = 0.206
      soft(glass, 0x899eac, 0, 0, 0.005 * s, 0.295, 0.387, 0.208, 0.104)
      soft(glass, 0x1c394f, 0, 0, 0.079 * s, 0.257, 0.348, 0.185, 0.092)
      soft(glass, 0x36566c, 0, 0.067, s * 0.11, 0.233, 0.171, 0.155, 0.069)
      // Cabin light catches the upper rim. A few shades are drawn.
      box(glass, 0xffd797, 0, 0.122, s * 0.189, 0.146, 0.021, 0.015, 'lit')
      if ((k + (pine ? 1 : 0)) % 5 === 2)
        soft(glass, 0xbacddd, 0, 0.106, s * 0.17, 0.21, 0.108, 0.064, 0.03)
    }
    // Split the two painted stripes at the entrance. Sample the same
    // transverse profile as the hull, including through the nose taper.
    const paintY = [
      -0.36, -0.395, -0.46, -0.489, -0.478, -0.453, -0.393, -0.352, -0.289, -0.254, -0.254, -0.254,
      -0.177, 0.002, 0.301, 0.646, 0.693,
    ]
    for (let i = 2; i < rings.length - 1; i++) {
      if (s === 1 && rings[i][0] === aftX) continue
      const p = (j, d) => {
        const [x, w, h, up] = rings[j],
          y = paintY[j] + d
        return [x, y, s * (w * side(x, Math.acos((y - up) / h)) + (j > 2 && j < 8 ? 0.031 : 0.013))]
      }
      for (const [dy, h, col] of [
        [0, 0.106, navy],
        [0.117, 0.036, amber],
      ]) {
        paint(col, p(i - 1, dy), p(i - 1, dy + h), p(i, dy + h), p(i, dy))
      }
    }
    const wing = group(body, 0.51, highWing ? 1.317 : -0.344, 0)
    airfoil(wing, s, [
      [-1.37, 1.55, 0, 0.55, 0.343],
      [-1.08, 1.63, 0.052, 2.65, 0.265],
      [-0.65, 1.69, 0.162, 5.8, 0.176],
      [0.465, 1.79, 0.322, 8.92, 0.116],
    ])
    between(wing, 0x9bafbd, [-1.07, 0.055, s * 2.65], [-0.648, 0.163, s * 5.8], 0.036)
    between(wing, 0x9bafbd, [-0.648, 0.163, s * 5.8], [0.465, 0.322, s * 8.92], 0.025)
    // Trailing edge flap joints and their underwing track fairings.
    for (const [span, x, y] of [
      [3.53, 1.459, 0.04],
      [5.58, 1.51, 0.121],
      [7.74, 1.63, 0.246],
    ]) {
      ball(wing, 0xc6d1da, x, y, span * s, 0.416, 0.073, 0.065)
    }
    between(wing, 0x8099aa, [1.07, 0.11, 2.65 * s], [1.216, 0.2, 5.8 * s], 0.012)
    between(wing, 0x8099aa, [1.216, 0.2, 5.8 * s], [1.526, 0.352, 8.92 * s], 0.012)
    facet(
      wing,
      [
        [0.465, 0.322, s * 8.92],
        [1.79, 0.322, s * 8.92],
        [1.84, 0.975, s * 9.05],
        [1.24, 0.975, s * 9.05],
      ],
      navy,
    )
    between(wing, amber, [1.24, 0.975, s * 9.05], [1.84, 0.975, s * 9.05], 0.029)
    ball(wing, s > 0 ? 0xff4433 : 0x4ee9b7, 0.505, 0.33, s * 8.926, 0.091, 0.056, 0.061, 'lit')
    glow(wing, 0.472, 0.33, s * 8.989, 0.551, s > 0 ? '#ff412f' : '#4beabb')
    batch(wing)
    const tailHeight = highWing ? 3.42 : pine ? 1.46 : 0.55
    airfoil(body, s, [
      [highWing ? 5.05 : 4.69, 6.51, tailHeight, highWing || pine ? 0 : 0.12, 0.158],
      [6.051, 6.915, tailHeight + 0.2, highWing ? 3.52 : 3.145, 0.081],
    ])
    if (highWing) {
      // The elevated engine installation leaves the main gear on short
      // fuselage-mounted sponsons. Both braces meet the fairing underneath.
      ball(body, jet, 0.71, -0.344, s * 1.13, 1.103, 0.233, 0.627)
      ball(body, navy, 0.65, -0.411, s * 1.41, 0.96, 0.175, 0.365)
    }
    const nac = group(body, -0.58, highWing ? 1.125 : -0.25, s * 2.65)
    ball(nac, jet, 0.16, 0, 0, 1.52, 0.49, 0.5)
    rod(nac, navy, -0.87, 0, 0, 0.49, 1, 0.48).rotation.z = pi / 2
    rod(nac, amber, -1.352, 0, 0, 0.491, 0.068).rotation.z = pi / 2
    rod(nac, dark, -1.394, 0, 0, 0.412, 0.05).rotation.z = pi / 2
    ball(nac, navy, -0.99, -0.363, 0, 0.437, 0.185, 0.28)
    ball(nac, 0x141d28, -1.341, -0.373, 0, 0.128, 0.103, 0.209)
    between(nac, 0x596676, [0.11, -0.169, 0.345 * s], [0.624, -0.194, 0.46 * s], 0.098)
    between(nac, 0x202635, [0.552, -0.194, 0.446 * s], [0.638, -0.198, 0.462 * s], 0.077)
    const prop = group(nac, -1.5, 0, 0)
    rotor(prop, bladeCount, bladeRadius, amber)
    rod(prop, 0xc1d2db, 0, 0, 0, 0.199, 0.113).rotation.z = pi / 2
    ball(prop, 0x899eae, -0.036, 0, 0, 0.354, 0.19, 0.19)
    spin.push(prop)
    undercarriage(plane, 0.42, s * 1.41, false, wheels)
  }
  batch(windows)
  for (const [color, positions] of stripes) {
    const panel = new T.BufferGeometry()
    panel.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    panel.computeVertexNormals()
    mesh(
      body,
      panel,
      new T.MeshLambertMaterial({ color, side: T.DoubleSide }),
      0,
      0,
      0,
    ).userData.unique = true
  }
  const vertical = [
    [3.45, 0.79, 0.0],
    [5.37, 3.51, 0],
    [6.32, 3.51, 0],
    [6.04, 0.62, 0],
  ]
  facet(body, vertical, navy)
  // Both sides are visible as the aircraft turns out of its stand.
  for (const face of [-1, 1]) {
    const emblem = (color, points, depth = 0.01) =>
      facet(
        body,
        points.map(([x, y]) => [x, y, depth * face]),
        color,
      )
    if (highWing) {
      emblem(amber, [
        [4.25, 1.88],
        [5.36, 2.49],
        [5.14, 2.02],
        [4.02, 1.57],
      ])
      emblem(0x6ce8e0, [
        [5.14, 2.02],
        [5.36, 2.49],
        [6.19, 2.14],
        [6.16, 1.91],
      ])
      emblem(jet, [
        [5.63, 3.16],
        [5.71, 2.89],
        [5.63, 2.59],
        [5.55, 2.89],
      ])
      emblem(
        jet,
        [
          [5.33, 2.89],
          [5.63, 2.97],
          [5.95, 2.89],
          [5.63, 2.81],
        ],
        0.012,
      )
    } else if (pine) {
      for (let i = 0; i < 3; i++) {
        const top = 3.11 - i * 0.36,
          w = 0.37 + i * 0.135
        emblem(
          amber,
          [
            [5.39, top],
            [5.39 + w, top - 0.61],
            [5.39 - w, top - 0.61],
          ],
          0.01 + i * 0.003,
        )
      }
    } else {
      emblem(amber, [
        [4.35, 1.96],
        [5.84, 2.92],
        [5.07, 1.88],
        [4.99, 1.47],
      ])
    }
    emblem(amber, [
      [5.25, 3.31],
      [5.37, 3.51],
      [6.32, 3.51],
      [6.296, 3.31],
    ])
  }
  label(
    body,
    highWing ? 0.987 : -1.67,
    0.69,
    0.998,
    2.21,
    0.343,
    words(operator?.brand ?? 'SKYWARD', 0.88, '#' + navy.toString(16).padStart(6, '0'), null),
    512,
  ).rotation.x = -0.149
  const nose = undercarriage(plane, noseGearX, 0, true, wheels)
  shade(plane, 1, 0, 18, 6, 0.54)
  shade(plane, 1, 0, 9, 15, 0.22)
  const light = ball(body, 0xff5757, 0, highWing ? 1.55 : 1.376, 0, 0.06, 0.06, 0.06, 'lit')
  const halo = glow(body, 0, light.position.y, 0.072, 0.84, '#ff3722')
  // Keep the lamp mounted on the steering fork. A soft pool of light
  // sweeps with its steering angle as the aircraft turns off the stand.
  const spot = glow(nose, -1.867, 0.043, 0, 1.758, '#ffe5ad')
  spot.rotation.x = -pi / 2
  spot.scale.x = 4.643
  const taxiLamp = glow(nose, -0.195, 0.662, 0.069, 0.649, '#fff4dc')
  const propDisks = spin.map((p) => {
    const mesh = new T.Mesh(
      new T.CircleGeometry(bladeRadius, 40),
      new T.MeshBasicMaterial({
        map: canvas(192, 192, (c) => {
          const a = c.createRadialGradient(96, 96, 0, 96, 96, 96)
          a.addColorStop(0, '#18243500')
          a.addColorStop(0.26, '#131c27a6')
          a.addColorStop(0.89, '#121c3154')
          const tip = '#' + amber.toString(16).padStart(6, '0')
          a.addColorStop(0.915, tip + '94')
          a.addColorStop(0.965, tip + '75')
          a.addColorStop(1, '#151d2a00')
          c.fillStyle = a
          c.fillRect(0, 0, 192, 192)
          c.translate(96, 96)
          for (let i = 0; i < bladeCount; i++) {
            c.rotate((pi * 2) / bladeCount)
            c.beginPath()
            c.moveTo(0, 0)
            c.arc(0, 0, 95, 0, 0.32)
            c.fillStyle = '#1527393b'
            c.fill()
          }
        }),
        transparent: true,
        opacity: 0,
        side: T.DoubleSide,
        depthWrite: false,
      }),
    )
    mesh.userData.unique = true
    mesh.rotation.y = pi / 2
    mesh.position.copy(p.position)
    p.parent.add(mesh)
    return mesh
  })
  const baseZ = () => (plane.scale.x === 1 ? z : -18.7)
  return {
    plane,
    update(t, sec, open, path) {
      entry(open)
      light.visible = halo.visible = sec > 3 && sec % 1.03 < 0.18
      spot.visible = taxiLamp.visible = sec > 6.2
      const rpm = ease((sec - 4.3) / 1.89)
      for (let i = 0; i < spin.length; i++) {
        spin[i].rotation.x = sec * rpm * 13.6
        spin[i].children[0].visible = rpm < 0.64
        propDisks[i].rotation.z = sec * 3.5
        propDisks[i].material.opacity = rpm * 0.87
      }
      const q = Math.max(0, sec - 6.2),
        distance = 0.49 * q * q
      const at = path ?? taxiPath({ x, z: baseZ() }, distance)
      const moved = Math.hypot(at.x - plane.position.x, at.z - plane.position.z)
      if (moved > 0.00001) {
        const change = at.yaw - plane.rotation.y
        nose.rotation.y =
          moved > 3 ? 0 : T.MathUtils.clamp(Math.atan((5.34 * change) / moved), -0.695, 0.695)
      }
      if (sec <= 6.2) nose.rotation.y = 0
      plane.rotation.y = at.yaw
      plane.position.x = at.x
      plane.position.z = at.z
      for (const axle of wheels) axle.rotation.z = distance / (axle.position.y * plane.scale.x)
    },
  }
}

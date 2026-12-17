// A compact, shared airframe and a small pool of the project's existing rigs
// keep the secondary stands inexpensive. The camera never advances a flight.
import * as T from 'three'
import { actor } from './actors.js'
import { gateX } from './layout.js'
import { box, rod, ball, group, mesh, label, shade, words, between, pi } from './shapes.js'
import { selectedStand } from './network.js'
import { ease } from './apron.js'

const navy = 0x112f46,
  steel = 0x8795a5,
  white = 0xfffcf2,
  amber = 0xffbd3d,
  red = 0xbd4439
const liveries = { regional: 0x0c716f, commuter: 0x123e73, cargo: 0xb6402c, executive: 0x40316c }
const lettering = {
  regional: 'SKYWARD',
  commuter: 'SKYWARD',
  cargo: 'SKY FREIGHT',
  executive: 'ALPINE   •   EXECUTIVE',
}
const clamp = (n) => Math.min(1, Math.max(0, n))

// Merge each fixed assembly into one draw call. Leave the truck, door,
// passengers, and aircraft as separate assemblies so they move independently.
function solid(make) {
  const tmp = new T.Group()
  make(tmp)
  tmp.updateMatrixWorld(true)
  const pos = [],
    norm = [],
    rgb = [],
    ix = []
  const v = new T.Vector3()
  const normal = new T.Matrix3()
  tmp.traverse((o) => {
    if (!o.isMesh) return
    const g = o.geometry,
      a = g.attributes.position,
      n = g.attributes.normal
    const base = pos.length / 3
    const c = o.material.color
    normal.getNormalMatrix(o.matrixWorld)
    for (let i = 0; i < a.count; i++) {
      v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld)
      pos.push(v.x, v.y, v.z)
      v.fromBufferAttribute(n, i).applyNormalMatrix(normal)
      norm.push(v.x, v.y, v.z)
      rgb.push(c.r, c.g, c.b)
    }
    if (g.index) for (const i of g.index.array) ix.push(base + i)
    else for (let i = 0; i < a.count; i++) ix.push(base + i)
  })
  const g = new T.BufferGeometry()
  for (const [key, values] of [
    ['position', pos],
    ['normal', norm],
    ['color', rgb],
  ])
    g.setAttribute(key, new T.Float32BufferAttribute(values, 3))
  g.setIndex(ix)
  const result = new T.Mesh(
    g,
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
  )
  result.userData.unique = true
  return result
}

function foil(g, c, points, height, thick, standing = false) {
  const s = new T.Shape(points.map(([x, z]) => new T.Vector2(x, standing ? z : -z)))
  const geo = new T.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false })
  const part = mesh(g, geo, c, 0, standing ? 0 : height, standing ? -thick / 2 : 0)
  if (!standing) part.rotation.x = -pi / 2
}
function wheels(g, x, y, z, r) {
  rod(g, 0x212b37, x, y, z, r, 0.17).rotation.x = pi / 2
  rod(g, steel, x, y, z, r * 0.57, 0.18).rotation.x = pi / 2
}
function buildPlane(g, kind) {
  const color = liveries[kind],
    jet = kind === 'executive',
    freight = kind === 'cargo'
  // Body of revolution around the X axis. The nose, cabin and tapered tail
  // stay in one continuous skin even under the close boarding camera.
  const sections = [
    [-7.12, 0.01],
    [-6.95, 0.29],
    [-6.6, 0.51],
    [-6.08, 0.66],
    [-5.26, 0.93],
    [-4.54, 1.03],
    [3.56, 1.03],
    [4.76, 0.88],
    [6.1, 0.53],
    [7.16, 0.24],
    [7.34, 0.01],
  ]
  const geo = new T.LatheGeometry(
    sections.map(([x, r]) => new T.Vector2(r, x)),
    28,
  )
  geo.rotateZ(-pi / 2)
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    p.setY(i, p.getY(i) + (x > 3.5 ? (x - 3.5) * 0.19 : x < -5 ? (x + 5) * 0.084 : 0))
  }
  geo.computeVertexNormals()
  mesh(g, geo, white, 0, 1.94, 0)
  for (const d of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const glass = box(
        g,
        navy,
        -5.93 + i * 0.345,
        2.31,
        d * (0.46 + i * 0.158),
        0.345,
        0.406,
        0.18,
      )
      glass.rotation.y = -d * 0.41
      glass.rotation.x = -d * 0.65
    }
    for (const [x, y] of [
      [-4.97, 2.36],
      [-4.43, 2.41],
    ])
      ball(g, navy, x, y, d * (x === -4.97 ? 0.825 : 0.924), 0.201, 0.195, 0.064)
    const wingtip = jet ? 5.55 : 6.86
    foil(
      g,
      0xd5dde0,
      [
        [-1.19, d * 0.71],
        [1.78, d * wingtip],
        [2.52, d * wingtip],
        [1.33, d * 0.71],
      ],
      1.39,
      0.155,
    )
    foil(
      g,
      color,
      [
        [1.63, d * (wingtip - 0.31)],
        [1.78, d * wingtip],
        [2.53, d * wingtip],
        [2.48, d * (wingtip - 0.31)],
      ],
      1.414,
      0.168,
    )
    ball(g, d === 1 ? red : 0x24c296, 1.93, 1.55, d * wingtip, 0.12, 0.076, 0.076)
    foil(
      g,
      0xb4c3cf,
      [
        [4.62, d * 0.35],
        [6.21, d * 2.81],
        [6.84, d * 2.81],
        [6.18, d * 0.35],
      ],
      2.5,
      0.113,
    )
    for (const [x, y, w, h] of [
      [-0.02, 1.46, 8.34, 0.17],
      [-0.01, 1.62, 8.25, 0.052],
    ])
      box(g, h > 0.1 ? color : amber, x, y, d * (h > 0.1 ? 0.957 : 0.997), w, h, 0.113)
    if (!freight) {
      for (let i = 0; i < (jet ? 6 : 11); i++) {
        const x = -2.61 + i * (jet ? 1.03 : 0.571)
        ball(g, steel, x, 2.05, d * 1.024, jet ? 0.242 : 0.145, 0.209, 0.045)
        ball(g, navy, x, 2.05, d * 1.048, jet ? 0.218 : 0.121, 0.183, 0.046)
      }
    }
    const x = jet ? 3.94 : -0.34,
      z = (jet ? 1.51 : 2.65) * d,
      y = jet ? 2.49 : 1.06
    box(g, steel, x + 0.26, jet ? 2.36 : 1.39, jet ? d * 1.07 : z, 0.85, 0.26, jet ? 1 : 0.22)
    for (const [ink, dx, r, len] of [
      [color, 0, 0.53, 1.58],
      [steel, -0.75, 0.53, 0.11],
      [navy, -0.81, 0.455, 0.07],
      [steel, 0.84, 0.414, 0.25],
      [0x24384e, 0.99, 0.333, 0.09],
      [steel, -0.867, 0.106, 0.075],
    ]) {
      rod(g, ink, x + dx, y, z, r, len).rotation.z = pi / 2
    }
    for (let spoke = 0; spoke < 8; spoke++) {
      const theta = (spoke * pi) / 4
      box(
        g,
        0x536573,
        x - 0.851,
        y + 0.245 * Math.cos(theta),
        z + 0.245 * Math.sin(theta),
        0.02,
        0.31,
        0.032,
      ).rotation.x = theta
    }
    for (const side of [-1, 1]) wheels(g, 1.44, 0.331, d * 0.94 + side * 0.102, 0.33)
    rod(g, steel, 1.44, 0.816, d * 0.94, 0.082, 1)
    wheels(g, -4.56, 0.252, d * 0.099, 0.252)
  }
  rod(g, steel, -4.56, 0.75, 0, 0.087, 1.02)
  between(g, steel, [-4.56, 0.48, 0], [-3.96, 1, 0], 0.045)
  foil(
    g,
    color,
    [
      [4.2, 2.64],
      [5.96, 4.84],
      [6.61, 4.84],
      [6.46, 2.59],
    ],
    0,
    0.168,
    true,
  )
  foil(
    g,
    amber,
    [
      [5.14, 3.65],
      [5.45, 4.02],
      [6.52, 4.57],
      [6.5, 4.27],
    ],
    0,
    0.18,
    true,
  )
  const width = freight ? 1.97 : 0.98
  box(g, color, -3.63, 1.97, 1.005, width + 0.078, 1.846, 0.07)
  box(g, white, -3.63, 1.97, 1.055, width, 1.784, 0.071)
  if (!freight) ball(g, navy, -3.63, 2.29, 1.103, 0.141, 0.17, 0.03)
  box(g, steel, -3.45, 1.85, 1.106, 0.195, 0.044, 0.021)
}
function boardingRamp(g, cargo) {
  if (cargo) {
    const belt = group(g, 0, 0.885, 2.73)
    belt.rotation.x = 0.248
    box(belt, navy, 0, 0, 0, 1.57, 0.091, 3.85)
    for (let i = -9; i <= 9; i++)
      rod(belt, steel, 0, 0.057, i * 0.196, 0.041, 1.46).rotation.z = pi / 2
    for (const d of [-1, 1]) {
      box(belt, amber, d * 0.782, 0.034, 0, 0.08, 0.15, 3.89)
      for (const z of [1.39, 3.76]) wheels(g, d * 0.708, 0.198, z, 0.193)
      between(g, steel, [d * 0.668, 0.21, 1.35], [d * 0.668, 0.54, 3.79], 0.062)
      between(g, steel, [d * 0.668, 1.19, 1.35], [d * 0.668, 0.217, 3.79], 0.055)
    }
    return
  }
  for (let i = 0; i < 7; i++) {
    const h = 1.073 - i * 0.153
    box(g, white, 0, h - 0.077, 1.69 + i * 0.38, 1.16, 0.154, 0.4)
    box(g, amber, 0, h, 1.847 + i * 0.38, 1.16, 0.018, 0.083)
  }
  box(g, white, 0, 1.005, 1.26, 1.16, 0.125, 0.556)
  for (const d of [-1, 1]) {
    for (const i of [0, 3, 6])
      rod(g, steel, d * 0.52, 1.46 - i * 0.153, 1.67 + i * 0.38, 0.038, 0.82)
    between(g, navy, [d * 0.52, 1.89, 1.59], [d * 0.52, 0.94, 4.01], 0.055)
    between(g, steel, [d * 0.52, 1, 1.59], [d * 0.52, 0.063, 4.01], 0.055)
  }
}
function shuttle(g, cargo) {
  const c = cargo ? amber : navy
  box(g, c, 0, 0.57, 0, 3.2, 0.695, 1.36)
  box(g, 0xe4ebe8, 0.85, 1.239, 0, 1.28, 1.353, 1.31)
  box(g, 0x284e61, 0.84, 1.537, 0, 1.332, 0.557, 1.34)
  box(g, white, 0.84, 1.89, 0, 1.37, 0.14, 1.37)
  box(g, amber, 0.84, 1.151, 0, 1.37, 0.111, 1.39)
  if (!cargo) {
    box(g, white, -0.782, 1.29, 0, 1.85, 1.421, 1.321)
    box(g, 0x294757, -0.805, 1.569, 0, 1.788, 0.671, 1.356)
  }
  for (const d of [-1, 1]) {
    box(g, 0xffefd7, 1.593, 0.627, d * 0.46, 0.053, 0.18, 0.23)
    for (const x of [-1, 1]) wheels(g, x, 0.302, d * 0.626, 0.298)
  }
}
function crate(g) {
  box(g, 0xca9355, 0, 0.318, 0, 1.23, 0.636, 0.82)
  for (const d of [-1, 1]) box(g, navy, d * 0.412, 0.32, 0, 0.05, 0.652, 0.836)
  box(g, white, 0, 0.302, 0.419, 0.356, 0.227, 0.021)
}
function pose(age) {
  if (age < 20) {
    const u = (20 - age) / 20
    return {
      x: 8 * Math.sin(u * 1.55),
      z: -26 * u * u,
      yaw: Math.atan2(52 * u, Math.max(0.1, 12.4 * Math.cos(u * 1.55))),
    }
  }
  if (age > 150) {
    const u = ease((age - 150) / 11)
    const v = clamp((age - 161) / 13)
    // Back into the taxi lane, straighten and taxi nose first.
    const theta = 2 * pi * u
    return {
      x: 6 * u - 31 * v * v,
      z: -14 * (u - Math.sin(theta) / (2 * pi)),
      yaw: Math.atan2(14 * (1 - Math.cos(theta)), 6),
    }
  }
  return { x: 0, z: 0, yaw: 0 }
}
function bayPosition(s, r) {
  if (r.kind === 'cargo') return [-76, -48]
  if (r.kind === 'executive') return [77, -48]
  const x = gateX(s, r.slot)
  // Keep large B1's eastern wing clear when the long jet is parked.
  return [x + 2.61, s.f.international && x === 24 ? -15.1 : -16.6]
}
export function standCamera(s, cam, narrow) {
  const r = selectedStand(s)
  if (!r) return false
  const [originX, originZ] = bayPosition(s, r)
  const at = pose(r.age)
  const follow = ease(r.age / 7) * (1 - ease((r.age - 164) / 10))
  const parked = ease((r.age - 16) / 9) * (1 - ease((r.age - 144) / 12))
  const x = originX + at.x * follow,
    z = originZ + at.z * follow
  const maxZ = r.kind === 'cargo' || r.kind === 'executive' ? Infinity : -7.75
  cam.position.set(
    x - 10.8 + (narrow ? 3 : 2.08) * parked,
    6.46 - (narrow ? 3.36 : 2.72) * parked,
    Math.min(maxZ, z + 9.35 - 0.23 * parked),
  )
  cam.lookAt(x + (narrow ? -3.12 : -0.85) * parked, 1.68, z + 1.386 * parked)
  return true
}

export function networkView(root, s, zh) {
  const library = new Map()
  function object(g, key, make, x = 0, y = 0, z = 0) {
    if (!library.has(key)) library.set(key, solid(make))
    const m = library.get(key).clone()
    g.add(m)
    m.position.set(x, y, z)
    return m
  }
  const bays = s.network.stands.map((r) => {
    const cargo = r.kind === 'cargo'
    const [x, z] = bayPosition(s, r)
    const g = group(root, x, 0, z)
    const hull = group(g)
    const size = r.kind === 'commuter' ? 1.089 : r.kind === 'executive' ? 0.91 : 1
    const body = group(hull)
    body.scale.x = size
    object(body, r.kind, (a) => buildPlane(a, r.kind))
    shade(body, 0, 0, 18, 6)
    shade(body, 1.18, 0, 5, 14, 0.31)
    label(
      body,
      0.56,
      cargo ? 2.17 : 2.472,
      1.05,
      cargo ? 5.28 : 4.08,
      cargo ? 0.667 : 0.424,
      words(lettering[r.kind], 0.807, '#' + liveries[r.kind].toString(16).padStart(6, '0'), null),
      320,
    )
    const door = group(body, -3.63, 1.944, 1.12)
    box(door, 0x1b2933, 0, 0.03, 0, cargo ? 1.917 : 0.979, 1.73, 0.032)
    box(door, 0xffdc87, 0, 0.798, 0.03, cargo ? 1.674 : 0.744, 0.052, 0.021, 'lit')
    const ramp = object(g, 'ramp' + cargo, (a) => boardingRamp(a, cargo))
    const bus = object(g, 'bus' + cargo, (a) => shuttle(a, cargo))
    const parcel = cargo ? object(g, 'parcel', crate) : null
    object(g, 'pad', (a) => {
      box(a, 0x757e87, 0, -0.017, 0, 20, 0.039, 16)
      for (const d of [-1, 1]) {
        box(a, amber, d * 9.31, 0.006, 0, 0.084, 0.018, 15)
        box(a, white, 0, 0.007, d * 7.45, 18.69, 0.016, 0.11)
        box(a, amber, 0, 0.011, d * 7.22, 18.69, 0.016, 0.085)
        for (const i of [-1, 1]) {
          rod(a, 0xe66b36, d * 8.42, 0.306, i * 6.59, 0.087, 0.526, 0.208)
          box(a, navy, d * 8.42, 0.048, i * 6.59, 0.45, 0.072, 0.45)
        }
      }
      box(a, amber, -4.56, 0.017, 0, 1.21, 0.022, 0.11)
      box(a, amber, -4.56, 0.017, 0, 0.105, 0.022, 2.14)
    })
    const info = group(g, 6.67, 0, 5.3)
    box(info, navy, 0, 0.664, 0, 2.68, 1.02, 0.14)
    for (const d of [-1, 1]) rod(info, steel, d * 0.99, 0.106, 0, 0.051, 0.22)
    label(info, 0, 0.666, 0.075, 2.46, 0.876, words(r.gate, 0.81, '#ffdf7a', '#102a44'), 128)
    return { r, x, z, g, hull, ramp, bus, door, parcel, cargo, dx: -3.63 * size }
  })
  // At most one close-up crew is skinned. The same passengers remain in
  // their saved phases while that stand is not in view.
  let guide, loader
  const riders = []
  function people(b, place) {
    guide ??= actor(root, 3, 'guide')
    loader ??= actor(root, 6, 'loader')
    const { r, cargo, x, z, dx } = b
    const age = r.age
    const active = age >= 19 && age < 150
    place(
      guide,
      x + dx + 1.96,
      z + 5.59,
      age < 55 ? -2.79 : -1.727,
      age % 6 < 1.6 ? 'Wave' : 'Idle',
      active,
    )
    const f = clamp((age - 46) / 5) - clamp((age - 136) / 6)
    place(
      loader,
      x + dx - 2.61 + f * 1.38,
      z + 4.248,
      1.55,
      f > 0 && f < 1 ? 'Walk' : cargo ? 'Wave' : 'Idle',
      active,
    )
    if (cargo) return
    const inbound = age < 60
    const guests = inbound ? r.incoming : r.manifest
    for (let i = 0; i < guests.length; i++) {
      const phase = (age - guests[i].start) / 8
      if (phase < 0 || phase >= 1) continue
      const id = i % 8
      const a = (riders[id] ??= actor(root, [2, 3, 1, 4, 5, 0, 6, 9][id]))
      const k = inbound ? 1 - phase : phase
      const cross = clamp(k / 0.405)
      const stairs = clamp((k - 0.405) / 0.4)
      const ramp = clamp((k - 0.805) / 0.195)
      const ox = dx - 2.52 * (1 - cross)
      const oz = 5.18 - cross * 1.056 - stairs * 2.637 - ramp * 0.43
      place(a, x + ox, z + oz, (inbound ? pi : 0) + (cross < 1 ? 1.966 : pi), 'Walk')
      if (a.root.visible) {
        a.stepPose(stairs > 0 && stairs < 1 ? stairs * 7 : null, {
          checkedAtGate: true,
          state: 'passing',
        })
        a.root.position.y = stairs * 1.074
      }
    }
  }
  return {
    camera(cam, narrow) {
      return standCamera(s, cam, narrow)
    },
    draw(t, place, cam) {
      let nearest,
        dist = Infinity
      const selected = selectedStand(s)
      for (const b of bays) {
        const { r, g, hull, door, ramp, bus, parcel, dx } = b
        const age = r.age
        const d = Math.hypot(cam.position.x - b.x, cam.position.z - b.z)
        g.visible = d < 83 || selected === r
        if (!g.visible) continue
        if (r === selected || (!selected && d < dist && d < 20)) {
          nearest = b
          dist = d
        }
        const p = pose(age)
        hull.visible = r.stage !== 'away'
        hull.position.set(p.x, 0, p.z)
        hull.rotation.y = p.yaw
        const ready = ease((age - 20) / 3) * (1 - ease((age - 141) / 5))
        door.scale.y = Math.max(0.001, ready)
        door.visible = ready > 0.001
        ramp.visible = age > 16 && age < 150
        ramp.position.set(dx, 0, (1 - ready) * 2.37)
        bus.visible = age > 14 && age < 150
        bus.position.set(dx - 4.026 - (1 - ready) * 7, 0, 5.14)
        if (parcel) {
          const item = (age < 55 ? r.incoming : r.manifest).find(
            (q) => age >= q.start && age < q.start + 4,
          )
          parcel.visible = !!item
          if (item) {
            const k = (age - item.start) / 4
            const u = age < 55 ? 1 - k : k
            parcel.position.set(dx, 0.546 + 0.801 * u, 4.345 - 3.277 * u)
            parcel.rotation.x = 0.248
          }
        }
      }
      if (guide) guide.root.visible = loader.root.visible = false
      for (const a of riders) if (a) a.root.visible = false
      if (nearest) people(nearest, place)
    },
  }
}

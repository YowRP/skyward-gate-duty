// Original Pacifica airliner. Envelope, twin wheel track and swept wing with
// sharklets refer to Airbus A319 AC 2-2-0, figs 3–4 and 2-3-0 (May 2023).
// https://www.airbus.com/sites/default/files/2023-05/Airbus-techdata-AC-A319_0523.pdf
import * as T from 'three'
import {
  group,
  box,
  soft,
  rod,
  mesh,
  glow,
  ball,
  label,
  pi,
  shade,
  between,
  canvas,
  batch,
  words,
} from './shapes.js'
import {
  jetDoor,
  jetNoseGear,
  jetPath,
  jetPoint,
  jetStand,
  jetService,
  bridge,
} from './jetRoute.js'
import { ease, taxiTime } from './apron.js'
import { handlingCamera, isReturnShot } from './bagMotion.js'

const blue = 0x072e53,
  aqua = 0x00b5af,
  gold = 0xffa331,
  white = 0xfff8ee,
  rim = 0xb0c1ce,
  shadow = 0x1d2736,
  dark = 0x101c29

// The same paint coordinates wrap around both sides of the actual skin.
// Lettering, cockpit glazing and the curved entrance all follow the loft.
function paint(c, w, h, reverse, service) {
  const cargo = service === 'cargo',
    vip = service === 'vip'
  c.scale(w / 33.84, h / 6.2)
  const poly = (fill, ...ps) => {
    c.beginPath()
    for (const [x, y] of ps) c.lineTo(x, y)
    c.closePath()
    c.fillStyle = fill
    c.fill()
  }
  const pill = (x, y, w, h, r, fill) => {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fillStyle = fill
    c.fill()
  }
  c.fillStyle = '#fffcf5'
  c.fillRect(0, 0, 34, 6.2)
  for (const [y, color] of [
    [-0.24, cargo ? '#ee582b' : vip ? '#c7923e' : '#ffa331'],
    [-0.16, '#fffcf5'],
    [-0.08, cargo ? '#ff8d32' : vip ? '#b58b53' : '#00b5af'],
    [0.19, '#072e53'],
  ]) {
    c.fillStyle = color
    c.beginPath()
    c.moveTo(0, 4.21 + y)
    c.bezierCurveTo(9.1, 3.39 + y, 20.6, 5.17 + y, 29.3, 1.14 + y)
    c.lineTo(34, -1)
    c.lineTo(34, 6.2)
    c.lineTo(0, 6.2)
    c.fill()
  }
  // Forward windshields and two side panes with the characteristic angled seam.
  for (const ps of [
    [
      [1.52, -0.12],
      [2.21, -0.12],
      [2.54, 1.41],
      [1.99, 1.67],
      [1.69, 1.1],
    ],
    [
      [2.61, 1.43],
      [3.44, 1.68],
      [3.32, 2.32],
      [2.06, 1.74],
    ],
    [
      [3.55, 1.71],
      [3.83, 1.81],
      [4.01, 2.45],
      [3.41, 2.33],
    ],
  ]) {
    poly('#152f46', ...ps)
    c.lineJoin = 'round'
    c.strokeStyle = '#49667b'
    c.lineWidth = 0.035
    c.stroke()
  }
  poly('#456981', [2.14, 1.73], [2.64, 1.47], [3.36, 1.7], [2.83, 1.76], [2.32, 1.84])
  poly('#385b73', [1.67, 0.04], [2.12, 0.04], [2.33, 1.08], [1.86, 0.92])
  c.fillStyle = '#072e53'
  c.textBaseline = 'middle'
  function text(msg, x, y, w, font) {
    c.save()
    c.font = font + ' DM, sans-serif'
    if (reverse) {
      c.translate(x * 2 + Math.min(c.measureText(msg).width, w), 0)
      c.scale(-1, 1)
    }
    c.fillText(msg, x, y, w)
    c.restore()
  }
  if (cargo) {
    pill(6.273, 0.91, 3.977, 2.75, 0.17, '#536374')
    pill(6.343, 0.98, 3.837, 2.61, 0.15, '#fff9ef')
    for (const y of [1.47, 2.04, 2.61]) pill(6.86, y, 2.838, 0.163, 0.066, '#ef6935')
    c.fillStyle = '#072e53'
    text('PACIFICA', 11.26, 1.97, 8.04, 'italic 900 1.52px')
    c.fillStyle = '#d94721'
    text('CARGO', 19.58, 1.97, 5.36, 'italic 900 1.52px')
    c.fillStyle = '#072e53'
  } else if (vip) {
    text('PACIFICA   •   EXECUTIVE', 7.24, 1.52, 15.49, '700 1.01px')
  } else text('PACIFICA', 6.99, 1.54, 7.89, 'italic 900 1.36px')
  text('A319', 2.95, 3.023, 0.72, '800 .24px')
  if (!cargo) text(vip ? 'PX–VIP' : 'PX–120', 24, 1.83, 1.33, 'bold .26px')
  for (let i = 0; !cargo && i < 37; i++) {
    if (vip && (i % 4 === 0 || i < 2 || i > 33)) continue
    const x = 6.25 + i * 0.539
    if (Math.abs(x - 16.46) < 0.38) continue
    const y = 2.44
    pill(x - 0.168, y - 0.273, 0.336, 0.546, 0.166, '#99a5ae')
    pill(x - 0.137, y - 0.241, 0.274, 0.482, 0.135, '#1b344d')
    pill(x - 0.097, y - 0.19, 0.194, 0.327, 0.086, i % 4 === 0 ? '#5b7a8a' : '#375471')
    pill(x - 0.085, y - 0.133, 0.17, 0.111, 0.05, '#7898a8')
  }
  for (const [x, top, bottom, width] of [
    [5.12, 1.32, 3.59, 1.05],
    [16.46, 1.89, 3.34, 0.72],
    [26.56, 1.31, 3.56, 1],
  ]) {
    if (cargo && x === 16.46) continue
    pill(x - width / 2 - 0.038, top - 0.039, width + 0.076, bottom - top + 0.079, 0.17, '#526471')
    pill(x - width / 2, top, width, bottom - top, 0.15, '#fffaf3')
    pill(x - 0.14, 2.23, 0.28, 0.42, 0.12, '#183652')
    pill(x - 0.1, 2.26, 0.2, 0.19, 0.05, '#628998')
    pill(x + 0.12, 2.83, 0.211, 0.05, 0.02, '#617888')
    pill(x - 0.106, top + 0.092, 0.212, 0.05, 0.011, '#d45b47')
    if (x === 5.12 && !reverse) {
      c.save()
      c.beginPath()
      c.roundRect(x - width / 2, top, width, bottom - top, 0.15)
      c.clip()
      c.clearRect(x - 0.56, top, 1.12, bottom - top)
      c.restore()
    }
  }
}
// Small custom meshes are owned by this aircraft and disposed on scene changes.
function surface(g, vertices, indices, color, uv) {
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  if (uv) geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const m = new T.MeshLambertMaterial({
    color: typeof color === 'number' ? color : white,
    side: T.DoubleSide,
    ...(typeof color === 'object' ? color : {}),
  })
  const o = mesh(g, geo, m, 0, 0, 0)
  o.userData.unique = true
  return o
}
function fuselage(g) {
  // longitudinal station, center height, depth radius, height radius
  const profile = [
    [0, 3.39, 0.015, 0.015],
    [0.08, 3.39, 0.288, 0.235],
    [0.26, 3.41, 0.532, 0.44],
    [0.59, 3.44, 0.821, 0.688],
    [1.09, 3.48, 1.089, 0.918],
    [1.55, 3.53, 1.282, 1.094],
    [2.01, 3.68, 1.434, 1.312],
    [2.61, 3.83, 1.635, 1.613],
    [3.42, 3.92, 1.817, 1.847],
    [4.14, 3.96, 1.929, 1.953],
    [5.09, 3.97, 1.975, 1.978],
    [25.4, 3.97, 1.975, 1.978],
    [26.7, 4, 1.92, 1.94],
    [27.8, 4.12, 1.77, 1.82],
    [29, 4.31, 1.514, 1.578],
    [30.5, 4.56, 1.11, 1.19],
    [32, 4.82, 0.688, 0.747],
    [33.3, 4.97, 0.391, 0.438],
    [33.84, 5.019, 0.281, 0.286],
  ]
  function print(c, w, h, service) {
    c.save()
    paint(c, w, h / 2, false, service)
    c.restore()
    c.save()
    c.translate(0, h / 2)
    paint(c, w, h / 2, true, service)
    c.restore()
  }
  const map = canvas(3072, 1080, print)
  // The runway tower alternates independent flights. Repaint only on a
  // traffic change, sharing one airframe and texture across these views.
  let livery = 'passengers'
  g.userData.trafficLivery = (service) => {
    if (service === livery) return
    livery = service
    print(map.image.getContext('2d'), map.image.width, map.image.height, service)
    map.needsUpdate = true
  }
  const v = [],
    uv = [],
    ix = []
  for (const side of [1, -1]) {
    for (const [j, [x, y, r, h]] of profile.entries()) {
      for (let i = 0; i <= 32; i++) {
        const a = (i * pi) / 32,
          n = v.length / 3
        v.push(x - 16.92, y + h * Math.cos(a), side * r * Math.sin(a))
        uv.push(x / 33.84, (side === 1 ? 1 : 0.5) - 0.001 - (i / 32) * 0.498)
        if (i && j) {
          const quad = [n - 34, n - 33, n, n, n - 1, n - 34]
          ix.push(...(side === 1 ? quad : quad.reverse()))
        }
      }
    }
  }
  surface(g, v, ix, { map, alphaTest: 0.45, color: 0xffffff }, uv)
  // Cabinet, warm trim, threshold and interior across the door opening.
  box(g, blue, jetDoor, 4.47, -0.91, 1.85, 2.12, 0.1)
  for (const d of [-1, 1]) {
    box(g, 0x526879, jetDoor + d * 0.632, 4.42, 0.41, 0.097, 2.13, 1.73)
    box(g, rim, jetDoor, 3.412, d * 0.7, 1.06, 0.09, 2.37)
  }
  box(g, 0xffdd92, jetDoor, 5.37, 0, 1.16, 0.071, 1.87, 'lit')
  // A thin curved panel instead of a flat board at the cabin edge.
  const door = group(g)
  const a = [],
    b = []
  {
    for (let i = 0; i < 19; i++) {
      const u = 0.635 + (1.219 * i) / 18,
        n = a.length / 3
      for (const d of [-1, 1])
        a.push(jetDoor + d * 0.541, 3.97 + 1.956 * Math.cos(u), 1.948 * Math.sin(u))
      if (i) b.push(n - 2, n - 1, n, n, n - 1, n + 1)
    }
    soft(door, blue, jetDoor, 4.612, 1.858, 0.276, 0.404, 0.052, 0.023).rotation.x = -0.33
    box(door, rim, jetDoor + 0.183, 4.113, 1.949, 0.23, 0.044, 0.026)
  }
  surface(door, a, b, white)
  rod(g, shadow, 16.921, 5.02, 0, 0.273, 0.027).rotation.z = pi / 2
  return door
}
function fin(g) {
  const p = new T.Shape()
  p.moveTo(8.55, 5.46)
  p.lineTo(10.21, 6.37)
  p.lineTo(14.09, 11.66)
  p.quadraticCurveTo(14.24, 11.79, 14.34, 11.79)
  p.lineTo(15.59, 11.79)
  p.lineTo(15.49, 5.01)
  p.closePath()
  const o = mesh(
    g,
    new T.ExtrudeGeometry(p, { depth: 0.22, bevelEnabled: false }),
    new T.MeshLambertMaterial({ color: blue }),
    0,
    0,
    -0.111,
  )
  o.userData.unique = true
  for (const side of [1, -1]) {
    const crest = label(
      g,
      12.27,
      8.35,
      0.118 * side,
      6.705,
      6.65,
      (c, w, h) => {
        if (side === -1) {
          c.translate(w, 0)
          c.scale(-1, 1)
        }
        c.scale(w / 670, h / 665)
        c.fillStyle = '#00b5af'
        c.beginPath()
        c.moveTo(4, 616)
        c.bezierCurveTo(324, 541, 523, 389, 633, 126)
        c.lineTo(649, 656)
        c.lineTo(249, 594)
        c.fill()
        c.fillStyle = '#ffb64c'
        c.beginPath()
        c.arc(482, 265, 85, 0, 2 * pi)
        c.fill()
        // Two windswept white feathers above the ocean.
        for (const step of [0, 61]) {
          c.fillStyle = step ? '#78ece1' : '#fffaf1'
          c.beginPath()
          c.moveTo(270, 403 + step)
          c.bezierCurveTo(344, 309 + step, 501, 260 + step, 588, 138 + step)
          c.bezierCurveTo(545, 263 + step, 420, 320 + step, 270, 403 + step)
          c.fill()
        }
      },
      384,
    )
    if (side === -1) crest.rotation.y = pi
  }
}
// Develop the wing as connected airfoil sections from root to blended tip.
function wing(g, side, tail) {
  const stations = tail
    ? [
        [0.36, 10.15, 14.41, 4.83, 0.26],
        [6.22, 14.17, 15.91, 5.52, 0.08],
      ]
    : [
        [1.04, -5.1, 3.82, 2.84, 0.56],
        [5.71, -2.519, 3.12, 3.15, 0.327],
        [11.61, 0.667, 4.021, 3.84, 0.199],
        [16.89, 3.524, 5.124, 4.55, 0.095],
        [17.28, 3.77, 5.23, 4.72, 0.076],
        [17.51, 4.061, 5.35, 5.08, 0.055],
        [17.9, 5.1, 5.79, 6.73, 0.035],
      ]
  const v = [],
    ix = [],
    tip = []
  for (const [i, [span, f, r, h, t]] of stations.entries()) {
    for (const [j, [u, rise]] of [
      [0, 0],
      [0.079, 0.73],
      [0.31, 1],
      [0.74, 0.36],
      [1, 0],
      [0.67, -0.31],
      [0.23, -0.62],
      [0.033, -0.46],
      [0, 0],
    ].entries()) {
      const n = v.length / 3
      v.push(f + u * (r - f), h + t * rise, side * span)
      if (i && j) (i > 3 ? tip : ix).push(n - 10, n - 9, n, n, n - 1, n - 10)
    }
    if (i) {
      const [a, b, c, d, e] = stations[i - 1]
      between(
        g,
        i === 6 ? gold : rim,
        [b, d, a * side],
        [f, h, span * side],
        tail ? 0.046 : i < 4 ? 0.069 : 0.039,
      )
      between(
        g,
        0x738b98,
        [b + 0.74 * (c - b), d + 0.38 * e, a * side],
        [f + 0.74 * (r - f), h + 0.38 * t, span * side],
        0.013,
      )
    }
  }
  surface(g, v, ix, 0xd8e1e4)
  if (tail) return
  surface(g, v, tip, aqua)
  for (let i = 0; i < 4; i++) {
    const s = 3.84 + i * 3.14,
      x = 3.42 + Math.max(0, s - 6) * 0.181
    ball(g, 0xbfcada, x, 2.39 + s * 0.117, s * side, 0.944, 0.158, 0.136)
  }
  ball(g, side > 0 ? 0xfa3d38 : 0x4de997, 3.68, 4.73, 17.28 * side, 0.093, 0.073, 0.121, 'lit')
  const strobe = glow(g, 3.6, 4.8, 17.3 * side, 0.98, '#e3faff')
  return strobe
}
function engine(g, d) {
  const e = group(g, -3.46, 1.692, d * 5.79)
  const cyl = (x, r, r2, w, c) => (rod(e, c, x, 0, 0, r, w, r2).rotation.z = -pi / 2)
  // Layered bypass core, silver intake lip, dark inner duct and individual fan blades.
  cyl(2.05, 0.73, 0.49, 1.57, 0x71838f)
  cyl(3.03, 0.43, 0.14, 0.81, shadow)
  cyl(1.14, 0.968, 0.855, 0.65, shadow)
  cyl(0.55, 1.192, 1.04, 1.71, blue)
  cyl(-0.428, 1.203, 1.19, 0.303, aqua)
  cyl(-0.713, 1.168, 1.206, 0.283, blue)
  cyl(-0.898, 1.13, 1.17, 0.117, rim)
  cyl(-0.963, 1.049, 1.138, 0.093, 0xe1e8ea)
  cyl(-1.005, 1.014, 1.037, 0.023, shadow)
  cyl(-1.022, 0.92, 1.011, 0.039, dark)
  const fan = group(e, -1.046, 0, 0)
  for (let i = 0; i < 24; i++) {
    const blade = group(fan)
    blade.rotation.x = (i * pi) / 12
    box(blade, 0x394d5d, 0, 0.597, 0.037, 0.025, 0.673, 0.078).rotation.x = 0.177
    box(blade, 0x6b8795, -0.013, 0.558, 0.071, 0.015, 0.621, 0.021).rotation.x = 0.177
  }
  batch(fan)
  cyl(-1.178, 0.089, 0.26, 0.257, shadow)
  ball(fan, white, -0.263, 0.037, 0.021, 0.019, 0.029, 0.043, 'lit')
  soft(e, 0xd4dee0, 1.31, 1.26, 0, 3.76, 0.58, 0.4, 0.159).rotation.z = 0.166
  shade(e, 0, 0, 7.8, 4.3, 0.6, -1.669)
  return fan
}
function gear(g, x, z, front, side = Math.sign(z)) {
  const a = group(g, x, 0, z),
    r = front ? 0.367 : 0.55
  for (const d of [-1, 1]) {
    const y = r,
      q = d * r * 0.56
    const w = rod(a, dark, 0, y, q, r, r * 0.67)
    w.rotation.x = pi / 2
    rod(a, shadow, 0, y, q, r * 0.93, r * 0.69).rotation.x = pi / 2
    rod(a, rim, 0, y, q, r * 0.559, r * 0.712).rotation.x = pi / 2
    rod(a, 0x61727d, 0, y, q, r * 0.402, r * 0.751).rotation.x = pi / 2
    rod(a, white, 0, y, q, r * 0.166, r * 0.797).rotation.x = pi / 2
    shade(a, 0, q, 3 * r, 2.16 * r, 0.81)
  }
  rod(a, 0x80919b, 0, (r + 2.57) * 0.5, 0, 0.094, 2.57 - r)
  rod(a, rim, 0, 1.89, 0, 0.14, 1.29)
  between(a, rim, [0, 0.91, 0], [front ? 0.69 : -0.63, 2.132, front ? 0 : -side * 0.87], 0.087)
  between(a, shadow, [0, 1.13, 0], [0.23, 0.842, 0], 0.034)
  between(a, shadow, [0.23, 0.842, 0], [0, 0.61, 0], 0.04)
  if (front) {
    box(a, white, 0.12, 1.747, 0, 0.956, 0.463, 0.316)
    label(a, 0.117, 1.733, 0.169, 0.759, 0.42, words('PX', 0.755, '#0d3654', null), 128)
  } else {
    box(a, rim, 0.01, 1.952, side * 0.255, 0.897, 1.387, 0.059)
  }
  return a
}
export function pacifica(root, flying = false) {
  const plane = group(root),
    fixed = group(plane)
  const door = fuselage(plane)
  fin(fixed)
  const fans = [],
    lights = [],
    mains = []
  // Independent pivots let the main wheels fold toward the belly in flight.
  function gearMount(x, z, front) {
    const mount = group(plane, x, 2.57, z)
    gear(mount, 0, 0, front, Math.sign(z)).position.y = -2.57
    batch(mount)
    return mount
  }
  for (const side of [1, -1]) {
    lights.push(wing(fixed, side, false))
    wing(fixed, side, true)
    fans.push(engine(plane, side))
    if (flying) mains.push(gearMount(1.14, 3.795 * side, false))
    else gear(fixed, 1.14, 3.795 * side, false)
    shade(fixed, 0.37, side * 6.1, 11.1, 13.4, 0.5)
  }
  const front = flying ? gearMount(jetNoseGear, 0, true) : gear(plane, jetNoseGear, 0, true)
  shade(fixed, 0, 0, 47, 9.3, 0.64)
  ball(fixed, 0xff3c37, -2.63, 5.983, 0, 0.107, 0.088, 0.092, 'lit')
  ball(fixed, 0xfff3dd, 3.17, 5.934, 0, 1, 0.19, 0.418)
  const beacon = glow(plane, -2.63, 6.037, 0, 1.74, '#ff412f')
  const taxi = glow(front, -0.3, flying ? -1.245 : 1.325, 0.16, 2.51, '#fff2cd')
  taxi.visible = beacon.visible = false
  for (const lamp of lights) lamp.visible = false
  batch(fixed)
  function update(t, time, amount = 0, pose = jetPath(time)) {
    plane.position.set(pose.x, 0, pose.z)
    plane.rotation.y = pose.yaw
    front.rotation.y = pose.steering || 0
    door.position.z = -amount * 1.17
    door.position.x = amount * 1.16
    door.visible = amount < 0.96
    lights[0].visible = lights[1].visible = time > 9 && t % 1.46 < 0.16
    taxi.visible = time > 9.87
    beacon.visible = time > 1.42 && t % 1.18 < 0.22
    for (const fan of fans) fan.rotation.x = t * 0.41 + Math.max(0, time - 4.3) ** 2 * 1.58
  }
  // The cinematic projects shadows onto the runway separately.
  if (flying)
    plane.traverse((node) => {
      if (node.isMesh && node.material.color.getHex() === 0x392637 && node.material.transparent)
        node.visible = false
    })
  function retractGear(turn) {
    if (!flying) return
    for (const mount of mains) {
      mount.rotation.x = Math.sign(mount.position.z) * turn * 1.455
      mount.position.z = Math.sign(mount.position.z) * (3.795 - 1.66 * turn)
      mount.position.y = 2.57 + turn * 0.48
      mount.visible = turn < 0.975
    }
    front.rotation.z = (turn * pi) / 2
    front.position.y = 2.57 + 0.32 * turn
    front.visible = turn < 0.986
  }
  return { plane, update, retractGear }
}

// A glazed moving walkway and a level turntable at the door. The portal
// remains open all the way across the terminal sill for both queues.
function jetway(root, zh) {
  const b = bridge,
    span = b.start - b.landing,
    length = Math.hypot(b.y, span)
  const sky = group(root, b.x, 0, b.start),
    cab = group(root, b.x, b.y, b.landing)
  const tunnel = group(sky)
  tunnel.rotation.x = Math.atan2(b.y, span)
  const rails = group(sky)
  box(tunnel, shadow, 0, -0.167, -length / 2, 2.24, 0.331, length)
  box(tunnel, 0x5f7687, 0, -0.033, -length / 2, 1.93, 0.055, length)
  box(tunnel, gold, 0, 0.008, -length / 2, 0.026, 0.01, length)
  // Skylights over the bridge reveal the queue from the wide apron camera.
  // Set the end back at the top edge so the roof stops at the window.
  const roof = length - 0.64
  for (const d of [-1, 1])
    box(tunnel, white, d * 0.946, 2.38, -length + roof / 2, 0.436, 0.202, roof)
  const windowTop = mesh(
    tunnel,
    new T.PlaneGeometry(1.53, roof),
    new T.MeshBasicMaterial({
      color: 0x70cfe1,
      opacity: 0.21,
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
    }),
    0,
    2.363,
    -length + roof / 2,
  )
  windowTop.rotation.x = -pi / 2
  windowTop.userData.unique = true
  for (let i = 0; i <= 8; i++)
    box(tunnel, white, 0, 2.367, -length + (roof * i) / 8, 1.593, 0.186, 0.14)
  for (let j = 0; j < 3; j++)
    box(tunnel, rim, (j - 1) * 0.604, 2.441, -length + roof / 2, 0.035, 0.051, roof)
  for (const d of [-1, 1]) {
    box(tunnel, blue, d * 1.135, -0.184, -length / 2, 0.112, 0.443, length)
    box(tunnel, aqua, d * 1.195, -0.102, -length / 2, 0.024, 0.068, length, 'lit')
    box(tunnel, blue, d * 1.119, 2.293, -length + roof / 2, 0.111, 0.226, roof)
    box(tunnel, 0xffe494, d * 0.889, 2.256, -length + roof / 2, 0.054, 0.021, roof, 'lit')
    box(tunnel, rim, d * 0.962, 0.926, -length / 2, 0.076, 0.069, length)
    const glass = mesh(
      tunnel,
      new T.PlaneGeometry(length, 2.235),
      new T.MeshBasicMaterial({
        color: 0x80dfe2,
        opacity: 0.108,
        transparent: true,
        side: T.DoubleSide,
        depthWrite: false,
      }),
      1.084 * d,
      1.11,
      -length / 2,
    )
    glass.rotation.y = pi / 2
    glass.userData.unique = true
    for (let i = 0; i <= 8; i++) {
      const ratio = i / 8
      box(rails, blue, 1.067 * d, b.y * ratio + 1.15, -span * ratio, 0.092, 2.521, 0.078)
      if (i % 4 === 0)
        box(rails, white, 1.136 * d, b.y * ratio + 1.142, -span * ratio, 0.089, 2.943, 0.18)
    }
    const txt = label(
      rails,
      d * 1.209,
      1.33,
      -span * 0.46,
      2.93,
      0.359,
      words(zh ? 'B1    国际出发' : 'B1    PACIFICA', 0.73, '#fff9df', '#072e53'),
      384,
    )
    txt.rotation.set(0, (d * pi) / 2, d * Math.atan2(b.y, span), 'YXZ')
    for (let i = 1; i < 6; i++) {
      const x = 0.87 * d,
        y = ((b.y - 0.02) * i) / 6,
        z = (-span * i) / 6
      if (i === 1) continue
      rod(rails, 0x6a8592, x, y * 0.465, z, 0.097, y * 0.93)
      rod(rails, rim, x, y * 0.29, z, 0.15, y * 0.58)
      box(rails, blue, x, 0.153, z, 0.343, 0.311, 0.42)
      shade(rails, x, z, 1.34, 1.14)
    }
  }
  // Flexible collar, rotating cabin and wheeled hydraulic support.
  const body = group(cab)
  box(body, blue, 0, -0.129, -0.59, 2.336, 0.262, 1.89)
  box(body, 0x506372, 0, -0.025, -0.72, 1.94, 0.046, 1.68)
  box(body, white, 0, 2.315, -0.5, 2.354, 0.26, 1.9)
  const collar = group(body, 0.036, 0, -0.926)
  collar.rotation.y = jetStand.yaw
  for (let i = 0; i < 8; i++) {
    const z = -0.11 * i
    for (const side of [-1, 1])
      box(collar, i % 2 ? shadow : 0x4a5a6b, side * 0.836, 1.094, z, 0.118, 2.2, 0.126)
    box(collar, i % 2 ? shadow : 0x4a5a6b, 0, 2.196, z, 1.76, 0.143, 0.124)
  }
  for (const d of [-1, 1]) {
    box(body, white, d * 1.106, 1.079, -0.462, 0.184, 2.305, 1.504)
    box(body, blue, d * 1.197, 1.37, -0.462, 0.034, 1.64, 1.086)
    box(body, 0x4e7889, d * 1.219, 1.685, -0.462, 0.035, 0.927, 0.96)
    box(body, aqua, d * 1.224, 0.576, -0.462, 0.031, 0.123, 1.143)
  }
  for (const d of [-1, 1]) {
    label(
      body,
      d * 1.253,
      1.033,
      -0.46,
      0.777,
      0.47,
      words('B1', 0.78, '#ffe293', null),
      144,
    ).rotation.y = (d * pi) / 2
  }
  const truck = group(cab)
  for (const d of [-1, 1]) {
    rod(truck, white, d * 0.694, -2.303, 0, 0.161, 1.382)
    rod(truck, rim, d * 0.694, -1.063, 0, 0.095, 1.857)
    for (const k of [-1, 1]) {
      rod(truck, dark, d * 0.69, -3.17, 0.36 * k, 0.29, 0.27).rotation.z = pi / 2
      rod(truck, rim, d * 0.69, -3.17, 0.36 * k, 0.134, 0.285).rotation.z = pi / 2
    }
  }
  box(truck, blue, 0, -2.963, 0, 1.88, 0.371, 1.09)
  shade(truck, 0, 0, 4.3, 3.4, 0.65, -3.45)
  shade(root, b.x, (b.start + b.end) * 0.5, 3.62, length * 1.23, 0.486)
  batch(tunnel)
  batch(rails)
  batch(body)
  batch(truck)
  return (time) => {
    const k = ease((time - 1.35) / 2.27)
    sky.scale.z = 1 - 0.43 * k
    sky.scale.y = 1 - 0.14 * k
    cab.position.z = b.landing + 0.43 * span * k
    body.position.y = -b.y * 0.14 * k
  }
}
function tractor(root) {
  const truck = group(root),
    body = group(truck, -3.23, 0, 0)
  soft(body, white, 0, 0.612, 0, 3.63, 0.761, 2.127, 0.175)
  box(body, gold, 0, 0.669, 0, 3.648, 0.249, 2.149)
  box(body, blue, 0, 0.372, 0, 3.598, 0.168, 2.184)
  soft(body, blue, -0.719, 1.26, 0, 1.478, 0.876, 1.822, 0.148)
  box(body, 0x537682, -0.719, 1.351, 0, 1.504, 0.561, 1.833)
  soft(body, white, -0.719, 1.722, 0, 1.621, 0.136, 1.981, 0.058)
  for (const d of [-1, 1]) {
    for (const k of [-1, 1]) {
      box(body, white, -0.719 + 0.74 * d, 1.356, k * 0.924, 0.083, 0.709, 0.078)
      rod(body, dark, d * 1.182, 0.411, k * 1.008, 0.414, 0.364).rotation.x = pi / 2
      rod(body, rim, d * 1.182, 0.411, k * 1.187, 0.242, 0.041).rotation.x = pi / 2
      rod(body, blue, d * 1.182, 0.411, k * 1.21, 0.125, 0.042).rotation.x = pi / 2
      box(body, 0xfff6dc, d * 1.819, 0.709, k * 0.764, 0.067, 0.119, 0.278, 'lit')
    }
    label(
      body,
      0.616,
      1.038,
      1.085 * d,
      0.749,
      0.235,
      words('B1', 0.811, '#ffd668', '#072e53'),
      128,
    ).rotation.y = d < 0 ? pi : 0
  }
  box(truck, rim, -0.833, 0.355, 0, 1.701, 0.119, 0.125)
  rod(body, gold, 0.568, 1.109, 0.59, 0.108, 0.308, 0.081, 'lit')
  shade(body, 0, 0, 6.49, 3.87, 0.73)
  batch(body)
  const flash = glow(truck, -2.681, 1.272, 0.56, 1.06, '#ffb14b')
  return (t, frame, sec) => {
    truck.visible = sec > 0 && sec < 12.75
    if (!truck.visible) return
    const gap = 1 - ease(sec / 3.42),
      release = ease((sec - 9.18) / 2.57)
    const [x, z] = jetPoint(frame, jetNoseGear - gap * 9.73 - 1.99 * release, 8.88 * release)
    truck.position.set(x, 0, z)
    truck.rotation.y = frame.yaw + (release * pi) / 2
    flash.visible = t % 1 < 0.471
  }
}

export function jetStation(root, s, zh) {
  const craft = pacifica(root),
    retract = jetway(root, zh),
    tow = tractor(root)
  const fixed = group(root)
  for (const d of [-1, 1]) {
    const [x, z] = jetPoint(jetStand, jetNoseGear, 1.33 * d)
    box(fixed, gold, x, 0.009, z, 0.147, 0.009, 1.106).rotation.y = jetStand.yaw
  }
  let last
  for (let i = 0; i <= 100; i++) {
    const point = jetPoint(jetPath(i * 0.16), jetNoseGear, 0)
    if (last && Math.hypot(point[0] - last[0], point[1] - last[1]) > 0.009)
      between(
        fixed,
        i < 58 ? 0xf9cd62 : gold,
        [last[0], -0.01, last[1]],
        [point[0], -0.01, point[1]],
        0.052,
      )
    last = point
  }
  batch(fixed)
  return {
    plane: craft.plane,
    update(t, sec) {
      const pose = jetPath(sec)
      craft.update(
        t,
        sec,
        s.openAt == null ? 0 : ease((s.elapsed - s.openAt) / 1.32) * (1 - ease(sec / 1.33)),
        pose,
      )
      retract(s.result ? 16 : sec)
      tow(t, pose, sec)
    },
  }
}
export function jetCamera(cam, s, narrow) {
  const sec = taxiTime(s),
    pose = jetPath(sec)
  if (
    !sec &&
    ((s.ramp && s.camera === 'bags') || (isReturnShot(s) && s.departureView === 'film'))
  ) {
    handlingCamera(cam, s)
  } else {
    const depart = ease((sec - 0.817) / 5.378),
      follow = ease((sec - 7.85) / 5.84)
    const close = s.camera === 'stairs' && s.stage !== 'closed'
    const pan = (close ? 0 : 1) * (1 - ease(sec / 6.66))
    const x = pose.x - jetStand.x,
      z = pose.z - jetStand.z
    cam.position.set(
      narrow ? -5.77 - 22 * depart + x * 0.21 : -5.57 + 5.5 * pan - 7.1 * depart + x * 0.651,
      narrow ? 4.88 + 1.64 * pan + depart * 20.36 : 3.84 + 7.37 * pan + 7.63 * depart,
      narrow ? -7.64 + 4.21 * depart + z * 0.313 : -10.75 + 6.12 * pan - 2.81 * depart + z * 0.554,
    )
    const aim = ease((sec - 3.5) / 6.1)
    cam.lookAt(
      narrow
        ? 0.74 + aim * 10.84 + x * follow - 2.28 * ease((sec - 10) / 3)
        : bridge.x + pan * 8.86 + aim * 5.91 + x * follow,
      3.33 + depart * 1.55,
      bridge.end + 1.73 - pan * 4.62 - 4.44 * depart + z * follow,
    )
  }
}

import * as T from 'three'
import { box, group, between, canvas, batch, mesh, pi, soft, rod } from './shapes.js'
import { ease, doorX, deck } from './apron.js'
import { center, height, halfWidth, threshold, doorOutline } from './profile.js'

export function cabinEntry(plane, ink = 0x113961, trim = 0xeaa544) {
  const cabin = group(plane, doorX, 0, 0)
  const hinge = group(cabin, 0, deck, threshold)
  const top = 2 * center - deck
  const w = halfWidth,
    h = top - deck
  const rim = group(cabin)
  // Build a dark, rounded reveal that meets the actual hull on both sides.
  // The side trim extends into the cabin so the back of the skin is never visible.
  const section = (i) => center + height * Math.cos(((6 + i) * pi) / 24)
  const strip = (parent, rows, color, uv = false) => {
    const v = [],
      idx = [],
      tex = []
    for (let i = 0; i < rows.length; i++) {
      for (const [u, p] of rows[i].entries()) {
        v.push(...p)
        tex.push(u, p[1] / h)
      }
      const j = i * 2
      if (i) idx.push(j - 2, j, j + 1, j - 2, j + 1, j - 1)
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(v, 3))
    if (uv) geo.setAttribute('uv', new T.Float32BufferAttribute(tex, 2))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    const mat = new T.MeshLambertMaterial({ ...(uv ? { map: color } : { color }), side: T.DoubleSide })
    mesh(parent, geo, mat, 0, 0, 0).userData.unique = true
  }
  const rows = Array.from({ length: 13 }, (_, i) => section(i))
  const paint = canvas(512, 933, (c) => {
    c.fillStyle = '#f4f7f9'
    c.fillRect(0, 0, 512, 933)
    c.fillStyle = '#bfcedb'
    c.fillRect(0, 774, 512, 159)
    c.fillStyle = '#' + ink.toString(16).padStart(6, '0')
    c.fillRect(0, 619, 512, 55)
    c.fillStyle = '#' + trim.toString(16).padStart(6, '0')
    c.fillRect(0, 592, 512, 20)
    c.lineWidth = 7
    c.strokeStyle = '#78858d'
    c.beginPath()
    c.roundRect(11, 14, 490, 905, 60)
    c.stroke()
    const oval = (x, y, width, height, rad, fill) => {
      c.fillStyle = fill
      c.beginPath()
      c.roundRect(x, y, width, height, rad)
      c.fill()
    }
    oval(194, 178, 124, 162, 56, '#9aaebc')
    oval(200, 185, 112, 148, 49, '#193750')
    oval(204, 190, 104, 66, [44, 44, 8, 8], '#3a607c')
    oval(338, 450, 111, 26, 10, '#738899')
    oval(348, 454, 93, 13, 6, '#dfe8eb')
    oval(333, 426, 62, 7, 2, '#d02e32')
    // Pressed latch recess and the painted arc above the handle.
    c.strokeStyle = '#c84a3a'
    c.lineWidth = 4
    c.beginPath()
    c.arc(442, 459, 56, Math.PI * 1.17, Math.PI * 1.54)
    c.stroke()
    for (const y of [117, 366, 547, 815]) {
      for (const x of [28, 484]) oval(x - 4, y, 8, 8, 4, '#88979f')
    }
    for (const x of [82, 352]) {
      oval(x, 898, 78, 22, 6, '#899ca8')
      oval(x + 4, 900, 69, 8, 4, '#d0d7dd')
    }
  })
  strip(
    hinge,
    rows.map((y) => [-1, 1].map((d) => [w * d, y - deck, doorOutline(y) - threshold + 0.001])),
    paint,
    true,
  )
  const reveal = group(rim)
  for (const d of [-1, 1]) {
    const x = d * w
    strip(
      reveal,
      rows.map((y) => [
        [x, y, doorOutline(y) - 0.008],
        [x, y, -0.824],
      ]),
      0x344457,
    )
    for (let i = 1; i < rows.length; i++) {
      const pt = (y) => [x, y, doorOutline(y)]
      if (i === 1) between(reveal, 0x27343b, pt(top - 0.122), pt(rows[i]), 0.012)
      if (i > 1) between(reveal, 0x27343b, pt(rows[i - 1]), pt(rows[i]), 0.012)
    }
    const handX = d * 0.424
    between(reveal, 0xd5bd93, [handX, 1.36, 0.61], [handX, 2, 0.61], 0.017)
    for (const y of [1.36, 2]) between(reveal, 0x9aa4a8, [x, y, 0.61], [handX, y, 0.61], 0.022)
    for (const y of [deck + 0.205, center, top - 0.248]) {
      const z = doorOutline(y) - 0.087
      soft(reveal, 0x8b9eab, x - d * 0.006, y, z, 0.024, 0.102, 0.083, 0.01)
      box(reveal, 0x21384c, x - d * 0.019, y, z, 0.008, 0.049, 0.041)
    }
    box(reveal, 0xffdf8b, x - d * 0.021, deck + 0.086, 0.403, 0.019, 0.025, 0.812, 'lit')
  }
  // Radius the upper corners in the skin, with a continuous soft gasket.
  for (const d of [-1, 1]) {
    let prev
    const patch = []
    for (let n = 0; n <= 10; n++) {
      const a = (n * pi) / 20,
        r = 0.122
      const y = top - r + r * Math.sin(a),
        x = d * (w - r + r * Math.cos(a))
      const q = [x, y, doorOutline(y) + 0.004]
      patch.push([q, [d * w, y, q[2]]])
      if (prev) between(reveal, 0x172738, prev, q, 0.014)
      prev = q
    }
    strip(reveal, patch, 0xf4f7f9)
  }
  between(reveal, 0x172738, [-w + 0.122, top, threshold], [w - 0.122, top, threshold], 0.014)
  box(reveal, 0x162739, 0, top - 0.055, 0, w * 2, 0.104, 1.759)
  soft(reveal, 0xffe9ac, 0, top - 0.106, 0.754, 0.588, 0.016, 0.049, 0.006, 'lit')
  box(reveal, 0x233041, 0, deck + 0.012, 0.074, w * 2, 0.032, 1.702)
  box(reveal, 0xe2b05f, 0, deck + 0.02, threshold - 0.017, w * 2, 0.023, 0.048)
  for (const d of [-1, 1]) box(reveal, 0xb4bcc7, d * 0.377, deck + 0.035, 0.321, 0.014, 0.011, 1.059)
  // Opposite side window, chair back and armrests in the entry vestibule.
  box(reveal, 0x988675, 0, center, -0.818, 1.02, 1.7, 0.069)
  soft(reveal, 0x433e3a, 0.239, 2.21, -0.75, 0.37, 0.463, 0.119, 0.058)
  soft(reveal, 0xb3ddf2, 0.239, 2.21, -0.685, 0.281, 0.361, 0.076, 0.038, 'lit')
  soft(reveal, 0x674938, 0.155, 1.572, -0.548, 0.546, 0.792, 0.187, 0.086)
  soft(reveal, 0x966947, 0.155, 1.865, -0.467, 0.434, 0.221, 0.114, 0.053)
  soft(reveal, 0xf5e7d5, 0.155, 1.916, -0.409, 0.323, 0.124, 0.02, 0.009)
  soft(reveal, 0x6c5040, 0.155, 1.367, -0.362, 0.55, 0.149, 0.487, 0.064)
  for (const d of [-1, 1])
    soft(reveal, 0x2b3038, 0.155 + d * 0.283, 1.583, -0.32, 0.071, 0.082, 0.425, 0.035)
  batch(rim)
  return (amount) => {
    hinge.rotation.x = amount * 1.93
  }
}

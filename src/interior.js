import { networkView } from './networkView.js'
import { jetStation } from './jet.js'
import { movingWalks } from './walks.js'
import { internationalHall, summitHall } from './internationalHall.js'
import { openingPlane } from './openingCast.js'
import { total } from './state.js'
import { retail } from './retail.js'
import { staffRoom, finishGate, checkedBags } from './campus.js'
import { neighborStand, eastTaxi } from './neighborStand.js'
import { otherX } from './coordination.js'
import { readers } from './scanner.js'
import { gateX, archZ, hallZ, sideAisle } from './layout.js'
import { noseGearX, openFraction } from './profile.js'
import { airfield } from './airfield.js'
import { projects, gateCanopy } from './renovations.js'
import * as T from 'three'
import { passengersBridge, gateDoors } from './stand.js'
import { taxiTime, taxiPath, ease, stand as standSize } from './apron.js'
import {
  box,
  soft,
  group,
  mesh,
  ball,
  rod,
  pi,
  between,
  glow,
  shade,
  batch,
  label,
  canvas,
  words,
  random,
} from './shapes.js'
import { aircraft } from './aircraft.js'
import { nowTime, gates, ports, boarded, finalCall } from './state.js'
const ink = 0x0c2846,
  metal = 0x334758,
  brass = 0xdf9d3a,
  cream = 0xf3e5d4,
  light = 0xffdf9e,
  oak = 0xb77142,
  pine = 0x0c7254
let floor, ceiling, apron
function surface(g, material, x, z, w, d, y = 0) {
  const m = mesh(g, new T.PlaneGeometry(w, d), material, x, y, z)
  m.rotation.x = -pi / 2
  return m
}
function ground() {
  const map = canvas(2048, 1536, (c, w, h) => {
    const rnd = random()
    c.fillStyle = '#a47961'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 20; i++)
      for (let j = 0; j < 15; j++) {
        const a = 0.91 + rnd() * 0.092
        c.fillStyle = 'rgb(' + [227 * a, 207 * a, 181 * a] + ')'
        c.fillRect((i * w) / 20 + 0.8, (j * h) / 15 + 0.8, w / 20 - 1.6, h / 15 - 1.6)
      }
    const arr = c.getImageData(0, 0, w, h)
    for (let p = 0; p < arr.data.length; p += 4) {
      let v = (rnd() - 0.53) * 16
      for (let k = 0; k < 3; k++) arr.data[p + k] += v
    }
    c.putImageData(arr, 0, 0)
    let g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#fff4d5dd')
    g.addColorStop(0.54, '#c4d4ca33')
    g.addColorStop(1, '#79433370')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    c.save()
    c.transform(1, 0, 0.36, 1, 0, 0)
    c.filter = 'blur(5px)'
    for (let j = -6; j <= 9; j++) {
      c.fillStyle = '#855e4c38'
      c.fillRect((w * j) / 8 - 8, 0, 17, h * 0.68)
    }
    for (let j of [0.05, 0.3, 0.67]) {
      c.fillStyle = '#543c2924'
      c.fillRect(-w, h * j, w * 3, 10)
    }
    c.restore()
    for (let i = 0; i < 31; i++) {
      const x = rnd() * w,
        y = rnd() * h
      c.save()
      c.translate(x, y)
      c.scale(1, 5)
      const glow = c.createRadialGradient(0, 0, 2, 0, 0, 49)
      glow.addColorStop(0, '#fff4db87')
      glow.addColorStop(1, '#fff4db00')
      c.fillStyle = glow
      c.fillRect(-50, -50, 100, 100)
      c.restore()
    }
  })
  return new T.MeshStandardMaterial({ map, roughness: 0.38 })
}
function ceilingWood() {
  const map = canvas(2048, 512, (c, w, h) => {
    const r = random(15)
    c.fillStyle = '#643b2c'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < w; i += 16) {
      let a = 0.73 + r() * 0.27
      c.fillStyle = 'rgb(' + [235 * a, 168 * a, 105 * a] + ')'
      c.fillRect(i, 0, 14, h)
      for (let k = 0; k < 25; k++) {
        c.fillStyle = '#8f644926'
        c.fillRect(i + r() * 13, r() * h, 1, r() * 230)
      }
    }
  })
  return new T.MeshBasicMaterial({ map, side: T.DoubleSide })
}
function plank(g, x, y, z, w, h, mode = 0) {
  const o = group(g, x, y, z)
  o.rotation.y = mode
  box(o, 0x754833, 0, 0, 0, w, h, 0.1)
  for (let i = 0; i < w; i += 0.112)
    box(o, i % 1 < 0.5 ? 0xba7241 : 0xc48858, -w / 2 + i + 0.04, 0, 0.08, 0.09, h, 0.052)
  return o
}
// The inactive A1 board becomes a backlit alpine print beside the through aisle.
function alpinePrint(c, w, h) {
  c.scale(w / 960, h / 420)
  const sky = c.createLinearGradient(0, 0, 0, 270)
  sky.addColorStop(0, '#2a6892')
  sky.addColorStop(0.46, '#efa08b')
  sky.addColorStop(1, '#ffdf9e')
  c.fillStyle = sky
  c.fillRect(0, 0, 960, 420)
  c.fillStyle = '#fff2ad'
  c.beginPath()
  c.arc(335, 154, 86, 0, 2 * pi)
  c.fill()
  function ridge(fill, ...points) {
    c.fillStyle = fill
    c.beginPath()
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
    c.fill()
  }
  const r = random(619)
  for (let i = -1; i < 8; i++) {
    const x = i * 145,
      y = 78 + r() * 121,
      left = x - 215,
      right = x + 195
    ridge('#346189', left, 354, x, y, right, 354)
    ridge('#193c61', x, y, x + 38, y + 125, x + 12, 254, x + 143, 354, right, 354)
    ridge(
      '#ffead3',
      x,
      y,
      x + 60,
      y + (354 - y) * 0.31,
      x + 18,
      y + 39,
      x + 8,
      y + 64,
      x - 16,
      y + 43,
      x - 42,
      y + 77,
      x - 27,
      y + 48,
      x - 67,
      y + (354 - y) * 0.316,
    )
  }
  ridge('#267578', 0, 195, 260, 300, 496, 330, 810, 268, 960, 192, 960, 420, 0, 420)
  ridge('#75bcbb', 0, 337, 960, 337, 960, 420, 0, 420)
  ridge('#ffd493', 202, 342, 480, 341, 269, 356, 431, 361, 201, 392, 343, 366, 186, 362, 386, 347)
  for (let x = 0; x < 980; x += 13) {
    const d = Math.abs(400 - x) / 550
    const y = 442 - d * 116,
      size = (28 + r() * 115) * d
    ridge('#103e48', x - 24, 420, x - 24, y, x + 24, y, x + 24, 420)
    for (let k = 0; k < 3; k++) {
      const t = y - size * (1 - k * 0.28)
      ridge('#103e48', x, t, x - size * 0.19, t + size * 0.53, x + size * 0.19, t + size * 0.53)
    }
  }
}
function seating(g, x, z, angle, n, spacing = 1.02) {
  const row = group(g, x, 0, z)
  row.rotation.y = angle
  const width = spacing * n
  // One rail, two end supports and a shared armrest between adjacent seats.
  box(row, metal, 0, 0.277, 0, width - 0.21, 0.106, 0.126)
  for (const d of [-1, 1, ...(n > 4 ? [0] : [])]) {
    const at = d * (width * 0.5 - 0.47)
    soft(row, 0x8c9eaa, at, 0.158, 0, 0.085, 0.275, 0.155, 0.022)
    soft(row, metal, at, 0.048, 0, 0.117, 0.08, 0.648, 0.038)
    box(row, brass, at, 0.071, 0.298, 0.112, 0.059, 0.092)
  }
  for (let i = 0; i < n; i++) {
    const at = (i - (n - 1) / 2) * spacing
    soft(row, 0x12394c, at, 0.36, 0, 0.943, 0.129, 0.812, 0.048)
    soft(row, 0x228784, at, 0.476, 0.022, 0.89, 0.148, 0.733, 0.065)
    const rest = group(row, at, 0.846, -0.33)
    rest.rotation.x = -0.135
    soft(rest, 0x113c4a, 0, 0, -0.047, 0.932, 0.766, 0.112, 0.054)
    soft(rest, 0x116968, 0, 0, 0.006, 0.902, 0.709, 0.166, 0.078)
    soft(rest, 0x287f78, 0, 0.253, 0.059, 0.843, 0.137, 0.091, 0.041)
    soft(rest, 0x215860, 0, 0.147, -0.108, 0.604, 0.156, 0.027, 0.011)
    if (i % 2 === 0) {
      soft(row, ink, at + 0.316, 0.308, 0.346, 0.198, 0.072, 0.091, 0.022)
      for (const j of [-1, 1])
        box(row, 0xccebe9, at + 0.316 + 0.041 * j, 0.307, 0.395, 0.041, 0.012, 0.014)
    }
  }
  for (let i = 0; i <= n; i++) {
    const at = (i - n / 2) * spacing
    box(row, metal, at, 0.522, 0, 0.041, 0.448, 0.098)
    soft(row, oak, at, 0.758, 0.022, 0.094, 0.07, 0.63, 0.034)
    box(row, brass, at, 0.721, 0.281, 0.073, 0.02, 0.068)
  }
  shade(row, 0, 0, width * 1.29, 1.7, 0.54)
}
function plant(g, x, z, h = 0.95) {
  rod(g, 0xf2debf, x, 0.28, z, 0.31, 0.53, 0.4)
  rod(g, brass, x, 0.09, z, 0.345, 0.06)
  rod(g, brass, x, 0.496, z, 0.399, 0.035, 0.404, 'gold')
  rod(g, 0xffefd0, x, 0.543, z, 0.404, 0.06, 0.413)
  rod(g, 0x3e3430, x, 0.565, z, 0.364, 0.025)
  const r = random(Math.round(185 + x * 3))
  for (let i = 0; i < 16; i++) {
    // Rotate around the stem in the soil. A randomly placed leaf center
    // used to leave the bottom of a long blade poking through the ceramic.
    const stalk = group(g, x, 0.557, z)
    stalk.rotation.y = i * 2.39996 + r() * 0.14
    const fraction = (i + 0.5) / 16
    const angle = 0.105 + fraction * 0.72
    const length = h * (0.51 - fraction * 0.3) * (0.86 + 0.14 * r())
    const blade = ball(
      stalk,
      [0x28634d, 0x447d55, 0x165045][i % 3],
      0.112 * fraction + Math.sin(angle) * length,
      Math.cos(angle) * length,
      0,
      0.078,
      length + 0.026,
      0.048,
    )
    blade.rotation.z = -angle
  }
  shade(g, x, z, 1.2, 1.2, 0.51)
}
function tree(g, x, z, h, rich = false) {
  const t = group(g, x, 0, z),
    r = random(37)
  t.scale.setScalar(h / 4)
  shade(t, 0, 0, 3.3, 2.8, 0.49)
  rod(t, brass, 0, 0.234, 0, 0.62, 0.4, 0.69, 'gold')
  for (let k = 0; k < 8; k++) {
    const w = 1.07 - k * 0.116,
      y = 0.69 + k * 0.372
    rod(t, [0x11473c, 0x17503c, 0x1d5842][k % 3], 0, y + 0.34, 0, w, 0.91, 0.032)
    for (let j = 0; j < 26; j++) {
      const a = j * 2.4 + k,
        leaf = ball(
          t,
          [0x1b5236, 0x306542, 0x256342, 0x0d443a][j % 4],
          Math.cos(a) * w * 0.79,
          y + 0.14 + r() * 0.2,
          Math.sin(a) * w * 0.79,
          0.132,
          0.324,
          0.122,
        )
      leaf.rotation.y = -a
      leaf.rotation.z = 0.54
    }
  }
  for (let k = 0; k < (rich ? 284 : 230); k++) {
    const frac = k / (rich ? 284 : 230),
      y = 0.725 + 2.87 * frac,
      a = frac * pi * 16,
      w = (3.88 - y) * 0.307 + 0.151
    const x = w * Math.cos(a),
      z = w * Math.sin(a)
    if (k % 4 === 0)
      ball(
        t,
        [0xc91f36, 0xe8a943, 0xf1deb6, 0xbe2025][(k / 4) % 4],
        x,
        y,
        z,
        0.086,
        0.09,
        0.086,
        'gold',
      )
    else {
      ball(t, 0xffefa5, x, y, z, 0.027, 0.027, 0.027, 'lit')
      glow(t, x, y, z + 0.01, 0.398)
    }
  }
  const star = new T.Shape()
  for (let i = 0; i < 10; i++) {
    const a = (pi * i) / 5,
      w = i % 2 ? 0.11 : 0.25
    star[i ? 'lineTo' : 'moveTo'](Math.sin(a) * w, Math.cos(a) * w)
  }
  star.closePath()
  mesh(
    t,
    new T.ExtrudeGeometry(star, {
      depth: 0.043,
      bevelThickness: 0.02,
      bevelSize: 0.015,
      bevelSegments: 1,
    }),
    light,
    0,
    3.83,
    0,
    'lit',
  )
  glow(t, 0, 3.83, 0.08, 0.94)
  for (let j = 0; j < 7; j++) {
    let a = j * 2.21,
      r = 0.69 + (j % 2) * 0.26,
      q = group(t, Math.cos(a) * r, 0.22, Math.sin(a) * r)
    q.rotation.y = a + 0.2
    box(q, j % 2 ? 0xcd1435 : 0xf3d8a4, 0, 0, 0, 0.46, 0.395, 0.39)
    box(q, brass, 0, 0, 0, 0.066, 0.4, 0.4)
    box(q, brass, 0, 0, 0, 0.47, 0.063, 0.403)
  }
}
function strand(g, x1, x2, y, z, sag = 0.36) {
  const n = Math.ceil((x2 - x1) * 5)
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      x = x1 + t * (x2 - x1),
      yy = y - Math.sin(t * pi) * sag
    ball(g, i % 2 ? pine : 0x1a4930, x, yy, z, 0.184, 0.119, 0.135)
    ball(
      g,
      i % 4 ? light : 0xe22740,
      x,
      yy + 0.043 * Math.cos(i * 1.91),
      z + 0.125,
      i % 4 ? 0.032 : 0.078,
      i % 4 ? 0.032 : 0.078,
      i % 4 ? 0.032 : 0.078,
      i % 4 ? 'lit' : 'gold',
    )
    if (i % 4) glow(g, x, yy, z + 0.138, 0.216)
  }
}
function sign(g, x, y, z, w, h, txt, angle = 0) {
  const a = group(g, x, y, z)
  a.rotation.y = angle
  for (const d of [-1, 1]) rod(a, metal, d * w * 0.35, (5.6 - y) / 2, 0, 0.018, 5.6 - y)
  soft(a, brass, 0, 0, 0, w + 0.07, h + 0.07, 0.153)
  soft(a, ink, 0, 0, 0.025, w, h, 0.14)
  label(a, 0, 0, 0.102, w - 0.08, h - 0.08, words(txt, 0.544, '#fff4d4', null))
  return a
}
function cafe(g, zh, upgrade, holiday) {
  const c = group(g, -10.82, 0, 2.14)
  c.rotation.y = pi / 2
  box(c, 0x193e40, -0.1, 1.78, -0.65, 6.4, 3.56, 0.6)
  plank(c, 0, 1.76, -0.28, 6.12, 3.52)
  box(c, 0x075047, 0, 2.99, 0, 6.1, 0.937, 0.7)
  label(
    c,
    0,
    3.04,
    0.36,
    5.12,
    0.65,
    words(zh ? '松 岭 咖 啡' : 'P I N E   &   C O.', 0.78, '#ffefcf', null, 'Fraunces', 600),
  )
  box(c, light, 0, 2.523, 0.32, 6.1, 0.024, 0.08, 'lit')
  for (let y of [1.54, 2.04]) {
    box(c, 0x3a2924, 0, y, 0.05, 5.4, 0.064, 0.42)
    for (let k of [0, 1, 14, 15]) {
      rod(
        c,
        [0xe6c48f, 0x217675, 0x89512e, 0xe9e5d5][k % 4],
        -2.47 + k * 0.312,
        y + 0.155,
        0.133,
        0.08,
        0.22,
        0.086,
      )
      rod(c, 0x443934, -2.47 + k * 0.312, y + 0.269, 0.133, 0.085, 0.026)
    }
  }
  box(c, 0x3c3228, 0, 0.084, 0.58, 2.83, 0.168, 0.86)
  box(c, 0x086153, 0, 0.54, 1.35, 5.84, 1, 0.79)
  soft(c, 0xe9d2ad, 0, 1.067, 1.35, 6.11, 0.122, 0.94)
  box(c, brass, 0, 0.09, 1.35, 5.96, 0.1, 0.81)
  label(
    c,
    0,
    0.62,
    1.756,
    2.1,
    0.43,
    words(zh ? '咖啡  ·  烘焙' : 'Café  ·  Bakery', 0.7, '#fcdd9b', null, 'Fraunces'),
  )
  for (let i of [-2.69, 2.69]) {
    rod(c, metal, i, 3.69, 1.35, 0.013, 3.66)
    ball(c, light, i, 2.146, 1.35, 0.157, 0.196, 0.157, 'lit')
    glow(c, i, 2.155, 1.44, 0.85)
  }
  // Espresso machine, glass pastry case, card reader and price boards.
  for (let d of [-1, 1]) {
    soft(c, brass, 1.64 * d, 1.956, 0.32, 1.66, 0.997, 0.081, 0.035)
    label(
      c,
      1.64 * d,
      1.956,
      0.369,
      1.58,
      0.93,
      (ctx, w, h) => {
        ctx.fillStyle = '#143c39'
        ctx.fillRect(0, 0, w, h)
        ctx.fillStyle = '#fbd797'
        ctx.font = 'bold 72px Fraunces'
        ctx.fillText(
          d < 0 ? (zh ? '现煮咖啡' : 'Coffee bar') : zh ? '出炉面包' : 'From the oven',
          45,
          95,
        )
        ctx.fillStyle = '#fff1d7'
        ctx.font = '44px DM'
        const rows =
          d < 0
            ? zh
              ? ['咖啡', '热可可', '热茶']
              : ['Latte', 'Hot cocoa', 'Tea']
            : zh
              ? ['牛角包', '松饼', '肉桂卷']
              : ['Croissant', 'Muffin', 'Cinnamon roll']
        rows.forEach((row, j) => {
          ctx.fillText(row, 46, 190 + j * 87)
          ctx.fillText(['4.50', '3.80', '3.00'][j], 494, 190 + j * 87)
        })
      },
      630,
    )
  }
  soft(c, 0x313f42, -1.89, 1.37, 1.39, 0.963, 0.5, 0.585, 0.045)
  soft(c, 0xcd4a36, -1.89, 1.524, 1.463, 1.041, 0.209, 0.595, 0.051)
  for (let i of [-2.16, -1.88, -1.63]) {
    ball(c, 0xffebc8, i, 1.55, 1.77, 0.044, 0.044, 0.029, 'lit')
    rod(c, cream, i, 1.724, 1.463, 0.098, 0.187, 0.063)
  }
  for (let i of [-1.99, -1.77]) rod(c, metal, i, 1.37, 1.734, 0.029, 0.126)
  soft(c, metal, -0.859, 1.298, 1.648, 0.45, 0.318, 0.066, 0.036).rotation.x = -0.17
  label(
    c,
    -0.859,
    1.306,
    1.698,
    0.414,
    0.25,
    words(zh ? '点单' : 'ORDER', 0.398, '#fff3c9', '#16463c'),
    224,
  )
  box(c, brass, 1.792, 1.151, 1.43, 1.97, 0.048, 0.616)
  for (let i = 0; i < 2; i++) {
    for (let j of [1, 2.569]) rod(c, brass, j, 1.382, 1.24 + i * 0.344, 0.015, 0.468)
    box(c, cream, 1.792, 1.37 + i * 0.244, 1.42, 1.668, 0.018, 0.515)
    for (let j = 0; j < 5; j++) {
      let x = 1.172 + j * 0.306,
        y = 1.224 + i * 0.226
      if (j % 2) {
        rod(c, 0x8f4625, x, y, 1.485, 0.082, 0.104, 0.11)
        ball(c, 0x693922, x, y + 0.063, 1.485, 0.119, 0.076, 0.117)
      } else
        for (let k = -2; k < 3; k++)
          ball(
            c,
            0xd98439,
            x + k * 0.05,
            y,
            1.426 + 0.014 * k * k,
            0.051,
            0.091 - 0.016 * Math.abs(k),
            0.119 - 0.015 * Math.abs(k),
          )
    }
  }
  for (let i of [-0.46, 0.41]) {
    rod(c, cream, i, 1.241, 1.46, 0.066, 0.188, 0.087)
    rod(c, pine, i, 1.25, 1.46, 0.083, 0.071)
  }
  if (upgrade) {
    for (let i = 0; i < 10; i++)
      ball(c, 0xd79545, i * 0.16 + 1.039, 1.698, 1.417, 0.078, 0.076, 0.101)
  }
  if (holiday) strand(c, -2.9, 2.9, 2.67, 0.42, 0.196)
  shade(c, 0, 1.3, 9, 2, 0.44)
}
import { developTower } from './airportGrowth.js'
import { plaque, instrumentDesk } from './celebration.js'
export function interior(scene, s, zh, title) {
  const root = group(scene),
    g = group(root),
    bought = s.c.works ? [...s.c.bought, s.c.works] : s.c.bought,
    fest = title || s.c.day % 36 <= 12,
    rich = s.c.day % 36 === 9
  const str = (a, b) => (zh ? b : a),
    gate = s.f.gate
  const jet = !!s.f.international,
    jetPier = jet || (s.c.works === 'wing' && s.c.gates === 6)
  const g0 = gates.indexOf(gate),
    left = -12 - g0 * 24,
    right = 12 + 24 * (s.c.gates - g0 - 1)
  const a1 = gateX(s)
  const b1 = s.c.gates >= 6 ? gateX(s, 5) : null
  plaque(g, s, zh)
  instrumentDesk(g, s, zh)
  const walks = movingWalks(g, s, zh)
  const summit = b1 == null ? null : group(g, b1, 0, 0)
  const neighbor = !title && !s.result ? s.neighbor : null
  const adjacent = neighbor ? gates.indexOf(neighbor.f.gate) : -1
  const runStand = neighbor && neighborStand(root, neighbor, s.c, otherX(s), zh)
  const operations = !title && !s.result && s.network ? networkView(root, s, zh) : null
  let partnerBoard
  const phase = title ? 0 : s.f.overnight ? 3 : s.f.sky
  const bg = document.getElementById('landscape'),
    img = new T.Texture(bg)
  img.colorSpace = T.SRGBColorSpace
  img.needsUpdate = true
  img.wrapS = T.MirroredRepeatWrapping
  img.repeat.x = -3
  img.offset.x = 2
  const horizon = mesh(
    root,
    new T.CylinderGeometry(144, 144, 116, 144, 1, true),
    new T.MeshBasicMaterial({
      map: img,
      side: T.BackSide,
      color: [0xffffff, 0xdce5ed, 0xe2c2bd, 0x35345e][phase],
      fog: false,
    }),
    0,
    46.6,
    0,
  )
  horizon.userData.unique = true
  floor ??= ground()
  ceiling ??= ceilingWood()
  apron ??= new T.MeshLambertMaterial({ color: 0x8d9aa9 })
  surface(g, apron, (left + right) * 0.5, 0, right - left + 360, 345, -0.041)
  // Layer the landscape outside both end windows, including the very last expansion.
  for (const dir of [-1, 1]) {
    // Once the international lounge opens, keep the apron lamps and the
    // alpine tree line outside the new east curtain wall.
    const edge = dir > 0 ? (summit ? Math.max(b1 + 42, right) : right) : left,
      rng = random(dir + 81)
    for (let k = 0; k < 32; k++) {
      const x = edge + dir * (12 + rng() * 13),
        z = (jetPier && dir > 0 ? 2 : -9) + rng() * 36,
        h = 1.21 + rng() * 3.24
      rod(g, 0x574537, x, 0.44, z, 0.12, 0.89)
      for (let j = 0; j < 3; j++) {
        const w = h * (0.275 - 0.049 * j)
        rod(g, j === 0 ? 0x163d3b : 0x225552, x, h * (0.39 + 0.179 * j), z, w, h * 0.49, 0.015)
        if (fest && j > 0)
          rod(g, 0xb1d2d3, x, h * (0.506 + 0.179 * j), z, w * 0.56, h * 0.27, 0.018)
      }
    }
    for (const z of [-4, 1, 6, 11]) {
      const x = edge + dir * 6.4
      rod(g, ink, x, 1.42, z, 0.061, 2.84)
      rod(g, light, x, 2.79, z, 0.175, 0.17, 0.175, 'lit')
      rod(g, ink, x, 2.937, z, 0.254, 0.155, 0.078)
      glow(g, x - dir * 0.21, 2.79, z, 0.72)
    }
    for (const h of [0.19, 0.94]) box(g, metal, dir > 0 ? right : left, h, 1.5, 0.108, 0.052, 17)
  }
  for (let i = -10; i <= 10; i++) {
    box(g, 0x75858e, i * 5, -0.034, -42, 0.022, 0.01, 80)
    box(g, 0xffde87, i * 5, -0.026, -30, 1.19, 0.01, 0.055)
    if (i < 0) box(g, 0x75858e, 0, -0.032, 5 * i, 150, 0.01, 0.024)
    for (let j of [-27, -37]) {
      ball(g, j === -37 ? 0xffcb4b : 0x71d5ff, i * 4, 0.054, j, 0.083, 0.063, 0.08, 'lit')
      glow(g, i * 4, 0.056, j, 0.52)
    }
  }
  developTower(g, root, s)
  // Wide apron for the longer wings and pushback truck. Keep the routes
  // serving neighboring gate A5 clear of the far wingtip.
  const traffic = jetPier ? group(root, 0, 0, -62) : root
  const updateAirfield = airfield(jetPier ? group(g, 0, 0, -62) : g, traffic)
  if (!jet) {
    // Paint the path the nose wheel will actually follow at this stand.
    const st = standSize(s)
    if (title) st.x = 5.35
    const line = (distance) => {
      const at = neighbor && otherX(s) < 0 ? eastTaxi(st, distance) : taxiPath(st, distance)
      return [
        at.x + noseGearX * st.scale * Math.cos(at.yaw),
        -0.014,
        at.z - noseGearX * st.scale * Math.sin(at.yaw),
      ]
    }
    for (let i = 0; i < 62; i++) {
      const a = line(i * 0.73),
        b = line((i + 1) * 0.73)
      const dx = b[0] - a[0],
        dz = b[2] - a[2]
      box(
        g,
        0xf5b637,
        (a[0] + b[0]) / 2,
        a[1],
        (a[2] + b[2]) / 2,
        Math.hypot(dx, dz) + 0.01,
        0.008,
        0.114,
      ).rotation.y = -Math.atan2(dz, dx)
    }
    const end = line(0)
    box(g, 0xf5b637, ...end, 0.155, 0.008, 1.27).rotation.y = 0.28
  }
  for (let i = 0; i < 46; i++) {
    const x = i * 2.5 - 52,
      h = 2.2 + 1.4 * Math.cos(i * 1.2)
    rod(g, 0x386460, x, h * 0.5, jetPier ? -112 : -42, 2.19, h, 0)
  }
  const stop = group(g, 1.2, 0, -11)
  for (let k of [-6, 6]) {
    rod(stop, 0xd6512c, k, 0.274, 0, 0.182, 0.51, 0.021)
    box(stop, 0x2d3b3a, k, 0.036, 0, 0.38, 0.055, 0.38)
    rod(stop, 0xffefdc, k, 0.275, 0, 0.125, 0.093, 0.08)
  }
  const plane = jet
    ? jetStation(root, s, zh)
    : aircraft(root, title ? 5.35 : 4, -16.92, s.f.airline)
  if (!jet && (bought.includes('gate') || gate !== 'A1')) {
    plane.plane.scale.setScalar(1.19)
    plane.plane.position.z = -18.7
  }
  const exhibit = s.c.works === 'wing' && openingPlane(root, s)
  const stairs = title || jet ? () => {} : passengersBridge(root, s)
  const doors = gateDoors(g, root, s)
  const store = retail(root, s, zh)
  const obstacles = []
  for (const rect of store.obstacles) block(...rect)
  function block(x, z, w, d) {
    obstacles.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2])
  }
  // Leave a continuous aisle between the seats and the upgraded A1 columns.
  // Keep the same five chairs and their collision bounds when visiting from another gate.
  function windowSeats(parent, offset) {
    seating(parent, -7.63, -1.77, 0, 3)
    block(offset - 7.63, -1.77, 3.02, 0.9)
    seating(parent, -10.98, -4.03, pi / 2, 2)
    block(offset - 10.98, -4.03, 0.9, 2)
    plant(parent, -10.98, -5.74, 1.18)
    block(offset - 10.98, -5.74, 0.85, 0.85)
    // Back side of the hanging sign is readable on the way out from the window.
    const way = sign(
      parent,
      -6.57,
      3.29,
      -2,
      4.12,
      0.774,
      offset === gateX(s)
        ? str('←   Café   /   Lounge', '←   咖啡厅  /  休息区')
        : str('←   Gate A1   /   Café', '←   A1 登机口  /  咖啡厅'),
    )
    label(
      way,
      0,
      0,
      -0.085,
      4.04,
      0.694,
      words(
        str('Lounge    ↑    Café    →', '候机区    ↑    咖啡厅    →'),
        0.54,
        '#fff4d4',
        '#143549',
      ),
    ).rotation.y = pi
    // Small inlaid arrows turn the corner at the end of the desk.
    for (const [x, z, angle] of [
      [-1.9, -5.64, -pi / 2],
      [-3.72, -5.64, -pi / 2],
      [sideAisle, -4.5, 0],
      [sideAisle, -2.86, 0],
      [sideAisle, -1.22, 0],
    ]) {
      const mark = group(parent, x, 0, z)
      mark.rotation.y = angle
      for (const side of [-1, 1])
        box(mark, 0x19645f, side * 0.095, 0.009, 0, 0.245, 0.012, 0.065).rotation.y = side * 0.65
    }
  }
  let installation
  for (let a = 0; a < s.c.gates; a++) {
    const xx = gateX(s, a)
    surface(g, floor, xx, 1.5, 24, 17)
    surface(g, ceiling, xx, 1.5, 24, 17, 5.6)
    for (const edge of [-5.79, 8.92]) {
      box(g, 0x754022, xx, 5.235, edge, 24, 0.255, 0.277)
      box(g, light, xx, 5.092, edge, 24, 0.037, 0.188, 'lit')
    }
    // A row of brackets carries the timber valance along the glazing.
    for (const pos of [-9.11, -4.55, 6.05, 10.57]) {
      box(g, oak, xx + pos, 4.78, -6.135, 0.152, 1.29, 0.158).rotation.x = 0.71
      rod(g, brass, xx + pos, 4.38, -6.52, 0.221, 0.126)
    }
    if (a === s.c.gates - 1 && a > 0 && a !== 5) {
      seating(g, xx + 10.98, 5.36, -pi / 2, 5)
      block(xx + 10.98, 5.36, 0.96, 5.08)
      plant(g, xx + 10.98, 8.55, 1.6)
      block(xx + 10.98, 8.55, 0.89, 0.89)
    }
    for (const j of [-8, -4, 0, 4, 8]) {
      box(g, 0x806245, xx + j, 5.524, 1.5, 0.18, 0.124, 17)
      box(g, light, xx + j, 5.446, 1.5, 0.072, 0.018, 17, 'lit')
      for (let k = 0; k < 5; k++) {
        rod(g, 0xffedd1, xx + j + 1.6, 5.568, -4.8 + k * 3.28, 0.106, 0.06, 0.106, 'lit')
      }
    }
    finishGate(g, xx, s, zh, a)
    if (a === g0) {
      for (const side of [-1, 1]) {
        const gap = a === 0 && side < 0 && s.c.tenant ? 1.77 : 0
        if (a === 5 && side > 0) box(g, cream, xx + 2.83, 2.8, 10, 3.16, 5.6, 0.23)
        else box(g, cream, xx + side * 6.625 + gap / 2, 2.8, 10, 10.75 - gap, 5.6, 0.23)
      }
      box(g, cream, xx, 4.3, 10, 2.5, 2.6, 0.23)
      staffRoom(g, xx, s, zh)
    } else {
      const gap = a === 0 && s.c.tenant ? 1.77 : 0
      if (a === 5) box(g, cream, xx - 3.795, 2.8, 10, 16.41, 5.6, 0.23)
      else box(g, cream, xx + gap / 2, 2.8, 10, 24 - gap, 5.6, 0.23)
    }
    // Keep the gate-to-gate spine open. Give the rear wall depth and a sense of direction.
    if (a === 0 || (a === g0 && a !== 5)) {
      plank(g, xx + 8.3, 2.6, 9.845, 7.27, 5.2, pi)
      for (const h of [0.22, 4.91]) box(g, light, xx + 8.3, h, 9.7, 7.22, 0.036, 0.065, 'lit')
      if (a !== g0) {
        const art = group(g, xx + 8.3, 2.8, 9.69)
        art.rotation.y = pi
        soft(art, brass, 0, 0, 0, 6.26, 2.82, 0.09, 0.04)
        box(art, ink, 0, 0, 0.049, 6.17, 2.73, 0.04)
        label(art, 0, 0, 0.072, 6.04, 2.64, alpinePrint, 768)
      }
    }
    if (a > 0) {
      for (const side of [-1, 1]) {
        if ((a === g0 || a === 5) && side === 1) continue
        const alcove = group(g, xx + side * 8.3, 0, 9.8)
        alcove.rotation.y = pi
        plank(alcove, 0, 2.61, 0, 6.96, 5.17)
        for (const h of [0.22, 4.91]) box(alcove, light, 0, h, 0.105, 6.8, 0.036, 0.065, 'lit')
        if (a === 5 && a === g0 && side === -1) continue
        soft(alcove, ink, 0, 2.54, 0.115, 4.85, 1.81, 0.165, 0.095)
        label(
          alcove,
          0,
          2.54,
          0.209,
          4.67,
          1.57,
          words(
            side === -1 ? str('SKYWARD', '天际航空') : str('Alpine Regional', '阿尔卑斯支线机场'),
            0.394,
            '#ffdf92',
            null,
          ),
        )
      }
    }
    if (a !== g0) {
      plank(g, xx, 2.6, 9.835, 9.32, 5.2, pi)
      if (a !== adjacent) box(g, ink, xx, 1.513, 9.608, 4.28, 3, 0.103)
      if (a !== adjacent)
        for (const j of [-1, 1]) box(g, 0x749da1, xx + j, 1.432, 9.5, 1.94, 2.86, 0.1)
      sign(
        g,
        xx,
        3.7,
        9.2,
        4.91,
        0.73,
        str('←   Arrivals     /     Exit', '←  到达   /   出口'),
        pi,
      )
      if (a === adjacent) block(xx, 9.09, 6.67, 1.39)
    }
    for (let j = 0; j < 8; j++)
      if ((a !== g0 && a !== adjacent) || j !== 5)
        box(g, metal, xx - 12 + j * 3, 2.8, -7, 0.078, 5.6, 0.107)
    for (const y of [3.55, 5.47]) box(g, metal, xx, y, -7, 24, 0.074, 0.128)
    if (a !== g0 && a !== adjacent) box(g, brass, xx, 0.92, -6.817, 24, 0.032, 0.042)
    for (const x of [-9.11, -4.55, 6.05, 10.57]) {
      rod(g, 0xe2d2b9, x + xx, 2.8, -6.52, 0.192, 5.6)
      rod(g, brass, x + xx, 0.246, -6.52, 0.218, 0.49, 0.218, 'gold')
    }
    const installing = s.c.works === 'wing' && a === s.c.gates - 1
    if (a > 0) {
      // A ceiling sign guides the walk. The large gate identifier belongs above the counter.
      for (const side of [-1, 1]) {
        if (a === 5 && side > 0) continue
        seating(g, xx + side * 7.98, 8.73, pi, 3, 1)
        block(xx + side * 7.98, 8.73, 3.02, 0.9)
        plant(g, xx + side * 5.64, 8.593, 1.86)
        block(xx + side * 5.64, 8.593, 0.863, 0.863)
      }
      // Give the wider B1 group sign its own clear sightline from the five readers.
      const at = xx - (a === 6 ? 9.86 : 11.82),
        way = sign(
          g,
          at,
          3.49,
          5.7,
          4.37,
          0.91,
          str('↑    Gate  ', '↑    登机口  ') + gates[a],
          -pi / 2,
        )
      label(
        way,
        0,
        0,
        -0.086,
        4.28,
        0.84,
        words(str('↑    Gate  ', '↑    登机口  ') + gates[a - 1], 0.55, '#ffefcf', '#102c47'),
      ).rotation.y = pi
      for (const lane of [hallZ, archZ])
        for (const side of [-1, 1]) {
          box(g, 0x226160, xx - 12, 0.006, lane + side * 0.945, 24, 0.008, 0.045)
          box(g, brass, xx - 12, 0.006, lane + side * 0.86, 24, 0.008, 0.022)
        }
      if (!installing) gateCanopy(Array(5).fill(group(g, xx - 1, 0, -3.3)), a, zh)
    }
    if (a !== g0) {
      const fittings = installing ? (installation = group(root)) : g
      if (a === 0 && !bought.includes('gate'))
        sign(g, xx - 1, 3.24, -3.21, 4.026, 0.923, gates[a] + str('   Departures', '   出发'))
      const wing = group(fittings, xx, 0, 0),
        expanded = a === 0 && bought.includes('gate')
      const width = expanded ? 4.28 : 3.69
      soft(wing, ink, -1, 0.515, -3.3, width, 1.03, 1, 0.04)
      plank(wing, -1, 0.57, -2.788, width - 0.13, 0.746)
      soft(wing, expanded ? 0xe4c289 : cream, -1, 1.07, -3.31, width + 0.14, 0.13, 1.24, 0.04)
      label(
        wing,
        -1,
        0.512,
        -2.74,
        1.88,
        0.3,
        words(
          exhibit && a === 5 && a === s.c.gates - 1
            ? 'P A C I F I C A'
            : exhibit && a === s.c.gates - 1
              ? 'A U R O R A'
              : a === adjacent
                ? neighbor.f.airline === 'aurora'
                  ? 'A U R O R A'
                  : 'P I N E   A I R'
                : 'S K Y W A R D',
          0.64,
          '#fff2cd',
          exhibit && a === 5 && a === s.c.gates - 1
            ? '#072e53'
            : (exhibit && a === s.c.gates - 1) ||
                (a === adjacent && neighbor.f.airline === 'aurora')
              ? '#502970'
              : '#143147',
          'DM',
          700,
        ),
      )
      // Keep the center of the counter clear so an approaching passenger can see the agent.
      for (const x of [-2.12, 0.1]) {
        box(wing, metal, x, 1.26, -3.3, 0.104, 0.298, 0.121)
        soft(wing, ink, x, 1.44, -3.3, 1.1, 0.61, 0.09, 0.036)
        label(
          wing,
          x,
          1.44,
          -3.24,
          1.01,
          0.48,
          words(
            x < -1
              ? gates[a]
              : exhibit && a === 5 && a === s.c.gates - 1
                ? 'PX 120'
                : exhibit && a === s.c.gates - 1
                  ? 'Aurora 20'
                  : a === adjacent
                    ? str('Transfers', '转机服务')
                    : s.network?.stands?.some((r) => r.gate === gates[a])
                      ? str('Live flights', '实时航班')
                      : str('Standby', '待命'),
            x < -1 ? 0.62 : 0.335,
            '#ffdc97',
          ),
        )
      }
      block(xx - 1, -3.3, width, 1.29)
      seating(wing, 7.41, 2.63, pi, 5)
      block(xx + 7.4, 2.63, 5.09, 0.88)
      windowSeats(wing, xx)
      if (a === adjacent) {
        // Mirror the player gate's pillar. Doors and readers are animated by the other crew.
        const pier = group(wing, -3.34, 0, -4.5)
        soft(pier, brass, 0, 1.55, 0, 1.27, 3.1, 0.39, 0.055)
        box(pier, ink, 0, 1.61, 0.2, 1.2, 2.93, 0.045)
        label(pier, 0, 2.53, 0.228, 1.11, 0.85, words(gates[a], 0.854, '#ffd489', null), 320)
        partnerBoard = label(pier, 0, 1.46, 0.23, 1.11, 0.99, words(''), 384)
        box(pier, light, 0, 1.98, 0.233, 1.115, 0.024, 0.015, 'lit')
        block(xx - 3.34, -4.5, 1.25, 0.47)
        block(xx + 2.28, -3.45, 1.28, 0.75)
      }
      if (a > 0) {
        if (a !== adjacent) {
          for (const j of [-1, 1]) {
            box(wing, ink, 2.28 + 0.89 * j, 1.51, -6.79, 0.103, 3, 0.16)
            box(wing, metal, 2.28 + 0.426 * j, 2.975, -6.81, 0.866, 0.122, 0.11)
            box(wing, metal, 2.28 + 0.426 * j, 0.5, -6.81, 0.866, 0.99, 0.11)
            box(wing, brass, 2.28 + 0.426 * j, 1.16, -6.81, 0.866, 0.046, 0.09)
            soft(wing, metal, 2.28 + 0.49 * j, 0.5, -3.45, 0.22, 1, 0.695, 0.04)
            box(wing, light, 2.28 + 0.49 * j, 0.872, -3.09, 0.128, 0.049, 0.024, 'lit')
          }
          box(wing, metal, 2.28, 1.52, -6.813, 0.045, 2.98, 0.095)
          block(xx + 2.28, -3.45, 1.26, 0.75)
        }
        shade(wing, -1, -3.3, 5.8, 2.8, 0.53)
        if (fest) {
          for (const d of [-1, 1])
            strand(
              wing,
              -1 + Math.min(d, 0) * 1.78,
              -1 + Math.max(d, 0) * 1.78,
              0.987,
              -2.592,
              0.187,
            )
          tree(wing, 6.18, -3.63, 3.8, rich)
          block(xx + 6.18, -3.63, 1.92, 1.92)
        }
      }
      if (a === 0) {
        if (fest) {
          tree(wing, 6.18, -3.63, 4.36, rich)
          block(xx + 6.18, -3.63, 1.92, 1.92)
        }
        if (expanded || bought.includes('hall')) {
          seating(wing, 6.77, 8.73, pi, 7, 1)
          block(xx + 6.77, 8.73, 7, 0.91)
        }
      }
      continue
    }
    if (fest) {
      for (let j = 0; j < 4; j++) strand(g, xx - 12 + j * 6, xx - 6 + j * 6, 5.21, -6.66, 0.59)
    }
  }
  for (const d of [-1, 1]) {
    const x = d === 1 ? right : left
    for (let j = 0; j <= 5; j++) box(g, metal, x, 2.8, -7 + 3.4 * j, 0.092, 5.6, 0.098)
    for (const y of [0.13, 3.55, 5.48]) box(g, metal, x, y, 1.5, 0.119, 0.08, 17)
  }
  // Pine & Co. lives at the original end wall, regardless of the current assignment.
  const westEnd = group(g, a1, 0, 0)
  cafe(westEnd, zh, bought.includes('cafe'), fest)
  block(a1 - 10.55, 2.08, 3.05, 6.27)
  const plus = g0 === 0 && bought.includes('gate')
  windowSeats(g, 0)
  const gallery = summit && internationalHall(summit, jet ? root : summit, s, zh, block)
  if (!s.f.international) {
    seating(g, 7.41, 2.63, pi, 5)
    block(7.4, 2.63, 5.09, 0.88)
  }
  if (plus || (g0 === 0 && bought.includes('hall'))) {
    seating(g, 6.77, 8.73, pi, 7, 1)
    block(6.77, 8.73, 7, 0.91)
  }
  for (let [x, z] of [
    [-9.64, -1.96],

    [9.96, -4.8],
  ]) {
    plant(g, x, z, 1.18)
    block(x, z, 0.85, 0.85)
  }
  if (fest) {
    tree(g, 6.18, -3.63, 4.36, rich)
    block(6.18, -3.63, 1.92, 1.92)
  } else {
    plant(g, 6.18, -3.63, 2.6)
    block(6.18, -3.63, 1.15, 1.15)
  }
  if (!bought.includes('hall')) {
    if (fest && rich) {
      tree(westEnd, -5.3, 8.6, 2.74)
      block(a1 - 5.3, 8.6, 1.5, 1.5)
    } else {
      plant(westEnd, -8.15, 8.6, 1.18)
      block(a1 - 8.15, 8.6, 0.85, 0.85)
    }
  }
  // Pier and departure portal
  for (const x of [1.39, 3.17]) box(g, ink, x, 1.52, -6.765, 0.115, 3.04, 0.195)
  box(g, ink, 2.28, 2.993, -6.765, 1.86, 0.196, 0.2)
  label(
    g,
    2.28,
    3.021,
    -6.65,
    1.69,
    0.188,
    words(str('BOARDING  →', '登机  →'), 0.74, '#ffe0a4', null),
    512,
  )
  for (const x of [1.52, 2.98]) {
    rod(g, metal, x, 0.48, -2, 0.034, 0.96)
    rod(g, brass, x, 0.05, -2, 0.186, 0.072)
    rod(g, metal, x, 0.48, -0.75, 0.034, 0.96)
    rod(g, brass, x, 0.05, -0.75, 0.186, 0.072)
    box(g, 0x1d5361, x, 0.867, -1.375, 0.034, 0.071, 1.25)
  }
  const updateTagged = checkedBags(root, s)
  const updateReaders = readers(g, root, s, zh)
  block(2.23, -2.35, 1.52, 2.8)
  const width = plus ? 4.28 : 3.69
  const desk = group(plus ? root : g, -1.025, 0, -3.29)
  soft(desk, ink, 0, 0.51, 0, width, 1.02, 1.059, 0.061)
  plank(desk, 0, 0.585, 0.493, width - 0.12, 0.74)
  soft(desk, plus ? 0xe4c289 : cream, 0, 1.061, 0.03, width + 0.142, 0.13, 1.24, 0.042)
  box(desk, light, 0, 0.145, 0.54, width - 0.09, 0.037, 0.055, 'lit')
  shade(desk, 0, 0.03, width * 1.73, 2.8, 0.511)
  block(-1.025, -3.29, width, 1.29)
  if (fest) {
    strand(desk, -width * 0.49, 0, 0.992, 0.697, 0.194)
    strand(desk, 0, width * 0.49, 0.992, 0.697, 0.194)
  }
  label(
    desk,
    0,
    0.529,
    0.65,
    1.984,
    0.331,
    words(
      jet ? 'P A C I F I C A' : 'S K Y W A R D',
      0.637,
      '#fff2cd',
      jet ? '#072e53' : '#143147',
      'DM',
      700,
    ),
  )
  const screens = []
  for (let k of [0, 1]) {
    let x = k ? 0.67 : -0.655
    soft(desk, ink, x, 1.44, 0, 1.108, 0.618, 0.093, 0.044)
    box(desk, metal, x, 1.26, 0, 0.104, 0.298, 0.121)
    box(desk, ink, x, 1.135, 0, 0.414, 0.024, 0.25)
    const screen = label(desk, x, 1.443, 0.076, 1.045, 0.546, words(''), 512)
    const rear = new T.Mesh(screen.geometry, screen.material)
    rear.rotation.y = pi
    rear.position.set(x, 1.443, -0.076)
    desk.add(rear)
    screens.push(screen)
  }
  if (!title && !plus && g0 === 0)
    sign(g, -0.84, 3.24, -3.21, 4.026, 0.923, gate + '     ' + str('Departures', '出发'))
  const stand = group(g, -3.34, 0, -4.5)
  box(stand, brass, 0, 1.53, 0, 1.211, 3.06, 0.348)
  box(stand, ink, 0, 1.531, 0.09, 1.164, 2.99, 0.272)
  label(stand, 0, 2.52, 0.229, 1.062, 0.878, words(gate, 0.877, '#ffd68a', null), 320)
  label(
    stand,
    0,
    1.46,
    -0.18,
    1.12,
    0.42,
    words(str('Hall  →', '大厅  →'), 0.52, '#ffdc87', '#0e2d45'),
  ).rotation.y = pi
  box(stand, light, 0, 1.938, 0.243, 1.04, 0.028, 0.011, 'lit')
  const info = label(stand, 0, 1.39, 0.235, 1.072, 0.937, words(''), 512)
  const wall = g0 === 5 ? group(g, -8.3, 2.77, 9.56) : group(g, 7.12, 2.99, 9.68)
  wall.rotation.y = pi
  soft(wall, brass, 0, 0, 0, 5.02, 2.48, 0.14, 0.055)
  soft(wall, ink, 0, 0, 0.07, 4.98, 2.43, 0.09, 0.04)
  const board = label(wall, 0, 0, 0.123, 4.81, 2.26, words(''), 1024)
  if (summit)
    summitHall(summit, zh, {
      club: !!s.c.club,
      board,
      alpinePrint,
      plant,
      fest,
      phase,
      nextBay: s.c.gates > 6,
      staff: g0 === 6,
    })
  for (const x of [-10.32, 10.32]) {
    if ((s.c.tenant && g0 === 0 && x < 0) || (g0 === 5 && x > 0)) continue
    box(g, oak, x, 2.65, 9.75, 0.41, 5.3, 0.171)
    box(g, light, x, 2.65, 9.64, 0.04, 4.56, 0.026, 'lit')
  }
  block(-3.34, -4.5, 1.13, 0.7)
  const orderTray = group(root, a1 - 9.32, 1.129, 2.086)
  orderTray.rotation.y = pi / 2
  soft(orderTray, 0xab5a2c, 0, 0.023, 0, 0.82, 0.045, 0.418, 0.019)
  const takeaway = group(orderTray, -0.14, 0.064, 0)
  rod(takeaway, cream, 0, 0.127, 0, 0.096, 0.254, 0.128)
  rod(takeaway, pine, 0, 0.142, 0, 0.121, 0.114, 0.13)
  const lid = rod(takeaway, ink, 0, 0.257, 0, 0.138, 0.036)
  const foodBag = group(orderTray, 0.15, 0.178, 0)
  soft(foodBag, 0xdba465, 0, 0, 0, 0.25, 0.275, 0.158, 0.017)
  label(foodBag, 0, 0.016, 0.085, 0.157, 0.117, words('P', 0.83, '#153d38', null, 'Fraunces'), 128)
  const steam = Array.from({ length: 5 }, () =>
    ball(orderTray, 0xffeed2, 0, 0, 0, 0.012, 0.023, 0.012, 'lit'),
  )
  if (installation) batch(installation)
  if (plus) batch(desk)
  const assemble = projects(root, s, zh, bought, block)
  batch(g)
  // Flat text surfaces have their own refresh cycle, independent of frames.
  let stamp = ''
  function refresh() {
    const time = nowTime(s.clock),
      flight = s.f.number,
      count = boarded(s),
      status = s.report
        ? str('Cancelled', '已取消')
        : finalCall(s)
          ? str('Final call', '最后召集')
          : {
              arrival: str('Scheduled', '计划中'),
              boarding: s.delay
                ? str('Boarding +3 min', '登机中 · 延误 3 分钟')
                : str('Boarding', '登机中'),
              closed: str('Closed', '已关闭'),
              cancel: str('Cancelled', '已取消'),
              debrief: str('Departed', '已离港'),
            }[s.stage]
    const otherCount = neighbor ? boarded(neighbor) : 0
    const otherStatus =
      neighbor &&
      {
        arrival: str('Scheduled', '计划中'),
        boarding: str('Boarding', '登机中'),
        closed: str('Closed', '已关闭'),
        departed: str('Departed', '已离港'),
        inbound: str('Taxiing in', '滑入机位'),
        unloading: str('Arrivals', '旅客下机'),
        service: str('Servicing', '整备中'),
      }[neighbor.stage]
    const key = [
      time,
      count,
      status,
      s.notice.length,
      otherStatus,
      s.c.learned?.flightList,
      s.dispatch?.ramp,
      s.dispatch?.cabin,
      s.dispatch?.pending?.key,
      otherCount,
      neighbor?.f.number,
    ].join()
    if (stamp === key) return
    stamp = key
    const map = board.material.map,
      ctx = map.image.getContext('2d')
    ctx.fillStyle = '#0c2336'
    ctx.fillRect(0, 0, 1024, 500)
    ctx.fillStyle = '#205366'
    ctx.fillRect(0, 0, 1024, 114)
    function draw(txt, x, y, size, color = '#fff6e0', width = 910) {
      ctx.textAlign = 'left'
      ctx.fillStyle = color
      ctx.font = '750 ' + size + 'px DM'
      ctx.fillText(txt, x, y, width)
    }
    draw(str('Departures', '出发航班'), 36, 77, 64)
    draw(time, 784, 77, 64, '#ffcf79')
    if (neighbor) {
      const flights = [
        [s.f, status, count, finalCall(s)],
        [neighbor.f, otherStatus, otherCount, false],
      ]
      flights.forEach(([f, label, num, urgent], i) => {
        const y = 119 + i * 181
        ctx.fillStyle = urgent ? '#9e3522' : i === 0 ? '#173c50' : '#102c40'
        ctx.fillRect(0, y, 1024, 177)
        draw(f.gate, 30, y + 114, 80, '#ffd26a', 139)
        draw(f.number, 187, y + 58, 41, '#9acfd1', 480)
        draw(ports[f.port][+zh], 187, y + 137, 65, '#fff6e0', 430)
        draw(label, 658, y + 76, 48, urgent ? '#fff8dc' : '#ffcf79', 341)
        draw(num + ' / ' + total(i ? neighbor : s), 658, y + 138, 40, '#c3eee2', 320)
      })
      const m = partnerBoard.material.map,
        pct = m.image.getContext('2d')
      pct.fillStyle = '#132e46'
      pct.fillRect(0, 0, 384, 350)
      pct.fillStyle = neighbor.stage === 'boarding' ? '#087560' : '#43436e'
      pct.fillRect(0, 0, 384, 88)
      pct.textAlign = 'center'
      for (const [msg, y, size, ink] of [
        [neighbor.f.number, 62, 51, '#fff5dc'],
        [ports[neighbor.f.port][+zh], 165, 56, '#ffda81'],
        [otherStatus, 239, 42, '#fff5dc'],
        [otherCount + ' / ' + total(neighbor), 311, 49, '#9de4df'],
      ]) {
        pct.fillStyle = ink
        pct.font = '700 ' + size + 'px DM'
        pct.fillText(msg, 192, y, 358)
      }
      m.needsUpdate = true
    } else {
      draw(flight, 36, 205, 60, '#9acfd1')
      draw(gate, 809, 250, 133, '#ffcf79', 188)
      draw(ports[s.f.port][+zh], 36, 322, 103, '#fff6e0', 725)
      ctx.fillStyle = finalCall(s) ? '#ab3923' : '#254052'
      ctx.fillRect(0, 372, 1024, 119)
      draw(status, 36, 450, 61, '#ffcf79', 579)
      if (s.f.kind !== 'cancel')
        draw(str('Aboard  ', '已登机  ') + count + ' / ' + total(s), 654, 446, 44, '#c3eee2', 340)
    }
    map.needsUpdate = true
    ;[...screens, info].forEach((o, i) => {
      const m = o.material.map,
        c = m.image.getContext('2d'),
        w = c.canvas.width,
        h = c.canvas.height
      c.textAlign = 'left'
      c.textBaseline = 'alphabetic'
      c.fillStyle = '#0f263b'
      c.fillRect(0, 0, w, h)
      c.fillStyle = finalCall(s) ? '#af3a21' : '#18625b'
      c.fillRect(0, 0, w, 0.242 * h)
      c.fillStyle = '#f6e6cb'
      c.font = '600 ' + Math.round(h * 0.118) + 'px DM'
      c.fillText(
        i === 1 ? str('Operations', '运行') : (jet ? 'PACIFICA · ' : '') + flight,
        20,
        h * 0.166,
      )
      c.font = '700 ' + Math.round(h * 0.178) + 'px DM'
      c.fillStyle = '#ffdc97'
      c.fillText(i === 1 ? time : ports[s.f.port][+zh], 19, h * 0.534, w - 38)
      c.fillStyle = '#e4efec'
      c.font = '600 ' + Math.round(h * 0.131) + 'px DM'
      c.fillText((i === 1 ? gate : count + '/' + total(s)) + '   ' + status, 20, h * 0.811, w - 34)
      if (i === 0 && s.dispatch?.induction && s.stage === 'arrival' && s.guided !== false) {
        const d = s.dispatch
        const rows = [
          [str('Manifest', '旅客名单'), s.c.learned?.flightList],
          [str('Ramp ready', '机坪就绪'), d.ramp],
          [str('Cabin ready', '客舱放行'), d.cabin],
        ]
        c.fillStyle = '#0e2b42'
        c.fillRect(0, h * 0.245, w, h * 0.755)
        rows.forEach(([name, ok], k) => {
          const next = !ok && (k === 0 || rows[k - 1][1])
          const y = h * (0.267 + k * 0.243)
          c.fillStyle = ok ? '#096d59' : next ? '#f2b843' : '#28445f'
          c.fillRect(9, y, w - 18, 0.214 * h)
          c.fillStyle = next ? '#06233b' : 'white'
          c.fillText(name, 25, y + h * 0.153)
          c.fillText(ok ? '✓' : next ? '›' : '–', w - 60, y + h * 0.153)
        })
      }
      m.needsUpdate = true
    })
  }
  refresh()
  const weather = new T.BufferGeometry(),
    points = []
  for (let i = 0; i < 1050; i++)
    points.push(Math.random() * 45 - 22, Math.random() * 13, -7.25 - Math.random() * 22)
  weather.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  const flakes = new T.Points(
    weather,
    new T.PointsMaterial({
      color: 0xfffbeb,
      size: phase === 3 ? 0.024 : 0.056,
      transparent: true,
      opacity: 0.78,
    }),
  )
  flakes.visible = !title && (s.f.sky === 2 || s.f.sky === 3)
  root.add(flakes)
  flakes.userData.unique = true
  return {
    root,
    horizon,
    operations,
    b1,
    walks,
    store,
    obstacles,
    left: left + 0.42,
    right: right - 0.42,
    update(t, buildTime) {
      walks.update(t)
      if (exhibit) exhibit(buildTime == null || buildTime >= 13.3, t)
      updateTagged()
      assemble(buildTime)
      updateReaders(t)
      if (runStand) runStand(t)
      if (installation) {
        const ready = buildTime == null ? 1 : ease((buildTime - 5.25) / 2.14)
        installation.visible = ready > 0
        installation.scale.y = Math.max(0.001, ready)
      }
      if (plus && s.c.works === 'gate')
        desk.scale.x = buildTime == null ? 1 : 0.862 + 0.138 * ease((buildTime - 1.55) / 1.61)
      const tray = s.tray,
        hand = s.servedAt == null ? 0 : s.elapsed - s.servedAt
      const justServed = s.servedAt != null && hand < 2.5
      orderTray.visible = !!(justServed || (tray && (tray.drink != null || tray.food != null)))
      if (orderTray.visible) {
        orderTray.position.x = a1 - 9.32 + (justServed ? 0.3 * Math.sin(hand * 1.24) : 0)
        foodBag.visible = justServed || tray?.food != null
        takeaway.visible = justServed || tray?.drink != null
        lid.visible = justServed || !!tray?.fill
        steam.forEach((o, i) => {
          const u = (t * 0.6 + i * 0.2) % 1
          o.visible = takeaway.visible && !lid.visible && tray.start != null
          o.position.set(-0.14 + 0.053 * Math.sin(u * 11), 0.349 + u * 0.253, 0)
          o.scale.set(0.019 * (1 - u), 0.036 * (1 - u), 0.016 * (1 - u))
        })
      }
      if (s.earlyNews && !title) {
        const mist = ease((s.elapsed - s.earlyNews.at) / 8)
        horizon.material.color.setRGB(1 - mist * 0.28, 1 - mist * 0.21, 1 - mist * 0.12)
      }
      horizon.position.x = title ? 3.32 : s.pose.x
      horizon.position.z = title ? 3.13 : s.pose.z
      refresh()
      if (flakes.visible) {
        const v = weather.attributes.position
        for (let i = 0; i < v.count; i++)
          v.setY(i, (points[i * 3 + 1] + 13 - ((t * (phase === 3 ? 6 : 1.28)) % 13)) % 13)
        v.needsUpdate = true
      }
      updateAirfield(t)
      stairs()
      if (gallery) gallery()
      doors()
      let depart = taxiTime(s)
      plane.plane.visible = !s.result || !!s.report
      plane.update(
        t,
        depart,
        title ? 0 : openFraction(s, depart),
        neighbor && otherX(s) < 0
          ? eastTaxi(standSize(s), 0.49 * Math.max(0, depart - 6.2) ** 2)
          : undefined,
      )
    },
  }
}

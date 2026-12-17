import { showcase } from './showcase.js'
import { situationBoard, staffLift, walnutLockers } from './roomFittings.js'
import { marks } from './honours.js'
import { box, soft, rod, ball, group, label, words, shade, pi } from './shapes.js'
import { gates } from './layout.js'
import { people, ports, nowTime } from './state.js'
import { luggage, checkedInBag } from './actors.js'

const ink = 0x102c44,
  teal = 0x116865,
  oak = 0xae6535,
  honey = 0xe3a255,
  brass = 0xe4a83f,
  milk = 0xffedd1,
  linen = 0xe2d5bb,
  sun = 0xffdb92
function panel(g, x, y, z, w, h, text, angle = 0, paint = ink) {
  const a = group(g, x, y, z)
  a.rotation.y = angle
  soft(a, brass, 0, 0, 0, w, h, 0.08, 0.038)
  soft(a, paint, 0, 0, 0.035, w - 0.052, h - 0.052, 0.05, 0.019)
  label(a, 0, 0, 0.062, w - 0.11, h - 0.075, words(text, 0.59, '#fff2cd', null), 512)
}
function flutes(g, x, z, width, h, base = 0) {
  box(g, oak, x, base + h / 2, z, width, h, 0.12)
  const n = Math.floor(width / 0.164)
  for (let i = 0; i < n; i++)
    box(
      g,
      i % 4 ? 0xc78248 : 0xb26d3b,
      x + width * ((i + 0.5) / n - 0.5),
      base + h / 2,
      z,
      width / n - 0.018,
      h,
      0.176,
    )
}
function staffBoard(s, zh) {
  return (c, w, h) => {
    const t = (en, cn) => (zh ? cn : en)
    c.fillStyle = '#0d2d45'
    c.fillRect(0, 0, w, h)
    c.textAlign = 'left'
    c.textBaseline = 'middle'
    const text = (message, x, y, size, color, width = 1) => {
      c.fillStyle = color
      c.font = '750 ' + h * size + 'px DM, sans-serif'
      c.fillText(message, w * x, h * y, w * width)
    }
    text(t('DUTY ROSTER', '值班表'), 0.05, 0.125, 0.112, '#ffdd93')
    c.textAlign = 'right'
    text(t('DAY ', '第 ') + s.c.day + t('', ' 天'), 0.95, 0.125, 0.091, '#a4e4d7')
    c.fillStyle = '#2a5069'
    c.fillRect(0.05 * w, 0.23 * h, 0.9 * w, 0.005 * h)
    c.textAlign = 'left'
    text(s.f.gate, 0.045, 0.44, 0.294, '#fff5df')
    text(s.f.number + '   ·   ' + nowTime(s.f.start), 0.29, 0.367, 0.105, '#9bcad2')
    text(ports[s.f.port][+!!zh], 0.29, 0.527, 0.157, '#fff5df', 0.67)
    c.fillStyle = '#ffbf4d'
    c.fillRect(0.05 * w, 0.68 * h, 0.9 * w, 0.245 * h)
    c.textAlign = 'center'
    text(
      s.checkIn === 'working' ? t('On duty   ✓', '已打卡   ✓') : t('Clock in   →', '打卡上班   →'),
      0.5,
      0.805,
      0.147,
      '#0c2b43',
    )
  }
}
function poster(parent, x, zh, season) {
  const a = group(parent, x, 1.7, 16.29)
  a.rotation.y = pi
  soft(a, brass, 0, 0, 0, 1.46, 1.87, 0.08, 0.03)
  label(
    a,
    0,
    0,
    0.044,
    1.39,
    1.8,
    (c, w, h) => {
      c.fillStyle = season ? '#e57641' : '#278e9f'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#ffe8a5'
      c.beginPath()
      c.arc(0.73 * w, 0.415 * h, 0.15 * w, 0, 2 * pi)
      c.fill()
      for (let i = 0; i < 3; ++i) {
        const y = h * (0.4 + i * 0.18),
          peak = (i === 1 ? 0.73 : 0.34) * w
        c.fillStyle = ['#e5f4e9', '#4d8e9a', '#132f47'][i]
        c.beginPath()
        c.moveTo(0, y + 0.18 * h)
        c.lineTo(peak, y)
        c.lineTo(w, y + 0.22 * h)
        c.lineTo(w, h)
        c.lineTo(0, h)
        c.fill()
      }
      c.fillStyle = '#fff3d9'
      c.textAlign = 'center'
      c.font = '750 ' + w * 0.12 + 'px DM, sans-serif'
      c.fillText(
        season ? (zh ? '日落时分' : 'SUNSET') : zh ? '高山之上' : 'SUMMIT',
        w * 0.5,
        h * 0.207,
      )
    },
    320,
  )
}
function lockers(g, zh) {
  const row = group(g, -4.33, 0, 13.25)
  row.rotation.y = pi / 2
  box(row, ink, 0, 1.025, 0.244, 4.74, 2.05, 0.48)
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 0.52
    soft(row, i % 3 ? teal : 0x255266, x, 1.063, 0.479, 0.506, 1.905, 0.083, 0.031)
    for (let j = 0; j < 3; j++) box(row, ink, x, 1.84 - j * 0.05, 0.524, 0.24, 0.022, 0.014)
    box(row, ink, x + 0.152, 1.05, 0.527, 0.092, 0.226, 0.034)
    rod(row, brass, x + 0.15, 1.09, 0.557, 0.03, 0.032).rotation.x = pi / 2
    box(row, linen, x, 1.52, 0.525, 0.178, 0.067, 0.019)
    box(row, 0x455660, x, 1.52, 0.537, 0.077, 0.017, 0.013)
  }
  box(row, oak, 0, 2.09, 0.255, 4.84, 0.09, 0.58)
  panel(row, 0, 2.43, 0.08, 2.55, 0.41, zh ? '员工储物柜' : 'Staff lockers')
}
function worktop(g, zh) {
  const desk = group(g, 4.33, 0, 13.23)
  desk.rotation.y = -pi / 2
  soft(desk, teal, 0, 0.423, 0.23, 3.89, 0.843, 0.485, 0.037)
  soft(desk, honey, 0, 0.886, 0.309, 4.03, 0.087, 0.673, 0.042)
  for (const x of [-1.27, 0, 1.27]) {
    box(desk, oak, x, 0.44, 0.486, 1.243, 0.74, 0.055)
    soft(desk, brass, x, 0.721, 0.527, 0.348, 0.033, 0.031, 0.01)
  }
  panel(desk, 0, 2.48, 0.084, 2.98, 0.43, zh ? '值班简报' : 'Shift briefing')
  box(desk, oak, 0, 1.604, 0.076, 3.79, 1.105, 0.079)
  box(desk, 0xc88b53, 0, 1.604, 0.126, 3.68, 1.013, 0.031)
  for (let i = 0; i < 6; i++) {
    const a = group(desk, (i - 2.5) * 0.562, 1.66 + (i % 3) * 0.038, 0.151)
    a.rotation.z = ((i % 3) - 1) * 0.079
    box(a, i % 2 ? linen : 0xb6e5d6, 0, 0, 0, 0.407, 0.567, 0.018)
    box(a, teal, 0, 0.156, 0.013, 0.309, 0.068, 0.01)
    for (let j = 0; j < 4; j++)
      box(a, 0x856f58, -0.022, 0.056 - j * 0.062, 0.014, j === 3 ? 0.18 : 0.267, 0.013, 0.009)
    ball(a, 0xe03d2a, 0, 0.232, 0.022, 0.023)
  }
  for (let i = 0; i < 4; i++)
    box(desk, [ink, teal, linen, brass][i], 0.93 + i * 0.108, 1.09, 0.25, 0.099, 0.307, 0.32)
  for (const x of [-1.15, -0.9]) {
    rod(desk, milk, x, 1.023, 0.389, 0.067, 0.184, 0.076)
    rod(desk, 0x553b29, x, 1.112, 0.389, 0.068, 0.011)
  }
}

// Preserve a 7 m wide clear floor and keep the lectern beyond z=15.4.
export function staffRoom(g, xx, s, zh) {
  const room = group(g, xx, 0, 0)
  const hasLift = s.c.gates >= 6
  const airport = s.c.airport
  const emblem = marks[airport?.logo] || '▲'
  const code = airport?.code || 'SWD'
  const name = airport?.name || (zh ? '高山机场' : 'Alpine Regional')
  box(room, ink, 0, -0.055, 13.25, 8.8, 0.1, 6.5)
  for (let x = 0; x < 8; x++)
    for (let j = 0; j < 6; j++)
      box(
        room,
        (j + x) % 2 ? 0x365a61 : 0x34545d,
        (x - 3.5) * 1.1,
        -0.004,
        10 + ((j + 0.5) * 6.5) / 6,
        1.095,
        0.009,
        6.5 / 6 - 0.005,
      )
  box(room, 0x18635d, 0, 0.005, 13.13, 2.36, 0.008, 6.25)
  box(room, linen, 0, 3.406, 13.25, 8.8, 0.16, 6.58)
  // Two public-facing trophy cabinets frame a continuous entrance. There is
  // no solid back wall across the center path, including at Summit Hall.
  for (const side of [-1, 1]) {
    box(room, linen, side * 2.86, 1.7, 16.49, 3.08, 3.4, 0.17)
    box(room, ink, side * 1.31, 1.338, 16.49, 0.162, 2.676, 0.311)
    for (const back of [-1, 1])
      box(room, brass, side * 1.31, 1.31, 16.49 + back * 0.161, 0.062, 2.62, 0.04)
  }
  box(room, linen, 0, 3.01, 16.49, 2.64, 0.78, 0.17)
  box(room, ink, 0, 2.646, 16.49, 2.81, 0.142, 0.363)
  panel(room, 0, 2.97, 16.71, 4.04, 0.548, zh ? '↑  员工室' : '↑  Staff room', 0, teal)
  box(room, sun, 0, 2.562, 16.5, 2.59, 0.027, 0.236, 'lit')
  box(room, teal, 0, 0.007, 16.45, 2.46, 0.011, 0.82)
  for (const z of [16.27, 16.63]) box(room, brass, 0, 0.019, z, 2.44, 0.008, 0.044)
  // Insets turn left toward the physical clock-in screen.
  for (const side of [-1, 1]) {
    for (const z of [15.58, 14.83])
      box(room, 0xffcc52, side * 0.175, 0.025, z, 0.43, 0.01, 0.088, 'lit').rotation.y = -side * 0.6
    box(room, 0xffcc52, -0.636, 0.025, 13.53 + side * 0.176, 0.088, 0.01, 0.43, 'lit').rotation.y =
      side * 0.61
  }
  box(room, linen, 0, 4.19, 10, 2.5, 2.84, 0.23)
  flutes(room, 0, 9.743, 2.55, 2.46, 2.76)
  box(room, ink, 0, 2.764, 10, 2.79, 0.114, 0.53)
  box(room, sun, 0, 2.7, 10, 2.5, 0.019, 0.12, 'lit')
  for (const d of [-1, 1]) {
    const x = 4.41 * d
    box(room, linen, x, 1.7, 13.25, 0.14, 3.4, 6.54)
    box(room, ink, d * 2.83, 1.66, 10.125, 3.157, 3.32, 0.081)
    box(room, oak, x * 0.947, 3.04, 13.25, 0.349, 0.579, 6.41)
    box(room, sun, x * 0.93, 2.731, 13.25, 0.106, 0.042, 6.31, 'lit')
    box(room, brass, 1.106 * d, 0.011, 13.13, 0.023, 0.006, 6.23)
    flutes(room, d * 2.955, 9.743, 3.409, 5.22)
    box(room, ink, d * 1.313, 1.384, 10, 0.14, 2.77, 0.54)
    box(room, brass, d * 1.327, 1.384, 9.71, 0.058, 2.77, 0.048)
    box(room, brass, d * 1.327, 1.384, 10.286, 0.058, 2.77, 0.048)
    poster(room, d * 2.84, zh, d > 0)
    soft(room, ink, d * 2.86, 0.257, 16.01, 2.28, 0.492, 0.582, 0.042)
    soft(room, d > 0 ? 0xbf6237 : teal, d * 2.86, 0.538, 16.01, 2.32, 0.132, 0.645, 0.059)
    shade(room, d * 2.86, 15.96, 3, 0.94, 0.56, 0.013)
  }
  for (let i = -6; i <= 6; ++i)
    box(room, i % 2 ? oak : honey, i * 0.224, 3.28, 13.25, 0.159, 0.122, 6.46)
  for (const z of [11.4, 13.25, 15.1]) {
    for (const d of [-1, 1]) {
      box(room, ink, d * 2.47, 3.301, z, 1.54, 0.064, 0.249)
      box(room, milk, d * 2.47, 3.264, z, 1.48, 0.028, 0.195, 'lit')
    }
  }
  panel(room, 0, 3.24, 9.53, 3.89, 0.71, zh ? '员工休息室' : 'Staff room', pi)
  panel(room, 0, 2.995, 10.213, 3.55, 0.437, '↑  ' + s.f.gate + (zh ? ' 登机口' : '   Departures'))
  panel(room, -2.79, 2.747, 10.234, 2.6, 0.422, zh ? '值班表  ↓' : 'Duty roster  ↓', 0, teal)
  if (hasLift) staffLift(room, zh)
  else panel(room, 2.8, 1.72, 10.21, 2.03, 0.491, emblem + '    ' + code)
  showcase(room, s, zh)
  if (s.c.staffRoom?.lockers) walnutLockers(room, zh)
  else lockers(room, zh)
  if (s.c.staffRoom?.briefing) situationBoard(room, s, zh)
  else worktop(room, zh)
  panel(room, 0, 2.869, 16.23, 4.19, 0.462, emblem + '  ' + code + '    ' + name, pi, teal)
  const board = group(room, -2.79, 0, 10.22)
  soft(board, ink, 0, 1.651, 0.046, 2.67, 1.566, 0.19, 0.057)
  const paint = staffBoard(s, zh)
  const screen = label(board, 0, 1.65, 0.148, 2.49, 1.393, paint, 896)
  let status = s.checkIn
  screen.onBeforeRender = () => {
    if (status === s.checkIn) return
    status = s.checkIn
    const map = screen.material.map,
      cv = map.image
    paint(cv.getContext('2d'), cv.width, cv.height)
    map.needsUpdate = true
  }
  soft(board, oak, 0, 0.816, 0.29, 2.688, 0.079, 0.502, 0.038)
  for (const d of [-1, 1]) box(board, ink, d * 1.1, 0.407, 0.27, 0.113, 0.814, 0.38)
  soft(board, ink, 0.83, 0.919, 0.319, 0.327, 0.129, 0.349, 0.044)
  box(board, 0x7effbe, 0.83, 0.986, 0.448, 0.212, 0.013, 0.034, 'lit')
  for (const d of [-1, 1]) box(board, brass, d * 1.262, 1.65, 0.153, 0.021, 1.376, 0.014)
}

// Seat covers attach to the existing frame. The headrests and the woven
// rear panels make the change visible from both sides of each seating bank.
function upholstery(g, x, z, angle, n, palette) {
  const row = group(g, x, 0, z)
  row.rotation.y = angle
  for (let i = 0; i < n; ++i) {
    const at = (i - (n - 1) / 2) * 1.02
    soft(row, palette.seat, at, 0.496, 0.023, 0.906, 0.161, 0.75, 0.069)
    const back = group(row, at, 0.846, -0.33)
    back.rotation.x = -0.135
    soft(back, palette.seat, 0, 0, 0.006, 0.916, 0.727, 0.187, 0.069)
    soft(back, palette.accent, 0, 0.251, 0.077, 0.854, 0.159, 0.098, 0.045)
    soft(back, palette.deep, 0, 0.035, -0.101, 0.874, 0.627, 0.071, 0.035)
    box(back, palette.accent, 0, 0.209, -0.142, 0.784, 0.054, 0.021)
  }
}
const themes = {
  cedar: { deep: 0x174137, seat: 0xb85a2b, accent: 0xffca74, frame: 0x803b20, glow: 0xffcf81 },
  glacier: { deep: 0x12366a, seat: 0x2168aa, accent: 0x8ae9ee, frame: 0x39739c, glow: 0xbefaff },
}

export function finishGate(g, xx, s, zh, a) {
  const key = s.c.facilities?.[gates[a]]
  if (key !== 'cedar' && key !== 'glacier') return
  const tone = themes[key],
    cedar = key === 'cedar',
    wing = group(g, xx, 0, 0)
  const title = cedar ? (zh ? '雪松厅' : 'Cedar Lounge') : zh ? '冰川厅' : 'Glacier Lounge'
  upholstery(wing, -7.63, -1.77, 0, 3, tone)
  upholstery(wing, -10.98, -4.03, pi / 2, 2, tone)
  if (!(s.f.international && !xx)) upholstery(wing, 7.41, 2.63, pi, 5, tone)
  // Timber baffles or folded ice-blue coffers over the public aisle. Keep
  // every suspended fitting above the gate-to-gate sightline.
  box(wing, tone.deep, 0, 5.24, 1.88, 21.53, 0.153, 5.54)
  for (const side of [-1, 1]) {
    box(wing, tone.frame, 0, 5.06, 1.88 + side * 2.72, 21.73, 0.301, 0.131)
    box(wing, tone.glow, 0, 4.904, 1.88 + side * 2.72, 21.63, 0.022, 0.09, 'lit')
    for (let j = 0; j < 2; j++) {
      const z = 2.63 + side * (0.93 - j * 0.064)
      box(wing, j ? tone.accent : tone.deep, 7.41, 0.014, z, 5.45, 0.006, j ? 0.027 : 0.081)
    }
  }
  if (cedar) {
    for (let j = -32; j <= 32; ++j) {
      const x = j * 0.321,
        h = 0.35 + 0.155 * Math.cos(x * 1.08)
      box(wing, j % 2 ? honey : oak, x, 5.17 - h / 2, 1.88, 0.148, h, 5.287)
      if (!(j % 4)) box(wing, tone.glow, x, 5.163 - h, 1.88, 0.059, 0.022, 5.06, 'lit')
    }
  } else {
    for (let i = -5; i <= 5; i++) {
      for (const sign of [-1, 1]) {
        const rib = group(wing, i * 1.872 + sign * 0.468, 4.997, 1.88)
        rib.rotation.z = sign * 0.304
        box(rib, sign === 1 ? 0x76afd1 : 0xc2d9e0, 0, 0, 0, 0.969, 0.122, 5.283)
        box(rib, tone.glow, sign * 0.394, -0.069, 0, 0.085, 0.025, 5.219, 'lit')
      }
    }
  }
  // B1 uses its own overhead group signs in the gallery.
  if (s.f.international && !xx) return
  // The lounge marker and two matching pendant clusters sit over the seats.
  const marker = group(wing, 7.41, 3.46, 2.63)
  for (const side of [-1, 1]) {
    rod(marker, tone.frame, side * 1.56, 0.72, 0, 0.021, 1.471)
    for (let j = 0; j < 3; ++j) {
      const x = side * (2.15 + j * 0.231),
        h = 0.42 + j * 0.216
      const y = 4.655 - h
      rod(wing, tone.frame, x + 7.41, 4.74 - h / 2, 2.63, 0.013, h + 0.181)
      rod(wing, tone.accent, x + 7.41, y + 0.023, 2.63, 0.08, 0.074)
      if (cedar) ball(wing, tone.glow, x + 7.41, y - 0.1, 2.63, 0.121, 0.133, 0.121, 'lit')
      else rod(wing, tone.glow, x + 7.41, y - 0.119, 2.63, 0.056, 0.241, 0.083, 'lit')
    }
  }
  soft(marker, tone.deep, 0, 0, 0, 3.784, 0.739, 0.185, 0.077)
  for (const side of [-1, 1]) {
    box(marker, tone.accent, 0, -0.296, side * 0.093, 3.626, 0.033, 0.016)
    label(
      marker,
      0,
      0.027,
      side * 0.098,
      3.49,
      0.529,
      words(gates[a] + '   ·   ' + title, 0.596, '#fff3d5', null),
      512,
    ).rotation.y = side === 1 ? 0 : pi
  }
  for (const x of [-9.11, -4.55, 6.05, 10.57]) {
    rod(wing, tone.frame, x, 2.25, -6.52, 0.208, 3.44)
    for (const y of [0.62, 3.9]) rod(wing, tone.accent, x, y, -6.52, 0.22, 0.066)
    box(wing, tone.glow, x, 2.25, -6.312, 0.045, 3.059, 0.014, 'lit')
  }
}

// Collect tagged cabin bags in the gap between desk and reader. The passenger
// and the desk use a single handover condition, including after a reload.
export function checkedBags(root, s) {
  const tagged = new Map()
  return function updateCheckedBags() {
    if (s.stage !== 'boarding') {
      for (const item of tagged.values()) item.visible = false
      return
    }
    let slot = 0
    for (const p of s.ps) {
      if (!checkedInBag(p)) continue
      const piece = p.checked?.find((b) => b.gateAt != null)
      if (piece && piece.status !== 'ground') {
        if (tagged.has(p.id)) tagged.get(p.id).visible = false
        continue
      }
      let item = tagged.get(p.id)
      if (!item) {
        item = group(root)
        const bag = luggage(item, people[p.id][5])
        bag.userData.handle(0.65)
        item.scale.setScalar(p.id === 7 ? 0.84 : 0.78)
        // Gate-check tag looped over the short handle, visible from the line.
        box(item, 0xfff8d6, -0.035, 0.68, 0.078, 0.085, 0.011, 0.169)
        box(item, 0xfff8d6, -0.035, 0.536, 0.161, 0.085, 0.292, 0.012)
        box(item, 0xf56a22, -0.035, 0.463, 0.169, 0.084, 0.066, 0.008)
        for (let i = 0; i < 4; i++)
          box(item, ink, -0.035, 0.594 - i * 0.017, 0.169, 0.061, 0.008, 0.006)
        tagged.set(p.id, item)
      }
      item.visible = true
      item.position.set(1.37, 0, -3.08 - 0.305 * slot++)
    }
  }
}

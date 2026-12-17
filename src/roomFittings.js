import { box, soft, rod, group, ball, label, words, pi, glow, shade } from './shapes.js'
import { boarded, nowTime, ports, total } from './state.js'

const teal = 0x0a5956,
  brass = 0xe5a449,
  warm = 0xffdd89,
  oak = 0xb86a37,
  navy = 0x102d45,
  dark = 0x532d25

export function staffLift(room, zh) {
  const lift = group(room, 2.95, 0, 10.194)
  soft(lift, navy, 0, 1.245, 0, 2.53, 2.49, 0.087, 0.028)
  for (const side of [-1, 1]) {
    box(lift, brass, side * 1.219, 1.233, 0.061, 0.075, 2.466, 0.047)
    box(lift, 0x6c8c96, side * 0.458, 1.143, 0.067, 0.89, 2.287, 0.043)
    box(lift, 0x97b5be, side * 0.464, 1.623, 0.093, 0.828, 0.878, 0.012)
    for (let j = 0; j < 3; j++)
      box(lift, 0xcce3e4, side * 0.458, 1.664 + 0.061 * j, 0.107, 0.876, 0.02, 0.008)
    box(lift, warm, side * 0.953, 1.22, 0.055, 0.031, 2.33, 0.021, 'lit')
  }
  box(lift, navy, -1.074, 1.38, 0.089, 0.196, 0.341, 0.053)
  rod(lift, 0x54ffcc, -1.077, 1.393, 0.133, 0.074, 0.041, 0.074, 'lit').rotation.x = pi / 2
  glow(lift, -1.077, 1.391, 0.176, 0.358, '#86ffdc')
  label(
    lift,
    0,
    1.397,
    0.126,
    1.52,
    0.429,
    words(zh ? '↑  观景台' : '↑  Sky deck', 0.654, '#fff4c6', '#085d5f'),
    384,
  )
  box(lift, navy, 0, 2.726, 0, 2.47, 0.507, 0.087)
  label(
    lift,
    0,
    2.721,
    0.053,
    2.323,
    0.454,
    words(zh ? '搭乘电梯 ↑' : 'Take lift ↑', 0.61, '#ffdd8a', null),
    384,
  )
  shade(lift, 0, 0.09, 2.5, 0.736, 0.31)
}

export function walnutLockers(room, zh) {
  const row = group(room, -4.33, 0, 13.25)
  row.rotation.y = pi / 2
  box(row, dark, 0, 1.236, 0.199, 4.95, 2.473, 0.395)
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 0.589
    soft(row, i % 2 ? 0x834123 : 0x994e2d, x, 1.121, 0.422, 0.574, 1.947, 0.077, 0.031)
    for (let j = -3; j <= 3; j++)
      box(row, i % 2 ? 0x9a5029 : 0xb06336, x + j * 0.069, 0.578, 0.467, 0.046, 0.742, 0.027)
    for (let j = 0; j < 3; j++) box(row, 0x482329, x, 1.785 + 0.061 * j, 0.466, 0.239, 0.027, 0.018)
    box(row, brass, x, 1.54, 0.471, 0.271, 0.166, 0.023)
    label(row, x, 1.539, 0.486, 0.253, 0.149, words('0' + (i + 1), 0.778, '#ffdb7f', '#1c3746'), 96)
    box(row, brass, x, 1.139, 0.481, 0.412, 0.031, 0.027)
    box(row, navy, x + 0.133, 1.191, 0.49, 0.099, 0.268, 0.041)
    box(row, brass, x + 0.133, 1.215, 0.537, 0.036, 0.183, 0.062)
    box(row, 0x8aded3, x + 0.133, 1.079, 0.519, 0.052, 0.011, 0.029, 'lit')
  }
  for (const d of [-1, 1]) {
    for (let j = 0; j < 3; j++)
      box(row, j === 1 ? brass : oak, d * (2.383 + 0.051 * j), 1.25, 0.418, 0.039, 2.41, 0.16)
    rod(row, brass, 1.928 * d, 2.801, 0.581, 0.016, 0.843)
    ball(row, warm, 1.928 * d, 2.456, 0.581, 0.143, 0.157, 0.143, 'lit')
    glow(row, 1.928 * d, 2.456, 0.59, 0.738, '#ffae4b')
  }
  soft(row, navy, 0, 2.315, 0.452, 4.719, 0.436, 0.113, 0.034)
  label(
    row,
    0,
    2.323,
    0.516,
    3.117,
    0.399,
    words(zh ? '机组储物柜' : 'Crew lockers', 0.718, '#ffe0a1', null, 'Fraunces'),
    384,
  )
  for (const y of [0.097, 2.064, 2.559]) {
    box(row, brass, 0, y, 0.427, 4.968, 0.059, 0.22)
    box(row, warm, 0, y - 0.029, 0.526, 4.861, 0.023, 0.027, 'lit')
  }
  box(room, 0x113952, 0, 0.013, 13.26, 2.849, 0.006, 6.212)
  for (const d of [-1, 1]) {
    for (const u of [1.179, 1.308]) box(room, brass, d * u, 0.018, 13.26, 0.024, 0.004, 6.185)
    for (let i = 0; i < 16; i++)
      box(room, 0x3d8686, d * 1.247, 0.018, 10.339 + i * 0.387, 0.074, 0.004, 0.074).rotation.y =
        pi / 4
  }
}

// Real manifests, including delegated passengers. No parallel counters.
export function briefingRows(s, zh = false) {
  const rows = [s, s.neighbor].filter(Boolean)
  const statuses = {
    boarding: ['Boarding', '登机中'],
    closed: ['Gate closed', '已关闸'],
    cancel: ['Cancelled', '已取消'],
    debrief: ['Departed', '已起飞'],
    arrival: ['Preparing', '准备中'],
    departed: ['Departed', '已起飞'],
    inbound: ['Arriving', '进港中'],
    service: ['Turnaround', '过站准备'],
    unloading: ['Disembarking', '下机中'],
  }
  return rows.map((p) => {
    const stage = p.f.kind === 'cancel' ? 'cancel' : p.result ? 'debrief' : p.stage
    return {
      no: p.f.number,
      gate: p.f.gate,
      name: ports[p.f.port][+!!zh],
      state: (statuses[stage] || statuses.arrival)[+!!zh],
      count: boarded(p),
      booked: total(p),
    }
  })
}

export function situationBoard(room, s, zh) {
  const wall = group(room, 4.31, 0, 13.229)
  wall.rotation.y = -pi / 2
  for (let i = -14; i <= 14; i++)
    box(wall, i % 2 ? dark : oak, i * 0.152, 1.448, 0.049, 0.135, 2.896, 0.084)
  soft(wall, brass, 0, 1.851, 0.136, 3.982, 1.782, 0.135, 0.054)
  soft(wall, navy, 0, 1.851, 0.159, 3.939, 1.735, 0.116, 0.037)
  for (const x of [-2.069, 2.069]) box(wall, warm, x, 1.55, 0.114, 0.045, 2.48, 0.049, 'lit')
  const screen = label(wall, 0, 1.859, 0.223, 3.862, 1.634, () => {}, 896)
  let previous = ''
  const update = () => {
    const rows = briefingRows(s, zh),
      time = nowTime(s.clock ?? s.f.start)
    const sig = time + JSON.stringify(rows)
    if (sig === previous) return
    previous = sig
    const map = screen.material.map,
      canvas = map.image,
      c = canvas.getContext('2d')
    c.save()
    c.scale(canvas.width / 910, canvas.height / 380)
    const rect = (fill, x, y, w, h) => {
      c.fillStyle = fill
      c.fillRect(x, y, w, h)
    }
    const text = (txt, x, y, size, fill, width) => {
      c.fillStyle = fill
      c.textBaseline = 'middle'
      c.font = '800 ' + size + 'px DM, sans-serif'
      c.fillText(txt, x, y, width)
    }
    rect('#0b2539', 0, 0, 910, 380)
    rect('#186d76', 0, 0, 910, 79)
    text(zh ? '航班动态' : 'Flight operations', 25, 41, 39, '#ffe4ab', 546)
    text(time, 747, 41, 38, '#fffbe7', 136)
    const y = rows.length === 1 ? 196 : 137
    for (const [i, r] of rows.entries()) {
      const top = y + i * 129
      rect('#183c53', 8, top - 48, 894, 117)
      rect('#ffbd50', 17, top - 39, 108, 83)
      text(r.gate, 33, top + 5, 55, '#0d2d44', 84)
      text(r.no, 144, top - 9, 39, '#fff6e2', 167)
      text(r.name, 325, top - 9, 39, '#fff6e2', 285)
      text(r.state, 146, top + 32, 29, '#82ded0', 411)
      text(r.count + ' / ' + r.booked, 666, top - 10, 37, '#f7df9c', 194)
      text(zh ? '已登机' : 'On board', 664, top + 29, 26, '#c3dfef', 205)
      rect('#417087', 16, top + 57, 867, 7)
      rect('#ffbf4a', 16, top + 57, (867 * r.count) / Math.max(1, r.booked), 7)
    }
    c.restore()
    map.needsUpdate = true
  }
  update()
  screen.onBeforeRender = update
  soft(wall, teal, 0, 0.418, 0.261, 4.015, 0.836, 0.534, 0.043)
  soft(wall, oak, 0, 0.886, 0.302, 4.164, 0.083, 0.654, 0.038)
  box(wall, warm, 0, 0.816, 0.543, 3.954, 0.031, 0.041, 'lit')
  for (const x of [-1.669, 1.669]) {
    box(wall, navy, x, 0.984, 0.411, 0.346, 0.097, 0.206)
    for (let j of [-1, 1]) {
      box(wall, navy, x + j * 0.081, 1.191, 0.42, 0.094, 0.318, 0.091)
      box(wall, navy, x + j * 0.081, 1.389, 0.42, 0.028, 0.174, 0.031)
      box(wall, 0x75ead4, x + j * 0.081, 1.25, 0.479, 0.074, 0.057, 0.036, 'lit')
    }
  }
}

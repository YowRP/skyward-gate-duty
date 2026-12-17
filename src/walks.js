// Flat moving walks run along the back of the long concourse. The
// central aisle, staff-room doors, all five group lanes and the two ends
// of each terminal stay level and free of barriers.
import { RepeatWrapping } from 'three'
import { gateX } from './layout.js'
import { box, label, words, pi } from './shapes.js'

const speed = 1.6
const width = 0.88
const length = 3.6
const lanes = [
  [6.46, 1],
  [7.43, -1],
]

export function walkSpans(s) {
  const count = s.c.gates
  if (count < 6) return []
  const b1 = gateX(s, 5)
  const spans = [[gateX(s) + 3, b1 - 3]]
  if (count > 6) spans.push([b1 + 14, gateX(s, count - 1) - 3])
  return spans
}

export function walkVelocity(spans, x, z) {
  if (z < 6 || z > 7.9) return 0
  for (const [from, to] of spans) {
    if (x < from || x > to) continue
    for (const [at, dir] of lanes) if (Math.abs(z - at) < width / 2) return dir * speed
  }
  return 0
}

function tread(dir) {
  return (c, w, h) => {
    c.scale(w / 720, h / 176)
    c.fillStyle = dir > 0 ? '#175d63' : '#21496b'
    c.fillRect(0, 0, 720, 176)
    for (let i = 0; i < 18; i++) {
      c.fillStyle = '#112d42'
      c.fillRect(0, i * 10, 720, 2)
    }
    for (let i = 0; i < 8; i++) {
      c.fillStyle = '#102c3c'
      c.fillRect(i * 90, 0, 4, 176)
      c.fillStyle = '#78a4ad'
      c.fillRect(i * 90 + 4, 0, 2, 176)
    }
    const tint = dir > 0 ? '#51f6ce' : '#86cbff'
    c.fillStyle = tint
    c.fillRect(0, 5, 720, 7)
    c.fillRect(0, 164, 720, 7)
    c.translate(360, 88)
    c.scale(dir, 1)
    for (let x of [-65, -12, 41]) {
      c.strokeStyle = x === 41 ? '#fff3cf' : tint
      c.lineWidth = 19
      c.beginPath()
      c.moveTo(x, -51)
      c.lineTo(x + 32, 0)
      c.lineTo(x, 51)
      c.stroke()
    }
  }
}

export function movingWalks(g, s, zh) {
  const spans = walkSpans(s),
    maps = []
  for (const [from, to] of spans) {
    const middle = (from + to) / 2,
      extent = to - from
    for (const [z, dir] of lanes) {
      const face = label(g, middle, 0.019, z, length, width, tread(dir), 512)
      face.rotation.x = -pi / 2
      face.scale.x = extent / length
      face.material.transparent = false
      const map = face.material.map
      map.wrapS = RepeatWrapping
      map.repeat.x = extent / length
      maps.push({ map, dir })
      for (const side of [-1, 1])
        box(g, 0x65727a, middle, 0.011, z + side * 0.462, extent, 0.017, 0.037)
      for (const end of [from, to]) {
        const out = end === from ? -1 : 1
        box(g, 0x637789, end + out * 0.172, 0.011, z, 0.344, 0.014, 0.94)
        box(g, 0xf5bc58, end + out * 0.031, 0.018, z, 0.064, 0.008, 0.933)
        for (let i = -10; i <= 10; i++)
          box(g, 0x2c4152, end + out * 0.19, 0.022, z + i * 0.041, 0.227, 0.003, 0.012)
      }
    }
    // Repeat the walking direction by each gate, along the stationary edge.
    for (let x = from + 3; x < to - 1; x += 12) {
      const end = from < gateX(s, 5) ? 'B1' : s.c.gates === 7 ? 'B2' : 'B' + (s.c.gates - 5)
      const start = from < gateX(s, 5) ? 'A1' : 'B1'
      const tile = label(
        g,
        x,
        0.014,
        5.494,
        3.51,
        0.43,
        words(
          '← ' + start + (zh ? '  自动步道  ' : '  Moving walk  ') + end + ' →',
          0.62,
          '#fff1c6',
          '#154461',
        ),
        384,
      )
      tile.rotation.x = -pi / 2
    }
  }
  return {
    velocity: (x, z) => walkVelocity(spans, x, z),
    update(t) {
      for (const { map, dir } of maps) map.offset.x = -((dir * t * speed) / length) % 1
    },
  }
}

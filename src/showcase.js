import { soft, ball, box, group, rod, label, words, between, pi } from './shapes.js'
import { partner } from './career.js'
import { honours } from './honours.js'
const gold = 0xfdb343,
  ivory = 0xfff1d0,
  navy = 0x0e2742,
  silver = 0xc7e3ed
function miniature(g, id) {
  const a = partner(id)
  const plane = group(g, 0, 0.286, 0)
  plane.rotation.set(0.04, 0.4, 0.13)
  const h = id === 'aurora' ? 0.045 : -0.018
  ball(plane, ivory, 0, 0, 0, 0.317, 0.057, 0.057)
  ball(plane, a.ink, 0, 0, 0.011, 0.319, 0.014, 0.055)
  ball(plane, navy, 0.24, 0.028, -0.002, 0.05, 0.019, 0.043)
  ball(plane, a.ink, -0.251, 0.075, 0, 0.051, 0.116, 0.009).rotation.z = 0.26
  box(plane, a.trim, -0.263, 0.128, 0, 0.074, 0.021, 0.02)
  ball(plane, ivory, -0.225, 0.042, 0, 0.065, 0.01, 0.153)
  ball(plane, ivory, 0, h, 0, 0.077, 0.012, 0.328)
  for (const k of [-1, 1]) {
    ball(plane, a.trim, 0, h, 0.312 * k, 0.048, 0.013, 0.027)
    ball(plane, a.ink, 0.046, h - 0.023, 0.136 * k, 0.095, 0.039, 0.039)
    rod(plane, navy, 0.133, h - 0.023, 0.136 * k, id==='pacifica'?.032:.073, 0.006).rotation.z = pi / 2
    ball(plane, gold, 0.141, h - 0.023, 0.136 * k, 0.018)
    for (let j = -4; j <= 4; j++) ball(plane, navy, j * 0.04, 0.021, k * 0.049, 0.007)
  }
  rod(g, gold, 0, 0.179, 0, 0.011, 0.142, 0.013, 'gold')
}
function cup(g, team) {
  const metal = team ? silver : gold
  rod(g, metal, 0, 0.159, 0, 0.116, 0.072, 0.058, 'gold')
  rod(g, metal, 0, 0.212, 0, 0.025, 0.105, 0.023, 'gold')
  rod(g, metal, 0, 0.348, 0, 0.053, 0.201, 0.142, 'gold')
  rod(g, ivory, 0, 0.445, 0, 0.146, 0.017, 0.146, 'gold')
  rod(g, team ? 0x687f86 : 0xb37218, 0, 0.455, 0, 0.126, 0.006, 0.126, 'gold')
  for (const k of [-1, 1]) {
    let prev = [k * 0.124, 0.412, 0]
    for (let i = 1; i <= 14; i++) {
      const theta = (pi * i) / 14,
        pt = [k * (0.126 + 0.075 * Math.sin(theta) - i * 0.004), 0.349 + 0.064 * Math.cos(theta), 0]
      between(g, metal, prev, pt, 0.011, 'gold')
      prev = pt
    }
  }
  label(
    g,
    0,
    0.362,
    -0.119,
    0.124,
    0.088,
    words(team === 'globe' ? '120' : team ? '20' : '★', 0.82, '#142849', null),
    128,
  ).rotation.y = pi
}
// Two counters flank the staff board. Awards sit on their surfaces and can be revisited.
export function showcase(room, s, zh) {
  const display = s.c.honours || {}
  for (const [i, key] of ['summit', 'teams','globe', 'pine', 'aurora','pacifica'].entries()) {
    if (!display[key]) continue
    const three = i < 3 ? display.globe : display.pacifica
    const g = group(room, (i < 3 ? -2.86 : 2.86) + (three ? (1-i%3)*.716 : (i%3 ? -.52:.52)), 0.604, 15.96)
    if(three) g.scale.setScalar(.78)
    soft(g, navy, 0, 0.061, 0, 0.895, 0.124, 0.505, 0.018)
    box(g, gold, 0, 0.125, 0, 0.877, 0.009, 0.482)
    label(
      g,
      0,
      0.061,
      -0.258,
      0.848,
      0.094,
      words(honours[key][+!!zh], 0.71, '#ffdb90', null),
      512,
    ).rotation.y = pi
    if (i < 3) cup(g, i===2 ? 'globe' : i===1)
    else miniature(g, key)
  }
}

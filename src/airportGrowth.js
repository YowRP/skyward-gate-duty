import { ball, box, glow, group, label, pi, rod, shade, words } from './shapes.js'

// Site development follows earned gate milestones. These are art dimensions,
// not additional fees or aircraft certification thresholds.
export function towerTier(gates) {
  return gates >= 6 ? 3 : gates >= 3 ? 2 : 1
}

export function developTower(g, _root, s) {
  const rank = towerTier(s.c.gates)
  const mast = group(g, -26, 0, -47)
  const ivory = 0xf6eee0,
    navy = 0x163248,
    amber = 0xf2b446
  const height = 7.6 + rank * 3.7
  const radius = 1.64 + rank * 0.563
  const night = s.f.overnight || s.f.sky === 3
  shade(mast, 0, 0, 14, 10, 0.54)
  for (let i = 0; i < 5; i++) {
    const store = group(mast, -24 + i * 7, 0, -8)
    box(store, 0x8e9da5, 0, 0.86, 0, 6, 1.72, 4.5)
    box(store, ivory, 0, 1.72, 0, 6.11, 0.096, 4.66)
    box(store, navy, 0, 0.818, 2.28, 5.612, 1.24, 0.027)
    for (let j = -2; j <= 2; j++)
      box(
        store,
        night ? 0xfdd494 : 0x56869b,
        j * 1.082,
        0.992,
        2.307,
        0.992,
        0.756,
        0.016,
        night ? 'lit' : undefined,
      )
  }
  rod(mast, navy, 0, 0.543, 0, radius + 0.12, 1.088)
  rod(mast, ivory, 0, height / 2, 0, radius * 0.528, height, radius * 0.382)
  for (let i = 0; i < 8; i++) {
    const fin = group(mast)
    fin.rotation.y = (i * pi) / 4
    box(fin, navy, 0, height * 0.51, radius * 0.433, 0.273, height * 0.948, 0.143).rotation.x =
      -Math.atan((radius * 0.143) / height)
    if (rank > 1)
      box(
        fin,
        0x83decb,
        0,
        height * 0.55,
        radius * 0.485,
        0.09,
        height * 0.79,
        0.12,
        'lit',
      ).rotation.x = -Math.atan((radius * 0.143) / height)
  }
  rod(mast, navy, 0, height - 0.18, 0, radius * 0.519, 1.8, radius * 0.956)
  rod(mast, amber, 0, height + 0.71, 0, radius * 1.012, 0.135)
  rod(mast, 0x2c647f, 0, height + 1.546, 0, radius * 0.819, 1.64, radius)
  for (let j = 0; j < 16; j++) {
    const bay = group(mast)
    bay.rotation.y = (j * pi) / 8
    box(bay, navy, 0, height + 1.582, 0.914 * radius, 0.084, 1.77, 0.094).rotation.x = Math.atan(
      (0.181 * radius) / 1.64,
    )
    bay.rotation.y += pi / 16
    box(
      bay,
      night ? 0xffcc79 : 0x69a5bf,
      0,
      height + 1.876,
      0.943 * radius,
      0.306 * radius,
      0.329,
      0.054,
      night ? 'lit' : undefined,
    ).rotation.x = Math.atan((0.181 * radius) / 1.64)
  }
  rod(mast, ivory, 0, height + 2.414, 0, radius * 1.077, 0.237)
  rod(mast, navy, 0, height + 2.598, 0, radius * 0.876, 0.216)
  if (rank === 3) {
    rod(mast, navy, 0, height + 3.052, 0, 0.887, 0.849)
    ball(mast, ivory, 0, height + 4.266, 0, 1.148)
    const towerName = s.c.airport?.code || 'SWD'
    box(mast, navy, 0, height - 1.312, 2.011, 3.202, 1.526, 0.081)
    label(
      mast,
      0,
      height - 1.312,
      2.066,
      3.15,
      1.439,
      words(towerName, 0.828, '#ffdb85', null),
      192,
    )
    rod(mast, amber, 0, 4.384, 0, 1.724, 0.147)
  }
  for (const d of rank === 1 ? [1] : [-1, 1]) {
    const x = radius * 0.633 * d,
      y = height + 4.757
    rod(mast, navy, x, y - 1.079, 0, 0.056, 2.167)
    ball(mast, 0xff4e3d, x, y, 0, 0.113, 0.129, 0.113, 'lit')
    glow(mast, x, y, 0.146, night ? 1.47 : 0.708, '#ff4434')
  }
}

import { group, box, rod, shade, glow, batch, label, words, pi } from './shapes.js'

// Set the service road back from the stand to keep the passenger route legible.
export function airfield(staticSet, root) {
  const g = group(staticSet)
  const ink = 0x263e53,
    glass = 0x3f6174,
    snow = 0xe4e6df,
    marker = 0xf0b347,
    grey = 0x8796a0
  box(g, 0x686f79, 0, -0.019, -34, 184, 0.02, 5.6)
  for (const d of [-1, 1]) box(g, snow, 0, -0.005, -34 + d * 2.68, 184, 0.008, 0.11)
  for (let i = -22; i <= 22; i++) box(g, snow, i * 4, -0.005, -34, 2.1, 0.008, 0.092)
  for (const x of [-31, -9, 11, 29, 47]) {
    const sign = group(g, x, 0, -29.2)
    box(sign, ink, 0, 0.487, 0, 2.32, 0.767, 0.206)
    label(sign, -0.749, 0.49, 0.106, 0.712, 0.668, words('A', 0.81, '#ffc645', '#172336'), 128)
    label(
      sign,
      0.376,
      0.49,
      0.107,
      1.47,
      0.668,
      words(x < 0 ? '←  26' : '08  →', 0.74, '#142331', '#ffbe3f'),
      256,
    )
    for (const d of [-1, 1]) box(sign, grey, d * 0.82, 0.08, 0, 0.11, 0.16, 0.13)
    shade(sign, 0, 0, 4, 1.4)
  }
  for (const x of [-39, -14, 16, 36, 59]) {
    const pole = group(g, x, 0, -37.8)
    rod(pole, grey, 0, 4.05, 0, 0.126, 8.1, 0.064)
    rod(pole, ink, 0, 0.62, 0, 0.15, 1.24)
    box(pole, ink, 0, 8.11, 0, 2.18, 0.33, 0.28)
    for (let n = -2; n <= 2; n++) {
      box(pole, 0xfff4d2, n * 0.425, 8.12, 0.151, 0.345, 0.251, 0.044, 'lit')
    }
    glow(pole, 0, 8.08, 0.2, 2.47, '#ffce84')
  }
  for (const [x, z, h] of [
    [-54, -52, 4.6],
    [-5, -48, 3.4],
    [14, -51, 5],
    [34, -50, 4.2],
    [52, -48, 3.7],
  ]) {
    const hangar = group(g, x, 0, z)
    box(hangar, grey, 0, h / 2, 0, 16, h, 10)
    box(hangar, snow, 0, h, 0, 16.4, 0.27, 10.5)
    box(hangar, ink, 0, h - 0.39, 5.02, 16, 0.57, 0.19)
    for (let k = -3; k <= 3; k++) {
      box(hangar, glass, k * 1.98, (h - 0.81) / 2, 5.06, 1.91, h - 0.82, 0.16)
      box(hangar, snow, k * 1.98, h - 1.03, 5.16, 1.91, 0.28, 0.11)
      box(hangar, 0xffc676, k * 1.98, h - 0.391, 5.19, 1.76, 0.092, 0.083, 'lit')
    }
  }
  // Windsock on the far verge.
  const mast = group(g, 11.5, 0, -37.4)
  rod(mast, grey, 0, 2.7, 0, 0.049, 5.4)
  for (let i = 0; i < 5; i++) {
    rod(
      mast,
      i % 2 ? snow : 0xe85935,
      0.32 + i * 0.36,
      5.14 - i * 0.091,
      0,
      0.28 - i * 0.033,
      0.397,
      0.247 - i * 0.033,
    ).rotation.z = -1.82
  }
  // Luggage tug with a pair of low carts. The return loop stays beyond the sightline.
  const train = group(root, 21, 0, -33)
  const tires = (x, y) => {
    for (const k of [-1, 1])
      for (const d of [-1, 1]) rod(train, ink, x + 0.84 * k, y, d * 0.61, y, 0.18).rotation.x = pi / 2
  }
  tires(0, 0.263)
  box(train, snow, 0, 0.61, 0, 2.69, 0.63, 1.3)
  box(train, marker, 0, 0.782, 0, 2.72, 0.16, 1.34)
  box(train, glass, -0.17, 1.336, 0, 1.217, 0.82, 1.265)
  for (const x of [-0.78, 0.43]) box(train, snow, x, 1.336, 0, 0.071, 0.85, 1.312)
  box(train, snow, -0.17, 1.772, 0, 1.42, 0.117, 1.43)
  for (const d of [-1, 1]) box(train, 0xffefba, -1.352, 0.55, d * 0.465, 0.049, 0.22, 0.215, 'lit')
  rod(train, marker, 0.28, 1.912, 0, 0.109, 0.183, 0.089, 'lit')
  const flash = glow(train, 0.285, 1.97, 0, 1.92)
  for (let i = 1; i <= 2; i++) {
    const x = i * 3.14
    tires(x, 0.184)
    box(train, grey, x - 1.53, 0.293, 0, 0.862, 0.084, 0.089)
    box(train, marker, x, 0.388, 0, 2.45, 0.304, 1.37)
    for (let j = -2; j <= 2; j++)
      box(
        train,
        [ink, 0xb36458, glass, 0xc79857, ink][j + 2],
        x + j * 0.449,
        0.803,
        0,
        0.411,
        0.512 + 0.106 * (j % 2),
        1.08,
      )
    for (const d of [-1, 1]) box(train, grey, x, 0.743, d * 0.62, 2.45, 0.086, 0.073)
  }
  shade(train, 3.11, 0, 13, 3)
  batch(train)
  return (t) => {
    train.position.x = 58 - ((t * 3.92 + 37) % 128)
    flash.visible = t % 0.84 < 0.24
  }
}

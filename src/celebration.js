import * as T from 'three'
import { actor } from './actors.js'
import { group, box, soft, rod, ball, label, words, random } from './shapes.js'
import { gateX } from './layout.js'
const ink = 0x082e50,
  gold = 0xf3bb55,
  red = 0xde1638
// A commemorative plate stays at the original B1 counter, even after renaming.
export function plaque(parent, s, zh) {
  const m = s.c.inauguration
  if (!m || s.c.gates < 6) return
  const pad = group(parent, gateX(s, 5) - 2.36, 0.64, -2.68)
  soft(pad, gold, 0, 0, 0, 0.653, 0.413, 0.04, 0.018)
  label(
    pad,
    0,
    0,
    0.024,
    0.598,
    0.372,
    (ctx, w, h) => {
      ctx.fillStyle = '#103349'
      ctx.fillRect(0, 0, w, h)
      for (const [i, t] of [
        zh ? '国际航站区开幕' : 'INAUGURAL GATE',
        m.name,
        m.code + '  /  B1',
      ].entries()) {
        ctx.fillStyle = i === 1 ? '#fff6cf' : '#ffcf79'
        ctx.font = 'bold ' + h * (i === 1 ? 0.222 : 0.132) + 'px DM'
        ctx.textAlign = 'center'
        ctx.fillText(t, w * 0.5, h * (0.235 + 0.3 * i), w * 0.94)
      }
    },
    384,
  )
}
export function ceremony(root, s, zh) {
  const x = gateX(s, 5)
  const g = group(root, x, 0, 0.52)
  const name = s.c.inauguration?.name || s.c.airport?.name || 'Alpine'
  const stage = group(g, 0, 2.74, 0)
  soft(stage, gold, 0, 0, 0, 5.47, 1.07, 0.158, 0.06)
  soft(stage, ink, 0, 0, 0.024, 5.405, 1.006, 0.155, 0.055)
  label(
    stage,
    0,
    0.118,
    0.112,
    5.08,
    0.558,
    words(name, 0.84, '#ffedbc', null, 'Fraunces', 770),
    1024,
  )
  label(
    stage,
    0,
    -0.272,
    0.112,
    4.98,
    0.225,
    words(
      zh
        ? '★     国 际 航 站 区     ·     B 1     ★'
        : '★    I N T E R N A T I O N A L     /     B 1    ★',
      0.84,
      '#86f4de',
      null,
    ),
  )
  box(g, 0xa61132, 0, 0.024, 1.24, 5.04, 0.03, 2.83)
  const halves = []
  for (const d of [-1, 1]) {
    const u = d * 2.49
    box(g, gold, u, 0.044, 1.24, 0.046, 0.008, 2.82)
    rod(g, gold, u, 1.2, 0, 0.047, 2.43)
    rod(g, ink, u, 0.52, 1.14, 0.052, 1.04)
    rod(g, gold, u, 0.083, 1.14, 0.157, 0.087)
    ball(g, gold, u, 1.09, 1.14, 0.092, 0.092, 0.092)
    for (let i = 0; i < 12; i++)
      ball(
        g,
        [gold, red, 0x008b7f, 0xffefd8][i % 4],
        u + 0.122 * Math.sin(i * 1.37),
        0.24 + i * 0.176,
        0.03 + 0.092 * Math.cos(i * 1.37),
        0.162,
        0.18,
        0.162,
      )
    const strip = group(g, u, 1.015, 1.14)
    const links = []
    for (let j = 0; j < 16; j++) {
      const link = group(j ? links[j - 1] : strip, j ? -u / 16 : 0, 0, 0)
      box(link, red, -u / 32, 0, 0, 0.159, 0.149, 0.029)
      for (const h of [-0.058, 0.058]) box(link, gold, -u / 32, h, 0.018, 0.159, 0.011, 0.01)
      links.push(link)
    }
    halves.push({ d, links })
  }
  const team = [
    ['Mina', '#e12642', '#062b4f'],
    ['Luz', '#fac840', '#145a63'],
    ['Rui', '#38ccca', '#203756'],
    ['Noor', '#ef6897', '#542879'],
    ['Kai', '#f5b145', '#125077'],
  ].map(([name, scarf, coat], i) => {
    const a = actor(root, [-1, 3, 6, 5, 7][i], null, [name, '', i % 2 === 0, scarf, coat, '#666'])
    if (a.bag) a.bag.visible = a.bag.userData.shadow.visible = false
    return a
  })
  const geo = new T.PlaneGeometry(0.051, 0.099)
  const rain = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ side: T.DoubleSide }), 185)
  rain.frustumCulled = false
  rain.userData.unique = true
  g.add(rain)
  const tmp = new T.Object3D(),
    rand = random(365)
  const dots = Array.from({ length: rain.count }, (_, i) => {
    rain.setColorAt(i, new T.Color([red, 0xffda68, 0x0cc0aa, 0xffffff][i % 4]))
    return [rand() * 7 - 3.5, rand() * 2 + 0.27, rand() * 1.9 + 0.07, rand() * 1.3 + 1.32]
  })
  return {
    camera(cam, narrow, game) {
      const t = game.ribbonTime || 0
      const wider = narrow ? 6.21 : 5.12
      cam.position.set(
        x + 0.25 * Math.max(0, 1 - t * 0.55),
        1.61,
        wider + 0.82 + 0.45 * Math.cos(Math.min(t, 3.14)),
      )
      cam.lookAt(x, 1.64, 0.56)
      for (const { d, links } of halves)
        for (const [j, link] of links.entries()) {
          const progress = Math.min(1, t * (1.1 + j * 0.045))
          link.rotation.z =
            d *
            (j === 0
              ? Math.sin(progress * 1.57) * 1.5
              : Math.sin(progress * 6 - j * 0.21) * 0.043 * progress)
          // Gather the fallen cloth at either post rather than through the floor.
          if (j === 0) link.parent.scale.x = link.parent.scale.y = 1 - 0.69 * progress
        }
      rain.visible = t > 0 && t < 5 && !game.reduceGala
      if (rain.visible)
        dots.forEach(([u, h, z, v], i) => {
          tmp.position.set(u + Math.sin(t * 3 + i) * 0.277, 3.6 + h - v * t, z)
          tmp.rotation.set(t * 3 + i, t * 5 + i, t * 7 + i)
          tmp.updateMatrix()
          rain.setMatrixAt(i, tmp.matrix)
        })
      rain.instanceMatrix.needsUpdate = true
    },
    people(place, game) {
      for (const [i, a] of team.entries()) {
        const u = [0, -0.85, 0.85, -1.72, 1.72][i]
        place(
          a,
          x + u,
          0.98 - 0.092 * Math.abs(u),
          -0.12 * u,
          game.ribbonTime == null && i ? 'Idle' : 'Wave',
          true,
          [1, 0.93, 0.99, 1.02, 0.96][i],
        )
      }
    },
  }
}

export function instrumentDesk(parent, s, zh) {
  if (!s.c.studio || s.c.gates < 2) return
  const g = group(parent, gateX(s, 1), 0, -3.26)
  const plum = 0x411657
  soft(g, plum, -1.12, 0.61, 0.628, 2.59, 0.576, 0.064, 0.03)
  label(g, -1.12, 0.698, 0.665, 2.24, 0.263, words('A U R O R A', 0.73, '#fff4d2', null, 'DM', 900))
  label(
    g,
    -1.12,
    0.488,
    0.665,
    2.34,
    0.155,
    words(zh ? '巡 演 乐 器 服 务 台' : 'INSTRUMENT CHECK', 0.85, '#f3bd64', null),
  )
  // A travel cello in an open padded shell, fixed to the end of the desk.
  const caseStand = group(g, -3.03, 0, 0.01)
  caseStand.rotation.y = 0.22
  soft(caseStand, plum, 0, 0.137, 0, 0.813, 0.26, 0.63, 0.06)
  for (const [h, r] of [
    [0.66, 0.35],
    [1.17, 0.29],
  ]) {
    ball(caseStand, plum, 0, h, 0, r + 0.046, 0.42, 0.238)
    ball(caseStand, gold, 0, h, 0.07, r + 0.016, 0.396, 0.203)
    ball(caseStand, 0xb15a27, 0, h, 0.095, r, 0.38, 0.207)
  }
  soft(caseStand, plum, 0, 1.617, 0, 0.241, 0.893, 0.231, 0.082)
  box(caseStand, ink, 0, 1.536, 0.21, 0.103, 0.75, 0.086)
  ball(caseStand, 0xbf723a, 0, 1.945, 0.2, 0.092, 0.11, 0.106)
  box(caseStand, ink, 0, 0.545, 0.3, 0.094, 0.28, 0.055)
  box(caseStand, gold, 0, 0.903, 0.294, 0.216, 0.055, 0.038)
  for (const d of [-1, 1]) {
    box(caseStand, ink, d * 0.18, 0.902, 0.249, 0.043, 0.206, 0.038).rotation.z = -d * 0.16
    for (const u of [1, 3])
      box(caseStand, 0xffdca2, d * u * 0.011, 1.245, 0.318, 0.007, 1.27, 0.007)
    for (const h of [1.81, 1.895])
      rod(caseStand, ink, d * 0.098, h, 0.216, 0.026, 0.114).rotation.z = 1.57
  }
}

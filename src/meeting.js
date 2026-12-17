import * as T from 'three'
import { actor } from './actors.js'
import { box, soft, group, label, words, ball, rod, dispose, batch } from './shapes.js'
import { partner, termLength } from './career.js'

// A small separate set keeps the negotiating team clear of live gate traffic.
// Frame the representative inside the portion of the screen beside the offer.
export function meeting(id, zh) {
  const a = partner(id)
  if (!a) return
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(48, 1, 0.05, 16)
  const sun = new T.DirectionalLight(0xffe4bb, 2.16)
  sun.position.set(3, 5, 3)
  scene.add(sun, new T.HemisphereLight(0xfff6e8, 0xdbbfd0, 2.05))
  const room = group(scene)
  const navy = 0x10324b,
    gold = 0xe8ae52
  box(room, navy, 0, 1.9, -2.2, 32, 18, 0.18)
  box(room, 0xb67247, 0, -0.03, 0, 32, 0.06, 12)
  for (let i = -37; i <= 37; i++) box(room, 0x995531, i * 0.186, 1.9, -2.08, 0.15, 6, 0.08)
  for (const d of [-1, 1]) {
    box(room, a.ink, 3.15 * d, 1.4, -1.9, 1.87, 5, 0.14)
    box(room, a.trim, 2.22 * d, 1.4, -1.81, 0.036, 5, 0.041, 'lit')
    rod(room, navy, 1.65 * d, 0.38, -0.65, 0.294, 0.75, 0.374)
    rod(room, gold, 1.65 * d, 0.72, -0.65, 0.382, 0.067)
    for (let i = 0; i < 9; i++) {
      const angle = i * 2.399
      const leaf = ball(
        room,
        [0x158069, 0x3b9756, 0x074833][i % 3],
        d * 1.65 + 0.24 * Math.cos(angle),
        1.06 + i * 0.044,
        -0.66 + 0.22 * Math.sin(angle),
        0.12,
        0.48,
        0.122,
      )
      leaf.rotation.y = -angle
      leaf.rotation.z = -0.45 - 0.44 * Math.cos(i * 0.9)
    }
    rod(room, gold, d * 1.28, 3, -0.54, 0.014, 1.75)
    ball(room, 0xffe2a0, d * 1.28, 2.19, -0.54, 0.165, 0.186, 0.165, 'lit')
  }
  soft(room, gold, 0, 2.59, -1.911, 3.72, 0.811, 0.14, 0.065)
  soft(room, a.ink, 0, 2.59, -1.869, 3.65, 0.744, 0.114, 0.052)
  label(
    room,
    0,
    2.599,
    -1.805,
    3.46,
    0.696,
    words(a.name[+zh], 0.76, '#ffecac', null, 'Fraunces', 800),
    768,
  )
  soft(room, 0x663526, 0, 0.776, 1.11, 9, 0.19, 1.52, 0.065)
  soft(room, 0xcb854e, 0, 0.89, 1.11, 9, 0.095, 1.56, 0.043)
  const folder = group(room, 0.03, 0.95, 0.926)
  folder.rotation.y = 0.17
  soft(folder, a.ink, 0, 0, 0, 0.714, 0.031, 0.934, 0.014)
  box(folder, 0xfff7da, 0, 0.017, 0, 0.624, 0.006, 0.886)
  box(folder, a.ink, 0, 0.022, -0.326, 0.566, 0.003, 0.104)
  for (let i = 0; i < 5; i++)
    box(folder, navy, -0.027, 0.022, -0.19 + i * 0.084, 0.472, 0.004, 0.014)
  box(folder, gold, 0.121, 0.023, 0.31, 0.202, 0.002, 0.023)
  rod(room, a.ink, -0.78, 1.082, 0.851, 0.105, 0.284, 0.137)
  rod(room, 0xffefd3, -0.78, 1.232, 0.851, 0.144, 0.036)
  rod(room, gold, 0.62, 0.961, 1.09, 0.017, 0.492).rotation.x = 1.57
  soft(room, navy, 0.806, 1.064, 0.594, 0.74, 0.242, 0.041, 0.018)
  const [slot, name, cn] =
    id === 'pine'
      ? [5, 'Ari', '阿里']
      : id === 'aurora'
        ? [3, 'Inez', '伊内丝']
        : [6, 'Kei', '小景']
  label(room, 0.806, 1.064, 0.617, 0.691, 0.207, words(zh ? cn : name, 0.808, '#fbe4af', null), 224)
  batch(room)
  const hex = (color) => '#' + color.toString(16).padStart(6, '0')
  const host = actor(scene, slot, null, [name, cn, slot !== 5, hex(a.trim), hex(a.ink), '#ffffff'])
  host.bag.visible = host.bag.userData.shadow.visible = false
  soft(host.model.getObjectByName('Spine'), gold, 0.09, 0.27, 0.192, 0.093, 0.049, 0.019, 0.008)
  let last = '',
    since = 0,
    t = 0
  return {
    id,
    zh,
    draw(renderer, game, dt) {
      t += Math.min(0.08, dt)
      const c = game.s.c,
        plan = (c.terms?.[id] || 'steady') + (c.durations?.[id] || termLength)
      if (plan !== last) {
        since = t
        last = plan
      }
      const tall = innerWidth < 700 && innerHeight > innerWidth
      const width = tall ? innerWidth : Math.max(innerWidth * 0.44, innerWidth - 490)
      const height = tall ? innerHeight * 0.292 : innerHeight
      cam.fov = tall ? 40 : 46
      cam.aspect = width / height
      cam.position.set(0, 1.52, Math.max(2.74, 1.79 / cam.aspect))
      cam.lookAt(0, tall ? 1.433 : 1.353, 0)
      cam.setViewOffset(width, height, 0, 0, innerWidth, innerHeight)
      cam.aspect = width / height
      cam.updateProjectionMatrix()
      host.root.rotation.y = 0.077 * Math.sin(t * 1.25)
      host.update(dt, t - since < 1.12 ? 'Wave' : 'Idle', 4, t)
      renderer.render(scene, cam)
    },
    release() {
      dispose(scene)
    },
  }
}

import { actor } from './actors.js'
import { deck, riseCount, yaw } from './apron.js'
import { servicePose } from './rampService.js'

// Match each local manifest index to a new outfit, leaving the player's photo
// clues and the traveler's identity unchanged when looking between gates.
const outfits = [
  // model, hat or scarf, coat, case
  [0, '#58d5bc', '#374177', '#ff7846'],
  [1, '#ffbf66', '#236b72', '#cf4777'],
  [1, '#702342', '#e47464', '#0a646c'],
  [0, '#a53563', '#3a7291', '#bad04b'],
  [0, '#ff9b41', '#295f58', '#94c9dc'],
  [1, '#1f6470', '#f3c48d', '#ef492f'],
  [0, '#356986', '#b14551', '#7ebcc7'],
  [1, '#fc8866', '#553575', '#6adac0'],
  [0, '#a8db53', '#31609a', '#fb8c2b'],
  [1, '#1b5775', '#ac435e', '#ffd198'],
]

const onward = [6, 2, 9, 4, 3, 1, 8, 7, 0, 5]

export function neighborCast(scene) {
  let travelers, agent, guide, attendant
  const visitors = []
  function traveler(a, p, n, place, offsetX) {
    if (!a) return
    if (p.hidden || p.phase === 'inside' || p.phase === 'arrived' || p.state === 'aboard') {
      a.root.visible = false
      return
    }
    place(a, offsetX + p.x, p.z, p.angle, p.walk ? 'Walk' : 'Idle')
    if (!a.root.visible) return
    const step = p.phase === 'stairs' ? (p.y * riseCount) / (deck * n.scale) : null
    a.stepPose(step, p, n)
    a.root.position.y = p.y + (step == null ? 0 : 0.045 * Math.abs(Math.sin(Math.PI * step)))
    if (p.phase === 'cabin' || p.phase === 'platform') a.root.scale.y *= 0.931
  }
  return function draw(n, offsetX, place) {
    if (!n) {
      if (travelers) {
        for (const a of travelers) if (a) a.root.visible = false
        for (const a of visitors) if (a) a.root.visible = false
        if (attendant) attendant.root.visible = false
        agent.root.visible = guide.root.visible = false
      }
      return
    }
    if (!travelers) {
      travelers = []
      agent = actor(scene, -1, null, ['Lea', '莉娅', 1, '#f7ae4a', '#502951'])
      guide = actor(scene, 3, 'guide')
    }
    const t = n.elapsed
    // The agent checks the two workstations, then moves toward the reader
    // for boarding and returns to the first screen after the last pass.
    const begin = Math.max(0, Math.min(1.72, t - n.openAt + 1.72))
    const end = Math.max(0, Math.min(1.72, t - n.openAt - 55))
    const moving = (begin > 0 && begin < 1.72) || (end > 0 && end < 1.72)
    const greeting = t >= n.openAt && t < n.openAt + 2
    const angle = moving ? (end ? -1.57 : 1.57) : n.queue.length ? 0.88 : 0.12
    place(
      agent,
      offsetX - 1.59 + begin - end,
      -4.55,
      angle,
      moving ? 'Walk' : greeting ? 'Wave' : 'Idle',
    )

    // Stand clear of the lane and turn to greet travelers as they emerge.
    const outward = Math.max(0, Math.min(2.31, t - (n.parkedAt ?? n.openAt)))
    const returning = Math.max(0, Math.min(2.31, t - n.departure + 26))
    const walking = (outward > 0 && outward < 2.31) || (returning > 0 && returning < 2.31)
    const crossing =
      n.ps.some((p) => p.state === 'passing' && p.z < -7.6 && p.z > -10.8) ||
      n.arrivals?.some((p) => p.phase === 'apron' && p.z > -11)
    place(
      guide,
      offsetX + 3.69,
      -8.02 - outward + returning,
      walking
        ? returning
          ? 0
          : Math.PI
        : n.stage === 'inbound'
          ? Math.PI
          : crossing
            ? -0.86
            : -1.47,
      walking ? 'Walk' : crossing || n.stage === 'inbound' ? 'Wave' : 'Idle',
      n.stage !== 'departed',
    )

    // A turnaround may bring a shorter list or populate a previously unused
    // outfit. Do not leave the previous rotation's extra actors at the gate.
    for (const a of travelers) if (a) a.root.visible = false
    for (const p of n.ps) {
      const id = n.departures % 2 ? onward[p.id] : p.id
      travelers[id] ??= actor(scene, id, null, [p.name, p.zh, ...outfits[id]])
      traveler(travelers[id], p, n, place, offsetX)
    }
    for (const guest of visitors) if (guest) guest.root.visible = false
    for (const p of n.arrivals || []) {
      if (p.phase === 'inside' || p.phase === 'arrived') continue
      if (!visitors[p.id]) {
        const [female, hat, coat, bag] = outfits[p.id]
        visitors[p.id] = actor(scene, p.id, null, [p.name, p.zh, female, bag, hat, coat])
      }
      traveler(visitors[p.id], p, n, place, offsetX)
    }
    const service = servicePose(n)
    if (attendant) attendant.root.visible = false
    if (service.visible) {
      attendant ??= actor(scene, 5, 'loader')
      const { x, z, walk, connected, facing } = service
      const px = offsetX + 4 + n.scale * (Math.cos(yaw) * x + Math.sin(yaw) * z)
      const pz =
        (n.scale === 1 ? -16.92 : -18.7) + n.scale * (Math.cos(yaw) * z - Math.sin(yaw) * x)
      place(
        attendant,
        px,
        pz,
        yaw + facing,
        walk < 1 ? 'Walk' : connected > 0 ? 'Idle' : 'Wave',
        true,
        n.scale,
      )
      if (attendant.root.visible && connected > 0)
        attendant.liftBag(connected, 0.26 * connected, true)
    }
  }
}

import { deviceFor } from './scanMotion.js'
import * as T from 'three'
import { actor } from './actors.js'
import { crowdRig } from './crowdRig.js'
import { batch, box, group, soft, pi } from './shapes.js'
import {
  arrivalWindow,
  headlineTeam,
  needsDecision,
  laneSignal,
  laneX,
  teamSize,
  teamOffset,
  groupPose,
} from './internationalMotion.js'

// The caller has already selected the lanes camera or the transfer team.
// Switch to the rear of the hall only while those eight people are moving.
// The regular dispatch overview stays fixed while the player assigns staff.
function arrivalShot(cam, s, offset = 0) {
  const late = s.groups?.rush?.late
  if (!late || s.stage !== 'boarding') return false
  const age = s.elapsed - late.at
  if (age < 0 || age > arrivalWindow + 1.25) return false
  const progress = age / (arrivalWindow + 1.25)
  const reverse = progress * progress * (3 - 2 * progress)
  cam.position.set(8.84 + 0.32 * reverse, 2.77 - 0.33 * reverse, 9.92 - 3.77 * reverse)
  cam.rotation.set(-0.153 - 0.102 * reverse, pi - 0.05 - offset - 0.09 * reverse, 0, 'YXZ')
  return true
}

export function laneCamera(cam, s) {
  if (s.loungeView) {
    // Look over the entry aisle so the line forming behind the desks and
    // the last clusters leaving the window seats can be watched separately.
    cam.position.set(12.52, cam.aspect < 1 ? 2.67 : 2.34, 12.54)
    cam.lookAt(23, 1.26, 17.56)
    return
  }
  if (arrivalShot(cam, s)) return
  const distance = Math.min(
    12.14,
    Math.max(6.35, 3.76 / (cam.aspect * Math.tan((cam.fov * pi) / 360))),
  )
  cam.position.set(8.53, 2.17, 5.6 - distance)
  cam.lookAt(8.53, 1.92, 5.6)
}

function transferCorridor(root) {
  const q = group(root)
  // Recess the incoming crowd behind the east wall. No overlay geometry is
  // needed when the shutters are closed or the exterior camera is in use.
  box(q, 0xad9a83, 8.25, -0.062, 17.67, 4.5, 0.12, 2.42)
  box(q, 0x173c52, 8.25, 1.65, 18.79, 4.51, 3.3, 0.13)
  box(q, 0x1a4662, 9.83, 1.65, 17.67, 0.186, 3.3, 2.56)
  box(q, 0x1a4662, 6.16, 1.65, 17.67, 0.186, 3.3, 2.56)
  box(q, 0x1a4662, 8.25, 3.25, 17.67, 4.5, 0.15, 2.42)
  box(q, 0x60d9ff, 8.25, 2.2, 18.7, 4.48, 0.046, 0.03, 'lit')
  box(q, 0xffd382, 8.25, 0.11, 18.7, 4.48, 0.067, 0.04, 'lit')
  for (let i = 0; i < 3; i++) {
    box(q, 0x305b72, 7.88 + i * 0.54, 1.59, 18.7, 0.081, 2.99, 0.07)
    for (const side of [-1, 1])
      box(
        q,
        0xffcd6e,
        8.02 + i * 0.42,
        1.25 + side * 0.096,
        18.59,
        0.211,
        0.044,
        0.027,
        'lit',
      ).rotation.z = -side * 0.82
  }
  batch(q)
  return q
}

// Leave the selected manager or five queue entrances centered in the visible
// part of the 3D scene, beside the right-hand dispatch panel.
export function groupCamera(cam, s) {
  const team = s.groups?.viewTeam
  const detail = team != null
  const dx = detail ? laneX(team) - 0.28 : 8.86
  const width = window.innerWidth
  const portion = Math.min(0.57, ((innerHeight < 560 ? 392 : 438) + 18) / width)
  const side = Math.atan(Math.tan((cam.fov * pi) / 360) * cam.aspect * portion)
  if (team === 2 && arrivalShot(cam, s, side)) return
  cam.position.set(dx, detail ? 1.65 : 2.47, detail ? -0.07 : -4.08)
  cam.rotation.set(detail ? 0.011 : -0.086, pi - side, 0, 'YXZ')
}

const uniforms = {
  luz: [-1, 0xcb4664, 0x462653],
  noor: [2, 0xe59d38, 0x77325a],
  kai: [3, 0x248cb0, 0x203d62],
  rui: [-1, 0xf4aa44, 0x105358],
  luca: [1, 0xd9444a, 0x222c5c],
}

function manager(parent, name) {
  const [id, trim, coat] = uniforms[name]
  const a = actor(parent, id, null, [name, name, id === -1 || id === 2, trim, coat, 0])
  if (a.bag) a.bag.visible = a.bag.userData.shadow.visible = false
  const upper = a.model.getObjectByName('UpperArmL')
  const elbow = a.model.getObjectByName('ElbowL')
  const palm = a.model.getObjectByName('PalmL')
  const raise = a.model.getObjectByName('UpperArmR')
  const signalArm = a.model.getObjectByName('ElbowR')
  const signalWrist = a.model.getObjectByName('WristR')
  const tablet = group(palm, 0.015, -0.066, 0.025)
  soft(tablet, 0x102a44, 0, 0, 0, 0.182, 0.238, 0.026, 0.009)
  box(tablet, 0xa4e3ff, 0, 0, -0.015, 0.157, 0.211, 0.011, 'lit')
  box(tablet, 0xffc45e, 0, 0, 0.015, 0.068, 0.038, 0.005)
  return {
    ...a,
    check(t, reading, help = false) {
      a.head.rotation.x = 0.096 + reading * 0.248
      a.head.rotation.y = -0.22 + 0.14 * Math.sin(t * 1.4)
      upper.rotation.set(-0.52 - reading * 0.245, 0, 0.121)
      elbow.rotation.x = -1.26 - 0.17 * Math.cos(2.8 * t)
      palm.getWorldQuaternion(tablet.quaternion)
      tablet.quaternion.invert().multiply(a.root.quaternion)
      tablet.rotateX(0.63 - 0.44 * reading)
      if (help) {
        // Signal from beside the scanner. The opposite hand keeps hold
        // of the live manifest so the manager can glance back down.
        const signal = T.MathUtils.smoothstep(Math.sin(t * 2.03), -0.92, -0.28)
        raise.rotation.set(-0.21 - 2.32 * signal, 0, -0.16 - 0.12 * signal)
        signalArm.rotation.set(-0.29 - 0.43 * signal, 0, 0.64 * Math.sin(t * 6.9) * signal)
        signalWrist.rotation.z = signal * Math.sin(7.4 * t) * 0.32
        a.head.rotation.y = 0.32 * Math.sin(t * 2.1)
        a.head.rotation.x = 0.17 - 0.32 * signal
      }
    },
  }
}

// The camera can cross the airport without keeping dozens of animated
// passenger skeletons active. Each gate uses the same five manager rigs.
export function internationalCast(scene) {
  const root = group(scene)
  const actors = crowdRig(root)
  const managers = {}
  const corridor = transferCorridor(root)
  const bound = new T.Sphere(new T.Vector3(), 1.07)
  const hits = []
  return {
    hits,
    draw(s, game, t, place, cam, frustum) {
      hits.length = 0
      root.visible = !!(
        s.f.international &&
        s.groups &&
        !s.result &&
        !game.lookout &&
        game.construction == null &&
        !game.arrival
      )
      if (!root.visible) return
      const g = s.groups
      const closed = s.stage === 'closed' ? s.closed : null
      const time = closed ?? s.elapsed
      const transfer = g.rush?.late
      corridor.visible = !!transfer && time - transfer.at <= arrivalWindow
      actors.reset()
      for (const p of g.people) {
        if (p.state === 'aboard' || p.state === 'resolved') continue
        const pose = groupPose(g, p, s.elapsed, closed, s.ps)
        if (pose.outside) continue
        const { x, y, z } = pose
        bound.center.set(x, y + 0.82, z)
        if (!frustum.intersectsSphere(bound) || cam.position.distanceToSquared(bound.center) < 0.48)
          continue
        // Cull the rear gallery only where the staff-room wall fully blocks
        // both sides of a traveler from the player's current position.
        if (z > 10.42 && cam.position.x < 4.39 && cam.position.z < 9.53) {
          const sight = (10 - cam.position.z) / (z - 0.35 - cam.position.z)
          if (cam.position.x + (x + 0.45 - cam.position.x) * sight < 4.4) continue
        }
        if (p.state !== 'passing') {
          const target = s.ramp ? 'groups:view-' + p.team : 'guest:' + p.id
          for (const h of [0.62, 1.03, 1.31]) hits.push([x, h, z, 0.337, target])
          if (game.panel === 'guest' && game.guest === p.id && pose.pace < 0.05) {
            const yaw = Math.atan2(cam.position.x - x, cam.position.z - z) - pose.angle
            pose.chat = Math.max(-0.86, Math.min(0.86, Math.atan2(Math.sin(yaw), Math.cos(yaw))))
          }
        }
        pose.phone = deviceFor(s, p) === 'phone'
        actors.add(p, pose, t, cam.position.distanceToSquared(bound.center))
      }
      actors.commit()
      for (const a of Object.values(managers)) a.root.visible = false
      const signals = g.teams.map((t) => closed == null && laneSignal(g, t.id, time))
      const headline = headlineTeam(g, signals)
      if (headline != null) {
        for (let i = -6; i <= 6; i++)
          hits.push([8.2 + i * 0.53, 3.67, 5.494, 0.45, 'groups:view-' + headline])
      }
      for (const team of g.teams) {
        const target = 'groups:view-' + team.id
        hits.push([laneX(team.id), 2.556, 5.6, 0.476, target])
        hits.push([laneX(team.id) - 0.632, 0.966, 2.637, 0.294, target])
        const alert = signals[team.id]
        const needsPlayer = needsDecision(g, alert)
        if (needsPlayer) hits.push([laneX(team.id) - 0.425, 2.87, 5.46, 0.318, target])
        const m = team.manager
        if (!m) continue
        const lead = (managers[m] ??= manager(root, m))
        const x = laneX(team.id) - 0.653
        const age = Math.max(0, time - team.assignedAt)
        const step = Math.max(0, 2.89 - age)
        const z = 3.165 + step * 1.165
        const checking = team.released < teamSize(team) && age >= 3
        const turn = Math.min(1, Math.max(0, 1 - step / 0.49))
        const angle = pi - turn * (checking && !needsPlayer ? 1.22 : 0.24)
        const motion = step > 0 ? 'Walk' : !checking && (t + team.id) % 8 < 1.74 ? 'Wave' : 'Idle'
        place(lead, x, z, angle, motion, true, 0.981)
        hits.push([x, 1.11, z, 0.39, target])
        if (lead.root.visible && checking) {
          const newest = team.released ? g.people[teamOffset(team) + team.released - 1] : null
          const check = newest && time - newest.startedAt < 1.2
          lead.check(
            t + team.id,
            check ? 0.1 : 0.51 + 0.44 * Math.cos(2 * t + team.id),
            needsPlayer,
          )
        }
      }
    },
  }
}

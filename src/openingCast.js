// Opening visitors are a preview of the next service. Only the saved Aurora
// manifest owns actual scans, actions and earnings. The two views share rigs.
import { actor } from './actors.js'
import { pacifica } from './jet.js'
import { jetStand } from './jetRoute.js'
import { aircraft } from './aircraft.js'
import { deck, ease, riseCount, stand } from './apron.js'
import { gateX, gates } from './layout.js'
import { passengersBridge } from './stand.js'
import { box, group, label, pi, rod, soft } from './shapes.js'

// Rig, scarf or hat, coat and luggage. Different shades within each party
// keep the alpine tour and orchestra readable while preserving individuality.
const outfits = [
  [2, '#f55d39', '#126e70', '#ffd35d'],
  [4, '#f59e2d', '#115864', '#9ee3d2'],
  [1, '#fada73', '#298581', '#ed5b4d'],
  [8, '#175469', '#57b5ab', '#395baa'],
  [9, '#633553', '#1b8577', '#bd548c'],
  [0, '#f9b94c', '#842650', '#187b8a'],
  [5, '#c53d52', '#562f74', '#feb33a'],
  [6, '#f58e65', '#443467', '#cd3b54'],
  [9, '#f6cf85', '#a83351', '#398bbc'],
  [3, '#62cbbb', '#603668', '#ec813b'],
]

// Let each traveler stop and look around before turning to walk back.
// Their paths are parallel to the public aisles, inside the lounge pockets.
function stroll(t, left, right, z, gaze, pause) {
  const span = right - left
  const half = pause + span
  const cycle = t % (2 * half)
  const forward = cycle < half
  const local = cycle % half
  const direction = forward ? pi / 2 : -pi / 2
  const at = Math.min(local, span)
  const turn = ease((local - span) / 0.55)
  const leave = ease((local - half + 0.55) / 0.55)
  return {
    x: forward ? left + at : right - at,
    z,
    angle: direction + (gaze - direction) * turn - (gaze + direction) * leave,
    walk: local < span,
  }
}

function passenger(scene, style, i) {
  const [rig, scarf, coat, caseColor] = style
  const traveler = actor(scene, rig, null, ['', '', i % 2 === 0, scarf, coat, caseColor])
  // Keep one hand on the suitcase. The paper pass follows the other hand
  // through the assisted check, including when the traveler looks around.
  const palm = traveler.model.getObjectByName('PalmL')
  const pass = group(palm, 0, -0.115, 0.015)
  box(pass, 0xfff8e9, 0, 0, 0, 0.124, 0.172, 0.008)
  box(pass, i < 5 ? 0x116668 : 0x682855, 0, -0.061, 0, 0.126, 0.042, 0.01)
  box(pass, 0x12243a, 0.02, -0.012, 0, 0.045, 0.045, 0.011)
  pass.visible = false
  return {
    ...traveler,
    pass,
    arm: traveler.model.getObjectByName('UpperArmL'),
    elbow: traveler.model.getObjectByName('ElbowL'),
  }
}

function present(a, p, t, scale, s) {
  if (!a.root.visible) return
  const y = p.y || 0
  const step = p.phase === 'stairs' ? (riseCount * y) / (deck * scale) : null
  a.stepPose(step, p, s)
  a.root.position.y = y + (step == null ? 0 : 0.045 * Math.abs(Math.sin(pi * step)))
  if (p.phase === 'platform' || p.phase === 'cabin') a.root.scale.y *= 0.931
  a.pass.visible = !!p.showPass
  if (a.pass.visible) {
    const tilt = 0.056 * Math.sin(2.65 * t)
    a.arm.rotation.set(-0.82 + tilt, 0, 0.18)
    a.elbow.rotation.x = -0.89
    a.head.rotation.x = 0.132 + tilt
  }
}

// Uniformed team leads hold a small route paddle. Use symbols so the same
// physical prop works in both languages without any floating name markers.
function paddle(a, team) {
  const palm = a.model.getObjectByName('PalmL')
  const board = group(palm, 0, -0.046, 0.045)
  const ink = team ? 0x85395f : 0x096260
  rod(board, 0xd7ac61, 0, 0.24, 0, 0.017, 0.73)
  soft(board, 0xffda80, 0, 0.61, 0, 0.396, 0.343, 0.059, 0.029)
  soft(board, ink, 0, 0.61, 0, 0.371, 0.32, 0.065, 0.027)
  for (const side of [-1, 1]) {
    const icon = label(
      board,
      0,
      0.61,
      side * 0.034,
      0.303,
      0.261,
      (ctx, w, h) => {
        ctx.fillStyle = '#fff6dc'
        if (team) {
          ctx.beginPath()
          ctx.moveTo(0.35 * w, 0.72 * h)
          ctx.lineTo(0.35 * w, 0.2 * h)
          ctx.lineTo(0.81 * w, 0.08 * h)
          ctx.lineTo(0.81 * w, 0.61 * h)
          ctx.lineTo(0.745 * w, 0.61 * h)
          ctx.lineTo(0.745 * w, 0.26 * h)
          ctx.lineTo(0.42 * w, 0.35 * h)
          ctx.lineTo(0.42 * w, 0.72 * h)
          ctx.fill()
          for (const [x, y] of [
            [0.283, 0.75],
            [0.672, 0.64],
          ]) {
            ctx.beginPath()
            ctx.ellipse(x * w, y * h, w * 0.14, h * 0.126, -0.3, 0, 2 * pi)
            ctx.fill()
          }
        } else {
          ctx.beginPath()
          ctx.moveTo(0, 0.79 * h)
          ctx.lineTo(0.37 * w, 0.17 * h)
          ctx.lineTo(0.57 * w, 0.48 * h)
          ctx.lineTo(0.69 * w, 0.3 * h)
          ctx.lineTo(w, 0.79 * h)
          ctx.fill()
        }
      },
      128,
    )
    if (side < 0) icon.rotation.y = pi
  }
  return board
}

function manager(scene, kai) {
  const a = kai
    ? actor(scene, 3, null, ['Kai', '凯', 0, '#246288', '#193a5d', '#203850'])
    : actor(scene, -1, null, ['Luz', '露丝', 1, '#eb5965', '#4e2b65'])
  if (a.bag) a.bag.visible = a.bag.userData.shadow.visible = false
  const boards = [paddle(a, 0), paddle(a, 1)]
  const arm = a.model.getObjectByName('UpperArmL')
  const elbow = a.model.getObjectByName('ElbowL')
  const palm = a.model.getObjectByName('PalmL')
  return {
    ...a,
    boards,
    signal(team, t) {
      arm.rotation.set(-0.6, 0, 0.66)
      elbow.rotation.x = -0.85
      const board = boards[team]
      board.visible = true
      // Keep the paddle upright while its origin remains on the moving palm.
      palm.getWorldQuaternion(board.quaternion)
      board.quaternion.invert().multiply(a.root.quaternion)
      board.rotateZ(0.055 * Math.sin(2.8 * t))
    },
  }
}

function workCounter(a, t) {
  if (!a.root.visible) return
  const atScreen = ease(0.9 + 0.82 * Math.sin(t * 1.36))
  a.head.rotation.x = 0.24 * atScreen - 0.055
  a.head.rotation.y = 0.23 * Math.sin(1.3 * t)
  for (const side of ['L', 'R']) {
    const tap = Math.sin(11 * t + (side === 'L' ? pi : 0))
    a.model.getObjectByName('UpperArm' + side).rotation.x = -0.69 - 0.13 * atScreen
    a.model.getObjectByName('Elbow' + side).rotation.x = -0.96 + 0.083 * tap * atScreen
  }
}

export function openingCast(scene) {
  let travelers, leads, desk, ramp
  return function draw(s, game, t, place) {
    const opening = s.result && game.opening && (game.tour || game.construction >= 13.3)
    const party = !s.result && !s.f.international && s.groups?.people
    if (!travelers && !opening && !party) return
    if (!travelers) {
      travelers = outfits.map((style, i) => passenger(scene, style, i))
      leads = { luz: manager(scene, false), kai: manager(scene, true) }
    }
    for (const a of travelers) a.root.visible = false
    for (const lead of [leads.luz, leads.kai]) {
      lead.root.visible = false
      for (const b of lead.boards) b.visible = false
    }
    if (desk) desk.root.visible = ramp.root.visible = false
    if (party) {
      const scale = stand(s).scale
      for (const p of party) {
        const a = travelers[p.id - 10]
        if (
          !a ||
          p.hidden ||
          p.state === 'aboard' ||
          p.state === 'resolved' ||
          p.phase === 'inside'
        )
          continue
        place(a, p.x, p.z, p.angle, p.walk ? 'Walk' : 'Idle')
        present(a, p, t, scale, s)
      }
      for (const [i, team] of (s.groups.teams || []).entries()) {
        const lead = leads[team.manager]
        if (!lead || i > 1) continue
        const x = i ? 3.85 : -2.7
        const waiting =
          team.startedAt == null && party.some((p) => p.team === i && p.state === 'waiting')
        place(
          lead,
          x,
          4.07,
          waiting ? (i ? 0.21 : -0.21) : i ? -2.79 : 2.4,
          waiting && (t + i * 2.4) % 6 < 1.82 ? 'Wave' : 'Idle',
        )
        if (waiting && lead.root.visible) lead.signal(i, t)
      }
      return
    }
    if (!opening) return
    if (!desk) {
      desk = actor(scene, -1, null, ['Rui', '小芮', 1, '#ffbc49', '#14465b'])
      ramp = actor(scene, 4, 'guide')
    }
    const east = gateX(s, s.c.gates - 1)
    const west = gateX(s, s.c.gates - 2)
    // The two agents look between monitors and travelers. Stand in the
    // sightline between the monitors so faces remain visible at eye level.
    place(leads.luz, east - 1.015, -4.2, -0.1, 'Idle')
    workCounter(leads.luz, t)
    place(desk, west - 1.015, -4.2, 0.09, 'Idle')
    workCounter(desk, t + 2.75)
    place(leads.kai, east + 3.96, -2.76, -0.67, t % 8 < 1.95 ? 'Wave' : 'Idle')
    place(ramp, east + 3.9, -9.4, -0.82, (t + 2.4) % 9 < 1.84 ? 'Wave' : 'Idle')
    function guest(i, offset, pose) {
      const a = travelers[i]
      const angle = pose.angle + (pose.walk ? 0 : 0.048 * Math.sin(t * 1.8 + i))
      place(a, offset + pose.x, pose.z, angle, pose.walk ? 'Walk' : 'Idle')
      present(a, pose, t, 1)
    }
    guest(0, east, { x: -1.91, z: -2.06, angle: pi - 0.46, showPass: true })
    guest(1, east, { x: 2.28, z: -2.645, angle: pi - 0.17, showPass: true })
    guest(2, east, { x: 2.14, z: -1.02, angle: pi - 0.1 })
    guest(3, east, stroll(t + 5, -8.6, -2.73, 3.67, 0.12, 2.75))
    guest(4, east, { x: -7.18, z: 7.49, angle: 2.06 })
    guest(5, east, { x: -5.97, z: 7.34, angle: -1.72 })
    guest(6, east, stroll(t, 3.34, 8.72, 4.03, -0.12, 2.12))
    guest(7, west, { x: -0.41, z: -2.05, angle: pi + 0.22, showPass: true })
    guest(8, west, { x: west === gateX(s) ? -8.21 : -7.12, z: 2.47, angle: -1.63 })
    guest(9, west, stroll(t + 2.2, 4.61, 10.13, 3.99, -0.3, 2.92))
  }
}

export function openingPlane(root, s) {
  const index = s.c.gates - 1
  const bay = group(root, gateX(s, index), 0, 0)
  if (gates[index] === 'B1') {
    const model = pacifica(bay)
    model.update(0, 0, 0, jetStand)
    bay.visible = false
    return (visible) => {
      bay.visible = !!visible
    }
  }
  const world = {
    c: s.c,
    f: { gate: gates[index], airline: 'aurora' },
    ps: { 7: {} },
    elapsed: 3,
    openAt: 0,
    stage: 'arrival',
  }
  const st = stand(world)
  const plane = aircraft(bay, st.x, st.z, world.f.airline)
  plane.plane.scale.setScalar(st.scale)
  const stairs = passengersBridge(bay, world)
  // The inaugural aircraft is parked with engines off and stairs down.
  // Keep its equipment local to this preview, separate from the live stand.
  plane.update(0, 0, 1)
  stairs()
  for (const d of [-1, 1]) {
    const x = 1 + d * 5.3
    rod(bay, 0xe56b1a, x, 0.255, -10.65, 0.181, 0.49, 0.03)
    rod(bay, 0xffefd7, x, 0.32, -10.65, 0.112, 0.081, 0.087)
    box(bay, 0x142f48, x, 0.032, -10.65, 0.392, 0.058, 0.392)
  }
  bay.visible = false
  return function update(visible, t) {
    bay.visible = !!visible
  }
}

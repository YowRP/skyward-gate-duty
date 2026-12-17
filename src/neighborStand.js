import { aircraft } from './aircraft.js'
import { ease, stand, taxiPath, taxiTime, yaw } from './apron.js'
import { rampService } from './rampService.js'
import { openFraction } from './profile.js'
import { readers } from './scanner.js'
import { gateDoors, passengersBridge } from './stand.js'
import { batch, box, group, label, pi, words } from './shapes.js'

// Match the camera and the model on the same path, including a mid-taxi reload.
// A westbound neighbor can use the normal taxiway. From the east stand, turn
// away from the terminal and roll east, clear of the occupied player's stand.
export function eastTaxi(st, distance) {
  const radius = 3
  const arc = Math.min(distance, (yaw + pi) * radius)
  const angle = yaw - arc / radius
  return {
    x: st.x + radius * (Math.sin(angle) - Math.sin(yaw)) + distance - arc,
    z: st.z + radius * (Math.cos(angle) - Math.cos(yaw)),
    yaw: angle,
  }
}

// Trace the approach backwards from the stop mark. The aircraft always
// enters from the outer taxiway and parks nose first, never in reverse.
function approach(st, west, distance) {
  const radius = west ? 3.44 : 16
  const final = west ? 0 : Math.min(10, distance)
  const turn = Math.min(distance - final, radius * (west ? pi - yaw : yaw))
  const side = west ? 1 : -1
  const a = yaw + (side * turn) / radius
  const straight = distance - final - turn
  return {
    x:
      st.x +
      final * Math.cos(yaw) +
      side * radius * (Math.sin(a) - Math.sin(yaw)) -
      side * straight,
    z: st.z - final * Math.sin(yaw) + side * radius * (Math.cos(a) - Math.cos(yaw)),
    yaw: a,
  }
}

export function neighborTaxi(n, c, offsetX) {
  const st = stand({ c, f: n.f })
  if (n.stage === 'inbound') {
    const remaining = Math.max(0, n.parkedAt - n.elapsed)
    const pose = approach(st, offsetX < 0, 0.24 * remaining * remaining)
    pose.x += offsetX
    return pose
  }
  const seconds = n.stage === 'departed' ? 16 : taxiTime(n)
  const distance = 0.49 * Math.max(0, seconds - 6.2) ** 2
  const pose = (offsetX < 0 ? taxiPath : eastTaxi)(st, distance)
  pose.x += offsetX
  return pose
}

function arrivalsLobby(bay, fixed, n) {
  // A recessed pocket gives travelers enough room to turn behind the wall
  // before leaving the visible hall. Both leaves are driven by proximity.
  box(fixed, 0x203448, 0, 1.51, 9.62, 5.82, 3.02, 0.06)
  const doors = []
  for (const d of [-1, 1]) {
    box(fixed, 0x305663, d * 2.42, 1.5, 8.49, 1.81, 3.03, 0.14)
    box(fixed, 0x142f48, d * 3.28, 1.5, 9.05, 0.13, 3.03, 1.17)
    box(fixed, 0xe2bb6d, d * 1.52, 1.45, 8.39, 0.075, 2.9, 0.11)
    for (const h of [0.15, 1, 2.88]) box(fixed, 0xe2bb6d, d * 2.41, h, 8.41, 1.81, 0.035, 0.045)
    const leaf = group(bay)
    doors.push(leaf)
    box(leaf, 0x75999f, 0, 1.46, 8.62, 1.51, 2.89, 0.071)
    for (const x of [-0.73, 0.73]) box(leaf, 0x143452, x, 1.46, 8.57, 0.055, 2.89, 0.06)
    box(leaf, 0x173d50, 0, 1.35, 8.57, 1.46, 0.21, 0.047)
    label(
      leaf,
      0,
      1.35,
      8.544,
      1.21,
      0.17,
      words(d < 0 ? '» »' : '« «', 0.86, '#fbd176', null),
      128,
    ).rotation.y = pi
  }
  box(fixed, 0x142f48, 0, 2.99, 8.5, 6.68, 0.195, 0.32)
  box(fixed, 0xffdb90, 0, 2.94, 8.328, 3.06, 0.046, 0.042, 'lit')
  return () => {
    // Leaves finish opening before anyone reaches the threshold.
    const first = n.arrivals?.[0]
    const passage = (start, end) =>
      ease((n.elapsed - start) / 0.64) * (1 - ease((n.elapsed - end) / 0.68))
    const gap = first
      ? Math.max(
          passage(n.turnedAt + 0.45, n.turnedAt + 16.28),
          passage(
            first.exitAt + n.returnPath.at(-2).end - 1.06,
            n.arrivals.at(-1).exitAt + n.returnPath.at(-1).end,
          ),
        )
      : 0
    doors.forEach((o, i) => (o.position.x = (i * 2 - 1) * (0.756 + 1.49 * gap)))
  }
}

export function neighborStand(root, n, c, offsetX, zh) {
  const bay = group(root, offsetX, 0, 0)
  const fixed = group(bay)
  // This view only supplies the fields the shared gate equipment expects.
  // Never mark the player's assignment closed when this stand departs.
  const state = { ...n, c, deadline: n.departure - 16 }
  const st = stand(state)
  const craft = aircraft(bay, st.x, st.z, n.f.airline)
  craft.plane.scale.setScalar(st.scale)
  const stairs = passengersBridge(bay, state)
  const doors = gateDoors(fixed, bay, state)
  const scan = readers(fixed, bay, state, zh)
  const lobby = arrivalsLobby(bay, fixed, n)
  const vehicles = rampService(bay, n, st, zh)
  for (const x of [1.39, 3.17]) box(fixed, 0x142f48, x, 1.52, -6.765, 0.115, 3.04, 0.195)
  box(fixed, 0x142f48, 2.28, 2.993, -6.765, 1.86, 0.196, 0.2)
  const sign = label(
    fixed,
    2.28,
    3.021,
    -6.65,
    1.69,
    0.188,
    words(n.f.gate + (zh ? '   登机  →' : '   BOARDING  →'), 0.74, '#ffe0a4', null),
    512,
  )
  const arrivalSign = label(
    fixed,
    2.28,
    3.021,
    -6.65,
    1.69,
    0.188,
    words(n.f.gate + (zh ? '   到达  →' : '   ARRIVALS  →'), 0.74, '#9fffd7', null),
    512,
  )
  batch(fixed)

  function update(t) {
    const departed = n.stage === 'departed'
    state.result = departed
    state.elapsed = n.elapsed
    state.f = n.f
    state.ps = n.ps
    state.departure = n.departure
    state.deadline = n.departure - 16
    state.stage = n.stage
    state.aisleUntil = n.aisleUntil
    state.openAt = n.openAt
    state.closed = departed || n.stage === 'closed' ? state.deadline : null
    scan(t)
    const inbound = n.stage === 'inbound' || n.stage === 'unloading'
    sign.visible = !inbound
    arrivalSign.visible = inbound
    if (n.parkedAt != null) {
      // Open the glass for arriving visitors while the scanner remains red.
      state.openAt = n.parkedAt + 2.1
      if (n.stage === 'unloading' || n.stage === 'service') state.stage = 'boarding'
    }
    doors()
    stairs()
    lobby()
    vehicles()
    craft.plane.visible = !departed
    if (departed) return
    const seconds = taxiTime(n)
    const path = neighborTaxi(n, c, offsetX)
    const engine =
      n.stage === 'inbound'
        ? 6.2 + (n.elapsed - n.turnedAt) * 0.75
        : n.stage === 'unloading'
          ? Math.max(0, 6.2 - (n.elapsed - n.parkedAt))
          : seconds
    craft.update(t, engine, openFraction(state, seconds), { ...path, x: path.x - offsetX })
  }
  update(0)
  return update
}

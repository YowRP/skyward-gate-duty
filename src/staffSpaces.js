import { gates } from './layout.js'

// Both improvements belong to the airport. A career keeps these fittings
// when the assigned gate changes. Older careers have neither field.
export const roomProjects = [
  { id: 'briefing', cost: 90, name: ['Live flight monitor', '航班动态屏'] },
  { id: 'lockers', cost: 120, name: ['Walnut lockers & lighting', '胡桃木储物柜与灯饰'] },
]
export function improveStaff(s, id) {
  const project = roomProjects.find((p) => p.id === id)
  const c = s.c
  if (
    !project ||
    !s.result ||
    c.works ||
    c.staffRoom?.[id] ||
    !Number.isFinite(c.credits) ||
    c.credits < project.cost
  )
    return false
  c.credits -= project.cost
  c.staffRoom = { ...c.staffRoom, [id]: true, last: id }
  s.event = (s.event || 0) + 1
  return true
}

export function staffOptions(s, l, line) {
  const { c } = s
  return (
    '<h3>' +
    l('Staff room', '员工室') +
    '</h3><small>' +
    l(
      'Improve your team’s room after duty. The fittings stay with you at every gate.',
      '下班后可用机场点数装修员工室。所有登机口都会保留升级。',
    ) +
    '</small>' +
    roomProjects
      .map(({ id, name, cost }) => {
        const owned = c.staffRoom?.[id]
        const text =
          l(...name) +
          (owned ? l(' · Installed', ' · 已安装') : ' · ' + cost + l(' credits', ' 点'))
        return line(
          'staffFit:' + id,
          text,
          owned ? 'staff' : 'money',
          !!owned || !!c.works || !s.result || !(c.credits >= cost),
        )
      })
      .join('') +
    (c.staffRoom?.last
      ? line('observe:staffFit', l('See the staff room', '参观员工室'), 'pin')
      : '')
  )
}

// The deck controls and the physical seats share the same pitch. The
// transient camera pose never replaces the gate agent's saved floor pose.
export const deckSeats = [-7.6, -3.8, 0, 3.8, 7.6]
function deckState(game) {
  if (!game.deck || game.deck.bay !== game.bay)
    game.deck = { bay: game.bay, seat: 1, sitting: false, x: deckSeats[1], approach: 0 }
  return game.deck
}
export function deckAction(game, arg) {
  if (game.lookout !== 'deck' || game.s.c.gates < 6) return false
  const d = deckState(game)
  if (arg === 'sit') d.sitting = !d.sitting
  else if (arg === 'prev' || arg === 'next') {
    const next = d.seat + (arg === 'prev' ? -1 : 1)
    if (next < 0 || next >= deckSeats.length) return false
    d.seat = next
    d.sitting = false
  } else return false
  return true
}
export function deckControls(game, l, button) {
  const { seat, sitting } = deckState(game)
  const nav = (k, label, disabled) => button('deck:' + k, label, '', disabled ? 'disabled' : '')
  return (
    '<div>' +
    nav('prev', '← ' + l('Walk', '走动'), seat === 0) +
    button(
      'deck:sit',
      sitting ? l('Stand up', '起身') : l('Sit · ', '坐下 · ') + (seat + 1),
      'selected',
    ) +
    nav('next', l('Walk', '走动') + ' →', seat === deckSeats.length - 1) +
    '</div><div>' +
    gates
      .slice(0, game.s.c.gates)
      .map((g, i) => button('bay:' + i, g, game.bay === i ? 'selected' : ''))
      .join('') +
    '</div>'
  )
}

const blend = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v))
const approach = (a, b, step) => (Math.abs(b - a) <= step ? b : a + Math.sign(b - a) * step)

// Move along the clear rear aisle, turn to the chosen chair, walk past
// its left arm, then lower to seated eye height. A change of mind midway
// first takes the player back to that aisle before moving sideways.
export function deckPose(game, t, reduced = false) {
  const d = deckState(game)
  const target = deckSeats[d.seat]
  const dt = Math.max(0, Math.min(0.145, t - (d.time ?? t)))
  d.time = t
  if (reduced) {
    d.x = target
    d.approach = +d.sitting
  } else if (d.x !== target) {
    if (d.approach > 0) d.approach = approach(d.approach, 0, dt * 1.2)
    else d.x = approach(d.x, target, dt * 3.45)
  } else d.approach = approach(d.approach, +d.sitting, dt * 0.796)
  const a = d.approach
  const down = blend((a - 0.66) / 0.34)
  const bypass = blend(a / 0.31) - blend((a - 0.56) / 0.277)
  return {
    x: d.x - bypass * 0.86,
    y: 7.591 - down * 0.38,
    z: -4.566 - 3.074 * blend(a / 0.811),
    down,
  }
}

// Every assignment has a through route between its staff entrance and
// the gate. The recessed B2 entrance faces the public Summit gallery.
// B3 has its own covered link beside the deeper international shop wing.
export { staffTeam } from './staffArrival.js'
export const staffTarget = [-1.3, 13.5, 'staff', [-2.79, 10.27]]
export function beginArrival(s, entering = true) {
  s.exploring = entering
  if (!entering) {
    const [x, z, , [a, b]] = staffTarget
    s.pose = { x, z, yaw: Math.atan2(x - a, z - b), pitch: -0.03 }
    return
  }
  s.pose = {
    x: 0,
    z: s.f.gate === 'B2' ? 19.15 : s.f.gate === 'B3' ? 31.8 : 22.4,
    yaw: 0,
    pitch: -0.027,
  }
}
export function atRoster(s) {
  const { x, z } = s.pose
  return z >= 10.54 && z <= 15.38 && x >= -3.42 && x <= 0.24
}
export function staffFloor(s, x, z) {
  if (z <= 9.02) return false
  if (z < 10.48) return Math.abs(x) < 0.89
  if (z <= 15.38) return Math.abs(x) < 3.42 && !(x < -1.17 && z < 11.06)
  if (z < 17.69) return Math.abs(x) < 0.93
  if (s.f.gate === 'B2') return Math.abs(x) < 0.93 && z <= 19.65
  if (s.f.gate === 'B3' && z < 28.96) return Math.abs(x) < (z < 27.91 ? 1.56 : 0.93)
  const outside = s.f.gate === 'B3' ? z - 11.19 : z
  return Math.abs(x) < (outside < 18.19 ? 1.56 : 4.09) && outside <= 23.12
}

// Derive the schedule from the live assignment. A readiness-dependent
// opening, a disruption and optional overtime must not look like booked
// work at invented times. Saved and exchanged duties use the same rows.
export { dayRoster, staffSchedule } from './staffSchedule.js'

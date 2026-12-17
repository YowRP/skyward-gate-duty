// Optional walk-up requests run alongside the main assignment. Mandatory
// assistance, missing people and families never enter this express queue.
import { offerCare, careAnswer } from './passengerCare.js'
export const requestTypes = ['guide', 'power', 'tag', 'quiet']
export function openRequests(s) {
  const count = s.f.international ? 1 : s.f.quiet || s.c.day === 1 ? 1 : s.c.day === 2 ? 2 : 3
  const eligible = [
    [6, 3, 4],
    [1, 2, 5],
    [4, 3, 6, 5, 2, 1, 0],
    [5, 2, 1],
  ]
  s.jobs = []
  for (let n = 0; n < count; n++) {
    const k = s.f.quiet
      ? 3
      : s.f.airline
        ? ((s.f.airline === 'pine' || s.f.connection ? 0 : 2) + n) % 4
        : (n + (s.f.plan?.desk ?? s.c.day - 1)) % 4
    const kind = requestTypes[k]
    // Tag requests belong to an actual checked piece. A traveler bringing
    // only a cabin bag can still ask for other types of help.
    const id = eligible[k].find(
      (i) =>
        s.ps[i] &&
        !s.ps[i].issue &&
        !s.jobs.some((j) => j.id === i) &&
        (kind !== 'tag' || s.ps[i].checked?.length),
    )
    if (id === undefined) continue
    const p = s.ps[id]
    // Stagger the trips, so several desk bells don't ring in the same second.
    p.deskWalkAt = s.openAt + s.jobs.length * 7
    p.state = 'visiting'
    p.route = []
    if (p.x > 4.8 && p.z < 2.6) p.route.push([4.28, 1.41])
    // Take the public aisle behind the line instead of cutting across the
    // scanner queue. Keep the international group lanes on their own route.
    if (!s.f.international && p.x > 4) {
      const aisle = n === 0 ? 5.56 : 4.54
      p.route.push([4.18, aisle], [0.15, aisle])
    }
    const deskX = -0.66 - n * 0.847
    p.route.push([deskX, Math.max(1.7, p.z * 0.66)], [deskX, -1.89])
    const puzzle =
      kind === 'guide' ? 'transfer' : s.f.airline === 'aurora' && kind === 'tag' ? 'express' : null
    const job = { id, kind, puzzle, n, status: 'walking', attempts: 0, earned: 0 }
    if (kind === 'tag') job.bagTag = p.checked.at(-1).tag
    s.jobs.push(job)
  }
  offerCare(s)
  s.streak = 0
  s.best = 0
}
export function waiting(s) {
  return s.jobs?.filter((j) => j.status === 'waiting') || []
}
export const bonus = (s) =>
  (s.jobs || []).reduce((n, j) => n + j.earned, 0) + (s.cups ?? (s.extra ? 1 : 0)) * 20
function release(s, p, j, status) {
  p.state = 'return'
  p.route = []
  p.walk = false
  j.status = status
  if (!s.queue.includes(p.id)) s.queue.push(p.id)
}
export function atDesk(s, p, time, log) {
  const j = s.jobs.find((j) => j.id === p.id)
  p.angle = Math.PI
  p.walk = false
  if (j.status === 'walking') {
    j.status = 'waiting'
    j.ready = time
    j.kioskTime = s.f.gate === 'A1' && s.c.bought.includes('gate') ? 8 : 0
    const seconds = s.f.quiet || s.c.day === 1 || j.special ? 34 : j.puzzle ? 29 : 25
    j.due = time + j.kioskTime + seconds
    log(s, 'bell', p.id)
  } else if (time >= j.due) {
    release(s, p, j, 'kiosk')
    s.streak = 0
    log(s, 'kiosk', p.id)
  }
}
// A traveler who has just started talking will wait for an answer. Apply
// the grace once, even across a save, without extending boarding itself.
export function openRequest(s, id) {
  const job = waiting(s).find((j) => j.id === id)
  if (!job || s.stage !== 'boarding' || s.elapsed >= job.due) return
  if (job.openedAt == null) {
    job.openedAt = s.elapsed
    const readUntil = Math.min(s.deadline, s.elapsed + (job.puzzle || job.special ? 16 : 12))
    job.due = Math.max(job.due, readUntil)
  }
  return job
}
export function interpret(s, id) {
  const j = waiting(s).find((j) => j.id === id)
  if (
    !j ||
    j.special !== 'translate' ||
    j.openedAt == null ||
    j.interpretedAt != null ||
    s.stage !== 'boarding' ||
    s.elapsed >= j.due ||
    s.elapsed >= s.deadline
  )
    return false
  j.interpretedAt = s.elapsed
  s.event++
  return true
}
export const portCodes = [
  'INN',
  'SZG',
  'VIE',
  'ZRH',
  'PRG',
  'LUZ',
  'LYS',
  'QSR',
  'BGO',
  'SIN',
  'ICN',
]
// One route arrives before closing. For the baggage question, only one
// connection can be saved by spending the express slot.
export function challenge(s, j) {
  const seed = s.c.day + j.id,
    limit = 10 + (seed % 5),
    correct = s.f.port
  const express = j.puzzle === 'express'
  const pairs = express
    ? [
        [limit - 3, limit + 2],
        [limit - 2, limit - 1],
        [limit + 1, limit + 4],
      ]
    : [
        [4 + (seed % 3), limit - 5 - (seed % 3)],
        [2, limit + 1],
        [limit - 2, 4],
      ]
  const cards = options(s, j).map((key, i) => {
    const [a, b] = pairs[key === correct ? 0 : key === (correct + 1) % 5 ? 1 : 2]
    return { key, i, a, b, ok: express ? a <= limit && b > limit : a + b <= limit }
  })
  return { cards, limit, express }
}
export function options(s, j) {
  const p = s.ps[j.id],
    i = s.f.port
  const choices =
    j.kind === 'power'
      ? [p.seat, p.seat[0] + (p.seat[1] === 'A' ? 'B' : 'A'), s.ps[(p.id + 4) % s.ps.length].seat]
      : j.kind === 'quiet'
        ? ['quiet', 'lane', 'shop']
        : [i, (i + 1) % 5, (i + 3) % 5]
  const spin = (s.c.day + j.n + p.id) % 3
  return [...choices.slice(spin), ...choices.slice(0, spin)]
}
export function serve(s, id, choice, trust, log) {
  const j = waiting(s).find((j) => j.id === id)
  if (!j || s.stage !== 'boarding') return
  const p = s.ps[id]
  if (
    s.elapsed >= j.due ||
    s.elapsed >= s.deadline ||
    (j.special === 'translate' && j.interpretedAt == null)
  )
    return false
  const correct = j.special
    ? careAnswer(j)
    : j.kind === 'power'
      ? p.seat
      : j.kind === 'quiet'
        ? 'quiet'
        : String(s.f.port)
  if (j.puzzle) {
    const { cards } = challenge(s, j)
    const pick = cards.find((c) => String(c.key) === choice)
    if (!pick) return false
    j.pick = pick.i
    if (pick.ok && j.puzzle === 'express') {
      s.express = pick.i
      s.expressTag = j.bagTag ?? p.checked?.at(-1)?.tag
    }
  }
  if (choice !== correct) {
    if (j.special) j.tried = choice
    j.attempts++
    s.streak = 0
    s.event++
    return false
  }
  s.streak = j.attempts ? 0 : (s.streak || 0) + 1
  s.best = Math.max(s.best || 0, s.streak)
  j.earned = j.attempts ? 5 : 10 + 5 * s.streak
  release(s, p, j, 'served')
  p.handoff = j.special || j.kind
  p.handoffTime = s.elapsed
  trust(s, 0, 1)
  log(s, 'served', id)
  return true
}
export function order(s) {
  const i = s.cups || 0,
    d = s.c.day
  return { drink: (i + d - 1) % 3, food: (d + i) % 2, max: s.c.bought.includes('cafe') ? 3 : 1 }
}
export const newTray = () => ({ drink: null, food: null, start: null, fill: 0, feedback: '' })
export const fill = (t, elapsed) =>
  t.start == null ? t.fill : Math.max(0, Math.min(1.2, (elapsed - t.start) / 3.6))
export function cafeAction(s, key, n, log) {
  if (s.result || s.stage === 'cancel' || s.stage === 'closed') return false
  const ticket = order(s)
  if ((s.cups || 0) >= ticket.max || (!s.cups && s.extra)) return false
  const t = (s.tray ??= newTray())
  if (key === 'pour' && [0, 1, 2].includes(n)) {
    if (t.start == null) {
      t.drink = n
      t.feedback = ''
      t.start = s.elapsed
      t.fill = 0
    } else {
      const f = fill(t, s.elapsed)
      t.start = null
      if (f < 0.56 || f > 1) {
        t.drink = null
        t.feedback = f < 0.56 ? 'short' : 'spill'
      } else {
        t.fill = f
        t.feedback = 'good'
      }
    }
  } else if (key === 'pack' && [0, 1].includes(n)) t.food = n
  else if (key === 'handoff' && t.fill && t.food !== null) {
    if (t.drink !== ticket.drink || t.food !== ticket.food) {
      t.feedback = 'check'
      return false
    }
    s.extra = true
    s.cups = (s.cups || 0) + 1
    s.tray = newTray()
    s.servedAt = s.elapsed
    log(s, 'coffee')
    return true
  }
  return false
}

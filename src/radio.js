// B1 uses the same clock and open decisions as the manager and desk views.
// Re-evaluate live work while another clip plays rather than building a stale
// queue of reports about issues the player may already have fixed.
const open = (job) => job && !job.choice
const waiting = (p) => p.scannedAt == null && p.state !== 'aboard'

export function operations(s, heard) {
  const { groups: g, dispatch: d, elapsed } = s
  const left = s.deadline - elapsed
  const { seats, late, reserve } = g.rush || {}
  const transfer = g.fault?.kind === 'transfer'
  const issues = []
  if (d?.blocked && d.waitUntil == null && ['bags', 'group'].includes(d.kind))
    issues.push([d.kind === 'bags' ? 'pxOverhead' : 'pxEarly', d.stopped])
  if (open(seats)) issues.push(['pxSeats', seats.at])
  if (open(g.fault)) issues.push([transfer ? 'pxChange' : 'pxReader', g.fault.at])
  // On gate-change flights the transfer party has one combined decision.
  if (open(late) && !transfer) issues.push(['pxLate', late.at])

  const final = left <= 45 && (s.ps.some(waiting) || g.people.some(waiting))
  const pressure = final
    ? 4
    : issues.length > 1 || issues.some(([, at]) => elapsed - at >= 20)
      ? 3
      : issues.length || g.teams.some((t) => !t.manager) || !g.support
        ? 2
        : 1
  let call = ''
  if (left > 6) {
    if (final && !heard.has('pxFinal')) call = 'pxFinal'
    else if (issues.length) call = issues.find(([id]) => !heard.has(id))?.[0] || ''
    else if (
      !final &&
      reserve &&
      reserve.choice == null &&
      elapsed < reserve.expires &&
      !heard.has('pxReserve')
    ) call = 'pxReserve'
  }
  return { pressure, call }
}

// One beat at a time: a soft bass line, then a quicker answering figure as
// cases stack up. Final call adds a doubled pulse and moves the harmony up.
const voicings = [
  [110, 164.81, 220, 261.63, 329.63],
  [87.31, 130.81, 174.61, 220, 329.63],
  [130.81, 196, 261.63, 329.63, 392],
  [98, 146.83, 196, 246.94, 293.66],
]
function beat(note, at, index, pressure) {
  const c = voicings[(index >> 3) % 4]
  const i = index % 8
  const seconds = [0, 0.43, 0.36, 0.30, 0.265][pressure]
  if (!(i % 4)) {
    note(c[0], at, seconds * 4, 0.053, 'triangle')
    note(c[3], at, seconds * 6, 0.021)
    note(c[4] * 1.002, at, seconds * 5, 0.013)
  }
  if (pressure > 1 || !(i % 2)) {
    const n = c[[2, 1, 3, 2, 4, 1, 3, 1][i]]
    note(n, at, seconds * 1.7, 0.018 + 0.007 * pressure, 'triangle')
    if (pressure > 2) note(n * 2, at, seconds * 2.2, 0.018)
    if (pressure === 4) note(c[1], at + seconds / 2, seconds, 0.027, 'triangle')
  }
  return seconds
}

export function radio(note) {
  const heardByFlight = new WeakMap()
  let active, step = 0, due = 0, airFree = 0
  return {
    get live() {
      return active?.stage === 'boarding' && !active.readyAt
    },
    route(id) {
      if (!active || !['boarding', 'pxFinal'].includes(id)) return id
      const clip = id === 'boarding' ? 'pxBoarding' : id
      return active.f.port === 10 ? clip + 'Seoul' : clip
    },
    update(s, now, clear) {
      if (s !== active) {
        active = s?.f.international ? s : null
        step = due = airFree = 0
      }
      if (!this.live || !active.groups || now == null) return
      if (!heardByFlight.has(active)) heardByFlight.set(active, new Set())
      const heard = heardByFlight.get(active)
      const { pressure, call } = operations(active, heard)
      // AudioContext time is independent from time skips. Never try to catch
      // up missed beats after a slow frame by playing them all at once.
      if (due <= now + 0.12) {
        due = Math.max(now, due)
        due += beat(note, due - now, step++, pressure)
      }
      if (!clear || !call || now < airFree) return
      heard.add(call)
      airFree = now + 4
      return call
    },
  }
}

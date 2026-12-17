// Draw once when offering a new assignment. Rendering, opening the desk,
// pausing and changing language must never roll a different flight.
function draw(seed) {
  let n = seed | 0
  return (values) => {
    n = (Math.imul(1664525, n) + 1013904223) >>> 0
    return values[Math.floor((n / 4294967296) * values.length)]
  }
}
const exclude = (list, recent) => list.filter((v) => !recent.includes(v))

export function shiftPattern(c, roster, partner) {
  const history = c.rotations || []
  const last = (key, count) =>
    history
      .map((h) => h[key])
      .filter((k) => k != null)
      .slice(-count)
  const repeat = partner ? c.signed?.[partner.id]?.flights || 0 : 0
  // Preserve the first named contract lessons and the separate B1 scenarios.
  if ((roster === 1 && !partner) || (partner && (!repeat || partner.id === 'pacifica'))) return
  const seed =
    c.rosterSeed ?? [...(c.airport?.code || 'ALP')].reduce((a, b) => a * 37 + b.charCodeAt(0), 7)
  const take = draw(seed ^ Math.imul(roster, 0x9e3779b9) ^ Math.imul(repeat, 0x3c6ef35f))
  const gap = (key) =>
    history
      .slice()
      .reverse()
      .findIndex((h) => h.kind === key)
  const overdue = gap('cancel')
  let pool = exclude(['seats', 'assist', 'medical', 'search', 'calm', 'cancel'], last('kind', 2))
  if (overdue >= 0 && overdue < 3) pool = pool.filter((k) => k !== 'cancel')
  if (gap('calm') >= 0 && gap('calm') < 3) pool = pool.filter((k) => k !== 'calm')
  const kind = partner
    ? partner.kind
    : roster === 2
      ? 'assist'
      : overdue >= 6 || (overdue < 0 && roster >= 5)
        ? 'cancel'
        : take(pool)
  const quiet = kind === 'calm' || kind === 'cancel'
  const reader = quiet
    ? null
    : take(exclude(['bags', 'group', 'aisle', 'seat', 'pickup', 'link'], last('reader', 2)))
  const previous = history
    .slice()
    .reverse()
    .find((h) => h.kind === kind)
  const sky =
    kind === 'cancel'
      ? 2
      : take(
          exclude(kind === 'calm' ? [0, 2, 3] : [0, 1, 2, 3], [previous?.sky, ...last('sky', 1)]),
        )
  const target = take(exclude([0, 1, 2, 3, 4, 5, 6], last('target', 2)))
  const second = take(exclude([0, 1, 2, 3, 4, 5, 6], [target]))
  const missing = quiet
    ? []
    : kind === 'search' || (kind === 'medical' && take([0, 1]))
      ? [target, second]
      : [target]
  const two = kind === 'cancel' && take([0, 1])
  const rush = !quiet && roster >= 2 && !partner && c.level >= 2
  return {
    kind,
    sky,
    reader,
    missing,
    area: take([0, 1, 2, 3]),
    patient: take(exclude([1, 2, 3, 4, 5, 6, 7], missing)),
    stopAt: take(reader === 'bags' ? [4, 5, 6] : [1, 2, 3, 4]),
    fault: !quiet && roster > 2 && take([0, 0, 0, 0, 1]) === 1,
    signal: take([0, 1, 2, 3, 4, 5, 6]),
    reply: take([5, 7, 9, 12]),
    delayAt: take([3, 7, 11]),
    desk: take([0, 1, 2, 3]),
    wave: take([0, 1, 2, 3, 4, 5]),
    tight: take([true, false]),
    // All mixes reserve accessible transport, an intact pair and a bed
    // and onward seat for each person who travels tomorrow.
    supply:
      kind === 'cancel'
        ? {
            tonight: two ? 5 : 4,
            bus: take([5, 6]),
            taxi: take([1, 2]),
            beds: 6,
            onward: 6,
            round: take([1, 2, 3, 4, 5, 6]),
          }
        : null,
    rush: rush
      ? {
          at: take([6, 10, 16, 23]),
          duration: roster === 2 ? 40 : take([29, 33, 37]),
          type: take(['train', 'coach']),
          seed: take([0, 1, 2, 3, 4, 5]),
        }
      : null,
    limit: rush
      ? take(c.level < 5 ? [195, 205, 215] : c.level < 13 ? [162, 175, 183] : [145, 155, 165])
      : null,
  }
}

export function rememberPattern(s) {
  if (s.f.quiet || s.f.airline || s.overtime || s.turn) return
  const log = (s.c.rotations ??= [])
  log.push({
    kind: s.f.kind,
    sky: s.f.sky,
    reader: s.f.plan?.reader || s.dispatch?.kind,
    target: s.f.plan?.missing[0] ?? (s.c.day === 1 ? 0 : null),
  })
  if (log.length > 8) log.shift()
}

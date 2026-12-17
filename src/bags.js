// A cart carries ten loads. International inbound loads can contain six tags.
// Outbound returns always move a single identified piece at a time.
export const period = 4.4,
  drop = 2.47,
  beltDuration = 3.3,
  returnPeriod = 6
export const bagStart = (k) => k * period + 4 * Math.floor(k / 10)
export const batchSize = (s) => (s.f.international ? 6 : 1)
export const loadedAt = (k, s) =>
  bagStart(s ? Math.floor(k / batchSize(s)) : k) + drop + beltDuration
export const handlingTime = (s) => (s.openAt == null ? 0 : Math.max(0, s.elapsed - s.openAt))
const index = new WeakMap()
const loads = [2, 1, 0, 1, 3, 1, 1, 1, 0, 1, 0, 2, 1, 0, 1, 2, 1, 0, 1]
const all = (s) => (s.groups?.people ? s.ps.concat(s.groups.people) : s.ps)
const prefix = (s) =>
  (s.f.number || s.f.gate || 'SW').replace(/\s/g, '') + '-' + (s.c?.day || s.f.day || 1) + '-'
const tag = (s, k) => prefix(s) + String(k + 1).padStart(3, '0')
function remember(s, list) {
  index.set(s, { list, ps: s.ps, extra: s.groups?.people })
  return list
}
// The only persisted copy of a piece belongs to its traveler. Re-indexing on
// resume also preserves gate-checked items appended outside booking order.
export function initBags(s, legacy = false) {
  const roster = all(s)
  const shift = ((s.c?.day || s.f.day || 1) - 1) * 7 + (s.f.port || 0) + (s.f.quiet ? 3 : 0)
  const list = []
  for (const p of roster) {
    if (!Array.isArray(p.checked)) {
      const n = legacy ? (p.bag ?? 1) : loads[(p.id + shift) % loads.length]
      p.checked = Array.from({ length: n }, (_, i) => ({
        index: list.length + i,
        tag: tag(s, list.length + i),
        owner: p.id,
        status: 'ground',
      }))
    }
    p.bag = p.checked.length
    p.carryOn ??= !(p.checkedAtGate && p.scannedAt != null)
    list.push(...p.checked)
  }
  list.sort((a, b) => a.index - b.index)
  remember(s, list)
  s.f.bookings ??= roster.length
  s.f.capacity ??= s.f.international
    ? 120
    : s.f.airline === 'aurora'
      ? 20
      : s.f.airline === 'pine'
        ? 12
        : 10
  const o = s.offload
  if (o && !o.indices) {
    o.indices = list.filter((b) => o.ids.includes(b.owner)).map((b) => b.index)
    if (o.cleared) o.finished = s.elapsed - 4
    else {
      // Older B1 saves used one return animation per six pieces. Credits,
      // ownership and pieces already back on the cart survive the upgrade.
      if (s.f.international && o.started != null) {
        const cycles = Math.floor(Math.max(0, s.elapsed - o.started) / returnPeriod)
        const previous = Math.min(o.indices.length, cycles * batchSize(s))
        o.started -= (previous - cycles) * returnPeriod
      }
      s.departure = Math.max(s.departure, (o.started ?? o.by) + returnSeconds(s) + 16)
    }
  }
  syncBags(s)
  return list
}
export function pieces(s) {
  const entry = index.get(s)
  if (entry && entry.ps === s.ps && entry.extra === s.groups?.people) return entry.list
  // A deserialized state rebuilds its index without generating new tags.
  return initBags(s, true)
}
export const capacity = (s) => pieces(s).length
export const returnSeconds = (s) => returnPeriod * s.offload.indices.length
export function returnedCount(s) {
  const o = s.offload
  if (!o || o.started == null) return 0
  if (o.cleared) return o.indices.length
  return Math.min(
    o.indices.length,
    Math.floor(Math.max(0, s.elapsed - o.started + 1e-7) / returnPeriod),
  )
}
// On alternating tight connections, one checked piece follows its owner's
// other luggage on the last cart. Set its time once, even if boarding is extended.
export function scheduleTransfer(s) {
  if (!s.f.connection || s.c.signed?.pacifica?.flights % 4 !== 3) return
  const traveler = s.groups.people.findLast((p) => p.inbound && p.checked.length > 1)
  if (!traveler) return
  const bag = traveler.checked.at(-1)
  bag.transferAt = s.deadline - s.openAt + 1
  s.transferTag = bag.index
}
export const dueInHold = (s, b) =>
  Math.max(loadedAt(b.index, s), (b.transferAt ?? b.gateAt ?? 0) + drop + beltDuration)
export function gateCheck(s, p, time) {
  if (!p.checkedAtGate || !p.carryOn) return
  const list = pieces(s)
  const b = {
    index: list.length,
    tag: tag(s, list.length),
    owner: p.id,
    status: 'ground',
    gateAt: time - s.openAt,
  }
  p.checked.push(b)
  p.bag++
  p.carryOn = false
  list.push(b)
}
export function syncBags(s) {
  const list = pieces(s)
  const t = handlingTime(s)
  for (const b of list) {
    if (b.status === 'intercepted' || b.status === 'cart') continue
    const at = dueInHold(s, b)
    b.status = s.f.kind === 'cancel' || t < at - beltDuration ? 'ground' : t < at ? 'belt' : 'hold'
  }
  const o = s.offload
  if (o?.started != null) {
    const done = returnedCount(s)
    for (let i = 0; i < done; i++) list[o.indices[i]].status = 'cart'
    if (done < o.indices.length && s.elapsed >= o.started)
      list[o.indices[done]].status = 'retrieving'
  }
}
export function loadCount(s) {
  return pieces(s).reduce((n, b) => n + Number(b.status === 'hold'), 0)
}
export function bagSummary(s) {
  const list = pieces(s)
  const missed = new Set(s.noShows || s.offload?.ids || [])
  const a = {
    total: list.length,
    loaded: 0,
    returning: 0,
    returned: 0,
    intercepted: 0,
    pending: 0,
    ok: true,
  }
  for (const b of list) {
    if (b.status === 'hold') a.loaded++
    else if (b.status === 'cart') a.returned++
    else if (b.status === 'intercepted') a.intercepted++
    else if (b.status === 'retrieving') a.returning++
    else a.pending++
    if (missed.has(b.owner) ? !['cart', 'intercepted'].includes(b.status) : b.status !== 'hold')
      a.ok = false
  }
  return a
}

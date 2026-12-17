import {
  initBags,
  syncBags,
  pieces,
  bagSummary,
  dueInHold,
  returnSeconds,
  returnedCount,
} from './bags.js'
import { newShift, notice, trust, manifest, people, ports, home } from './state.js'
import { gates } from './layout.js'
import { offers, signed, partner } from './career.js'
import { ensureRoster } from './coordination.js'
import { reportDue } from './incident.js'

// Keep an exchanged regular flight on the next roster. A contract is counted
// only once the player flies that airline's actual assignment.
export function swapDuty(s) {
  if (
    s.checkIn !== 'waiting' ||
    s.c.day === 1 ||
    s.swapped ||
    s.f.quiet ||
    s.overtime ||
    s.f.airline ||
    s.f.kind === 'cancel'
  )
    return null
  const c = structuredClone(s.c)
  c.quietDays = (c.quietDays || 0) + 1
  const q = newShift(c, 'quiet')
  q.swapped = true
  q.f.start = s.f.start
  q.clock = q.f.start
  return q
}
export function extraDuty(s) {
  if (!s.result || reportDue(s) || s.overtime || s.c.level < 2 || s.f.kind === 'cancel') return null
  const c = structuredClone(s.c)
  c.day++
  c.overtimeDays = (c.overtimeDays || 0) + 1
  const gate = gates[(gates.indexOf(s.f.gate) + 1) % c.gates]
  // Keep the extra leg distinct from the next regular disruption.
  const q = newShift(c, false, gate, true)
  // The extra assignment is a local relief flight. It does not consume
  // tomorrow's regular roster slot or a signed airline's term.
  q.overtime = true
  q.f.start = q.clock = s.clock + 1800
  return q
}
// Accept only the parked aircraft's own next leg. Once boarding starts
// the other crew retains the assignment, including its movement fee.
function onward(s) {
  const n = s.neighbor
  return s.result &&
    !reportDue(s) &&
    !s.overtime &&
    !s.report &&
    n?.from &&
    ['unloading', 'service'].includes(n.stage) &&
    n.elapsed < n.openAt &&
    n.ps.length >= 8 &&
    n.ps.length <= 10 &&
    n.ps.every((p) => p.state === 'waiting' && p.scannedAt == null)
    ? n
    : null
}
export function turnDuty(s) {
  const n = onward(s)
  if (!n || !partner(n.f.airline) || !signed(s.c, partner(n.f.airline))) return null
  const c = structuredClone(s.c)
  c.day++
  c.overtimeDays = (c.overtimeDays || 0) + 1
  const q = newShift(c, false, n.f.gate, true)
  q.overtime = true
  q.turn = { from: n.from.number, port: n.from.port, airline: n.f.airline }
  const start = s.clock + Math.max(60, Math.ceil(2 * (n.openAt - n.elapsed)))
  q.clock = start
  Object.assign(q.f, n.f, {
    start,
    sky: s.f.sky,
    bookings: n.ps.length,
    inaugural: !c.signed[n.f.airline].flights,
  })
  // The outbound regional manifest belongs to the aircraft already on
  // stand. Keep those travelers and tags even if tomorrow's load differs.
  q.ps = n.ps.map(({ id, name, zh, seat, checked, carryOn }, i) => {
    const [x, z] = home[id]
    const guest = q.ps[i] || {
      x,
      z,
      home: [x, z],
      state: 'waiting',
      angle: Math.atan2(-x, 2 - z),
      issue: null,
      area: -1,
      reason: null,
      called: 0,
      route: [],
      idle: id * 1.7 + 5,
    }
    return {
      ...guest,
      id,
      name,
      zh,
      seat,
      carryOn,
      checked: structuredClone(checked),
      ref: n.f.number.replace(/ /g, '') + '-' + seat,
    }
  })
  initBags(q)
  q.neighbor = null
  ensureRoster(q)
  return q
}
function onwardUI(s, l, line, small) {
  const n = onward(s)
  if (!n) return ''
  const a = partner(n.f.airline)
  if (!a) return ''
  const allowed = signed(s.c, a)
  if (!allowed && !offers(s.c).includes(a)) return ''
  return (
    '<div class="turnOffer">' +
    small(n.f.gate + ' · ' + a.type + ' · ' + n.from.number + ' → ' + n.f.number) +
    line(
      allowed ? 'turnDuty' : 'sign:' + a.id,
      (allowed
        ? l('Take the next leg · ', '接手下一航段 · ')
        : l('Review contract · ', '查看合约 · ')) + l(...ports[n.f.port]),
      'plane',
    ) +
    small(
      n.ps.length +
        l(
          ' travelers · Same aircraft. Counts as one contract flight and overtime.',
          ' 位旅客 · 原机执飞，计入一班合约和加班。',
        ),
    ) +
    '</div>'
  )
}
export function workdayUI(s, { l, line, small }) {
  if (s.result) {
    if (s.overtime || s.c.level < 2 || s.report) return ''
    return (
      onwardUI(s, l, line, small) +
      line(
        'overtime',
        l('Extra duty in 30 min · Earn 25 more', '30 分钟后加班 · 额外 25 点'),
        'plane',
      ) +
      small(
        l(
          'Only if all journeys are resolved. Tomorrow’s roster stays intact.',
          '需安排好所有旅客。明天的排班不变。',
        ),
      )
    )
  }
  if (s.turn)
    return small(
      s.turn.from +
        ' → ' +
        s.f.number +
        l(
          ' · Same aircraft. Check cabin readiness after unloading.',
          ' · 原机续飞，旅客下机后确认客舱就绪。',
        ),
    )
  if (s.overtime)
    return small(
      l(
        'Extra duty · All journeys earn 25 bonus credits.',
        '加班 · 安排好所有旅客可额外获得 25 点。',
      ),
    )
  if (s.swapped)
    return small(
      l(
        'Rui has your gate. Your original assignment stays on the next roster.',
        '小芮已接班。原排班任务顺延到下次。',
      ),
    )
  if (s.c.day === 1 || s.f.quiet || s.f.airline || s.f.kind === 'cancel') return ''
  return (
    line('swap', l('Swap with Rui · Quieter A1 duty', '和小芮换班 · 轻松的 A1 班次')) +
    small(
      l(
        'Take one desk request. Your original assignment moves to the next roster.',
        '只需处理一项柜台请求。原任务顺延至下次。',
      ),
    )
  )
}
export function accountBags(s) {
  if (s.report || s.noShows) return
  syncBags(s)
  // A scanned passenger on the stairs is still traveling. Freeze the missing
  // set at the cut-off so no later animation can change the removal list.
  s.noShows = manifest(s)
    .filter((p) => p.scannedAt == null && !['passing', 'aboard'].includes(p.state))
    .map((p) => p.id)
  const missed = new Set(s.noShows),
    ids = new Set(),
    indices = []
  let last = s.closed
  for (const b of pieces(s)) {
    if (!missed.has(b.owner)) {
      last = Math.max(last, s.openAt + dueInHold(s, b))
    } else if (b.status === 'hold') {
      indices.push(b.index)
      ids.add(b.owner)
    } else if (b.status === 'ground' || b.status === 'belt') b.status = 'intercepted'
  }
  // One belt per stand. Let any already cleared travelers' remaining bags
  // reach the hold before reversing it, even on a very early cut-off.
  s.loadingEnd = last
  s.departure = Math.max(s.departure, last + 16)
  if (indices.length && !s.offload) {
    s.offload = { ids: [...ids], indices, by: s.closed + 9, started: null, cleared: false }
    s.departure = Math.max(s.departure, Math.max(s.offload.by, last) + returnSeconds(s) + 16)
    notice(s, 'offload')
  }
  reconcile(s)
}
export function orderOffload(s) {
  const o = s.offload
  if (!o || o.started != null || s.stage !== 'closed') return false
  o.started = Math.max(s.elapsed, s.loadingEnd ?? s.elapsed)
  s.departureView = 'film'
  syncBags(s)
  notice(s, 'offloading')
  return true
}
export function reconcile(s) {
  if (s.report || s.bagClearance) return
  if (!s.noShows) return accountBags(s)
  const o = s.offload
  if (o && o.started == null && s.elapsed >= o.by) {
    o.started = Math.max(o.by, s.loadingEnd ?? o.by)
    o.automatic = true
    s.departureView = 'film'
    trust(s, 1, -2)
    notice(s, 'autoOffload')
  }
  syncBags(s)
  if (o && o.started == null) return
  if (o && !o.cleared && returnedCount(s) === o.indices.length) {
    o.finished = o.started + returnSeconds(s)
    o.cleared = true
    delete s.rampSpeed
  }
  const summary = bagSummary(s)
  if (!summary.ok) return
  s.bagClearance = { ...summary, at: Math.max(s.loadingEnd ?? s.closed, o?.finished ?? s.closed) }
  if (o || s.noShows.length) notice(s, 'clearBags')
}
export function offloadLabel(s, l) {
  const o = s.offload
  if (!o || o.cleared) return null
  const n = o.indices.length,
    done = returnedCount(s)
  if (o.started != null && s.elapsed < o.started) {
    const a = bagSummary(s)
    return [
      null,
      l('Tags sent · Finishing loading', '已发送行李牌号 · 等待装载完成'),
      a.pending + l(' still loading · ', ' 件待装 · ') + n + l(' to return', ' 件待卸'),
    ]
  }
  const summary = bagSummary(s)
  const piece = pieces(s)[o.indices[done]]
  const p = piece && manifest(s).find((p) => p.id === piece.owner)
  const who = p && (p.name ? l(p.name, p.zh) : l(people[p.id][0], people[p.id][1]))
  return o.started == null
    ? [
        'offload',
        l('Return checked bags · ', '通知地勤卸行李 · ') + n,
        l(
          'Send only the missing travelers’ tags to the ramp.',
          '只发送未登机旅客的行李牌号给地勤。',
        ),
      ]
    : [
        null,
        (who || '') + ' · ' + (piece?.tag || ''),
        done +
          ' / ' +
          n +
          l(' on cart · ', ' 件已收回 · ') +
          summary.loaded +
          l(' in hold', ' 件在货舱') +
          (summary.intercepted ? ' · ' + summary.intercepted + l(' stopped', ' 件已拦截') : ''),
      ]
}

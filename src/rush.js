// B1 pressure is stored on the assigned flight. Older ongoing saves have no
// rush object and finish under their original rules without retroactive holds.
import { notice, trust } from './state.js'
import { away } from './coordination.js'
import { searchBusy } from './cases.js'
import { teamSize, transferStart } from './internationalMotion.js'

const bFirst = 6
export const shuttleAt = 52
export const shuttleWalk = 18
const isTransfer = (g) => g.fault?.kind === 'transfer'
const open = (e) => !!e && !e.choice
const l10n = (zh) => (en, cn) => (zh ? cn : en)
const make = (at) => ({
  at,
  choice: null,
  until: null,
  concerned: false,
  lost: 0,
  recovered: 0,
  bonus: 0,
})

export function newRush() {
  return { seats: null, late: null, minaUntil: null, minaTeam: null, focus: null }
}

export function rushTasks(g) {
  if (!g.rush) return []
  const tasks = []
  if (open(g.fault)) tasks.push('fault')
  if (open(g.rush.seats)) tasks.push('seating')
  if (!isTransfer(g) && open(g.rush.late)) tasks.push('catchup')
  return tasks
}

export function rushPending(g) {
  const tasks = rushTasks(g)
  return tasks.includes(g.rush?.focus) ? g.rush.focus : tasks[0]
}

function canSend(s) {
  return !s.cover && !away(s) && !searchBusy(s) && !(s.groups.rush.minaUntil > s.elapsed)
}

function assignMina(s, team, duration) {
  const r = s.groups.rush
  r.minaTeam = team
  r.minaUntil = s.elapsed + duration
}

function concern(s, job, t) {
  if (!open(job) || job.concerned || t + 1e-7 < job.at + 20) return
  job.concerned = true
  const before = s.c.trust[0]
  trust(s, 0, -2)
  job.lost = before - s.c.trust[0]
  s.event++
}

export function advanceRush(s, end) {
  const g = s.groups,
    r = g.rush
  if (!r) return
  const age = end - s.openAt + 1e-7
  if (!r.seats && age >= 25) {
    r.seats = make(s.openAt + 25)
    g.viewTeam = null
    notice(s, 'familySeats')
  }
  if (!r.late && age >= shuttleAt) {
    r.late = make(s.openAt + shuttleAt)
    for (const p of g.people) if (p.inbound) p.arrivedAt = r.late.at
    g.viewTeam = null
    notice(s, 'lateParty')
  }
  if (r.late && isTransfer(g)) {
    r.late.choice = g.fault.choice
    r.late.until = g.fault.until
  }
  concern(s, r.seats, end)
  concern(s, r.late, end)
  if (r.minaTeam != null && end + 1e-7 >= r.minaUntil) {
    r.minaTeam = null
    s.event++
  }
}

// 7C and 7D are on opposite sides of the aisle. Only the adults in 7E
// and 7F volunteered. Transform the four reservations in a single step.
// No unconfirmed passenger, existing assistance or seat elsewhere is moved.
function reseat(s, option) {
  const g = s.groups,
    job = g.rush.seats
  if (!open(job)) return false
  const row = g.people.filter((p) => p.team === 1 && p.teamIndex >= 6 && p.teamIndex <= 9)
  if (
    row.length !== 4 ||
    row.some(
      (p, i) => p.seat !== '7' + 'CDEF'[i] || p.state !== 'waiting' || p.issue || p.assistance,
    )
  )
    return false
  const seats = option === 'window' ? 'FECD' : 'EDCF'
  const bookings = [...s.ps, ...g.people]
  if (new Set(bookings.map((p) => p.seat)).size !== bookings.length) return false
  for (const [i, p] of row.entries()) {
    const next = '7' + seats[i]
    if (next === p.seat) continue
    p.previousSeat = p.seat
    p.seat = next
  }
  job.choice = option
  job.answeredAt = s.elapsed
  job.until = s.elapsed + (option === 'window' ? 16 : 5)
  return true
}

export function rushAction(s, key) {
  const g = s.groups,
    r = g.rush
  if (!r || s.stage !== 'boarding') return false
  if (key.startsWith('focus-')) {
    const next = key.slice(6)
    if (!rushTasks(g).includes(next)) return false
    r.focus = next
    return true
  }
  if (key === 'seat-window' || key === 'seat-aisle') {
    if (!reseat(s, key.slice(5))) return false
  } else if (key === 'repair-mina') {
    if (isTransfer(g) || !open(g.fault) || !canSend(s)) return false
    assignMina(s, 3, 36)
    g.fault.choice = 'mina'
    g.fault.answeredAt = s.elapsed
    g.fault.until = s.elapsed + 12
  } else if (key === 'catch-express' || key === 'catch-mina') {
    if (!open(r.late) || isTransfer(g)) return false
    if (key === 'catch-mina') {
      if (!canSend(s)) return false
      assignMina(s, 2, 34)
    }
    r.late.choice = key.slice(6)
    r.late.answeredAt = s.elapsed
    r.late.until = s.elapsed + (r.late.choice === 'mina' ? 8 : 30)
  } else return false
  r.focus = null
  return true
}

export function releaseAfter(g, t) {
  const r = g.rush
  if (!r) return 0
  if (t.id === 1 && t.released >= bFirst) return r.seats?.choice ? r.seats.until : Infinity
  if (t.id === 2 && t.released >= transferStart(t)) {
    if (!r.late) return Infinity
    const floor = r.late.at + shuttleWalk // Allow the shuttle party to walk through the transfer doors.
    if (isTransfer(g)) return floor // The transfer briefing is enforced by the main group scheduler.
    return r.late.choice ? Math.max(floor, r.late.until) : Infinity
  }
  return 0
}

export function rushCause(g, p, deadline) {
  const r = g.rush
  if (!r) return null
  if (
    p.team === 1 &&
    p.teamIndex >= bFirst &&
    r.seats &&
    (!r.seats.choice || r.seats.until > deadline)
  )
    return 'seatWait'
  if (p.inbound && !isTransfer(g) && (!r.late?.choice || r.late.until > deadline))
    return 'lateGroup'
  return null
}

// Trust is repaired only through follow-through at the aircraft. Tapping
// a button by itself neither boards travelers nor earns credit for a rescue.
export function confirmRush(s, p) {
  const r = s.groups.rush
  if (!r) return
  const seat = p.team === 1 && p.teamIndex === 7
  const late = p.team === 2 && p.teamIndex === teamSize(s.groups.teams[2]) - 1
  const job = seat ? r.seats : late ? r.late : null
  if (!job?.choice || job.finishedAt != null) return
  job.finishedAt = p.boardedAt
  const before = s.c.trust[0]
  if (job.lost) trust(s, 0, job.lost)
  job.recovered = s.c.trust[0] - before
  if (seat && job.choice === 'window') {
    const restored = s.c.trust[0]
    trust(s, 0, 2)
    job.bonus = s.c.trust[0] - restored
  }
}

export function rushStatus(s, t, zh) {
  const r = s.groups.rush,
    l = l10n(zh)
  if (!r) return ''
  if (t.id === 1 && r.seats) {
    if (!r.seats.choice) return l('Seat decision', '等待调座')
    if (s.elapsed < r.seats.until) return l('New passes', '重发登机牌')
  }
  if (t.id === 2 && !isTransfer(s.groups)) {
    if (!r.late) return l('8 inbound', '8 人在途')
    if (!r.late.choice) return l('8 need checks', '8 人待核验')
    if (r.late.until > s.elapsed) return l('Checking 8', '正在核验 8 人')
  }
  return ''
}

const timer = (time, s) =>
  '<time data-await="' + time + '">' + Math.max(0, Math.ceil(time - s.elapsed)) + 's</time>'
function minaButton(s, key, zh) {
  const r = s.groups.rush,
    l = l10n(zh)
  const locked = !canSend(s)
  const timing =
    key === 'repair-mina'
      ? l('12s · Busy 36s', '12 秒 · 占用 36 秒')
      : l('8s · Busy 34s', '8 秒 · 占用 34 秒')
  return (
    '<button type="button" data-go="group:' +
    key +
    '" ' +
    (locked ? 'disabled' : '') +
    '>' +
    l('Send Mina', '派米娜') +
    '<span>' +
    (locked
      ? r.minaUntil > s.elapsed
        ? l('Busy ', '忙碌中 ') + timer(r.minaUntil, s)
        : l('On duty', '执行任务中')
      : timing) +
    '</span></button>'
  )
}
export function minaReader(s, zh) {
  return s.groups.rush ? minaButton(s, 'repair-mina', zh) : ''
}

export function rushTabs(g, pending, zh) {
  const l = l10n(zh)
  const tasks = rushTasks(g)
  if (tasks.length < 2) return ''
  const labels = {
    seating: l('B · Seats', 'B · 调座'),
    catchup: l('C · Late 8', 'C · 迟到 8 人'),
    fault: isTransfer(g) ? l('C · Gate', 'C · 转机') : l('D · Reader', 'D · 故障'),
  }
  return (
    '<div class="rushTabs">' +
    tasks
      .map(
        (k) =>
          '<button type="button" data-go="group:focus-' +
          k +
          '" aria-pressed="' +
          (pending === k) +
          '">' +
          labels[k] +
          '</button>',
      )
      .join('') +
    '</div>'
  )
}
function urgency(s, job, zh) {
  const l = l10n(zh)
  return job.concerned
    ? l('Trust −', '信任 −') + job.lost
    : l('Reply in ', '请答复 ') + timer(job.at + 20, s)
}

export function rushDecision(s, pending, zh, guide = '') {
  const l = l10n(zh)
  const g = s.groups,
    r = g.rush
  if (!r) return ''
  const choose = (key, label, effect) =>
    '<button type="button" data-go="group:' +
    key +
    '">' +
    label +
    '<span>' +
    effect +
    '</span></button>'
  if (pending === 'seating')
    return (
      '<section class="pxAction pxFault pxTeam1 rushFamily">' +
      guide +
      '<div class="pxLabel"><span class="pxBadge">B</span><b>' +
      l('Ning Yu · 7C', '余宁 · 7C') +
      '</b><span>' +
      urgency(s, r.seats, zh) +
      '</span></div><p>' +
      l(
        '“Can I sit beside Wei in 7D? I’d love a window.” 7E and 7F volunteered.',
        '“我想和 7D 的余薇坐一起，能靠窗吗？” 7E 和 7F 都愿意换座。',
      ) +
      '<b>' +
      ' ' +
      (teamSize(g.teams[1]) - g.teams[1].released) +
      l(' waiting.', ' 人等候。') +
      '</b>' +
      '</p><div class="pxPair">' +
      choose(
        'seat-aisle',
        l('7D + 7E · Aisle', '7D + 7E · 靠走道'),
        l('5s · One swap', '5 秒 · 交换两座'),
      ) +
      choose(
        'seat-window',
        l('7E + 7F · Window', '7E + 7F · 靠窗'),
        l('16s · Trust +2', '16 秒 · 旅客信任 +2'),
      ) +
      '</div></section>'
    )
  if (pending === 'catchup')
    return (
      '<section class="pxAction pxFault pxTeam2 rushArrivals">' +
      guide +
      '<div class="pxLabel"><span class="pxBadge">C</span><b>' +
      l('8 late arrivals', '8 人刚到') +
      '</b><span>' +
      urgency(s, r.late, zh) +
      '</span></div><p>' +
      l(
        'Their shuttle was late. Verify all eight before they scan.',
        '接驳车晚到，八人都需要先核验再扫码。',
      ) +
      '</p><div class="pxPair">' +
      choose(
        'catch-express',
        l('Check the list', '亲自核对'),
        l('30s · Keep Mina free', '30 秒 · 留下米娜'),
      ) +
      minaButton(s, 'catch-mina', zh) +
      '</div></section>'
    )
  return ''
}

function delayText(job, zh) {
  if (!job.lost) return ''
  const l = l10n(zh)
  return (
    l(' · Wait −', ' · 久候 −') +
    job.lost +
    (job.recovered ? l(' · Restored +', ' · 恢复 +') + job.recovered : '')
  )
}
export function rushNote(s, zh) {
  const r = s.groups.rush,
    l = l10n(zh)
  if (!r) return ''
  const parts = []
  if (r.seats?.choice && r.seats.until > s.elapsed)
    parts.push(
      'B · ' + (r.seats.choice === 'window' ? '7E/7F' : '7D/7E') + ' ' + timer(r.seats.until, s),
    )
  if (!isTransfer(s.groups) && r.late?.choice && r.late.until > s.elapsed)
    parts.push(l('C · Check ', 'C · 核验 ') + timer(r.late.until, s))
  if (r.minaUntil > s.elapsed && r.minaTeam != null)
    parts.push(l('Mina · ', '米娜 · ') + 'ABCDE'[r.minaTeam] + ' ' + timer(r.minaUntil, s))
  for (const [event, letter] of [
    [r.seats, 'B'],
    [r.late, 'C'],
  ]) {
    if (!event?.lost || !event.choice) continue
    if (event.finishedAt == null)
      parts.push(letter + l(' · Finish to regain trust', ' · 登机后可修复信任'))
    else if (event.recovered && event.finishedAt + 9 > s.elapsed)
      parts.push(letter + l(' · Trust restored', ' · 信任已恢复'))
  }
  return parts.length
    ? '<div class="rushNote">' +
        parts.map((label) => '<span>' + label + '</span>').join('') +
        '</div>'
    : ''
}
export function rushReport(s, zh) {
  const r = s.groups.rush,
    l = l10n(zh)
  if (!r) return ''
  const rows = []
  if (r.seats) {
    const pair = s.groups.people.filter((p) => p.id === 38 || p.id === 39)
    rows.push(
      'B · ' +
        l('Yu family', '余家') +
        ' · ' +
        pair.filter((p) => p.state === 'aboard').length +
        '/2 · ' +
        (r.seats.choice
          ? pair.map((p) => p.seat).join(' + ')
          : l('Seat request unanswered', '调座请求未处理')) +
        (r.seats.bonus ? l(' · Trust +', ' · 信任 +') + r.seats.bonus : '') +
        delayText(r.seats, zh),
    )
  }
  if (r.late && !isTransfer(s.groups)) {
    const count = s.groups.people.filter((p) => p.inbound && p.state === 'aboard').length
    rows.push(
      'C · ' +
        l('Shuttle', '接驳车') +
        ' · ' +
        count +
        '/8 · ' +
        (r.late.choice === 'mina'
          ? l('Mina checked', '米娜核验')
          : r.late.choice === 'express'
            ? l('Desk checks', '柜台核验')
            : l('No clearance', '未获放行')) +
        delayText(r.late, zh),
    )
  } else if (r.late?.lost) rows.push('C · ' + l('Shuttle', '接驳车') + delayText(r.late, zh))
  return rows.length
    ? '<div class="rushReport">' + rows.map((text) => '<p>' + text + '</p>').join('') + '</div>'
    : ''
}

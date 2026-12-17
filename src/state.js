import { connectionAt, connectionStep, openConnection } from './connection.js'
import { shiftPattern, rememberPattern } from './rotation.js'
import { trackLull } from './readerPause.js'
import { seatPlan, seatOutcome } from './family.js'
import { earlyTick } from './earlyRequest.js'
import { shopAdvance, shopIncome } from './shopLife.js'
import { settleNetwork } from './network.js'
import { closeBooks } from './accounts.js'
import { startCalls } from './groupPA.js'
import { requestAisle, advanceAisle } from './incident.js'
import { advanceArrivalCall, nextArrivalAt } from './arrivalCall.js'
import { advanceSurge, surgeHeld, finishSurge } from './surge.js'
import { reserveAt } from './reserve.js'
import { faultAfter } from './internationalGroups.js'
import { initGroups, groupLaneBusy, moveGroups, groupSummary } from './groups.js'
import { award } from './honours.js'
import { archive } from './album.js'
import { selectBookings } from './bookings.js'
import { initBags, syncBags, gateCheck, scheduleTransfer } from './bags.js'
import { accountBags, reconcile } from './duty.js'
import { prepared, maintenance, canScan } from './dispatch.js'
import { progressCareer } from './profession.js'
import {
  initCases,
  nextCaseAt,
  tickCases,
  resolvePA,
  moveMissing,
  inventory,
  plan,
  completePlan,
  fairness,
} from './cases.js'
import { ensureRoster, advanceRoster } from './coordination.js'
import { gates, gateX, hallZ, sideAisle } from './layout.js'
import {
  hasStand,
  scheduledPort,
  termLength,
  partner,
  signed,
  shiftNumber,
  recordFlight,
  canReturnToA1,
} from './career.js'
import { openRequests, atDesk, bonus } from './service.js'
import { acrossApron } from './apron.js'
// Skyward's simulation clock, manifest and career are independent of the renderer.
export const people = [
  [
    'Theo Park',
    '西奥',
    0,
    '#ee3129',
    '#ffac18',
    '#e9b836',
    'Red hat · amber coat',
    '红帽 · 琥珀色外套',
  ],
  [
    'Ivy Lin',
    '艾薇',
    1,
    '#983946',
    '#aa75dc',
    '#198fe2',
    'Lilac coat · blue case',
    '淡紫色外套 · 蓝色行李箱',
  ],
  [
    'Bea Chen',
    '贝雅',
    1,
    '#d63640',
    '#099eaa',
    '#f9c333',
    'Turquoise coat · yellow case',
    '青蓝色外套 · 黄色行李箱',
  ],
  [
    'Milo Cruz',
    '米洛',
    0,
    '#154e83',
    '#1caa7b',
    '#cd5e47',
    'Blue hat · green coat',
    '蓝帽 · 绿色外套',
  ],
  [
    'Omar Ali',
    '奥马尔',
    0,
    '#228781',
    '#284673',
    '#60b6aa',
    'Green hat · navy coat',
    '绿帽 · 藏蓝色外套',
  ],
  [
    'Rae Ellis',
    '蕾',
    1,
    '#ae323d',
    '#dd2948',
    '#824877',
    'Cherry coat · plum case',
    '樱桃红外套 · 紫色行李箱',
  ],
  [
    'Jules Tan',
    '朱尔斯',
    0,
    '#f96b1c',
    '#98654d',
    '#4a84a8',
    'Orange hat · brown coat',
    '橙帽 · 棕色外套',
  ],
  [
    'Nia Bell',
    '妮娅',
    1,
    '#884671',
    '#619979',
    '#f19a58',
    'Sage coat · orange case',
    '灰绿外套 · 橙色行李箱',
  ],
  [
    'Lio Ng',
    '利奥',
    0,
    '#8137bc',
    '#386cce',
    '#384e70',
    'Violet hat · blue coat',
    '紫帽 · 蓝色外套',
  ],
  [
    'Mei Ng',
    '小梅',
    1,
    '#b52a40',
    '#d07c47',
    '#de3d30',
    'Copper coat · red case',
    '铜色外套 · 红色行李箱',
  ],
]
export { gates }
export const ports = [
  ['Innsbruck', '因斯布鲁克'],
  ['Salzburg', '萨尔茨堡'],
  ['Vienna', '维也纳'],
  ['Zurich', '苏黎世'],
  ['Prague', '布拉格'],
  ['Lucerne', '卢塞恩'],
  ['Lyon', '里昂'],
  ['Salerno', '萨莱诺'],
  ['Bergen', '卑尔根'],
  ['Singapore', '新加坡'],
  ['Seoul', '首尔'],
]
export const weather = [
  ['Clear', '晴'],
  ['Fog', '雾'],
  ['Snow', '雪'],
  ['Rain', '雨'],
]
export const reasons = {
  escort: ['Boarded with an escort', '由专人陪同登机'],
  brief: ['Boarded with written guidance', '收到书面指引后登机'],
  seatWait: ['Waiting for the family seat decision', '等待家庭调座决定'],
  lateGroup: ['Transfer party still awaiting clearance', '转机旅客仍在等候放行'],
  transferWait: ['No new transfer instructions', '未收到新的转机指引'],
  reader: ['Manager awaiting a reader decision', '主管等候扫码器处理指示'],
  staffing: ['Group was waiting for a decision', '团队仍在等待安排'],
  cutoff: ['Group missed the cutoff', '团队未赶上登机'],
  phone: ['Returning after a phone call', '接听电话后返回'],
  guide: ['Mina found them', '米娜找到了旅客'],
  scan: ['Self-scanned', '自助登机'],
  call: ['Returned after your call', '广播后返回'],
  found: ['You found them in person', '亲自找到'],
  seats: ['Seats together', '安排相邻座位'],
  split: ['Kept original seats', '保留原座'],
  assist: ['Assistance arranged', '已安排协助'],
  medical: ['Cleared after care', '已得到照护'],
  tonight: ['Rebooked tonight', '改签今晚'],
  taxi: ['Taxi · hotel · morning flight', '出租车 · 酒店 · 早班机'],
  bus: ['Bus · hotel · morning flight', '巴士 · 酒店 · 早班机'],
  late: ['Still returning at closing', '关门时仍在返回途中'],
  miss: ['Never reached', '未能赶到'],
  wait: ['Still waiting for help', '仍在等候协助'],
}
export const costs = { gate: 100, cafe: 80, hall: 130 }
export const home = [
  [-8.3, 2.8],
  [-5.4, 0.25],
  [6.5, 1.2],
  [5.6, 4.8],
  [-4.7, 4.5],
  [8.7, 0.35],
  [-6.4, 5.8],
  [4.3, 2.7],
  [1.49, 3.23],
  [0.53, 3.33],
]
export const areas = [
  [-8.3, 2.8],
  [7.5, 4.7],
  [-7.1, -3.7],
  [8.9, -3.6],
  [-7.5, -0.56],
]
export const loc = [
  ['A1 café', 'A1 咖啡厅'],
  ['lounge', '候机区'],
  ['west windows', '西侧窗边'],
  ['east windows', '东侧窗边'],
  ['west seats', '西侧座位区'],
]
export const seats = ['1A', '1B', '2A', '2B', '3A', '3B', '4A', '4B', '5A', '6B', '5B', '6A']
export const nowTime = (secs) => {
  const mins = Math.floor(secs / 60) % 1440
  return [Math.floor(mins / 60), mins % 60].map((i) => String(i).padStart(2, '0')).join(':')
}
export function career() {
  return {
    day: 1,
    level: 1,
    credits: 0,
    xp: 0,
    trust: [68, 72],
    gates: 1,
    bought: [],
    works: null,
    history: {},
    signed: {},
    guestDays: 0,
  }
}
export function nextDuty(s, id) {
  if (!s.result) return null
  const quiet = id === 'quiet'
  if (
    quiet
      ? !canReturnToA1(s.c)
      : id && (!partner(id) || !hasStand(s.c, partner(id)) || !signed(s.c, partner(id)))
  )
    return null
  const c = structuredClone(s.c)
  c.day++
  if (quiet) c.quietDays = (c.quietDays || 0) + 1
  else if (id) c.guestDays = (c.guestDays || 0) + 1
  const plan = quiet ? null : shiftPattern(c, shiftNumber(c), id ? partner(id) : null)
  return newShift(c, id, !id ? s.result.unlocked : null, false, plan)
}
export function newShift(
  c = career(),
  alternate = false,
  assignment = null,
  relief = false,
  plan = null,
) {
  const d = c.day,
    quiet = alternate === 'quiet',
    roster = shiftNumber(c),
    guest = partner(alternate),
    cycle = relief ? (d % 2 ? 1 : 3) : (roster - 1) % 5
  if (c.works) {
    c.bought.push(c.works)
    c.works = null
  }
  const newRoute = guest && scheduledPort(c, guest) === guest.renewalPort
  const international = guest?.id === 'pacifica'
  const kind =
    plan && !guest
      ? plan.kind
      : international
        ? 'international'
        : quiet
          ? 'calm'
          : newRoute
            ? 'medical'
            : (guest?.kind ?? ['seats', 'assist', 'cancel', 'medical', 'calm'][cycle])
  const port = quiet ? 0 : guest ? scheduledPort(c, guest) : alternate ? 5 : (roster - 1) % 5,
    overnight = !guest && !quiet && !relief && kind !== 'cancel' && d % 8 === 7,
    hour = overnight ? 1 : [8, 13, 16, 19, 10][cycle],
    sky = plan?.sky ?? (quiet ? 0 : (guest?.sky ?? [0, 1, 2, 3, 0][cycle]))
  const f = {
    ...(plan ? { plan } : {}),
    overnight,
    quiet,
    airline: guest?.id,
    inaugural: !!guest && !!c.signed?.[guest.id] && !c.signed[guest.id].flights,
    international,
    connection: international && c.signed?.pacifica?.flights % 2 === 1,
    number: relief
      ? 'SW ' + (680 + d)
      : international
        ? 'PX ' + (port === 9 ? '120' : '128')
        : (guest ? guest.code + ' ' : 'SW ') + (218 + (d - 1) * 13 + (alternate ? 2 : 0)),
    port,
    gate:
      guest?.gate ||
      (quiet ? 'A1' : assignment || gates[alternate ? c.gates - 1 : (d - 1) % c.gates]),
    start: hour * 3600 + 1200,
    sky,
    kind,
  }
  f.capacity = international
    ? 120
    : guest?.id === 'aurora' && c.gates >= 2
      ? 20
      : guest?.id === 'pine'
        ? 12
        : 10
  f.bookings = selectBookings(c, f)
  const missing = plan
    ? plan.missing
    : kind === 'cancel' || kind === 'calm' || international
      ? []
      : d === 1
        ? [0]
        : [(d * 5 + 1) % 7, ...(kind === 'medical' ? [6] : [])].filter(
            (v, i, a) => a.indexOf(v) === i,
          )
  const ps = people.slice(0, Math.min(10, f.bookings)).map((p, id) => {
    let area = missing.includes(id) ? ((plan?.area ?? d + 3) + missing.indexOf(id)) % 4 : -1
    // Beyond the adjacent gate, keep the search local to the assignment.
    if (area === 0 && gates.indexOf(f.gate) > 1) area = 4
    let [x, z] = area < 0 ? home[id] : areas[area]
    if (area === 0) x += gateX({ f })
    // The east side of B1 belongs to the express group lanes.
    if (international) {
      const here = { 2: [-1.8, 2.3], 3: [4.02, 5.5], 5: [-1.85, 7.51], 7: [3.84, 2.7] }[id]
      if (here) [x, z] = here
    }
    if (id === 0 && area < 0 && missing.some((v, i) => ((plan?.area ?? d + 3) + i) % 4 === 0)) {
      x = -7
      z = 1.6
    }
    const issue =
      kind === 'seats' && id >= 8
        ? 'seats'
        : kind === 'assist' && id === 7
          ? 'assist'
          : kind === 'medical' && id === (plan?.patient ?? 7)
            ? 'medical'
            : area >= 0
              ? 'missing'
              : null
    // The first traveler is already at the open end of the lane. They
    // still walk to the reader, scan and make the whole trip to the plane.
    if (d === 1 && !guest && id === 1 && !issue) {
      x = 2.28
      z = 0.24
    }
    if (issue === 'medical' || (issue && area < 0 && id === 7)) {
      x = -2.8
      z = -0.85
    }
    return {
      id,
      x,
      z,
      home: [x, z],
      angle: id === 8 ? -1.22 : id === 9 ? 1.79 : area === 0 ? -1.34 : Math.atan2(-x, 2 - z),
      state: 'waiting',
      seat: international ? 1 + Math.floor(id / 6) + 'ABCDEF'[id % 6] : seats[id],
      issue,
      area,
      reason: null,
      called: 0,
      ref: 'S' + (d * 531 + 1010 + id * 7),
      route: [],
      idle: id * 1.7 + 5,
    }
  })
  const shift = {
    v: 1,
    c,
    f,
    ps,
    stage: 'arrival',
    elapsed: 0,
    openAt: null,
    deadline: null,
    departure: null,
    clock: f.start,
    queue: [],
    cover: false,
    closed: null,
    readyAt: null,
    completed: false,
    notice: [],
    score: 0,
    changes: [0, 0],
    delay: false,
    updated: false,
    missed: false,
    reminded: false,
    pa: null,
    paAt: 0,
    assistance: null,
    arrangements: {},
    report: null,
    result: null,
    secondary: false,
    extra: false,
    reviewed: false,
    event: 0,
    tip: false,
    mentor: true,
    pose: { x: 0, z: 7.8, yaw: 0, pitch: -0.045 },
    gift: false,
  }
  ensureRoster(shift)
  initCases(shift)
  initGroups(shift)
  initBags(shift)
  return shift
}
export const total = (s) => s.ps.length + (s.groups?.people?.length || 0)
export const manifest = (s) => (s.groups ? [...s.ps, ...s.groups.people] : s.ps)
export const boarded = (s) => manifest(s).filter((p) => p.state === 'aboard').length
export const resolved = (s) =>
  s.ps.filter((p) => p.state === 'aboard' || p.state === 'resolved').length
export const active = (s) => s.stage === 'boarding'
export const need = (s) => s.ps.find((p) => p.issue && p.issue !== 'missing')
export const missing = (s) => s.ps.filter((p) => p.issue === 'missing')
export function notice(s, key, id) {
  s.notice.push({ key, id, t: s.clock })
  s.event++
  if (s.notice.length > 40) s.notice.shift()
}
export function trust(s, type, delta) {
  const prev = s.c.trust[type]
  s.c.trust[type] = Math.max(0, Math.min(100, prev + delta))
  s.changes[type] += s.c.trust[type] - prev
}
export function openFlight(s) {
  if (s.stage !== 'arrival' || s.checkIn === 'waiting' || !prepared(s)) return false
  s.openAt = s.elapsed
  startCalls(s)
  s.mentor = false
  if (s.f.kind === 'cancel') {
    s.stage = 'cancel'
    notice(s, 'cancel')
    return true
  }
  s.stage = 'boarding'
  if (s.earlyRequest) earlyTick(s)
  s.deadline =
    s.elapsed +
    (s.f.plan?.limit ??
      (s.f.international
        ? s.groups?.rush
          ? 210
          : 300
        : s.c.day === 1
          ? 240
          : s.f.quiet
            ? 330
            : s.surge && s.c.level >= 13
              ? s.groups
                ? 175
                : 145
              : 210))
  advanceArrivalCall(s)
  scheduleTransfer(s)
  s.departure = s.deadline + (s.f.international ? 70 : 36)
  s.pose = { x: 0.45, z: -4.83, yaw: -Math.PI + (s.f.international ? 0.77 : 0.195), pitch: -0.105 }
  openRequests(s)
  openConnection(s)
  s.queue = s.ps
    .filter((p) => !p.issue && p.state !== 'visiting')
    .map((p) => p.id)
    .sort((a, b) => s.ps[a].z - s.ps[b].z)
  notice(s, 'boarding')
  return true
}
export function join(s, p, reason) {
  if (!p || !p.issue || !active(s)) return
  p.issue = null
  p.reason = reason
  p.state = 'return'
  p.route = []
  s.queue.push(p.id)
}
export function assist(s, action) {
  if (!active(s)) return
  let p = need(s)
  if (!p) return
  if (p.issue === 'seats' && ['5B', '6A', 'keep'].includes(action)) {
    const plan = seatPlan(s, action)
    if (!plan) return
    ;[s.ps[8].seat, s.ps[9].seat] = plan
    s.familyResolved = true
    for (const i of [8, 9]) join(s, s.ps[i], 'seats')
    const outcome = seatOutcome(s)
    if (outcome === 'apart') s.ps[8].reason = s.ps[9].reason = 'split'
    trust(s, 0, { apart: -2, mei: 5, lio: 3 }[outcome])
    notice(s, { apart: 'split', mei: 'window', lio: 'seats' }[outcome])
    // Introduce the competing PA calls only if both needs still exist.
    if (s.c.day === 1 && s.ps[0].issue === 'missing' && !s.pa && !s.delay) {
      s.earlyNews = { at: s.elapsed, first: null }
      s.delay = true
      s.f.sky = 1
      s.deadline += 90
      s.departure += 90
      notice(s, 'firstFog')
    }
  } else if (action === 'promise' && !s.reminded) {
    s.reminded = true
    notice(s, 'promise')
  } else if (['assist', 'medical'].includes(p.issue) && action === p.issue && !s.assistance) {
    s.assistance = s.elapsed + 7
    if (p.issue === 'medical') requestAisle(s)
    notice(s, 'coming')
  }
}
export function page(s, id) {
  if (!active(s) || s.pa || s.elapsed < s.paAt || s.ps[id]?.issue !== 'missing') return
  s.ps[id].called++
  if (s.earlyNews && !s.earlyNews.first) {
    s.earlyNews.first = 'page'
    trust(s, 1, 2)
  }
  // Theo moves out of easy earshot while the lounge update plays.
  const wait = s.earlyNews?.first === 'lounge' ? 18 : (s.f.plan?.reply ?? 7)
  s.pa = { id, due: s.elapsed + wait }
  s.paAt = s.elapsed + 18
  notice(s, 'paged', id)
}
export function found(s, id) {
  if (!active(s) || s.ps[id]?.issue !== 'missing' || !s.cover) return
  if (s.earlyNews) s.earlyNews.first ??= 'search'
  join(s, s.ps[id], 'found')
  trust(s, 0, 5)
  notice(s, 'found', id)
}
export function updateDelay(s) {
  if (!active(s) || !s.delay || s.updated || (s.earlyNews?.first === 'page' && s.pa)) return
  if (s.earlyNews) {
    s.earlyNews.first ??= 'lounge'
    s.earlyNews.updateAt = s.elapsed
  }
  s.updated = true
  trust(s, 0, s.missed ? 2 : s.earlyNews?.first === 'page' ? 2 : 4)
  notice(s, s.missed ? 'repair' : 'update')
}
export function offerRest(s) {
  if (!active(s) || !s.delay || s.rest || !s.c.bought.length) return false
  const space = ['gate', 'hall', 'cafe'].find((key) => s.c.bought.includes(key))
  if (!space) return false
  s.rest = space
  trust(s, 0, 2)
  notice(s, 'rest')
  return true
}
export const finalCall = (s) => active(s) && s.deadline - s.elapsed <= 45 && boarded(s) < total(s)
export function closeGate(s) {
  if (!active(s) || boarded(s) !== total(s) || (s.dispatch && !s.dispatch.checked)) return false
  s.stage = 'closed'
  s.reviewed = true
  s.closed = s.elapsed
  notice(s, 'closed')
  accountBags(s)
  return true
}
export function availability(s) {
  return inventory(s)
}
export function arrange(s, id, choice) {
  return plan(s, id, choice)
}
export function report(s, choice) {
  if (
    s.stage !== 'cancel' ||
    s.report ||
    !completePlan(s) ||
    !['stay', 'handover'].includes(choice)
  )
    return false
  s.report = choice
  for (const p of s.ps) {
    p.state = 'resolved'
    p.reason = s.arrangements[p.id]
  }
  trust(s, 0, fairness(s))
  trust(s, 1, 4)
  notice(s, choice)
  s.stage = 'closed'
  s.closed = s.elapsed
  s.departure = s.elapsed + (choice === 'stay' ? 32 : 5)
  return true
}
// Apply this once, including to an existing save parked at its first report.
// A skipped introduction has no training benefit. Normal shift pay is independent.
export function fundTraining(s) {
  const { result: r, c } = s
  if (!r || !Number.isFinite(r.gain)) return
  // First-day reports pre-dating saved training status can still be open
  // during an update. Preserve prior payments, the skip and missed outcomes.
  if (!r.training && c.day === 1 && (r.previous ?? 1) === 1 && !s.f.airline) {
    r.training =
      (s.skippedTraining ?? s.guided === false) ? 'solo' : r.count === 10 ? 'complete' : 'pending'
  }
  if (!r.training) return
  if (r.training === 'pending' || r.training === 'solo') {
    r.starter ??= 0
    if (r.training === 'pending' && !c.trainingPaid && c.level === 1) c.trainingPending = true
    return
  }
  if (!['complete', 'recovered'].includes(r.training)) return
  delete c.trainingPending
  if (c.level === 1) c.level = 2
  if (r.starter > 0) {
    c.trainingPaid = true
    return
  }
  if (c.trainingPaid) return
  r.starter = costs.gate
  c.trainingPaid = true
  if (c.works !== 'gate' && !c.bought.includes('gate')) c.trainingReserve = true
  r.gain += r.starter
  c.credits += r.starter
}
export function settle(s) {
  if (s.result) return
  finishSurge(s)
  advanceArrivalCall(s)
  const count = resolved(s),
    extra = groupSummary(s),
    totalPassengers = total(s),
    totalAboard = count + extra.count,
    onTime = totalAboard === totalPassengers
  if (!onTime) {
    // A whole party waiting on one decision counts as a single incident for trust.
    const affected = s.f.international
      ? s.ps.length -
        count +
        new Set(s.groups.people.filter((p) => p.state !== 'aboard').map((p) => p.team)).size * 2
      : totalPassengers - totalAboard
    trust(s, 0, -2 * affected)
    trust(s, 1, -4)
  } else {
    trust(s, 1, 4)
    if (!s.delay || s.updated) trust(s, 0, 3)
  }
  if (s.delay && !s.updated && !s.missed) trust(s, 0, -3)
  for (const p of s.ps) {
    if (!['aboard', 'resolved'].includes(p.state))
      p.reason = p.issue === 'missing' ? 'miss' : p.issue ? 'wait' : 'late'
    s.c.history[p.id] = p.reason
  }
  // Prototype airport income, settled once per completed assignment. Only an actual
  // departure earns stand revenue. A cancellation can still earn service credits.
  const ledger = {
    service:
      count * 9 +
      (onTime ? 40 : 0) +
      bonus(s) +
      s.ps.filter((p) => p.reason === 'found').length * 8,
    departure: s.report
      ? 0
      : s.f.international
        ? 85
        : s.f.gate !== 'A1' || s.c.bought.includes('gate')
          ? 18
          : 10,
    cafe: s.c.bought.includes('cafe') ? 4 + count : 0,
  }
  if (s.connectionJob?.fee) ledger.connections = -s.connectionJob.fee
  if (extra.total) ledger.groups = extra.count * (s.f.international ? 3 : 8)
  const other = s.neighbor
  if (other?.departures) {
    ledger.adjacent = other.income
    if (other.verified) trust(s, 1, 2)
  }
  const xp = onTime
    ? s.f.international
      ? 180
      : extra.total
        ? 130
        : 100
    : 10 + Math.floor((50 * totalAboard) / totalPassengers)
  const previous = s.c.level
  recordFlight(s, totalAboard, totalPassengers)
  rememberPattern(s)
  if (onTime && !s.report && other?.departures) s.c.service.dual = (s.c.service.dual || 0) + 1
  const before = s.c.gates
  const sales = s.f.international ? shopIncome(s) : 0
  if (sales > 0) ledger.arcade = sales
  settleNetwork(s, ledger)
  const assessment = progressCareer(s, count, xp, ledger, onTime)
  s.result = {
    ...assessment,
    baggage: s.bagClearance ? { ...s.bagClearance } : null,
    previous,
    count,
    totalAboard,
    totalPassengers,
    xp: xp + assessment.variety,
    ledger,
    unlocked: s.c.gates > before ? gates[s.c.gates - 1] : null,
  }
  s.result.perfectDeparture =
    !s.report &&
    assessment.grade === 'S' &&
    totalAboard === totalPassengers &&
    (!s.arrivalCall || ['desk', 'mina'].includes(s.arrivalCall.choice)) &&
    s.jobs?.every((j) => j.status === 'served') !== false
  fundTraining(s)
  award(s, termLength)
  closeBooks(s)
  archive(s)
  s.stage = 'debrief'
  s.completed = true
  s.event++
}
export function purchase(s, key) {
  if (
    !s.result ||
    s.c.works ||
    !(key in costs) ||
    s.c.bought.includes(key) ||
    s.c.credits < costs[key]
  )
    return false
  s.c.credits -= costs[key]
  s.c.works = key
  s.event++
  return true
}
export const newsDue = (s) => (s.earlyNews?.at ?? s.openAt) + 45
export function tick(s, elapsed) {
  if (s.result || s.checkIn === 'waiting' || !Number.isFinite(elapsed) || elapsed <= 0) return
  const target = s.elapsed + elapsed
  // Integrate up to each event before resolving a call or admitting a passenger.
  // A stalled frame must not give a late caller extra time to reach the plane.
  while (active(s) && s.elapsed < target) {
    const next = Math.min(
      target,
      nextCaseAt(s),
      connectionAt(s),
      nextArrivalAt(s),
      s.groups?.rush && s.elapsed < s.openAt + reserveAt ? s.openAt + reserveAt : Infinity,
      s.groups?.rush && s.elapsed < s.openAt + 25 ? s.openAt + 25 : Infinity,
      s.groups?.rush && s.elapsed < s.openAt + 52 ? s.openAt + 52 : Infinity,
      s.f.international && !s.groups.fault && s.elapsed < s.openAt + faultAfter
        ? s.openAt + faultAfter
        : Infinity,
      s.deadline,
      s.pa?.due ?? Infinity,
      s.assistance ?? Infinity,
      !s.delay && s.f.sky === 1 ? s.openAt + (s.f.plan?.delayAt ?? 3) : Infinity,
      s.delay && !s.updated && !s.missed ? newsDue(s) : Infinity,
      !s.warned && s.ps.some((p) => p.issue === 'missing') ? s.openAt + 22 : Infinity,
    )
    step(s, Math.max(0, next - s.elapsed))
  }
  // Resolve an arrivals handoff before a large jump can replace that
  // flight with the next rotation at the adjacent stand.
  if (s.stage === 'closed' && s.arrivalCall && !s.arrivalCall.done) {
    advanceArrivalCall(s)
    const at = s.arrivalCall.readyAt
    if (at > s.elapsed && at < target && at < s.departure) step(s, at - s.elapsed)
  }
  if (target > s.elapsed) step(s, target - s.elapsed)
}
function step(s, elapsed) {
  const initial = s.elapsed
  const dt = Math.min(elapsed, Math.max(0, (s.departure ?? Infinity) - s.elapsed))
  advanceRoster(s, dt)
  s.elapsed += dt
  if (s.earlyRequest) earlyTick(s)
  if (s.f.international) shopAdvance(s)
  advanceAisle(s)
  maintenance(s)
  s.clock = s.f.start + Math.floor(s.elapsed * 2)
  connectionStep(s, notice, trust)
  advanceArrivalCall(s)
  if (active(s) || s.stage === 'arrival') {
    const end = Math.min(s.elapsed, s.deadline ?? Infinity)
    const from = active(s) ? initial : Math.max(initial, end - 60)
    for (let a = from; a < end - 1e-6; a += 0.1) movePeople(s, Math.min(0.1, end - a), a)
  }
  if (active(s)) {
    syncBags(s)
    const t = s.elapsed - s.openAt + 1e-7
    if (s.elapsed >= s.deadline) {
      s.pa = null
      s.assistance = null
      s.closed = s.deadline
      s.stage = 'closed'
      connectionStep(s, notice, trust)
      notice(s, 'closed')
      accountBags(s)
      return
    }
    tickCases(s)
    if (s.f.sky === 1 && !s.delay && t >= (s.f.plan?.delayAt ?? 3)) {
      s.delay = true
      s.deadline += 90
      s.departure += 90
      notice(s, 'delay')
    }
    if (s.delay && !s.missed && !s.updated && s.elapsed + 1e-7 >= newsDue(s)) {
      s.missed = true
      trust(s, 0, -4)
      notice(s, 'complaint')
    }
    if (s.assistance && s.elapsed >= s.assistance) {
      const p = need(s)
      if (p) {
        const issue = p.issue
        join(s, p, issue)
        trust(s, 0, 5)
        notice(s, issue, p.id)
      }
      s.assistance = null
    }
    if (s.pa && s.elapsed >= s.pa.due) {
      const p = s.ps[s.pa.id]
      s.pa = null
      if (p.issue === 'missing') {
        resolvePA(s, p)
      }
    }
    if (t >= 22 && missing(s).length && !s.warned) {
      s.warned = true
      notice(s, 'missing')
      s.notice.at(-1).people = missing(s).map((p) => p.id)
    }
  }
  if (s.stage === 'closed') reconcile(s)
  if (s.stage === 'closed' && !s.report && manifest(s).some((p) => p.state === 'passing')) {
    for (let t = initial; t < s.elapsed; t += 0.08) {
      if (s.groups) moveGroups(s, Math.min(0.08, s.elapsed - t), t)
      for (const p of s.ps)
        if (p.state === 'passing' && acrossApron(s, p, Math.min(0.08, s.elapsed - t))) {
          p.state = 'aboard'
          p.reason ??= 'scan'
          p.boardedAt = t + Math.min(0.08, s.elapsed - t)
          s.event++
        }
    }
  }
  if (s.stage === 'closed' && s.elapsed >= s.departure && (s.report || s.bagClearance)) settle(s)
}
function movePeople(s, dt, time) {
  advanceSurge(s, time)
  trackLull(s, time)
  for (const p of s.ps) {
    if (p.state === 'aboard' || p.state === 'resolved') continue
    let x = p.x,
      z = p.z
    const index = active(s) ? s.queue.indexOf(p.id) : -1
    if (index >= 0 && s.groups && groupLaneBusy(s)) {
      p.walk = false
      continue
    }
    if (p.state === 'visiting') {
      if (time < p.deskWalkAt) continue
      if (!p.route.length) {
        atDesk(s, p, time, notice)
        continue
      }
      ;[x, z] = p.route[0]
      if (Math.hypot(x - p.x, z - p.z) < 0.065) p.route.shift()
    } else if (index >= 0) {
      const lead = s.queue[0] === p.id
      const slotZ = -3.3 + index * 1.06
      if (p.state === 'waiting' || p.state === 'return') {
        p.state = 'approach'
        p.route = []
        // Come around the seat banks before joining the lane at its open end.
        if (p.id === 6 && p.z > 5 && s.ps[4]?.state === 'visiting') p.route.push([-3.6, 5.95])
        if (p.z < -2 && p.x < -4) p.route.push([sideAisle, -3.42], [sideAisle, 0.18])
        if (p.area === 0 && p.x < -12) p.route.push([gateX(s) - 6, hallZ], [-2, hallZ])
        if (p.z < -2 && p.x > 7) p.route.push([8, -1.04])
        if (p.x > 4.8 && p.z < 2.6) p.route.push([4.32, Math.min(1.54, Math.max(0.54, p.z))])
        // Leave the counter side by side instead of sending the siblings to the same spot.
        if (p.x >= 0 && p.x < 1.1 && p.z < 0) p.route.push([p.x, 0.427])
        if (p.x < 0 || p.x > 4) {
          // Approach from the lounge side of the cross-aisle when another
          // traveler is already turning in from the east windows.
          const joinZ = p.x > 4 && p.z > 4 ? 3.95 : p.x > 4 && p.z >= 2.6 ? 1.94 : 0.45
          p.route.push([p.x > 2 ? 4.12 : -0.15, Math.max(joinZ, slotZ)])
        }
        if (slotZ < 0.4) p.route.push([2.28, 0.4])
      }
      if (p.state === 'approach') {
        ;[x, z] = p.route[0] || [2.28, slotZ]
        // Reserve room for every traveler who is still joining the line.
        // A slow merge must not send multiple followers to the same spot.
        const merging = p.route.length === 1 && x === 2.28
        if (index > 0 && (!p.route.length || merging)) {
          for (let k = 0; k < index; k++) {
            const ahead = s.ps[s.queue[k]]
            if (ahead.state !== 'approach') continue
            const back = ahead.route.length ? 0.4 : ahead.z
            z = Math.max(z, back + (index - k) * 1.01)
          }
        }
        if (Math.hypot(x - p.x, z - p.z) < 0.06) {
          if (p.route.length) p.route.shift()
          else if (lead) {
            p.state = 'scan'
            p.scanUntil = time + 0.9
            p.angle = Math.PI
          }
        }
      } else if (p.state === 'scan') {
        if (time >= p.scanUntil && !surgeHeld(s, -1, time) && canScan(s, p, time, notice)) {
          p.state = 'passing'
          p.scannedAt = time
          gateCheck(s, p, time)
          s.event++
          s.queue.shift()
        }
      }
    } else if (p.state === 'passing') {
      if (acrossApron(s, p, dt)) {
        p.state = 'aboard'
        p.reason ??= 'scan'
        p.boardedAt = time + dt
        s.event++
      }
      continue
    } else if (active(s) && p.issue === 'missing') {
      ;[x, z] = moveMissing(s, p, dt, time)
    } else if (active(s) && p.issue === 'seats') {
      x = p.id === 8 ? 0.909 : 0.121
      z = -1.832
      if (p.z < z + 0.07) p.angle = Math.PI
    } else if (
      !p.issue &&
      s.stage === 'arrival' &&
      !(s.c.day === 1 && p.id === 1) &&
      [1, 3, 5, 6, 7].includes(p.id)
    ) {
      p.idle -= dt
      if (p.idle <= 0) {
        x = p.home[0] + (p.out ? 0 : p.home[0] > 0 ? -0.78 : 0.95)
        z = p.home[1] + (p.out ? 0 : 1.75)
        if (Math.hypot(x - p.x, z - p.z) < 0.1) {
          p.out = !p.out
          p.idle = 9 + p.id
        }
      }
    }
    let dx = x - p.x,
      dz = z - p.z,
      dist = Math.hypot(dx, dz)
    p.walk = dist > 0.055
    if (p.walk && p.state === 'approach' && p.z > -1.5) {
      // Give a crossing desk visitor room. At the lane mouth the existing
      // boarding order breaks ties, so two travelers can't wait on each other.
      for (const q of s.ps) {
        if (q === p || !q.walk) continue
        const crossing = q.state === 'visiting' && q.route.length && q.deskWalkAt <= time
        if (!crossing && !(q.state === 'approach' && s.queue.indexOf(q.id) < index)) continue
        const ex = q.x - p.x,
          ez = q.z - p.z
        if (ex * dx + ez * dz <= 0) continue
        if (ex * ex + ez * ez > (crossing ? 12.25 : 1.05)) continue
        if (crossing) {
          // Compare predicted paths before yielding, so neither traveler
          // stops directly in the other's path when it is clear to pass.
          const [tx, tz] = q.route[0]
          const pathLength = Math.hypot(tx - q.x, tz - q.z)
          if (pathLength < 0.05) continue
          const vx = (tx - q.x) / pathLength - dx / dist
          const vz = (tz - q.z) / pathLength - dz / dist
          const ahead = Math.min(
            1.65,
            pathLength,
            -(ex * vx + ez * vz) / Math.max(0.01, vx * vx + vz * vz),
          )
          if (ahead <= 0 || Math.hypot(ex + vx * ahead, ez + vz * ahead) >= 0.89) continue
        } else if (!p.route.length && !q.route.length) continue
        p.walk = false
        break
      }
      if (!p.walk) continue
    }
    if (p.walk) {
      const angle = Math.atan2(dx, dz),
        turn = Math.atan2(Math.sin(angle - p.angle), Math.cos(angle - p.angle))
      p.angle += Math.sign(turn) * Math.min(dt * 6, Math.abs(turn))
      const amount = Math.min(
        dist,
        dt *
          (p.state === 'passing'
            ? 1.15
            : p.id === 7 && s.f.kind === 'assist'
              ? 0.88
              : 0.96 + ((p.id * 17) % 8) * 0.026) *
          (Math.abs(turn) > 1.25 ? 0.2 : 1),
      )
      p.x += (dx * amount) / dist
      p.z += (dz * amount) / dist
    } else if (index >= 0 && p.state !== 'scan') {
      const delta = Math.PI - p.angle
      const turn = Math.atan2(Math.sin(delta), Math.cos(delta))
      p.angle += Math.sign(turn) * Math.min(dt * 4.4, Math.abs(turn))
    }
  }
  if (!active(s)) return
  if (s.groups) moveGroups(s, dt, time)
  if (!s.readyAt && boarded(s) === total(s)) {
    s.readyAt = time
    notice(s, 'ready')
    s.notice.at(-1).t = s.f.start + Math.floor(time * 2)
  }
}

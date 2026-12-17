import { stars } from './ratings.js'
import { selectBookings } from './bookings.js'
// Guest airlines are optional assignments. Their flights never consume a regular roster slot.
export const partners = [
  {
    id: 'pine',
    name: ['Pine Air', '松岭航空'],
    brand: 'PINE AIR',
    code: 'PA',
    type: 'Pine 12',
    level: 2,
    port: 5,
    renewalPort: 7,
    ink: 0x006554,
    trim: 0xffbd39,
    blades: 4,
    kind: 'seats',
    case: ['Family seats · Tight connection', '家庭座位 · 紧急转机'],
    sky: 0,
  },
  {
    id: 'aurora',
    name: ['Aurora', '极光航空'],
    brand: 'AURORA',
    code: 'AU',
    type: 'Aurora 20',
    level: 3,
    port: 6,
    renewalPort: 8,
    ink: 0x4c297d,
    trim: 0xf66771,
    blades: 6,
    kind: 'assist',
    case: ['Step-free boarding · Rush bags', '无障碍登机 · 加急行李'],
    sky: 3,
  },
  {
    id: 'pacifica',
    name: ['Pacifica', '太平洋航空'],
    brand: 'PACIFICA',
    code: 'PX',
    type: 'A319',
    level: 11,
    gate: 'B1',
    port: 9,
    renewalPort: 10,
    ink: 0x072e53,
    trim: 0x00b5af,
    kind: 'international',
    case: ['B1 · 5 managers', 'B1 · 5 名主管'],
    sky: 0,
  },
]
export const partner = (id) => partners.find((a) => a.id === id)
// Playtest tuning. A renewal starts a fresh term, never a fresh lifetime total.
export const termLength = 5
export const termOptions = [3, 5, 8]
export const termFor = (contract) =>
  termOptions.includes(contract?.duration) ? contract.duration : termLength
export const flownThisTerm = (contract) =>
  contract ? Math.max(0, contract.flights - (contract.start || 0)) : 0
export const expired = (c, a) =>
  !!c.signed?.[a.id]?.ended || flownThisTerm(c.signed?.[a.id]) >= termFor(c.signed?.[a.id])
export const signed = (c, a) => !!c.signed?.[a.id] && !expired(c, a)
export const hasStand = (c, a) => !a.gate || c.gates >= 6
export const welcomes = (c, a) =>
  hasStand(c, a) &&
  stars(c) >= (a.id === 'pacifica' ? 3.8 : a.id === 'aurora' ? 3.4 : 2.5) &&
  (!c.signed?.[a.id]?.ended || stars(c) >= 3.8)
export const offers = (c) =>
  partners.filter((a) => a.level <= c.level && welcomes(c, a) && !signed(c, a))
// Strong terms open an alternating service. The airline owns the timetable.
export const preferredOffer = (c, a) => {
  const agreement = c.signed?.[a.id]
  return (
    !!agreement &&
    (expired(c, a) ? !agreement.ended && agreement.trust >= 85 : !!agreement.preferred)
  )
}
export const scheduledPort = (c, a) =>
  preferredOffer(c, a) && (expired(c, a) || flownThisTerm(c.signed?.[a.id]) % 2 === 0)
    ? a.renewalPort
    : a.port
export const nextBookings = (c, a) =>
  selectBookings(
    { ...c, day: c.day + 1 },
    { airline: a.id, kind: scheduledPort(c, a) === a.renewalPort ? 'medical' : a.kind },
  )
export function sign(s, id) {
  const a = offers(s.c).find((a) => a.id === id)
  if (!a || !s.result) return false
  s.c.signed ??= {}
  const flights = s.c.signed[id]?.flights || 0
  s.c.signed[id] = {
    preferred: preferredOffer(s.c, a),
    day: s.c.day,
    flights,
    start: flights,
    duration: termFor({ duration: s.c.durations?.[id] }),
    trust: Math.max(55, s.c.signed[id]?.trust ?? 65),
    plan: s.c.terms?.[id] || 'steady',
  }
  if (s.c.deferredOffers) delete s.c.deferredOffers[id]
  s.result.signedNow = id
  s.event++
  return true
}
export const nextGateLevel = (c) => (c.gates < 10 ? 2 * c.gates + 1 : null)
export const canReturnToA1 = (c) => partners.some((a) => c.signed?.[a.id]?.flights > 0)
export function shiftNumber(c) {
  return Math.max(1, c.day - (c.guestDays || 0) - (c.quietDays || 0) - (c.overtimeDays || 0))
}
export function recordFlight(s, count, total = s.ps.length + (s.groups?.people.length || 0)) {
  const c = s.c
  const stats = (c.service ??= { flights: 0, helped: 0, rebooked: 0, perfect: 0 })
  stats.flights++
  stats.helped += count
  if (s.report) stats.rebooked += count
  if (count === total) {
    stats.perfect++
    const incoming = s.arrivalCall
    if (c.level >= 20 && incoming?.done && ['desk', 'mina'].includes(incoming.choice)) {
      const cases = (stats.arrivalTopics ??= [])
      if (!cases.includes(incoming.topic)) cases.push(incoming.topic)
    }
    if (s.f.international) stats.international = (stats.international || 0) + 1
  }
  if (c.signed?.[s.f.airline]) {
    c.signed[s.f.airline].flights++
    if (expired(c, partner(s.f.airline)) && c.deferredOffers) delete c.deferredOffers[s.f.airline]
  }
  stats.run = count === total ? (stats.run || 0) + 1 : 0
  stats.bestRun = Math.max(stats.bestRun || 0, stats.run)
  if (s.ps.some((p) => p.reason === 'found' && p.state === 'aboard'))
    stats.rescues = (stats.rescues || 0) + 1
  if (s.missed && s.updated) stats.repairs = (stats.repairs || 0) + 1
  if (s.jobs?.some((j) => j.puzzle && j.status === 'served')) stats.solved = (stats.solved || 0) + 1
}

export const titles = [
  [1, 'Trainee', '见习地勤'],
  [2, 'Gate agent', '登机口地勤'],
  [3, 'Senior gate agent', '资深地勤'],
  [5, 'Gate lead', '登机口领班'],
  [9, 'Concourse lead', '候机区领班'],
  [13, 'Duty supervisor', '值班主管'],
  [19, 'Station lead', '站务主管'],
  [20, 'Operations chief', '运行总监'],
]
export const rank = (level, z) => titles.filter((r) => r[0] <= level).at(-1)[1 + z]
// The reward track and the live promotion both describe playable duties.
// Contract offers and free gates keep their own reputation and service checks.
export const roleBonus = { dual: 30, care: 25, partnership: 4 }
const responsibilities = {
  2: ['Delay vouchers and paid overtime', '延误关怀券与加班津贴'],
  3: ['When A2 opens, assign two managers on Aurora', 'A2 开放后，极光航空可指派两名主管'],
  5: ['Routine ramp checks are automatic', '常规机坪检查自动完成'],
  9: [
    'Help another gate depart and board everyone · +' + roleBonus.dual,
    '协助邻门离港且本班全员登机 · +' + roleBonus.dual + ' 点',
  ],
  13: [
    'Give both cabin calls extra care or relief · +' + roleBonus.care + ' if all board',
    '两次客舱暂停均选细致服务或支援，全员登机 +' + roleBonus.care + ' 点',
  ],
  19: [
    'A or S on a partner flight · Airline trust +' + roleBonus.partnership,
    '合作航班获 A 或 S · 航司信任 +' + roleBonus.partnership,
  ],
  20: ['Relief crew · One fast response per flight', '机动支援组 · 每班一次快速响应'],
}
export const rankBenefit = (level, z) => responsibilities[level]?.[z]
export const gifts = [
  {
    id: 'world',
    name: ['All the way to B1', '飞向世界'],
    help: ['Board everyone on an international flight', '让国际航班的所有旅客登机'],
    value: 120,
    earned: (c) => c.service?.international > 0,
  },
  {
    id: 'full',
    name: ['All accounted for', '一个都不少'],
    help: ['Resolve every journey on one flight', '安排好一个航班所有旅客的行程'],
    value: 30,
    earned: (c) => c.service?.perfect > 0,
  },
  {
    id: 'connection',
    name: ['Quick thinking', '随机应变'],
    help: ['Solve a timed transfer or express bag case', '在时限内解决转机或加急行李问题'],
    value: 20,
    earned: (c) => c.service?.solved > 0,
  },
  {
    id: 'search',
    name: ['Found in the crowd', '人群中相遇'],
    help: ['Find someone in person and see them board', '亲自找到旅客并送其登机'],
    value: 40,
    earned: (c) => c.service?.rescues > 0,
  },
  {
    id: 'streak',
    name: ['Three in a row', '三连胜'],
    help: ['Resolve every journey on three consecutive shifts', '连续三个班次安排好所有旅客'],
    value: 60,
    earned: (c) => c.service?.bestRun >= 3,
  },
  {
    id: 'snow',
    name: ['A way home', '回家的路'],
    help: ['Rebook all ten after a cancellation', '取消后为十位旅客完成改签'],
    value: 45,
    earned: (c) => c.service?.rebooked >= 10,
  },
  {
    id: 'dual',
    name: ['Two gates, all aboard', '两座登机口，全员登机'],
    help: ['See everyone aboard at both gates', '让两个登机口的所有旅客登机'],
    value: 55,
    earned: (c) => c.service?.dual > 0,
  },
  {
    id: 'arrivals',
    name: ['Both ways home', '来往皆顺'],
    help: [
      'Level 20+ · Handle all three types of arrival calls across shifts and board everyone on each flight.',
      '20 级起 · 分班次处理三种到达求助，每班都让旅客全员登机。',
    ],
    value: 180,
    earned: (c) => c.service?.arrivalTopics?.length >= 3,
  },
]
export const readyGifts = (c) => gifts.filter((g) => g.earned(c) && !c.claimed?.[g.id])
export function claim(s, id) {
  const gift = readyGifts(s.c).find((g) => g.id === id)
  if (!gift) return 0
  ;(s.c.claimed ??= {})[id] = s.c.day
  s.c.credits += gift.value
  s.event++
  return gift.value
}

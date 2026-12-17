import { rankProgress, applyXP } from './progression.js'
import { seatOutcome } from './family.js'
import { emblems } from './honours.js'
import { roleBonus } from './career.js'
import { shopRent } from './retail.js'
// Playtest balance. Flight history is authoritative. One settlement can only add one gate.
import { gates } from './layout.js'
export const stylePrice = 95
const clamp = (n, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n))
import { projectCount, categories, stars } from './ratings.js'
export { projectCount, categories, stars }
export const experience = (c) => rankProgress(c).percent

// Missing the first departure preserves the day and the work already done.
// To finish training later, the agent must actually help at least one person
// on a fully served regional flight. Passive scans and time alone cannot pass.
function trainingStatus(s, all, personalHelp) {
  const c = s.c
  if (c.trainingPaid || c.level > 1) return
  if (c.day === 1 && !s.f.airline && !s.f.international) {
    if (s.skippedTraining ?? s.guided === false) return 'solo'
    return all && s.ps.length === 10 ? 'complete' : 'pending'
  }
  if (!c.trainingPending) return
  if (!all || s.report || s.f.quiet || s.f.international || s.groups) return 'pending'
  const helped =
    personalHelp ||
    s.jobs?.some((j) => j.status === 'served') ||
    s.earlyRequest?.receipt ||
    s.ps.some((p) => p.reason === 'split' && p.state === 'aboard')
  return helped ? 'recovered' : 'pending'
}

// Rank benefits apply at the rank actually worked. Only resolved needs
// count, and the same support payment appears once in the accounts.
function rankBenefits(s, ledger, all, airline, grade) {
  const { level } = s.c
  if (!all || level < 9 || s.report) return
  const dual = s.neighbor?.verified && s.neighbor.departures ? roleBonus.dual : 0
  const holds = s.surge?.history || []
  const care =
    level >= 13 &&
    holds.length === 2 &&
    holds.every((j) => j.boardedAt != null && (j.choice === 'care' || j.choice === 'relief'))
      ? roleBonus.care
      : 0
  if (dual || care) ledger.support = (ledger.support || 0) + dual + care
  let partnership = 0
  if (level >= 19 && airline && !airline.ended && (grade === 'S' || grade === 'A')) {
    partnership = Math.min(roleBonus.partnership, 100 - airline.trust)
    airline.trust += partnership
  }
  if (dual || care || partnership) return { dual, care, partnership }
}

export function goals(c) {
  const i = c.gates,
    stats = c.service || {}
  if (i >= gates.length) return []
  const needs = [
    ['level', c.level, 2 * i + 1],
    ['perfect', stats.perfect || 0, 2 * i],
    ['trust', c.trust[0], 48 + 2 * i],
    ['team', c.trust[1], 45 + i],
    ['help', stats.cases || 0, Math.max(1, i - 1)],
  ]
  if (i === 1) needs.push(['rescue', stats.skills?.reunion ? 1 : 0, 1])
  if (i >= 2) needs.push(['work', projectCount(c), i - 1])
  if (i >= 3) needs.push(['kinds', Object.keys(stats.skills || {}).length, Math.min(4, i - 1)])
  if (i >= 5) needs.push(['snow', stats.rebooked || 0, 10])
  return needs
}
export function progressCareer(s, count, xp, ledger, all) {
  const { c } = s,
    stats = c.service
  const receipt = s.earlyRequest
  const unanswered = receipt?.outcome === 'missed'
  const unresolvedConcern = receipt?.outcome === 'brief'
  const delayFault = s.delay && !s.updated,
    late = s.missed && s.updated,
    pair = seatOutcome(s),
    family = pair === 'apart',
    missedWindow = pair === 'lio',
    lost =
      s.ps.find((p) => ['miss', 'wait', 'late'].includes(p.reason)) ??
      s.groups?.people.find((p) => p.state !== 'aboard')
  const party = s.groups?.people || []
  const served = count + party.filter((p) => p.state === 'aboard').length
  const expected = s.ps.length + party.length
  all ??= served === expected
  const ratio = served / expected
  const teamStory = all && !delayFault && !late && !family ? party[0] : null
  const rescued = s.ps.find(
    (p) => ['found', 'phone', 'guide', 'call'].includes(p.reason) && p.state === 'aboard',
  )
  const helped = s.ps.find(
    (p) => ['assist', 'medical', 'seats'].includes(p.reason) && p.state === 'aboard',
  )
  const bonusCase = s.jobs?.find((j) => j.status === 'served' && j.puzzle)
  const skills = (stats.skills ??= {})
  if (all) {
    if (s.groups) skills.teams = true
    if (s.f.international) skills.international = true
    if (rescued) skills.reunion = true
    if (helped) skills[helped.reason] = true
    if (s.report) skills.transfer = true
    if (bonusCase) skills[bonusCase.puzzle] = true
    if (s.delay && s.updated) skills.delay = true
    if (s.dispatch?.solved) skills.ramp = true
    if (helped || rescued || s.report || bonusCase || s.dispatch?.solved || s.f.international)
      stats.cases = (stats.cases || 0) + 1
  }
  const mix = (a, b) => clamp(a * 0.74 + b * 0.26, 1, 5)
  const grade = !all
    ? ratio >= 0.8
      ? 'C'
      : 'D'
    : delayFault || unanswered || s.dispatch?.rushed || s.dispatch?.mismatch || family
      ? 'B'
      : missedWindow ||
          late ||
          s.connectionJob?.choice === 'later' ||
          unresolvedConcern ||
          s.cases?.hold?.granted
        ? 'A'
        : 'S'
  const [oldSvc, oldInfo] = categories(c)
  c.quality = [
    mix(oldSvc, all ? (family ? 3.2 : missedWindow ? 4.3 : 5) : Math.max(1, ratio * 4 - 1)),
    mix(
      oldInfo,
      delayFault ? 1 : unanswered ? 2 : unresolvedConcern || late ? 3.5 : lost ? 2.8 : 5,
    ),
  ]
  const who =
    lost?.id ??
    teamStory?.id ??
    (delayFault || late
      ? 4
      : family || helped?.reason === 'seats'
        ? 9
        : (helped?.id ?? rescued?.id ?? s.ps[3].id))
  const why =
    lost && lost.id >= 10
      ? lost.reason || 'cutoff'
      : (lost?.reason ??
        teamStory?.reason ??
        (delayFault
          ? 'fog'
          : late
            ? 'repair'
            : family
              ? 'split'
              : s.report
                ? 'hotel'
                : (helped?.reason ?? (rescued ? 'return' : 'scan'))))
  const review = {
    day: c.day,
    id: who,
    why,
    grade,
    flight: s.f.number,
    negative: !!(lost || delayFault || family),
  }
  if (
    !lost &&
    !delayFault &&
    !late &&
    (unanswered || unresolvedConcern || receipt?.outcome === 'apology')
  ) {
    review.id = receipt.id
    review.why = unanswered ? 'noReceipt' : unresolvedConcern ? 'receiptConcern' : 'receiptRepair'
    review.negative = unanswered || unresolvedConcern
  }
  if (review.why === 'seats' && pair) review.why = pair === 'mei' ? 'meiWindow' : 'lioWindow'
  if (review.id >= 10) {
    const p = s.groups.people.find((p) => p.id === who)
    review.guest = [p.name, p.zh]
    review.seat = p.seat
  }
  ;(c.reviews ??= []).unshift(review)
  c.reviews.length = Math.min(24, c.reviews.length)
  const airline = c.signed?.[s.f.airline]
  if (airline) {
    airline.trust = clamp((airline.trust ?? 65) + (all ? (delayFault ? -4 : 6) : -15))
    if (airline.trust < 30) airline.ended = true
    if (!airline.ended && airline.duration === 8 && airline.flights - (airline.start || 0) === 8)
      ledger.loyalty = 60
    if (all && grade !== 'B')
      ledger.partner = (airline.plan === 'service' ? 24 : 12) + (airline.preferred ? 8 : 0)
    else if (airline.plan === 'steady') ledger.partner = 8
    if (c.club && s.f.airline === 'pacifica' && (grade === 'A' || grade === 'S'))
      ledger.lounge = c.club.fee
    if (c.studio && s.f.airline === 'aurora' && (grade === 'A' || grade === 'S'))
      ledger.studio = c.studio.fee
  }
  // The handling of disruptions matters. Weather by itself has no penalty.
  if (s.neighbor?.allArrivals > 0) ledger.arrivals = Math.floor(s.neighbor.allArrivals * 1.5)
  if (s.overtime && all) ledger.overtime = 25
  if (s.neighbor?.verified && s.neighbor.departures) ledger.support = 3 * s.neighbor.verified
  const benefits = rankBenefits(s, ledger, all, airline, grade)
  if (projectCount(c)) ledger.rent = Math.round(((stars(c) + count) * projectCount(c)) / 3)
  if (c.tenant) ledger.tenant = shopRent(s, count, stars(c))
  ledger.payroll = -(
    4 +
    2 * c.gates +
    (s.f.international ? 5 * s.groups.teams.filter((t) => t.manager).length : 0)
  )
  ledger.maintenance = -projectCount(c)
  const net = () => Object.values(ledger).reduce((a, b) => a + b, 0)
  if (net() < 1) ledger.reserve = 1 - net()
  const gain = net()
  c.credits += gain
  const variety = applyXP(s, xp, all, grade)
  // Completing Mina's first practical is an earned promotion. All subsequent
  // promotions, and every solo player, follow normal service requirements.
  const training = trainingStatus(s, all, helped || rescued)
  if (training === 'complete' || training === 'recovered') c.level = 2
  else if (training !== 'pending' && all && rankProgress(c).ready) c.level++
  if (all && c.gates < gates.length && goals(c).every(([, n, min]) => n >= min)) c.gates++
  const history = (c.accounts ??= [])
  history.push({ day: c.day, flight: s.f.number, gain, grade, stars: stars(c), ledger })
  if (history.length > 90) history.shift()
  return { grade, gain, review, stars: stars(c), training, benefits, variety }
}
export function reply(s, day) {
  const r = s.c.reviews?.find((r) => r.day === day)
  if (!r?.negative || r.replied || !s.result) return false
  r.replied = true
  s.c.quality[1] = Math.min(5, s.c.quality[1] + 0.12)
  s.c.trust[0] = Math.min(100, s.c.trust[0] + 1)
  s.event++
  return true
}
export function fitOut(s, gate, style) {
  const c = s.c
  if (
    !s.result ||
    !gates.slice(0, c.gates).includes(gate) ||
    !['cedar', 'glacier'].includes(style) ||
    c.facilities?.[gate] === style ||
    c.credits < stylePrice
  )
    return false
  ;(c.facilities ??= {})[gate] = style
  c.credits -= stylePrice
  s.event++
  return true
}
export function rename(c, name, code, logo = 0) {
  const clean = String(name || '')
    .replace(/[^\p{L}\p{M}\p{N} .’'\-]/gu, '')
    .trim()
    .slice(0, 28)
  const tag = String(code || '')
    .toUpperCase()
    .trim()
  if (!clean || !/^[A-Z]{3}$/.test(tag)) return false
  c.airport = { name: clean, code: tag, logo: emblems(c)[+logo] ? +logo : 0 }
  return true
}

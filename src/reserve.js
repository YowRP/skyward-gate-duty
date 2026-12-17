// The last wave of checks competes for a single roaming colleague. She
// helps with documents only. Neither an outstanding decision nor the
// shared scanner, bridge or aircraft entry can be skipped.
import { away } from './coordination.js'
import { searchBusy } from './cases.js'
import { laneX, teamSize } from './internationalMotion.js'
const label = (i) => 'ABCDE'[i]
const left = (team) => teamSize(team) - team.released
export const spare = (s) =>
  !s.cover && !away(s) && !searchBusy(s) && !(s.groups.rush.minaUntil > s.elapsed)
export const reserveAt = 100
export function offerReserve(s, at) {
  const r = s.groups.rush
  if (
    !r ||
    r.reserve ||
    at < s.openAt + reserveAt - 1e-7 ||
    !s.groups.teams.some((t) => left(t) >= 2)
  )
    return false
  r.reserve = { expires: s.openAt + reserveAt + 45, choice: null, checks: 0 }
  s.event++
  return true
}
export function reserveOpen(s) {
  const offer = s.groups?.rush?.reserve
  return (
    s.stage === 'boarding' &&
    !!offer &&
    offer.choice == null &&
    s.elapsed < offer.expires &&
    s.groups.teams.some((t) => left(t) >= 2)
  )
}
export function sendReserve(s, arg) {
  if (!reserveOpen(s)) return false
  const g = s.groups,
    r = g.rush,
    job = r.reserve
  if (arg === 'stay') job.choice = 'stay'
  else {
    if (!/^[0-4]$/.test(arg) || !spare(s)) return false
    const team = g.teams[+arg]
    if (!team.manager || left(team) < 2) return false
    job.choice = team.id
    job.starts = s.elapsed + 10
    job.ends = job.starts + 36
    r.minaUntil = job.ends + 10
    r.minaTeam = team.id
  }
  job.at = s.elapsed
  s.event++
  return true
}

export function speedUp(g, team, at) {
  const job = g.rush?.reserve
  if (job?.choice !== team.id || at < job.starts || at >= job.ends || left(team) <= 0) return 0
  job.checks++
  return 2
}

export function dutyLabel(s, l) {
  const r = s.groups?.rush
  if (!r?.reserve || r.reserve.choice == null) return ''
  const { choice, starts, ends, checks } = r.reserve
  if (choice === 'stay') return l('Mina stayed at the desk', '米娜留守柜台')
  const team = label(choice)
  if (s.stage === 'boarding' && s.elapsed < starts)
    return l('Mina walking to ', '米娜正前往 ') + team
  if (s.stage === 'boarding' && s.elapsed < ends && left(s.groups.teams[choice]) > 0)
    return (
      l('Mina helping ', '米娜支援 ') + team + ' · ' + checks + l(' faster checks', ' 次加速核验')
    )
  return (
    l('Mina · ', '米娜 · ') +
    team +
    ' · ' +
    checks +
    l(' checks shortened by 2s', ' 次核验各快 2 秒')
  )
}

export function reservePanel(s, l) {
  const g = s.groups,
    r = g?.rush
  if (!r?.reserve || s.stage !== 'boarding') return ''
  const offer = r.reserve
  if (!reserveOpen(s)) {
    const label = dutyLabel(s, l)
    return label ? '<div class="reserveDone">✓ ' + label + '</div>' : ''
  }
  const busy = !spare(s)
  return (
    '<section class="lastWave"><header><b>' +
    l('Mina · One team', '米娜 · 可支援一队') +
    '</b><time data-await="' +
    offer.expires +
    '">' +
    Math.ceil(offer.expires - s.elapsed) +
    's</time></header>' +
    (busy ? '<small>' + l('Mina is on another job.', '米娜正在执行其他任务。') + '</small>' : '') +
    '<div class="reserveGrid">' +
    g.teams
      .map(
        (t) =>
          '<button data-go="reserve:' +
          t.id +
          '" ' +
          (busy || !t.manager || left(t) < 2 ? 'disabled' : '') +
          '><b>' +
          label(t.id) +
          '</b><span>' +
          left(t) +
          l(' left', ' 人') +
          '</span></button>',
      )
      .join('') +
    '</div>' +
    '<button class="standby" data-go="reserve:stay">' +
    l('Keep Mina at the desk', '让米娜留守柜台') +
    '</button></section>'
  )
}

// One physical Mina for all duties. Approach the managers on the staff
// side of the gallery, work alongside the chosen lead, then walk back.
export function rushPose(s) {
  const r = s.groups?.rush
  if (!r || r.minaTeam == null || s.stage !== 'boarding' || s.elapsed >= r.minaUntil) return null
  const team = r.minaTeam
  const job = r.reserve?.choice === team ? r.reserve : team === 2 ? r.late : s.groups.fault
  const begin = job === r.reserve ? job.at : job.answeredAt
  if (begin == null) return null
  const x = laneX(team) - 0.65
  const walk = job === r.late ? 8 : 10
  const distance = Math.min(s.elapsed - begin, r.minaUntil - s.elapsed)
  if (distance >= walk) return [x, 1.99, 0.3, s.elapsed % 6 < 1.4 ? 'Wave' : 'Idle']
  const back = r.minaUntil - s.elapsed < walk
  const points = [
    [-2.38, -4.46],
    [1.145, -4.46],
    [1.145, 0.8],
    [x, 0.8],
    [x, 1.99],
  ]
  const lengths = points.slice(1).map(([x, z], i) => Math.hypot(x - points[i][0], z - points[i][1]))
  let left = (lengths.reduce((a, b) => a + b) * Math.max(0, distance)) / walk
  for (const [i, len] of lengths.entries()) {
    if (left > len && i < lengths.length - 1) {
      left -= len
      continue
    }
    const [px, pz] = points[i],
      dx = points[i + 1][0] - px,
      dz = points[i + 1][1] - pz
    return [
      px + (dx * left) / len,
      pz + (dz * left) / len,
      Math.atan2(dx, dz) + (back ? Math.PI : 0),
      'Walk',
    ]
  }
}

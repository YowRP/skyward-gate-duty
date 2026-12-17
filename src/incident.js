// The medical call always goes through first. Players decide which queue
// to redirect while the response team crosses the shared concourse.
import { notice } from './state.js'

export function requestAisle(s) {
  const n = s.neighbor
  if (
    !s.surge ||
    s.incident ||
    s.c.level < 4 ||
    s.stage !== 'boarding' ||
    !s.assistance ||
    !n ||
    !['arrival', 'boarding'].includes(n.stage) ||
    n.departure - n.elapsed < 28 ||
    !n.ps.some((p) => p.scannedAt == null)
  )
    return
  const patient = s.ps.find((p) => p.issue === 'medical')
  if (!patient) return
  s.incident = {
    at: s.elapsed,
    due: s.elapsed + 20,
    patient: patient.id,
    careAt: s.assistance,
    own: [s.f.gate, s.f.number],
    other: [n.f.gate, n.f.number],
    start: n.elapsed,
    opens: n.openAt,
    scheduled: n.departure,
    prep: n.stage === 'arrival',
    plan: s.c.aislePlan,
  }
  // Start with both lanes protected. If the call is left unattended, the
  // supervisor completes a slower diversion without delaying medical help.
  divert(s, 'automatic', s.incident.due)
  notice(s, 'aisleAlert')
}
function divert(s, key, at) {
  const j = s.incident,
    n = s.neighbor
  const fast = 6,
    slow = 18
  const initial = key === 'automatic' ? 12 : key === 'own' ? fast : slow
  const adjacent = key === 'automatic' ? 12 : key === 'other' ? fast : slow
  j.until = at + initial - (j.plan === 'here' ? 2 : 0)
  j.otherUntil = at + adjacent - (j.plan === 'there' ? 2 : 0)
  const delay = j.otherUntil - j.at
  n.aisleUntil = j.start + delay
  if (j.prep) n.openAt = j.opens + delay
  n.departure = j.scheduled + delay
}
export const aisleStopped = (s, time = s.elapsed) =>
  !!(s.incident && time < s.incident.until - 1e-7)
export function advanceAisle(s) {
  const j = s.incident
  if (!j) return
  if (!j.choice && s.elapsed >= j.due - 1e-7) {
    j.choice = 'automatic'
    s.event++
  }
  if (!j.clear && !aisleStopped(s)) {
    j.clear = true
    notice(s, 'aisleClear')
  }
}
export const reportDue = (s) => !!(s.result && s.incident && !s.incident.filed)
export function incidentAction(s, key) {
  const j = s.incident
  if (!j) return false
  if (reportDue(s)) {
    if (!['here', 'there'].includes(key)) return false
    j.filed = key
    s.c.aislePlan = key
    const m = s.c.album?.find((m) => m.day === s.c.day)
    if (m) m.incident = structuredClone(j)
  } else {
    if (s.stage !== 'boarding' || j.choice || s.elapsed >= j.due || !['own', 'other'].includes(key))
      return false
    j.choice = key
    divert(s, key, s.elapsed)
  }
  s.event++
  return true
}
const tag = (j) => j.own[0] + ' + ' + j.other[0]
const timer = (s, at) =>
  '<time data-await="' + at + '">' + Math.max(0, Math.ceil(at - s.elapsed)) + 's</time>'
const reason = (l) => l('Medical team crossing', '医疗组通行')
export function incidentNext(s, l) {
  const j = s.incident
  if (!j || j.choice || s.stage !== 'boarding') return null
  return ['incident', reason(l), tag(j) + l(' · Redirect two queues', ' · 疏导两处队伍')]
}
export function incidentLink(s, l) {
  const j = s.incident
  if (!j || s.stage !== 'boarding' || j.clear) return ''
  return (
    '<button class="surgeLink" data-go="incident"><b>' +
    tag(j) +
    '</b><span>' +
    reason(l) +
    '</span>' +
    timer(s, j.choice ? j.until : j.due) +
    '</button>'
  )
}
function summary(j, l) {
  return [j.own.join(' · '), j.other.join(' · ')]
    .map(
      (label, i) =>
        label + ' · ' + Math.ceil((i ? j.otherUntil : j.until) - j.at) + l('s pause', ' 秒暂停'),
    )
    .join('<br>')
}
const choice = (id, title, detail) =>
  '<button data-go="incident:' +
  id +
  '"><span><b>' +
  title +
  '</b><small>' +
  detail +
  '</small></span><strong>→</strong></button>'
function plan(j, key, l) {
  return l('Mark a response lane at ', '预留应急通道 · ') + (key === 'here' ? j.own[0] : j.other[0])
}
export function incidentPanel(s, l) {
  const j = s.incident
  if (!j) return ''
  const file = reportDue(s)
  const button = (id, own, other) =>
    choice(
      id,
      l('Reopen ', '优先恢复 ') + (id === 'own' ? j.own[0] : j.other[0]) + l(' first', ''),
      j.own[0] +
        ' · ' +
        (own - (j.plan === 'here' ? 2 : 0)) +
        's / ' +
        j.other[0] +
        ' · ' +
        (other - (j.plan === 'there' ? 2 : 0)) +
        's',
    )
  return (
    '<section class="surgeCard"><header>' +
    tag(j) +
    '<b>' +
    (file ? l('Report required', '需提交报告') : reason(l)) +
    '</b></header><h2>' +
    (file
      ? l('Concourse incident', '候机区事件')
      : j.choice
        ? l('Queue diversion', '队伍疏导')
        : l('Both gates paused', '两个登机口暂停登机')) +
    '</h2>' +
    '<p>' +
    l(
      'Medical help was dispatched immediately. The shared aisle must stay clear.',
      '已立即呼叫医疗援助，公共走道须保持畅通。',
    ) +
    '</p>' +
    (file || j.choice
      ? '<div class="surgeResponse">' +
        (j.choice === 'automatic'
          ? l('Supervisor took over', '主管接手')
          : l('Diversion agreed', '已确认疏导方案')) +
        '<br>' +
        summary(j, l) +
        '</div>'
      : '') +
    (file
      ? '<p>' +
        l(
          'File the recorded timings and choose a precaution for the next response.',
          '确认两处暂停时长，提交下次处置的预防措施。',
        ) +
        '</p><div class="surgeOptions">' +
        choice(
          'here',
          plan(j, 'here', l),
          l('Your next affected gate reopens 2s sooner', '下次本岗提前 2 秒恢复登机'),
        ) +
        choice(
          'there',
          plan(j, 'there', l),
          l('The neighboring gate reopens 2s sooner', '下次邻近登机口提前 2 秒恢复登机'),
        ) +
        '</div>'
      : (j.choice
          ? '<p>' +
            (j.clear
              ? l('Our gate can board again.', '本岗已恢复登机。')
              : l('Our gate resumes in ', '本岗恢复倒计时 ') + timer(s, j.until)) +
            '</p>'
          : '<div class="surgeUrgency">' +
            l('Supervisor takes over in ', '主管接手倒计时 ') +
            timer(s, j.due) +
            '</div><div class="surgeOptions">' +
            button('own', 6, 18) +
            button('other', 18, 6) +
            '</div>') +
        '<div class="surgeJump"><button data-go="watchNeighbor">' +
        l('Watch ', '查看 ') +
        j.other[0] +
        '</button><button data-go="back">' +
        l('Back to gate', '返回登机口') +
        '</button></div>') +
    '</section>'
  )
}
export function incidentReport(s, l) {
  const j = s.incident
  if (!j) return ''
  return (
    '<div class="surgeReport"><b>' +
    reason(l) +
    '</b><p>' +
    summary(j, l) +
    '<br>' +
    (j.choice === 'automatic'
      ? l('Supervisor took over', '主管接手')
      : l('Queues redirected', '已疏导队伍')) +
    (j.filed ? '<br>' + l('Filed · ', '已提交 · ') + plan(j, j.filed, l) : '') +
    '</p></div>'
  )
}

import { people, manifest } from './state.js'
import { bagSummary, returnedCount, returnPeriod, beltDuration, drop } from './bags.js'

const states = {
  ground: ['On ground', '待装'],
  belt: ['On belt', '传送中'],
  hold: ['In hold', '在货舱'],
  retrieving: ['Unloading', '卸载中'],
  intercepted: ['Stopped on ground', '地面已拦截'],
  cart: ['Returned to cart', '已放上行李车'],
}
const status = (piece, l) =>
  piece.transferAt != null && piece.status === 'ground'
    ? l('Late transfer cart', '转运行李车晚到')
    : l(...states[piece.status])
function label(p, l) {
  return p.name ? l(p.name, p.zh) : l(people[p.id][0], people[p.id][1])
}
function marks(p, l) {
  return p.checked
    .map(
      (b) =>
        '<span class="bagMark ' +
        b.status +
        '"><code>' +
        b.tag +
        '</code><em>' +
        (b.gateAt != null ? l('Gate check · ', '登机口托运 · ') : '') +
        status(b, l) +
        '</em></span>',
    )
    .join('')
}
export function bagTicket(p, l) {
  return (
    '<div class="bagTicket"><strong>' +
    (p.carryOn
      ? l('1 carry-on', '随身行李 1 件')
      : l('Carry-on checked at gate', '随身行李已办理托运')) +
    ' · ' +
    (p.checked.length
      ? p.checked.length + l(' checked', ' 件托运')
      : l('No checked bags', '无托运行李')) +
    '</strong>' +
    marks(p, l) +
    '</div>'
  )
}
export function clearedText(s, l) {
  const a = s.bagClearance
  return (
    l('Bags cleared · ', '行李已核对 · ') +
    a.loaded +
    l(' in hold', ' 件在货舱') +
    (a.returned ? ' · ' + a.returned + l(' back', ' 件已卸') : '') +
    (a.intercepted ? ' · ' + a.intercepted + l(' stopped', ' 件已拦截') : '')
  )
}
export function bagRecord(s, l, archive = null) {
  if (archive ? !archive.baggage : s.report || s.f.kind === 'cancel') return ''
  const a = archive?.baggage ?? bagSummary(s)
  const missing = new Set(archive ? archive.noShows : (s.noShows ?? s.offload?.ids))
  const list = (archive?.people || manifest(s))
    .slice()
    .sort((a, b) => Number(missing.has(b.id)) - Number(missing.has(a.id)) || a.id - b.id)
  const cleared = archive?.baggage ?? s.bagClearance
  const automatic = archive ? archive.autoReturn : s.offload?.automatic
  const title = cleared
    ? clearedText({ bagClearance: cleared }, l)
    : l('Checked baggage · ', '托运行李 · ') + a.loaded + '/' + a.total + l(' in hold', ' 件在货舱')
  const rows = list
    .map(
      (p) =>
        '<article data-owner="' +
        p.id +
        '"><header><b>' +
        p.seat +
        ' · ' +
        label(p, l) +
        '</b>' +
        (missing.has(p.id) ? '<strong>' + l('No-show', '未登机') + '</strong>' : '') +
        '</header>' +
        (p.checked.length
          ? marks(p, l)
          : '<span class="bagMark">' + l('No checked bags', '无托运行李') + '</span>') +
        '</article>',
    )
    .join('')
  const back = (a.returned || a.intercepted) && cleared
  const note = automatic
    ? l('Crew took over · Team trust −2', '地勤接手 · 团队信任 −2')
    : back
      ? l('All other bags stayed with their travelers.', '其他行李均随旅客出发。')
      : missing.size && cleared && !a.intercepted
        ? l('No checked bags to remove.', '未登机旅客没有托运行李。')
        : ''
  return (
    '<details class="bagRecord' +
    (cleared ? ' reconciled' : '') +
    '"><summary><span>' +
    title +
    '</span><em>' +
    l('Tags', '行李牌') +
    '</em></summary><div class="tagList">' +
    '<b>' +
    list.length +
    l(' travelers · ', ' 位旅客 · ') +
    a.total +
    l(' checked bags', ' 件托运行李') +
    '</b>' +
    rows +
    '</div></details>' +
    (note ? '<p class="bagNote">' + note + '</p>' : '')
  )
}
// One clock drives the exact tag, the live caption and the 3D handler.
function stage(s, l) {
  const t = s.elapsed - s.offload.started
  if (t < 0) return ''
  const phase = t % returnPeriod
  if (phase < beltDuration) return l('On belt', '传送带上')
  if (phase < beltDuration + drop) return l('In hand', '搬运中')
  return l('On cart', '已放上车')
}
export function updateRamp(s, l) {
  if (s.offload?.started == null || s.offload.cleared) return
  const current = document.querySelector('.bagLive')
  if (!current) return
  const label = current.querySelector('.bagPhase')
  const phase = stage(s, l)
  if (label.textContent !== phase) label.textContent = phase
  const progress = Math.max(
    0,
    (s.elapsed - s.offload.started) / (s.offload.indices.length * returnPeriod),
  )
  current.querySelector('em').style.width = Math.min(100, progress * 100) + '%'
}
export function rampBrief(s, l) {
  const missed = manifest(s).filter((p) => (s.noShows ?? s.offload.ids).includes(p.id))
  const qty = missed.map((p) => p.checked.filter((b) => b.status === 'hold').length)
  const count = missed.filter((p) => p.checked.length).length
  const stopped = bagSummary(s).intercepted
  const line =
    missed.length <= 3
      ? missed.map((p, i) => label(p, l).split(' ')[0] + ' ×' + qty[i]).join('　')
      : count +
        l(' with bags · ', ' 人有托运行李 · ') +
        (missed.length - count) +
        l(' without', ' 人未托运')
  return (
    '<div class="rampBrief"><b>' +
    missed.length +
    l(missed.length === 1 ? ' no-show' : ' no-shows', ' 人未登机') +
    '</b><span>' +
    line +
    (stopped ? ' · ' + stopped + l(' stopped', ' 件已拦截') : '') +
    '</span></div>'
  )
}
export function rampProgress(s, l, label, desc) {
  const n = s.offload.indices.length
  const completed = returnedCount(s)
  return (
    '<div role="status" class="liveBoard bagLive"><div><b>' +
    label +
    '</b><span class="bagPhase">' +
    stage(s, l) +
    '</span></div><small>' +
    desc +
    '</small><i><em style="width:' +
    (100 * completed) / n +
    '%"></em></i></div>'
  )
}

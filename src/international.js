import { arrivalPending } from './arrivalCall.js'
import { surgeHeld } from './surge.js'
import { reserveOpen, dutyLabel } from './reserve.js'
import { total, boarded, active, manifest, tick, need, missing } from './state.js'
import { groupSummary } from './groups.js'
import { waiting } from './service.js'

// Accelerate only quiet stretches. A scanner alert, a waiting customer or a
// material change of status immediately returns control to the player.
export function quietLane(s) {
  return !!(
    s.f.international &&
    active(s) &&
    !arrivalPending(s) &&
    !surgeHeld(s) &&
    (!s.dispatch?.blocked || s.dispatch.waitUntil != null) &&
    !groupSummary(s).blocked &&
    !reserveOpen(s) &&
    !need(s) &&
    !missing(s).length &&
    !waiting(s).length &&
    boarded(s) < total(s) &&
    s.deadline - s.elapsed > 45
  )
}
export function advanceBoarding(s) {
  if (!quietLane(s)) return false
  const stop = Math.min(s.deadline - 45, s.elapsed + 30)
  while (s.elapsed < stop && quietLane(s)) tick(s, Math.min(0.25, stop - s.elapsed))
  return true
}

export function jetSignature() {
  return `<svg class="profile" aria-hidden="true" viewBox="0 0 220 75">
  <ellipse fill="#081e3644" cx="108" cy="68" rx="95" ry="3"/>
  <path d="M154 36L187 4H198L192 38" fill="#00b5af"/>
  <path d="M161 33L195 11L194 18L181 30Z" fill="#ffa331"/>
  <path d="M159 33L194 19L192 38Z" fill="#092b51"/>
  <path fill="#fff7e9" d="M5 46Q6 41 21 37Q33 26 45 28H159L208 35Q198 44 166 46L142 50H36Q10 51 5 46Z"/>
  <path fill="#00b5af" d="M15 48Q95 48 153 43L190 32L172 43L142 51H36Z"/>
  <path d="M20 38L30 32H40L36 38Z" fill="#11324c"/>
  <path d="M43 33v12m116-13v12" stroke="#668293" stroke-width="1.6"/>
  <path d="M49 36H153" stroke="#11324c" stroke-width="3.4" stroke-dasharray="2.1 2.15"/>
  <path d="M156 41L209 31L213 34L194 40ZM88 44L152 60L171 55L169 61L150 65L102 53Z" fill="#b5d5dc"/>
  <path d="M76 46L104 45L111 53L95 60L76 59Q71 55 76 46" fill="#092b51"/>
  <path d="M78 46V59" stroke="#ffa331" stroke-width="3"/></svg>`
}

export function flightAudit(s, l) {
  const list = manifest(s)
  const checked = list.filter((p) => p.scannedAt != null).length
  const moved = list.filter((p) => p.state === 'aboard').length
  const returned = s.offload?.cleared ? s.offload.indices.length : 0
  const fault = s.groups?.fault
  const intervention =
    {
      mina: l('D · Mina brought a spare', 'D 队 · 米娜送来备用机'),
      tech: l('D · Technician', 'D 队 · 技术支援'),
      borrow: l('D · Shared reader', 'D 队 · 共用扫码器'),
      meet: l('C · Arrival escort', 'C 队 · 到达接应'),
      cards: l('C · Printed directions', 'C 队 · 纸质指引'),
    }[fault?.choice] || (fault ? l('No response', '未处理') : l('Manifest', '旅客名单'))
  return `<section class="jetAudit">
    <header><strong>B1 · ${s.f.number}</strong><span>${intervention}</span></header>
    <div>${[
      [l('Scanned', '已扫码'), checked],
      [l('Aboard', '已登机'), moved],
      [l('Missed', '未登机'), list.length - moved],
      [l('Bags back', '卸下行李'), returned],
    ]
      .map(([label, n]) => `<span><b>${n}</b>${label}</span>`)
      .join('')}</div>
    ${s.groups.rush?.reserve ? '<p class="reserveRemark">' + (dutyLabel(s, l) || l('No extra cover · Managers kept their lanes', '未调派额外人手，各队由主管继续负责')) + '</p>' : ''}
  </section>`
}

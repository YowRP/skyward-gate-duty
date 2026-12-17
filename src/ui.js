import { connectionReport, connectionLink, connectionPanel } from './connection.js'
import { readerReport, minaTask, busyMessage } from './readerPause.js'
import { familyReport, reaction, seatPlan } from './family.js'
import { earlyLink, earlyPanel, earlyReport } from './earlyRequest.js'
import { preboardLink, radio } from './briefing.js'
import { memory, premiere } from './milestone.js'
import { grantPanel } from './grant.js'
import { pocket, drillUI, practiceStep } from './fieldDevice.js'
import { firstDemo, tipForProgress } from './firstDay.js'
import { deckControls } from './staffSpaces.js'
import { networkReport, networkCameraUI } from './network.js'
import { yearBanner } from './accounts.js'
import { clubHud, studioHud } from './club.js'
import { callPanel, callReport } from './groupPA.js'
import { passengerReport } from './passengerCare.js'
import { incidentNext, incidentLink, reportDue, incidentPanel, incidentReport } from './incident.js'
import { photoUI } from './flightPhotos.js'
import { arrivalNext, arrivalLink, arrivalPanel, arrivalReport } from './arrivalCall.js'
import { guestPanel, byShop, shopPanel, orderReport } from './arcade.js'
import { arcade } from './internationalHall.js'
import { surgeNext, surgePanel, surgeReport, surgeLink } from './surge.js'
import { reservePanel, reserveOpen } from './reserve.js'
import { calls } from './pressure.js'
import { flightAudit, quietLane } from './international.js'
import { newsDue } from './state.js'
import { honours } from './honours.js'
import { groupSummary, groupUI, groupReport } from './groups.js'
import { total, manifest } from './state.js'
import { signed } from './career.js'
import { retailUI } from './retail.js'
import { albumUI, unopened } from './album.js'
import { workdayUI, offloadLabel } from './duty.js'
import { officeUI } from './office.js'
import { dispatchUI, held, prepared, holdReason } from './dispatch.js'
import { experience } from './profession.js'
import { searchUI, caseMessage, cancellationUI, caseSummary } from './casesUI.js'
import { canPlan, noPhone } from './cases.js'
import { rosterUI } from './rosterUI.js'
import { available, away, homeTime, responseWindow, supportTime } from './coordination.js'
import { lessons as fieldTips } from './lessons.js'
import { gateX, nearCafe, bayWidth } from './layout.js'
import lines from './lines.json'
import { journey } from './journey.js'
import { offers, partner, shiftNumber, canReturnToA1 } from './career.js'
import { loadCount, handlingTime, capacity, returnedCount } from './bags.js'
import { bagRecord, bagTicket, rampProgress, clearedText, rampBrief } from './baggageUI.js'
import { stageAt, unveiling } from './buildTime.js'
import { titles } from './career.js'
import { counters } from './counter.js'
import { waiting, bonus, order } from './service.js'
import {
  ports,
  weather,
  people,
  loc,
  nowTime,
  boarded,
  finalCall,
  active,
  missing,
  need,
  reasons,
  availability,
  costs,
  seats,
  gates,
} from './state.js'
const routes = {
  camera: 'M3 6h4l2-3h6l2 3h4v14H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  bag: 'M6 7h12a2 2 0 0 1 2 2v10H4V9a2 2 0 0 1 2-2M9 7V3h6v4m-7 3v6m8-6v6M7 19v2m10-2v2',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  return: 'M20 12H4m7-7-7 7 7 7',
  close: 'M5 5l14 14M19 5 5 19',
  plane:
    'm21 3-8.2 3.9L5 4 3 6l6.2 5-4.7 4-2.1-.4-1 1.3 3.3 2.4 2.4 3.3 1.3-1-.4-2.1 4-4.7 5 6.2 2-2-2.9-7.8L21 3Z',
  staff: 'M6 2h12v20H6zm4 17h4M9 6h6',
  pause: 'M7 5v14M17 5v14',
  play: 'M6 4l13 8-13 8z',
  map: 'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zm7-3v15m6-12v15',
  list: 'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
  sound: 'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-12q7 8 0 16',
  mute: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 5 2.2Q12 12 12 14m0 3v.1',
  gear: 'M4 7h7m4 0h5M4 17h3m4 0h9M11 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M7 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  desk: 'M2 4h20v13H2zm10 13v3H7m5 0h5',
  check: 'M4 12l5 5L20 6',
  gift: 'M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C4 9 4 2 7.5 3Q10 3 12 9Q14 3 16.5 3C20 2 20 9 12 9',
  money: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M15 8h-4a4 4 0 0 0 0 8h4',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2q-10 10 0 20 10-10 0-20',
  mic: 'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 10v2a7 7 0 0 0 14 0v-2m-7 9v3m-3 0h6',
  chat: 'M4 4h16v13H9l-5 4zM8 9h8m-8 4h5',
  pin: 'M12 22q-8-9-8-13a8 8 0 1 1 16 0q0 4-8 13M9.5 9a2.5 2.5 0 1 1 5 0 2.5 2.5 0 1 1-5 0',
  fast: 'M3 5l9 7-9 7zm10 0 9 7-9 7z',
  home: 'M2 11 12 3l10 8M5 9v12h14V9',
  save: 'M4 3h13l4 4v14H4zM8 3v6h8V3M8 21v-7h9v7',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',
}
export const icon = (k, w = 19) =>
  `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${k === 'pause' ? 3.8 : 1.85}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${routes[k]}"/></svg>`
export const button = (key, txt, style = '', attr = '') =>
  `<button class="${style}" data-go="${key}" ${attr}>${txt}</button>`
const ico = (key, k, txt, style = '') =>
  button(key, icon(k), 'icon ' + style, `title="${txt}" aria-label="${txt}"`)
const wings = `<svg viewBox="0 0 124 28" class="wings" fill="currentColor"><path d="M0 3h47l10 8H12zm17 12h35l6 6H28zm107-12H77l-10 8h45zm-17 12H72l-6 6h30zM62 0l5 10-5 18-5-18z"/></svg>`
export function ui(game) {
  const { s, opt, portrait } = game,
    f = s.f,
    c = s.c,
    z = +opt.zh,
    l = (en, zh) => (z ? zh : en)
  const name = (id) =>
      id < 0 ? l('Mina', '米娜') : s.ps[id]?.name ? l(s.ps[id].name, s.ps[id].zh) : people[id][z],
    pic = (id, cl = '') => `<img class="avatar ${cl}" alt="" src="${portrait(id)}">`
  const flight = f.number,
    gate = f.gate,
    dest = ports[f.port][z],
    cnt = boarded(s),
    size = total(s),
    grouped = groupSummary(s),
    issue = need(s),
    lost = missing(s)
  const n = s.neighbor
  const task = minaTask(s)
  const busy = task && !s.cover ? busyMessage(task, l) : ''
  const unavailable = !!busy && task !== 'neighbor'
  const feature = s.result?.unlocked === 'B1' ? 'pacifica' : 'aurora'
  const minaETA = () => '<strong data-mina>' + sec(homeTime(s) - n.elapsed) + 's</strong>'
  const dot = `<span class="dot"></span>`
  const shopHere = byShop(s)
  const coin = `<span class="amount">${icon('money', 17)}${c.credits}</span>`
  const level = `<span class="level">${l('LV', '等级')} ${c.level}<i><em style="width:${experience(c)}%"></em></i></span>`
  const guided = !game.title && !s.result && (s.guided ?? c.day === 1)
  const phase = {
    arrival: l('Pre-boarding', '登机准备中'),
    boarding: finalCall(s) ? l('FINAL CALL', '最后召集') : l('Boarding', '登机中'),
    cancel: l('Cancelled', '已取消'),
    closed: l('Gate closed', '登机口已关闭'),
    debrief: l('Shift complete', '值班结束'),
  }[s.stage]
  const day = l('Shift ', '班次 ') + String(c.day).padStart(2, '0')
  const sec = (t) => Math.max(0, Math.ceil(t - 1e-7))
  const clock = (t) =>
    String(Math.floor(sec(t) / 60)).padStart(2, '0') + ':' + String(sec(t) % 60).padStart(2, '0')
  const remaining = clock(s.deadline - s.elapsed)
  const laneHold = f.connection
    ? l('Early boarding', '提前登机')
    : l('Cabin bag hold', '手提行李待处理')
  const info = (a, b) => `<div class="info"><span>${a}</span><strong>${b}</strong></div>`
  const h2 = (txt) => `<h2>${txt}</h2>`,
    hint = (txt) => `<p class="sub">${txt}</p>`,
    small = (t) => `<small>${t}</small>`
  const row = (text, b) => `<div class="row"><div>${text}</div>${b}</div>`
  const hand =
    '<svg class="tapCue" viewBox="0 0 32 37" aria-hidden="true"><path d="M9 32 2 20Q1 16 5 16L10 20V5Q10 1 14 2Q16 2 16 5V14Q18 11 21 14Q25 13 26 17Q31 16 30 23L27 33Z" fill="#fffdf3" stroke="#08263d" stroke-width="2"/></svg>'
  const primary = (id, txt, k = 'arrow', disabled = false) =>
    button(
      id,
      txt +
        (guided && !disabled && ['open', 'closegate', 'seats', 'delay', 'fast'].includes(id)
          ? hand
          : k
            ? icon(k)
            : ''),
      'primary',
      disabled ? 'disabled' : '',
    )
  const line = (id, txt, k = 'arrow', inactive = false) =>
    button(id, txt + (k ? icon(k, 17) : ''), 'line', inactive ? 'disabled' : '')
  const office = officeUI(game, { l, hint, line, primary, button, coin, small, pic, hand })
  const dispatch = () => dispatchUI(s, { l, hint, line, primary, name })
  const albumLink = () =>
    line(
      'album',
      l('Flight album & challenges', '航班相册与挑战') + (unopened(c) ? ' · ' + unopened(c) : ''),
      'gift',
    )
  function replay() {
    const m = c.album?.find((a) => a.day === game.replayFlight)
    if (!m) return ''
    return (
      '<div class="pastFlight">' +
      wings +
      small(l('Duty ', '班次 ') + m.day + ' · ' + m.number + ' · ' + m.gate) +
      '<h2>' +
      ports[m.port][z] +
      '</h2><strong>' +
      m.count +
      ' / ' +
      m.total +
      '</strong>' +
      hint(
        m.report
          ? l('Onward trips arranged', '后续行程已安排')
          : l('Passengers aboard', '旅客已登机'),
      ) +
      '<div>' +
      m.people
        .map((p) =>
          p.id >= 10
            ? '<b class="groupSeat">' + p.seat + '</b>'
            : pic(p.id, ['late', 'miss', 'wait'].includes(p.reason) ? 'absent' : ''),
        )
        .join('') +
      '</div><b>' +
      m.grade +
      ' · +' +
      m.xp +
      ' XP · ★ ' +
      m.stars +
      '</b>' +
      (m.level > m.previous ? '<h2>' + l('Level ', '等级 ') + m.level + '</h2>' : '') +
      (m.unlocked ? '<h3>' + m.unlocked + l(' opened', ' 已开放') + '</h3>' : '') +
      '</div>' +
      incidentReport(m, l) +
      photoUI(c, m.day, l) +
      arrivalReport(m, l) +
      orderReport(m, l) +
      surgeReport(m, l) +
      bagRecord(s, l, m) +
      primary('album', l('Back to album', '返回相册'))
    )
  }
  const counter = counters(game, { l, name, pic, button, icon, primary, line, small, hint })
  const check = icon('check', 17)
  const settings = () =>
    ico('volume', opt.audio ? 'sound' : 'mute', l('Sound', '声音')) +
    button('language', icon('globe', 17) + l('中文', 'EN'), 'lang')
  const trust = () =>
    `<div class="bars">${c.trust.map((amount, i) => `<div>${l(['Passenger trust', 'Team trust'][i], ['旅客信任', '团队信任'][i])}<b>${amount}%</b><i><em style="width:${amount}%"></em></i></div>`).join('')}</div>`
  const ticket = () =>
    `<div class="ticket"><div class="gate">${gate}</div><div><small>${flight} · ${game.trial && s.stage === 'arrival' ? l('Practice', '体验班次') : phase}</small><b>${dest}</b></div>${active(s) ? `<strong id="cnt">${cnt}<span> / ${size}</span></strong>` : ''}</div>`
  const flightLine = () =>
    `<div class="flightline">${ticket()}<div class="time">${small(l('Local time', '机场时间'))}<b data-clock>${nowTime(s.clock)}</b></div></div>`
  const ask = () =>
    issue?.issue === 'seats'
      ? l('Help Mei and Lio', '帮小梅和利奥选座')
      : issue?.issue === 'medical'
        ? l('Call for medical help', '呼叫医疗协助')
        : l('Arrange assistance', '安排协助')
  const doNext = () => {
    const alert = incidentNext(s, l) || surgeNext(s, l)
    if (alert) return alert
    if (s.checkIn === 'waiting')
      return [
        'staff',
        l('Clock in', '上班打卡'),
        l('Check your flight in the staff room.', '请在员工室核对航班。'),
      ]
    if (active(s) && f.international && grouped.pending === 'fault')
      return s.groups.fault?.kind === 'transfer'
        ? [
            'groups',
            l('Group C · Gate change', 'C 队 · 转机口变更'),
            l('Eight travelers need a transfer plan.', '八位旅客需要转机指引。'),
          ]
        : [
            'groups',
            l('Reader D offline', 'D 队扫码器故障'),
            l('Four other groups can continue.', '其他四队可继续登机。'),
          ]
    if (active(s) && f.international && grouped.pending === 'seating')
      return [
        'groups',
        l('Seat the Yu family', '帮余家调座'),
        l('B · Two volunteers can move.', 'B 队 · 两名旅客愿意换座。'),
      ]
    if (active(s) && f.international && grouped.pending === 'catchup')
      return [
        'groups',
        l('Clear eight connections', '核验八名转机旅客'),
        l('C · Check passes or send Mina.', 'C 队 · 核验登机牌或派米娜接应。'),
      ]
    if (active(s) && held(s) && s.dispatch.jam) {
      const j = s.dispatch.jam
      if (j.choice)
        return [
          null,
          j.choice === 'mina'
            ? l('Mina at the reader', '米娜正在处理扫码器')
            : l('Reader restarting', '扫码器重启中'),
          l('Watch for a green light.', '等绿灯亮起。'),
        ]
      return [
        'desk',
        l('Reader stuck', '扫码器卡住了'),
        l('Open the desk to restart the line.', '打开柜台电脑，恢复扫码。'),
      ]
    }
    if (held(s) && !s.dispatch.waitUntil)
      return [
        'desk',
        f.international ? laneHold : holdReason(s.dispatch.kind, l),
        f.international
          ? l('Desk lane paused. The groups keep moving.', '柜台通道暂停，团队通道继续登机。')
          : l('Open Desk to restart boarding.', '打开柜台电脑，处理后继续登机。'),
      ]
    if (s.stage === 'arrival' && f.international)
      return [
        'desk',
        l('Open B1 computer', '打开 B1 柜台电脑'),
        size + l(' travelers · 5 managers', ' 位旅客 · 5 名主管'),
      ]
    if (s.stage === 'arrival')
      return [
        'desk',
        l('Desk', '柜台'),
        l('Your first stop is the gate computer.', '请先查看登机口电脑。'),
      ]
    if (s.stage === 'cancel')
      return [
        'rebook',
        l('Arrange onward travel', '安排后续行程'),
        l('Everyone needs a way home.', '为每位旅客安排行程。'),
      ]
    if (offloadLabel(s, l)) return offloadLabel(s, l)
    if (s.stage === 'closed')
      return [
        s.skipping ? null : 'fast',
        s.report
          ? l('Finish the transfer', '完成交接')
          : s.skipping
            ? l('Departing…', '正在离港…')
            : l('Skip to departure', '快进到起飞'),
        s.report
          ? l('Onward travel confirmed.', '后续行程已确认。')
          : s.bagClearance
            ? clearedText(s, l)
            : s.skipping
              ? l('Your flight is leaving the stand.', '航班正在离开停机位。')
              : l('The ground crew is preparing your flight.', '地勤人员正在做起飞准备。'),
      ]
    if (grouped.blocked && active(s))
      return [
        'groups',
        f.international
          ? grouped.pending === 'support'
            ? l('Approve assistance', '确认协助方式')
            : l('Assign managers', '安排团队主管')
          : l('Supervise both groups', '协调两个团队'),
        l('Review staffing and support requests.', '请安排负责人并核对协助需求。'),
      ]
    if (s.earlyNews && !s.earlyNews.first && lost.length && !s.cover)
      return [
        'person:0',
        l('Which call comes first?', '先播哪条消息？'),
        l('Fog delay · Theo is missing', '大雾延误 · 西奥未到'),
      ]
    if (s.earlyNews && s.pa && !s.updated)
      return [
        null,
        l('PA in use · Theo', '正在广播呼叫西奥'),
        l('Tell the lounge about the fog next.', '接下来通知候机旅客大雾延误。'),
      ]
    if (s.delay && !s.updated)
      return [
        'ops',
        s.missed ? l('Apologize & update', '致歉并更新消息') : l('Update passengers', '通知旅客'),
        l('Fog is slowing arrivals. Share the change.', '大雾导致进港延迟，请通知旅客。'),
      ]
    if (issue && !s.assistance && !s.reminded)
      return [
        'person:' + issue.id,
        ask(),
        l('Someone needs you at the desk.', '有位旅客需要你的帮助。'),
      ]
    if (lost.length && !s.cover && !s.pa && finalCall(s)) {
      const p = lost.find((p) => p.checked?.length) || lost[0]
      const bags = p.checked?.length ?? 0
      return [
        'person:' + p.id,
        l('Final call · ', '最后召集 · ') + name(p.id),
        l(
          'Checked bags: ' + bags + '. Confirm before cutoff.',
          '托运行李 ' + bags + ' 件。请在截止前确认。',
        ),
      ]
    }
    if (lost.length && !s.pa && unavailable)
      return ['person:' + lost[0].id, l('Check the missing traveler', '查看未到旅客'), busy]
    if (lost.length && !s.cover && !s.pa && s.paAt > s.elapsed && away(s))
      return [
        'person:' + lost[0].id,
        l('Review the clue', '查看线索'),
        l('Mina is at ', '米娜正在协助 ') + n.f.gate,
      ]
    if (lost.length && !s.cover && !s.pa && s.paAt > s.elapsed)
      return [
        'cover',
        l('Ask Mina to cover', '请米娜代班'),
        l('Search in person or wait to page again.', '去找旅客，或稍后再广播。'),
      ]
    if (lost.length && !s.cover && !s.pa)
      return [
        'person:' + lost[0].id,
        lost[0].called
          ? l('Page again or search', '再次广播或寻找')
          : l('Check the missing traveler', '查看未到旅客'),
        l('Review the photo, then page or look for them.', '查看照片，选择广播或寻找。'),
      ]
    if (issue && !s.assistance)
      return ['person:' + issue.id, ask(), l('You promised to come back.', '你答应过要回来处理。')]
    if (s.cover && lost.length && !s.pa && s.ramp)
      return [
        'ramp',
        l('Return to search', '返回候机区找人'),
        l('Mina has the gate.', '米娜正在代班。'),
      ]
    if (s.cover && lost.length && !s.pa)
      return [
        null,
        l('Find ', '寻找') + name(lost[0].id),
        l('Match the photo and tap the traveler.', '对照照片，点击旅客。'),
      ]
    const inbound = arrivalNext(s, l)
    if (inbound && cnt < size) return inbound
    if (waiting(s).length && active(s))
      return [
        'request:' + waiting(s)[0].id,
        l('Serve next traveler', '接待下一位旅客'),
        l('A traveler is waiting at the counter.', '有旅客正在柜台等候。'),
      ]
    if (cnt === size)
      return [
        'manifest',
        l('Check the manifest', '核对舱单'),
        l('Everyone is aboard.', '全员已登机。'),
      ]
    if (s.pa)
      return [
        null,
        name(s.pa.id) + l(' · Paged', ' · 已广播'),
        l('Waiting for a reply…', '正在等待回应…'),
      ]
    if (s.assistance)
      return [
        null,
        l('Help is on the way', '协助人员正在赶来'),
        l('Mina is supervising boarding.', '米娜正在照看登机。'),
      ]
    if (reserveOpen(s) && s.cover)
      return [
        'retake',
        l('Return to B1', '回 B1 接班'),
        l('Mina can help a queue once you return.', '接班后米娜可以支援排队旅客。'),
      ]
    if (reserveOpen(s))
      return [
        'groups:reserve',
        l('Direct Mina', '调派米娜'),
        l('One team can get extra help.', '可额外支援一个团队。'),
      ]
    if (active(s) && f.international)
      return [
        'groups',
        l('Monitor managers', '查看主管进度'),
        grouped.count + ' / ' + grouped.total + l(' in groups aboard', ' 名团队旅客已登机'),
      ]
    const walking = manifest(s).filter((p) => p.state === 'passing').length
    return [
      null,
      cnt + ' / ' + size + l(' aboard', ' 人已登机'),
      walking
        ? walking + l(' walking to the aircraft', ' 人正走向飞机')
        : l('Passengers are scanning their passes.', '旅客正在自助扫码。'),
    ]
  }
  function progress(label, desc) {
    const end = s.pa?.due ?? s.assistance
    return (
      '<div class="liveBoard" role="status"><div><b>' +
      label +
      '</b>' +
      (end ? '<time data-await="' + end + '">' + sec(end - s.elapsed) + 's</time>' : '') +
      '</div><small>' +
      desc +
      '</small>' +
      (active(s) ? '<i><em style="width:' + (cnt * 100) / size + '%"></em></i>' : '') +
      '</div>'
    )
  }
  const status = (p) => {
    if (p.state === 'aboard') return l('Aboard', '已登机')
    if (p.state === 'resolved') return reasons[p.reason][z]
    if (s.stage === 'cancel')
      return s.arrangements[p.id] ? reasons[s.arrangements[p.id]][z] : l('Needs travel', '待改签')
    if (s.noShows?.includes(p.id)) return l('No-show', '未登机')
    if (p.state === 'visiting') {
      if (s.elapsed < p.deskWalkAt) return l('Waiting', '候机中')
      return p.route.length ? l('Going to desk', '前往柜台') : l('At desk', '在柜台')
    }
    if (p.state === 'return') return l('Returning', '正在返回')
    if (p.state === 'passing') return l('To aircraft', '前往飞机')
    if (p.state === 'scan') return l('Scanning', '正在扫描')
    if (p.state === 'approach') return l('In line', '排队中')
    if (p.issue === 'missing' && active(s))
      return s.pa?.id === p.id
        ? l('Paged', '已广播')
        : noPhone(s, p)
          ? l('No phone on file', '未登记电话')
          : l('Not at gate', '未到登机口')
    if (p.issue && p.issue !== 'missing') return l('Needs help', '需要协助')
    return l('Waiting', '等候中')
  }
  const entry = (p, act = 'person', extra = '') =>
    button(
      act + ':' + p.id,
      `${pic(p.id)}<span><b>${name(p.id)}</b>${extra || small(p.seat + '  ·  ' + p.ref)}</span><span class="tag ${p.state === 'aboard' || s.arrangements[p.id] ? 'ok' : p.issue ? 'warn' : ''}">${status(p)}</span>`,
      'entry',
    )
  const tabs = () =>
    `<nav class="tabs">${[
      ['desk', l('Manifest', '旅客名单')],
      ['ops', l('Operations', '运行动态')],
      ['help', l('Guide', '指南')],
    ]
      .map(([id, label]) => button(id, label, game.panel === id ? 'current' : ''))
      .join('')}</nav>`
  function title() {
    return `<div class="title">
 <div class="titletools">${button('demo:gate', icon('play', 16) + l('Watch build', '观看施工'), 'lang watchBuild')}${settings()}${ico('settings', 'gear', l('Settings', '设置'))}</div>
 <div class="cover">
 <div class="brand">${wings}<h1>Skyward</h1><div class="subtitle"><i></i>${l('GATE DUTY', '登机口值勤')}<i></i></div></div>
 <div class="menu">${primary(game.saved ? 'resume' : 'begin', game.saved ? l('Continue shift', '继续值班') : l('Start first shift', '开始首次值班'), 'arrow')}
 ${button('help', icon('help', 18) + l('How to play', '玩法指南'), 'subtle') + (game.saved ? button('reset', l('New career', '新职业生涯'), 'subtle') : '')}</div></div>
 <div class="footnote">${icon('pin', 15)}${l('ALPINE REGIONAL', '阿尔卑斯支线机场')}<i></i>1.0 · ${l('COMPETITION EDITION', '竞赛版')}</div></div>`
  }
  const shutter = () =>
    button(
      'snap',
      icon('camera', 18) + (c.photos?.[c.day] ? l('Retake', '重拍') : l('Photo', '拍照')),
      'camButton',
    )
  function hud() {
    if (game.title) return title()
    if (game.panel === 'terms') return ''
    if (game.gala) return premiere(game, l, button, icon)
    if (game.takeoff)
      return (
        '<div class="climbOverlay"><div>' +
        icon('plane', 20) +
        '<span><b>' +
        flight +
        '　' +
        dest +
        '</b><small>' +
        s.result.totalAboard +
        ' / ' +
        total(s) +
        l(' aboard', ' 已登机') +
        '</small></span></div>' +
        shutter() +
        button('skipTakeoff', l('Report', '结算') + icon('fast', 16), 'lang') +
        '</div>'
      )
    const radio = !game.panel ? calls(s, l, button) : ''
    if (s.ramp && s.camera === 'lanes' && f.international && !game.panel) {
      const alert =
        grouped.pending === 'fault'
          ? s.groups.fault?.kind === 'transfer'
            ? l('C · Gate change', 'C 队 · 转机口变更')
            : l('D · Reader offline', 'D 队 · 扫码器故障')
          : ['seating', 'catchup'].includes(grouped.pending)
            ? doNext()[1]
            : held(s)
              ? laneHold
              : l('View groups', '查看团队')
      return (
        '<div class="lanesHead">' +
        button('groups', icon('return', 17) + l('Group desk', '团队柜台'), 'camButton') +
        '<span>B1　' +
        cnt +
        '/' +
        size +
        (active(s) ? '　<b id="left">' + remaining + '</b>' : '') +
        '</span></div>' +
        radio +
        '<div class="laneFoot">' +
        button(
          s.loungeView ? 'lanes' : 'lanes:lounge',
          icon('staff', 16) + (s.loungeView ? l('Queues', '队伍') : l('Lounge', '候机厅')),
          'camButton',
        ) +
        button(
          held(s) && !['fault', 'seating', 'catchup'].includes(grouped.pending) ? 'desk' : 'groups',
          alert + icon('arrow', 16),
          'camButton',
        ) +
        '</div>'
      )
    }
    const walkOut = game.canWalkOut
      ? button('walkOut', icon('return', 17) + l('Walk out', '走出柜台'), 'camButton walkOut')
      : ''
    if (game.arrival) {
      const airport = c.airport
      return (
        '<div class="firstLight"><div>' +
        wings +
        '<div><strong>' +
        l('DAY ', '第 ') +
        c.day +
        l('', ' 天') +
        '　 /　' +
        (airport?.code || 'ALP') +
        '</strong><h2>' +
        (s.f.inaugural
          ? partner(s.f.airline).name[z] + l(' · First flight', ' · 首航')
          : airport?.name || l('Alpine Regional', '雪岭机场')) +
        '</h2><b>' +
        gate +
        '　·　' +
        flight +
        '　' +
        dest +
        '</b></div></div>' +
        button('skipIntro', l('Skip', '跳过') + icon('fast', 16), 'lang') +
        '</div>'
      )
    }
    if (game.lookout === 'staffFit')
      return (
        '<div class="lookoutTop">' +
        button('eyeExit', icon('return', 17) + l('Back', '返回'), 'lang') +
        '<strong>' +
        l('Staff room · Refitted', '员工室 · 已升级') +
        '</strong></div>'
      )
    if (['awards', 'models'].includes(game.lookout)) {
      const models = game.lookout === 'models'
      const trophy = l('Service cups', '服务奖杯'),
        planes = l('Airline models', '航司模型')
      const copy = models
        ? l(
            'Finish a full airline agreement to earn its model.',
            '完成一整期航司合约可获得对应机型。',
          )
        : l(
            'Four stars, three in a row and an S grade win the cup. Board all 20 at Aurora for the team award.',
            '机场达到四星、连续三班全员妥善安排并获 S 评级，赢得雪峰奖杯。极光航班全员登机可获团队奖。',
          )
      return (
        '<div class="lookoutTop">' +
        button('eyeExit', icon('return', 17) + l('Back', '返回'), 'lang') +
        '<strong>' +
        l('Staff room', '员工室') +
        '</strong></div><div class="lookoutFoot"><div>' +
        button('lens:awards', trophy, models ? '' : 'selected') +
        button('lens:models', planes, models ? 'selected' : '') +
        '</div><small class="awardHint">' +
        copy +
        '</small></div>'
      )
    }
    if (game.lookout) {
      const fleet = game.lookout === 'fleet'
      const options =
        game.lookout === 'runway'
          ? []
          : fleet
            ? ['home', 'pine', 'aurora', 'pacifica'].filter((id) => id === 'home' || c.signed?.[id])
            : gates.slice(0, c.gates)
      return (
        '<div class="lookoutTop">' +
        button('eyeExit', icon('return', 17) + l('Back', '返回'), 'lang') +
        '<strong>' +
        (fleet
          ? (partner(game.model)?.type || 'Skyward') + ' · ' + l('Drag to turn', '拖动旋转')
          : game.lookout === 'runway'
            ? s.f.kind === 'cancel'
              ? l('Runway 26 · Snow clearing', '26 号跑道 · 清雪')
              : l('Runway 26 · Traffic', '26 号跑道 · 起降')
            : gates[game.bay] +
              ' · ' +
              (game.lookout === 'deck' ? l('Sky deck', '观景台') : l('Airport view', '机场全景'))) +
        '</strong></div><div class="lookoutFoot">' +
        (fleet
          ? ''
          : '<div>' +
            ['bird', 'entrance', 'apron', 'runway', ...(c.gates >= 6 ? ['deck'] : [])]
              .map((a, i) =>
                button(
                  'lens:' + a,
                  l(
                    ['Aerial', 'Entrance', 'Apron', 'Runway', 'Sky deck'][i],
                    ['鸟瞰', '入口', '机坪', '跑道', '观景台'][i],
                  ),
                  a === game.lookout ? 'selected' : '',
                ),
              )
              .join('') +
            '</div>') +
        (game.lookout === 'deck'
          ? deckControls(game, l, button)
          : '<div>' +
            options
              .map((a, i) =>
                button(
                  fleet ? 'model:' + a : 'bay:' + i,
                  fleet ? partner(a)?.name[z] || 'Skyward' : a,
                  (fleet ? game.model === a : game.bay === i) ? 'selected' : '',
                ),
              )
              .join('') +
            '</div>') +
        '</div>'
      )
    }
    if (game.previewBay != null) return office.preview()
    if (game.studioTour) return studioHud(c, l, button)
    if (game.clubTour) return clubHud(c, l, button)
    if (game.storeTour)
      return (
        '<div class="workHUD">' +
        button('shopEnd', l('Back to shops', '返回商铺'), 'lang') +
        '</div>'
      )
    if (s.checkIn === 'waiting' && s.exploring && !game.panel) {
      const walking = game.walkingToStaff
      return (
        '<div class="entryTools">' +
        settings() +
        ico('pause', 'pause', l('Pause', '暂停')) +
        '</div>' +
        '<div class="entryFlag">' +
        icon('staff', 16) +
        l('Day ', '第 ') +
        c.day +
        l(' · Off duty', ' 天 · 未打卡') +
        '</div>' +
        '<div class="entryWalk guide">' +
        (walking
          ? progress(
              l('To the staff room…', '正在前往员工室…'),
              l('Check the roster with Mina.', '和米娜一起核对排班。'),
            )
          : button(
              'staff',
              pic(-1) +
                '<span><small>' +
                l('Check your assignment before clocking in.', '先查看今天的排班，再打卡。') +
                '</small><b>' +
                (game.atRoster
                  ? l('Read roster', '查看排班')
                  : l('Walk to staff room', '前往员工室')) +
                '</b></span>' +
                hand,
              'cta coached',
            )) +
        (walking ? '' : button('quickStaff', l('Skip walk', '跳过步行'), 'quickStaff')) +
        '</div>'
      )
    }
    if (s.checkIn === 'waiting' && !game.panel && !s.exploring)
      return (
        '<div class="arrivalID">' +
        office.staff() +
        line('explore', l('Explore first', '先参观机场')) +
        '</div><div class="registerTop">' +
        settings() +
        ico('pause', 'pause', l('Pause', '暂停')) +
        '</div>'
      )
    if (game.tour)
      return (
        '<div class="workHUD">' +
        walkOut +
        (game.opening
          ? button('tourGate:old', icon('pin', 15) + gates[c.gates - 2], 'lang') +
            button('tourGate:new', icon('pin', 15) + gates[c.gates - 1], 'lang') +
            (!game.demo && (signed(c, partner(feature)) || offers(c).some((a) => a.id === feature))
              ? button(
                  'inaugural',
                  feature === 'pacifica'
                    ? signed(c, partner(feature))
                      ? l('Work Pacifica', '执勤太平洋航空')
                      : l('Pacifica offer', '太平洋航空邀约')
                    : signed(c, partner('aurora'))
                      ? l('Work Aurora', '执勤极光航空')
                      : l('Aurora offer', '极光邀约'),
                  'lang openingOffer',
                )
              : '')
          : '') +
        (game.demo
          ? button('endDemo', icon('return', 16) + l('Main menu', '主菜单'), 'lang')
          : button('debrief', icon('return', 16) + l('Flight report', '返回结算'), 'lang')) +
        '</div>'
      )
    if (game.construction != null) {
      const t = game.construction,
        done = t >= unveiling,
        key = game.opening ? 'wing' : c.works,
        name = game.opening ? s.result.unlocked : upgrades[key][0]
      const text = done
        ? {
            wing: name + l(' • Grand opening', ' 盛大开幕'),
            gate: l('A1 • Grand opening', 'A1 盛大开幕'),
            cafe: l('The bakery is open!', '面包工坊开业啦！'),
            hall: l('Welcome to the Sky Lounge', '欢迎来到云端休息室'),
          }[key]
        : name
      const names = {
        wing: [
          l('Deliver the sign', '运送标牌'),
          l('Assemble the sign', '组装标牌'),
          l('Fit ceiling supports', '安装吊杆'),
          l('Fit the canopy', '安装顶棚'),
          l('Light up ', '点亮 ') + name,
        ],
        gate: [
          l('Expand A1', '扩建 A1'),
          l('Assemble the gate sign', '制作登机口标牌'),
          l('Raise the columns', '安装立柱'),
          l('Raise the canopy', '吊装顶棚'),
          l('Hang the gate sign', '吊装登机口标牌'),
        ],
        cafe: [
          l('Set up the bakery', '面包工坊施工'),
          l('Make the bakery sign', '制作面包店招牌'),
          l('Install the supports', '安装立柱'),
          l('Unfold the awning', '展开遮阳篷'),
          l('Hang the bakery sign', '吊装面包店招牌'),
        ],
        hall: [
          l('Build the lounge', '休息室施工'),
          l('Build the lounge sign', '制作休息室招牌'),
          l('Fit the wall and seats', '安装背景墙与座椅'),
          l('Fit the ceiling', '安装吊顶'),
          l('Hang the lounge sign', '吊装休息室招牌'),
        ],
      }
      const n = stageAt(t)
      const controls = game.reducedStart
        ? primary('buildToggle', l('Play construction', '播放施工动画'), 'play')
        : ico(
            'buildToggle',
            game.buildPaused ? 'play' : 'pause',
            game.buildPaused ? l('Resume', '继续') : l('Pause', '暂停'),
          )
      const nextProject = { gate: 'cafe', cafe: 'hall', hall: 'wing', wing: 'gate' }[key]
      const demoActions =
        button('endDemo', l('Main menu', '主菜单'), 'line') +
        (game.opening
          ? primary('inspect', l('Walk A1 to A2', '步行参观 A1 至 A2'))
          : primary('demo:' + nextProject, l('Next preview', '下个预览')))
      const actions = game.opening
        ? button('debrief', l('Flight report', '返回结算'), 'line') +
          primary('inspect', l('Meet the crew at ', '去新登机口见同事 · ') + name)
        : button('inspect', l('Look around', '参观'), 'line') +
          primary(
            'debrief',
            offers(c).some((a) => !c.deferredOffers?.[a.id])
              ? l('Next shift', '选择下一班')
              : l('Flight report', '航班报告'),
          )
      const skip = button('finishBuild', l('Skip', '跳过') + icon('fast', 17), 'lang')
      return (
        '<div class="workHUD">' +
        (game.demo && !game.opening
          ? button('demo:wing', icon('plane', 15) + l('A2 tour', '参观 A2'), 'lang')
          : '') +
        (done
          ? button('watchAgain', icon('return', 18) + l('Replay', '重播'), 'lang')
          : controls + skip) +
        '</div>' +
        (done
          ? '<div class="milestone done"><small>' +
            (game.demo
              ? l('PREVIEW', '升级预览')
              : key === 'gate'
                ? l('7 NEW SEATS · 8s MORE PER REQUEST', '新增 7 个座位 · 每次柜台求助多 8 秒')
                : l('PROJECT COMPLETE', '工程竣工')) +
            '</small><h2>' +
            text +
            '</h2><div class="pair">' +
            (game.demo ? demoActions : actions) +
            '</div></div>'
          : '<div class="workStatus"><span>' +
            (game.buildPaused ? l('Paused', '已暂停') : '0' + (n + 1) + ' / 05') +
            '</span><b>' +
            names[key][n] +
            '</b><div class="workTrack"><i id="workBar" style="transform:scaleX(' +
            t / unveiling +
            ')"></i></div></div>')
      )
    }
    if (!game.panel && String(s.watchNeighbor).startsWith('network-'))
      return networkCameraUI(s, l, remaining) + counter.alert() + radio
    if (s.watchNeighbor && n && !game.panel) {
      const apron = s.watchNeighbor === 'apron' || n.stage === 'closed'
      const inbound = n.from && ['inbound', 'unloading', 'service'].includes(n.stage)
      const service = inbound ? n.from : n.f
      return (
        '<div class="liveView"><div class="otherTicket">' +
        button(
          'roster',
          '<b>' +
            n.f.gate +
            '</b><span>' +
            small((inbound ? l('IN · ', '到达 · ') : l('LIVE · ', '实时 · ')) + service.number) +
            '<strong>' +
            ports[service.port][z] +
            '</strong></span><em>' +
            ({
              inbound: l('Taxiing in', '滑入机位'),
              unloading: l('Arrivals', '旅客下机'),
              service: l('Servicing', '整备中'),
              departed: l('Departed', '已离港'),
            }[n.stage] || boarded(n) + '/' + total(n) + ' ' + l('aboard', '已登机')) +
            '<small>' +
            (['unloading', 'service'].includes(n.stage)
              ? (n.arrived || 0) + l(' arrived', ' 人已抵达')
              : n.ps.filter((p) => p.state === 'passing').length + l(' on apron', ' 人前往飞机')) +
            '</small></em>',
          'otherFlight',
        ) +
        (active(s)
          ? '<div class="myTimer"><b>' +
            gate +
            '</b> <strong id="left">' +
            remaining +
            '</strong></div>'
          : '') +
        ico('pause', 'pause', l('Pause', '暂停')) +
        '</div>' +
        counter.alert() +
        radio +
        '<div class="cameraDock">' +
        (n.stage === 'closed'
          ? ''
          : s.watchNeighbor === 'bags' && ['service', 'unloading'].includes(n.stage)
            ? button('watchNeighbor:gate', icon('desk', 18) + l('Terminal', '航站楼'), 'camButton')
            : button(
                'watchNeighbor:' + (apron ? 'gate' : 'apron'),
                icon(apron ? 'desk' : 'plane', 18) +
                  (apron ? l('Queue', '队伍') : l('Aircraft', '飞机')),
                'camButton',
              )) +
        (['unloading', 'service'].includes(n.stage)
          ? button(
              s.watchNeighbor === 'bags' ? 'watchNeighbor:apron' : 'watchNeighbor:bags',
              icon(s.watchNeighbor === 'bags' ? 'plane' : 'bag', 16) +
                (s.watchNeighbor === 'bags' ? l('Aircraft', '飞机') : l('Ground crew', '地勤作业')),
              'camButton',
            )
          : n.stage === 'boarding'
            ? button(
                s.watchNeighbor === 'bags' ? 'watchNeighbor:gate' : 'watchNeighbor:bags',
                s.watchNeighbor === 'bags'
                  ? l('Queue', '队伍')
                  : icon('bag', 16) + loadCount(n) + '/' + capacity(n),
                'camButton',
                'aria-label="' +
                  (s.watchNeighbor === 'bags' ? l('Queue', '队伍') : l('Bags', '行李')) +
                  '"',
              )
            : '') +
        button(
          'watchNeighbor:back',
          icon('return', 18) + l('Back to ', '返回 ') + gate,
          'camButton walkOut',
        ) +
        '</div></div>'
      )
    }
    const introducing =
      n &&
      !f.international &&
      s.stage === 'arrival' &&
      !s.c.learned?.roster &&
      (s.guided !== false || s.c.replay === 'roster')
    const [id, label, desc] = introducing
      ? [
          'roster',
          l('Check both flights', '查看两个航班'),
          l('You’re assigned to ', '你负责 ') + gate,
        ]
      : doNext()
    const arrive = s.stage === 'arrival' && s.mentor

    const instruction =
      active(s) && s.cover && lost.length
        ? `<button class="floater clue" data-go="person:${lost[0].id}">${pic(lost[0].id)}<span><b>${name(lost[0].id)}</b><small>${people[lost[0].id][6 + z]}</small></span></button>`
        : ''
    const crewCam =
      s.ramp && (s.camera === 'bags' || (!f.international && !s.camera && handlingTime(s) < 10))
    const coaching =
      !offloadLabel(s, l) && guided && !introducing && !s.skipping && !game.walkingToDesk
    const cue =
      id === 'surge' || id === 'arrivalCall'
        ? doNext()[2]
        : arrive
          ? c.day === 1 && !s.skippedTraining
            ? l('Mina will lead you to the desk.', '跟着米娜前往柜台。')
            : size + l(' travelers · Start here', ' 位旅客 · 从这里开始')
          : s.stage === 'closed'
            ? s.bagClearance
              ? clearedText(s, l)
              : l('Gate closed', '登机口已关闭')
            : cnt === size
              ? l('All aboard · Check seats', '全员已登机 · 核对座位')
              : s.cover && lost.length
                ? l('Match the photo', '按照片找人')
                : s.pa
                  ? l('Listen for a reply', '等待回应')
                  : s.stage === 'cancel'
                    ? l('Everyone needs a journey', '为每人安排行程')
                    : id?.startsWith('request')
                      ? l('Quick · Desk call', '限时 · 柜台呼叫')
                      : issue
                        ? l('Passenger needs help', '旅客需要协助')
                        : lost.length
                          ? l('Call or search', '广播或寻找')
                          : l('Self-boarding', '自助登机')
    const scanLesson =
      c.day === 1 &&
      active(s) &&
      (guided || c.replay === 'firstScan') &&
      !c.learned?.firstScan &&
      !s.skippedTraining &&
      !s.earlyNews &&
      !s.ramp
    const scanned = scanLesson ? s.ps.filter((p) => p.scannedAt != null) : []
    const scanProgress = scanLesson
      ? '<div class="scanLesson' +
        (scanned.length ? ' scanGood' : '') +
        '" role="status"><b>' +
        icon(scanned.length ? 'check' : 'clock', 16) +
        l('Scanned ', '已扫码 ') +
        scanned.length +
        '/' +
        size +
        '</b><span>' +
        (scanned.length
          ? l('On the way to the plane', '旅客正走向飞机')
          : l('Watch the reader turn green.', '看看扫码器何时亮绿灯。')) +
        '</span>' +
        (!scanned.length ? button('skipTip:firstScan', l('Skip', '跳过'), 'skipRead') : '') +
        '</div>'
      : ''
    const marks = [s.openAt != null, !issue, !lost.length, cnt === size, s.stage === 'closed']
    const onboarding =
      coaching && id && c.day === 1
        ? '<div class="lessonSteps" aria-hidden="true">' +
          marks.map((done) => '<i class="' + (done ? 'done' : '') + '"></i>').join('') +
          '</div>'
        : ''
    const intro = arrive && !game.panel ? `<div class="intro">${trust()}${coin}</div>` : ''
    return `<div class="upper ${game.panel ? 'behind' : ''}">${button('desk', ticket(), 'ticketBtn')}
 ${active(s) ? `<div class="times ${finalCall(s) ? 'lastCall' : ''}">${icon('clock', 15)}<strong id="left">${remaining}</strong>${firstDemo(s) ? '<small class="demoTime">' + l('Demo · held', '示范中 · 已暂停') + '</small>' : ''}</div>` : ''}
 <div class="corner">${opt.xp ? button('career', (arrive ? '<span class="airportLabel">' + l('My airport', '我的机场') + '</span>' : '') + level, 'levelButton' + (offers(c).length ? ' hasMail' : ''), 'aria-label="' + l('My airport', '我的机场') + '"') : ''}${ico('pause', 'pause', l('Pause', '暂停'))}</div></div>
 ${
   game.panel
     ? ''
     : intro +
       (radio ||
         (n && !s.ramp && !s.skipping && s.stage !== 'closed' ? rosterUI(s, opt.zh, 'hud') : '')) +
       instruction +
       scanProgress +
       counter.alert() +
       (shopHere && ['arrival', 'boarding'].includes(s.stage)
         ? button(
             'arcade:' + shopHere.id,
             icon('chat') + l(...shopHere.keeper) + ' · ' + l(...shopHere.name),
             'serveCafe',
           )
         : '') +
       (s.stage === 'arrival' && nearCafe(s)
         ? button('cafe', icon('chat') + l('Pine & Co. · Serve', '松岭咖啡 · 接单'), 'serveCafe')
         : '') +
       (active(s)
         ? '<div class="rampTools">' +
           walkOut +
           (f.international && !s.ramp
             ? button('lanes:lounge', icon('map', 17) + l('Lounge', '候机厅'), 'camButton')
             : '') +
           (crewCam
             ? '<span class="beltCount">' +
               icon('bag', 17) +
               loadCount(s) +
               '/' +
               capacity(s) +
               '</span>'
             : '') +
           button(
             'ramp',
             icon('plane', 17) + (s.ramp ? l('Gate', '柜台') : l('Watch boarding', '观看登机')),
             'camButton',
           ) +
           (loadCount(s) === capacity(s)
             ? '<span class="beltCount loaded">' +
               icon('check', 16) +
               (capacity(s)
                 ? capacity(s) + l(' loaded', ' 件已装好')
                 : l('No checked bags', '无托运行李')) +
               '</span>'
             : button(
                 crewCam ? 'stairs' : 'bags',
                 icon(crewCam ? 'plane' : 'bag', 17) +
                   (crewCam
                     ? f.international
                       ? l('Bridge', '登机桥')
                       : l('Stairs', '舷梯')
                     : l('Bags', '行李') + ' ' + loadCount(s) + '/' + capacity(s)),
                 'camButton',
               )) +
           '</div>'
         : s.stage === 'closed' && !s.report
           ? '<div class="rampTools departureTools">' +
             (s.bagClearance ? shutter() : '') +
             (s.departureView === 'film' || (s.offload && !s.offload.cleared) ? '' : walkOut) +
             (s.offload?.started != null && !s.offload.cleared && s.offload.indices.length > 1
               ? button('rampSpeed', icon('fast', 15) + (s.rampSpeed ? '1×' : '8×'), 'camButton')
               : '') +
             (s.offload && s.offload.started == null
               ? rampBrief(s, l)
               : button(
                   'departureView',
                   icon(s.departureView === 'film' ? 'return' : 'play', 16) +
                     (s.departureView === 'film'
                       ? l('Back to terminal', '回到航站楼')
                       : s.offload && !s.offload.cleared
                         ? l('Watch bags', '观看卸行李')
                         : l('Departure camera', '观看离港')),
                   'camButton',
                 )) +
             '</div>'
           : walkOut
             ? '<div class="rampTools exitOnly">' + walkOut + '</div>'
             : '') +
       `<div class="dock">${ico('map', 'map', l('Map', '地图'))}${ico('help', 'staff', l('Staff device', '员工设备'))}${ico('tasks', 'list', l('Tasks', '任务'))}</div>
 <div class="guide">${coaching && arrive ? button(c.day === 1 && !s.skippedTraining ? 'skipTraining' : 'noGuide', c.day === 1 && !s.skippedTraining ? l('Skip training', '跳过培训') : l('Hide tips', '隐藏提示'), 'skipTips') : ''}${onboarding}
 ${scanLesson && !scanned.length ? '' : game.walkingToDesk ? progress(l('Walking to the desk…', '正在前往柜台…'), l('Follow the aisle behind the counter.', '沿通道绕到柜台后方。')) : id ? button(id, (coaching ? pic(-1) : '') + `<span>${small(coaching && id !== 'cover' ? cue : desc)}<b>${label}</b></span>${coaching ? hand : icon(id === 'fast' ? 'fast' : 'arrow', 22)}`, 'cta' + (coaching ? ' coached' : '')) : s.offload && !s.offload.cleared ? rampProgress(s, l, label, desc) : progress(label, desc)}
 </div>
 ${guided && c.day === 1 && !s.skippedTraining && (s.stage === 'arrival' || firstDemo(s)) ? '' : '<div class="dock right">' + button('desk', icon('desk', 21) + l('Desk', '柜台'), 'toDesk') + ico('ops', 'mic', l('Gate PA', '广播')) + '</div>'}
 ${!opt.taught && !guided && !n && s.stage === 'arrival' ? `<div class="learn">${l('Drag to look   ·   Tap the floor to walk   ·   Select a traveler', '拖动查看 · 点击地面行走 · 选择旅客')}</div>` : ''}`
 }
 `
  }
  const messages = {
    aisleAlert: ['Medical team · Clear both gates', '医疗组通行 · 疏导两个登机口'],
    aisleClear: ['Medical team through · Boarding resumed', '医疗组已通过 · 恢复登机'],
    lastWave: [
      'Last wave · Compare the lines before sending Mina.',
      '最后一波旅客 · 比较各队人数，再调派米娜。',
    ],
    familySeats: [
      'B · The Yu family is split across the aisle.',
      'B 队 · 余家两人隔着过道，想坐在一起。',
    ],
    lateParty: [
      'C · Eight connecting travelers just arrived at B1.',
      'C 队 · 八位转机旅客刚刚抵达 B1。',
    ],
    transferChange: [
      'B1 · Group C’s onward gate changed. Open the group desk.',
      'B1 · C 队后续航班登机口变更。请打开团队柜台。',
    ],
    readerFault: [
      'B1 · Reader D is offline. Open the group desk.',
      'B1 · D 队扫码器故障。请打开团队柜台。',
    ],
    firstFog: [
      'Fog · Departure +3 min. Theo hasn’t checked in at the gate.',
      '大雾 · 延误 3 分钟。西奥还没到登机口。',
    ],
    coffee: ['Tray served · +20 credits', '餐盘已交付 · +20 点'],
    served: ['Request complete', '要求已完成'],
    arrivalCall: ['Arrivals need help · Check the radio', '到达旅客需要协助 · 查看呼叫'],
    arrivalServed: ['Arrivals received directions', '到达旅客已得到指引'],
    arrivalHandoff: ['Arrivals team took over · Extra wait', '到达服务组接手 · 旅客久等'],
    surge: ['Cabin crew · Scan hold', '乘务组 · 暂缓扫码'],
    surgeClear: ['Cabin clear · Boarding resumed', '客舱已放行 · 继续登机'],
    bell: ['Waiting at the counter', '正在柜台等候'],
    kiosk: ['Used the self-service kiosk', '已通过自助机办理'],
    boarding: ['Boarding is open. Travelers can now self-scan.', '已开始登机，旅客可自助扫码。'],
    offload: [
      'No-show · Notify the ramp to return checked bags',
      '旅客未登机 · 通知机坪地勤卸下行李',
    ],
    offloading: ['Bag tags sent · Awaiting clearance', '行李牌已发送 · 等待放行'],
    autoOffload: [
      'Ground crew started removal · Team trust −2',
      '地勤已自行开始卸行李 · 团队信任 −2',
    ],
    clearBags: ['Ramp confirms the bag count', '地勤已核对行李件数'],
    rides: ['Transfers · Protect an onward ride', '中转组 · 请确认接送安排'],
    rideLate: ['Booking expired · Later ride arranged', '预订超时 · 已安排下一班'],
    rideHeld: ['Ride held · Mina is free', '已保留车位 · 米娜回来了'],
    rideRepaired: ['You confirmed the new ride and apologized.', '你已确认新的接送安排并致歉。'],
    rideMina: ['Mina is calling Transfers.', '米娜正在联系中转组。'],
    rideTaxi: ['Taxi voucher issued.', '已发出租车券。'],
    jam: ['Pass unread · Line paused', '未能读卡 · 队伍暂停'],
    restarted: ['Pass accepted · Line moving', '扫码成功 · 继续登机'],
    hold: f.international
      ? [
          s.f.connection ? 'Desk lane · Early boarding request' : 'Desk lane · Overhead bin full',
          s.f.connection ? '柜台通道 · 申请提前登机' : '柜台通道 · 行李架已满',
        ]
      : [
          holdReason(s.dispatch?.kind, (en) => en) + ' · Check Desk',
          holdReason(s.dispatch?.kind, (_, zh) => zh) + ' · 请查看柜台电脑',
        ],
    cancel: [
      'Heavy snow. Flight cancelled. Arrange onward travel for all ' + size + ' travelers.',
      '大雪导致航班取消。请为全部 ' + size + ' 位旅客安排后续行程。',
    ],
    delay: [
      'Fog delay. Departure moved back three minutes. Tell the passengers.',
      '因雾延误。起飞推迟三分钟，请通知旅客。',
    ],
    update: ['New departure time announced at the gate.', '已在登机口广播新的离港时间。'],
    complaint: [
      'Omar asked for a supervisor. He hasn’t heard about the delay.',
      '奥马尔要求见主管，他还未收到延误消息。',
    ],
    repair: ['Apology and update delivered. You followed up.', '已致歉并告知最新情况。'],
    rest: ['They can rest while waiting for news.', '旅客可以坐下休息，等候最新消息。'],
    promise: [
      'You promised to check the seats. Come back before boarding closes.',
      '你答应查看座位。请在登机结束前回来。',
    ],
    coming: ['Help requested. Stay available.', '已请求支援，请保持联络。'],
    assist: ['Assistance arranged. Ready to board.', '已安排协助，可以登机。'],
    medical: ['Medical team cleared boarding.', '医疗组确认可以登机。'],
    paged: ['Please come to the boarding gate.', '请尽快前往登机口。'],
    reply: [
      'A café worker saw them earlier. Check the clue.',
      '咖啡厅员工曾见过这位旅客，请查看线索。',
    ],
    silence: [
      'No response yet. Try the lounge or page again later.',
      '暂无回应。去候机区看看，或稍后再次广播。',
    ],
    call: ['They heard you and are heading back.', '已听到广播，正在返回。'],
    found: ['You found them. Watch for their scan.', '找到了！请留意扫码。'],
    cover: [
      'Mina is supervising. Tap the traveler you recognize.',
      '米娜正在照看队伍，点击你认出的旅客。',
    ],
    missing: ['Still away from the gate. Check the manifest.', '仍有旅客未到，请查看名单。'],
    ready: [size + ' aboard. Check the manifest.', size + ' 位旅客已登机，请核对舱单。'],
    closed: [
      'Boarding closed. The ground crew is finishing up.',
      '登机已结束，地勤正在做最后准备。',
    ],
    stay: ['Travel confirmed. Stay until the last transfer.', '行程已确认。等到最后一位旅客离开。'],
    handover: ['Mina accepted the handover.', '米娜已接手。'],
    extra: [
      'Lounge check complete. Extra service credit earned.',
      '候机区巡查完成，获得额外奖励。',
    ],
    redeem: ['Meal vouchers issued to the flight.', '已向本航班旅客发放餐券。'],
  }
  function message(n) {
    if (['window', 'seats', 'split'].includes(n.key))
      return reaction({ window: 'mei', seats: 'lio', split: 'apart' }[n.key], l)
    if (n.key === 'clearBags' && s.bagClearance) return clearedText(s, l)
    if (n.key === 'case') return caseMessage(s, n, opt.zh)
    if (n.key === 'served') {
      const j = s.jobs?.find((o) => o.id === n.id)
      return (
        name(n.id) +
        '  ·  ' +
        l('Helped', '已帮助') +
        '  +' +
        j?.earned +
        (s.streak > 1 && !s.result ? '    ×' + s.streak : '')
      )
    }
    const txt = messages[n.key]?.[z] || ''
    if (n.key === 'complaint' && ['passing', 'aboard'].includes(s.ps[4].state))
      return l(
        'Cabin message · Omar is asking when we leave. Please update the gate.',
        '客舱消息 · 奥马尔在问何时起飞。请广播延误信息。',
      )
    if (n.key === 'missing')
      return (
        l('Not at gate · ', '未到登机口 · ') +
        (n.people || missing(s).map((p) => p.id)).map(name).join(l(', ', '、'))
      )
    if (n.key === 'paged')
      return name(n.id) + l(', please come to gate ' + gate + '.', '，请前往 ' + gate + ' 登机口。')
    if (n.key === 'reply') {
      const a = s.ps[n.id].area
      return name(n.id) + l(' · Staff report, possibly near ', ' · 同事报告，可能在') + loc[a][z]
    }
    return (n.id !== undefined && n.id !== null ? name(n.id) + ' · ' : '') + txt
  }
  const introText = () =>
    s.f.kind === 'cancel'
      ? l(
          'Snow has closed the runway. Check the notice and help everyone.',
          '大雪导致跑道关闭。请查看通知，帮助所有旅客。',
        )
      : size + l(' travelers · Self-boarding', ' 位旅客 · 自助登机')
  const lessons = [
    ['desk', l('Desk', '柜台'), l('Open for self-scan', '开启自助登机'), 'plane'],
    [
      'chat',
      l('Help', '协助'),
      l('Tap a name. Check their request.', '点姓名，查看旅客的需求。'),
      'chat',
    ],
    [
      'mic',
      l('Page', '广播'),
      l('Pick the missing traveler. Tap the mic.', '选择未到旅客，点麦克风。'),
      'mic',
    ],
    [
      'plane',
      l('Board', '登机'),
      l('Check the final passenger list before you close.', '全员登机后，核对舱单再关门。'),
      'check',
    ],
    [
      'money',
      l('Build', '建设'),
      l(
        'After your shift, spend 100 credits to add seven seats at A1.',
        '值班结束后，花 100 点扩建 A1，增加七个座位。',
      ),
      'money',
    ],
    [
      'staff',
      l('Airlines', '航司'),
      l(
        'From Level 2, sign for free after a flight. The new route is optional.',
        '达到 2 级后，可在航班结束时免费签约，自选合作航班。',
      ),
      'plane',
    ],
  ]
  function minaTip(tip) {
    return (
      '<div class="demoDesk">' +
      pic(-1) +
      '<div>' +
      small(l('MINA', '米娜')) +
      '<b>' +
      tip +
      '</b></div></div>'
    )
  }
  function desk() {
    // One real manifest action before the first PA. Skipping tips leaves
    // the normal computer and all its controls directly available.
    if (
      s.stage === 'arrival' &&
      f.international &&
      s.groups.lesson &&
      grouped.blocked &&
      !c.pacificaLesson &&
      s.guided !== false
    ) {
      return (
        flightLine() +
        '<div class="firstRoster"><div>' +
        pic(-1) +
        '<strong>' +
        l('Mina · ' + size + ' travelers', '米娜 · ' + size + ' 位旅客') +
        '</strong></div>' +
        primary(
          'groups',
          grouped.pending === 'support'
            ? l('Approve assistance', '确认协助方式')
            : l('Assign managers', '安排主管'),
          'staff',
        ) +
        '</div>' +
        line('skipTeams', l('Skip guide · Full computer', '跳过指引 · 进入完整柜台'), 'return')
      )
    }
    if (
      s.stage === 'arrival' &&
      !s.groups &&
      (c.replay === 'flightList' || (c.day === 1 && guided && !c.learned?.flightList && !c.replay))
    ) {
      return (
        flightLine() +
        '<div class="firstRoster"><div>' +
        pic(-1) +
        '<strong>' +
        l('Mina · Flight check', '米娜 · 航班核对') +
        '</strong></div>' +
        primary(
          'flightList',
          icon('list', 19) + l('Passenger list', '旅客名单') + ' · ' + size,
          '',
        ) +
        '</div>'
      )
    }
    let action = ''
    if (s.stage === 'arrival')
      action =
        (f.airline ? small(partner(f.airline).name[z] + ' · ' + partner(f.airline).type) : '') +
        (guided && s.c.day === 1
          ? ''
          : hint(
              s.f.quiet
                ? l('Quiet shift · One desk request', '轻松值班 · 一个柜台请求')
                : introText(),
            )) +
        dispatch() +
        (prepared(s)
          ? primary(
              'open',
              s.f.kind === 'cancel'
                ? l('Review cancellation', '处理取消')
                : s.dispatch
                  ? l('Call boarding on PA', '广播开始登机')
                  : l('Open boarding', '开始登机'),
              'plane',
            )
          : '') +
        earlyLink(s, { l, line, name }) +
        preboardLink(s, l, line)
    else if (offloadLabel(s, l))
      action = doNext()[0]
        ? primary('offload', doNext()[1])
        : rampProgress(s, l, doNext()[1], doNext()[2]) +
          primary(
            s.departureView === 'film' ? 'back' : 'departureView',
            l('Watch bags', '观看卸行李'),
            'play',
          )
    else if (s.stage === 'closed')
      action = s.skipping
        ? progress(doNext()[1], doNext()[2])
        : hint(doNext()[2]) + primary('fast', doNext()[1], 'fast')
    else if (cnt === size) {
      const cases = loadCount(s)
      return (
        flightLine() +
        h2(l('Final manifest', '最终舱单')) +
        '<div class="clearance"><b>' +
        icon('check', 17) +
        size +
        l(' aboard', ' 人已登机') +
        '</b><span>' +
        icon('bag', 17) +
        cases +
        '/' +
        capacity(s) +
        ' ' +
        l('loaded', '已装载') +
        '</span></div>' +
        '<div class="manifestList">' +
        manifest(s)
          .slice()
          .sort((a, b) => parseInt(a.seat) - parseInt(b.seat) || a.seat.localeCompare(b.seat))
          .map(
            (p) =>
              '<div><b>' +
              p.seat +
              '</b>' +
              (p.id < 10 ? name(p.id) : z ? p.zh : p.name) +
              '<span class="bagQty">' +
              icon('bag', 12) +
              p.checked.length +
              '</span></div>',
          )
          .join('') +
        '</div>' +
        hint(
          (cases === capacity(s) ? '' : l('Loading continues. ', '行李仍在装载。')) +
            l('Scheduled departure · ', '计划离港 · ') +
            nowTime(s.f.start + 2 * s.departure),
        ) +
        (s.dispatch && !s.dispatch.checked
          ? primary('checkFlight', l('Verify names & seats', '核对名单和座位'), 'check')
          : primary('closegate', l('Sign off & close gate', '确认舱单并关闭登机口'), 'check')) +
        line('back', l('Keep preparing', '继续准备')) +
        bagRecord(s, l)
      )
    } else {
      const [id, label, desc] = doNext()
      action = held(s)
        ? dispatch()
        : id === 'surge' || id === 'arrivalCall'
          ? ''
          : id
            ? primary(id, label)
            : progress(label, desc)
    }
    return (
      flightLine() +
      tabs() +
      (s.groups
        ? (f.international && game.trial && s.stage === 'arrival'
            ? small(l('PRACTICE · Career save stays unchanged', '体验模式 · 不影响生涯存档'))
            : '') +
          line(
            'groups',
            f.international && s.stage === 'arrival'
              ? grouped.blocked
                ? l('Assign managers', '安排主管')
                : l('✓ Managers ready', '✓ 主管已就位')
              : l('Group desk · ', '团队柜台 · ') + grouped.count + '/' + grouped.total,
            'staff',
          )
        : '') +
      action +
      callPanel(s, l, button, line) +
      (s.stage === 'closed' ? bagRecord(s, l) : '') +
      row(
        h2(
          s.groups
            ? l('Your travelers · ', '你负责的旅客 · ') + s.ps.length
            : l('Passenger list', '旅客名单'),
        ),
        small(
          active(s) && s.warned && lost.length
            ? lost.length + l(' not at gate', ' 位未到')
            : s.ps.length + ' ' + l('expected', '位旅客'),
        ),
      ) +
      [...s.ps]
        .sort((a, b) => +!!b.issue - +!!a.issue)
        .map((p) => entry(p))
        .join('') +
      (s.stage !== 'closed' ? bagRecord(s, l) : '') +
      journeyUI.access()
    )
  }
  function ops() {
    let btns = ''
    if (active(s) && s.delay && !s.updated)
      btns = primary(
        'delay',
        s.earlyNews && s.pa
          ? l('PA in use…', '话筒使用中…')
          : s.missed
            ? l('Apologize & update', '致歉并通知')
            : l('Announce delay', '广播延误'),
        'mic',
        !!s.earlyNews && !!s.pa,
      )
    if (s.delay && c.bought.length && !s.rest && active(s))
      btns +=
        hint(
          l(
            'A tired traveler asks for a place to rest during the delay.',
            '一位疲惫的旅客希望在延误期间找个地方休息。',
          ),
        ) +
        line(
          'rest',
          c.bought.includes('gate')
            ? l('Offer a seat at expanded A1', '安排到扩建后的 A1 就座')
            : c.bought.includes('hall')
              ? l('Offer the quiet lounge', '引导前往安静休息室')
              : l('Arrange a break at the bakery', '安排到烘焙区休息'),
        )
    if (s.delay && s.c.level >= 2 && !s.gift && active(s))
      btns += line('voucher', l('Offer meal vouchers', '发放餐券'))
    if (lost.length && active(s))
      btns +=
        h2(l('Gate microphone', '登机口广播')) +
        hint(
          l('Choose a traveler. A reply is a clue, not a scan.', '选择旅客。回应不代表已登机。'),
        ) +
        lost.map((p) => entry(p)).join('')
    if (s.earlyNews && !s.updated && active(s)) btns = radioNews(false) + btns
    if (!btns && s.stage === 'arrival') btns = line('desk', l('Check manifest', '查看名单'))
    return (
      flightLine() +
      tabs() +
      callPanel(s, l, button, line) +
      btns +
      earlyLink(s, { l, line, name }) +
      preboardLink(s, l, line) +
      radio(s, l, nowTime) +
      h2(l('Operations log', '运行记录')) +
      hint(
        (s.f.overnight ? l('Overnight shift · ', '深夜班 · ') : '') +
          weather[s.f.sky][z] +
          ' · ' +
          (c.airport?.code || 'ALP') +
          ' · ' +
          gate,
      ) +
      s.notice
        .slice()
        .reverse()
        .map((n) => row(small(nowTime(n.t)) + message(n), ''))
        .join('') +
      hint(l('Control · Gate ready for service', '运行中心 · 登机口准备就绪'))
    )
  }
  function radioNews(choice) {
    const left = Math.ceil(newsDue(s) - s.elapsed)
    const first = s.earlyNews.first
    return (
      '<div class="radioCard"><strong>' +
      l('Mina · Fog delay +3 min', '米娜 · 大雾延误 3 分钟') +
      '</strong>' +
      (s.missed
        ? l(
            'Omar asked for news. Explain the delay and apologize to rebuild trust.',
            '奥马尔来问了。说明延误并道歉，争取挽回信任。',
          )
        : first === 'page'
          ? l(
              'Theo was paged first. Now tell the lounge before people start asking.',
              '已先呼叫西奥。请赶在旅客追问前说明延误。',
            )
          : l(
              'Theo is near a café speaker. Call now for a faster reply, or tell the lounge first to earn more trust.',
              '西奥在咖啡厅的喇叭附近。现在广播，他会更快回应。先说明延误，则更容易赢得旅客信任。',
            )) +
      (left > 0
        ? '<div>' +
          l('News expected in ', '旅客希望在 ') +
          '<time data-await="' +
          newsDue(s) +
          '">' +
          left +
          's</time>' +
          l('', ' 内收到消息') +
          '</div>'
        : '') +
      (choice
        ? button('page:0', l('Page Theo first', '先呼叫西奥') + icon('mic', 16)) +
          button(
            'delay',
            s.missed
              ? l('Apologize & update', '致歉并更新消息')
              : l('Update the lounge first', '先通知候机旅客') + icon('mic', 16),
          )
        : '') +
      '</div>'
    )
  }
  function seatPicker() {
    return (
      h2(l('Seat the pair together', '安排相邻座位')) +
      '<div class="seatGoal">' +
      pic(9) +
      '<b>' +
      l('Mei wants the window', '小梅想靠窗') +
      '</b></div>' +
      `<div class="seatmap"><div class="seatLabels"><span>${l('A · Window', 'A · 靠窗')}</span><span>${l('B · Aisle', 'B · 过道')}</span></div>` +
      `${Array.from(
        { length: 6 },
        (_, k) =>
          `<div>${['A', 'B']
            .map((side) => {
              const id = k + 1 + side,
                p = s.ps.find((p) => p.seat === id)
              return button(
                'seat:' + id,
                p ? (p.id >= 8 ? name(p.id) : id) : id + ' +',
                p ? (p.id >= 8 ? 'assigned' : 'filled') : 'free',
                p || !seatPlan(s, id) ? 'disabled' : '',
              )
            })
            .join('')}</div>`,
      ).join('')}</div>` +
      hint(l('Pick a green seat. Lio can swap.', '选绿色座位。利奥愿意换座。')) +
      line('keep', l('Keep separate seats', '保留分开的座位'))
    )
  }
  function passenger(p) {
    const id = p.id,
      approached = game.near,
      canTalk = approached === id && Math.hypot(p.x - s.pose.x, p.z - s.pose.z) < 3.4
    let txt = '',
      actions = '',
      extra = ''
    if (p.issue === 'seats') {
      txt = l(
        'My brother promised me the window this time. Can we sit together?',
        '哥哥说这次让我靠窗。我们能坐一起吗？',
      )
      if (active(s))
        actions =
          primary('seats', l('Check the seat map', '查看座位图')) +
          (!s.reminded ? line('promise', l('I’ll check and come back', '我稍后帮你们查看')) : '')
    } else if (p.issue === 'missing' && active(s)) {
      const wait = sec(s.paAt - s.elapsed)
      if (canTalk) {
        txt = l('Oh! Is my flight boarding already?', '啊！我的航班已经开始登机了吗？')
        actions = primary(
          'found:' + id,
          s.cover
            ? l('Send to ', '请前往 ') + gate
            : busy || l('Ask Mina to cover & direct them', '请米娜代班并指引旅客'),
          'check',
          !!busy,
        )
      } else {
        txt =
          l('Mina’s note · ', '米娜的记录 · ') +
          [
            l('Wanted a warm pastry at the A1 café.', '想去 A1 咖啡厅买个热面包。'),
            l('Looking for a seat away from the boarding line.', '想找个离登机队伍远一点的座位。'),
            l('Asked where to watch the control tower.', '问哪里能看到塔台。'),
            l('Hoping to get a photo of the tail of the plane.', '想给飞机的尾翼拍张照。'),
            l('Went to the seats under the lounge sign.', '去休息区指示牌下找座位。'),
          ][p.area]
        actions =
          primary(
            'page:' + id,
            s.pa?.id === id
              ? l('Awaiting reply…', '等待回应…')
              : wait
                ? l('Page again in ' + wait + 's', wait + ' 秒后可再次广播')
                : l('Page ', '广播呼叫 ') + name(id),
            'mic',
            !!wait || !!s.pa,
          ) +
          line(
            'cover',
            s.cover
              ? l('Continue searching', '继续寻找')
              : away(s)
                ? l('Check when Mina returns', '查看米娜返回时间')
                : busy || l('Ask Mina to cover & search', '请米娜代班，我去找人'),
            'pin',
            unavailable,
          ) +
          searchUI(s, id, opt.zh)
        if (s.earlyNews && !s.earlyNews.first && !s.pa && !s.updated && !s.cover) {
          actions =
            radioNews(true) +
            line('cover', l('Ask for cover & search', '请米娜代班并去找人'), 'pin')
        } else if (s.earlyNews?.first === 'lounge' && !p.called) {
          actions =
            hint(
              l(
                'The lounge has the news. Theo will need 18 seconds to hear your page.',
                '已通知候机旅客。西奥需要 18 秒才会回应广播。',
              ),
            ) + actions
        }
        extra =
          hint(
            s.cover
              ? l('Mina is supervising the queue.', '米娜正在照看队伍。')
              : away(s)
                ? l('Mina returns in ', '米娜返回倒计时 ') + minaETA()
                : unavailable
                  ? l('Keep supervising until Mina returns.', '米娜回来之前，请留在登机口。')
                  : l(
                      'Mina can supervise self-boarding while you search.',
                      '你外出寻找旅客时，米娜可以照看自助登机。',
                    ),
          ) +
          s.notice
            .filter((n) => n.id === id)
            .slice(-2)
            .map((n) => hint(nowTime(n.t) + ' · ' + message(n)))
            .join('')
      }
    } else if (p.issue === 'assist' || p.issue === 'medical') {
      txt =
        p.issue === 'assist'
          ? l(
              'I booked assistance to the aircraft. Could someone come with me?',
              '我预约了登机协助。可以有人陪同吗？',
            )
          : l('I’m feeling unwell. Could you call someone?', '我感觉不舒服。可以帮我叫人吗？')
      if (active(s))
        actions = s.assistance
          ? hint(l('Help is coming.', '协助人员正在赶来。'))
          : primary(p.issue, ask(), 'chat')
    } else {
      txt =
        p.state === 'aboard'
          ? l('Boarding confirmed.', '登机已确认。')
          : p.reason === 'call'
            ? l('Thank you for calling. I’m on my way!', '谢谢你的广播，我这就来！')
            : s.c.history[id] === 'found'
              ? l('I remember you! You found me last time.', '我记得你！上次是你找到我的。')
              : canTalk && lost.length && active(s)
                ? l(
                    'I’m here for the same flight. Try checking the photo again.',
                    '我是同一班飞机的旅客，再对照一下照片吧。',
                  )
                : [
                    ['Just enough time for one more coffee.', '还有时间再喝杯咖啡。'],
                    ['My bag is already checked in.', '我已经办好行李托运。'],
                    ['I always watch the planes from here.', '我总在这里看飞机。'],
                    ['My family is waiting at the other end.', '家人在那边等我。'],
                    ['Is the flight still on time?', '航班还准时吗？'],
                    ['I’m nearly done with my book.', '我快读完这本书了。'],
                    ['That flamingo is a neck pillow. Really.', '那只火烈鸟是颈枕，真的。'],
                    ['Could you let me know when we board?', '登机的时候可以告诉我吗？'],
                    ['I promised my sister the window.', '我答应让妹妹坐窗边。'],
                    ['I get the window seat this time.', '这次轮到我坐窗边了。'],
                  ][id][z]
    }
    const speech = canTalk || (p.issue && p.issue !== 'missing')
    const variant = people[id][2]
    game.clip =
      p.issue === 'missing'
        ? 'found' + variant
        : p.issue ||
          (p.reason === 'call'
            ? 'called' + variant
            : s.c.history[id] === 'found'
              ? 'remember' + variant
              : canTalk && lost.length && active(s)
                ? 'wrong' + variant
                : 'chat' + id)
    if (speech && z && p.state !== 'aboard' && lines[game.clip]) txt = lines[game.clip][z]
    game.speech = speech && p.state !== 'aboard' ? txt : null
    return `<div class="persona ${p.issue === 'missing' ? 'searchSubject' : ''}">${pic(id, 'large')}<div>${small(status(p))}<h2>${name(id)}</h2>${people[id][6 + z]}</div></div>
 <div class="quote">${speech ? '“' + txt + '”' : txt}</div>
 <div class="stats">${info(l('Flight', '航班'), flight)}${info(l('Seat', '座位'), p.seat)}${info(l('Booking', '预订号'), p.ref)}${info(l('Checked', '托运件数'), p.checked.length)}</div>${actions}${bagTicket(p, l)}${extra}${line('desk', l('Passenger list', '旅客名单'), 'return')}`
  }

  function rebook() {
    const id = game.person,
      pair = id >= 8,
      n = pair ? 2 : 1,
      remaining = s.ps.filter((p) => !s.arrangements[p.id]),
      r = availability(s)
    return (
      flightLine() +
      hint(messages.cancel[z]) +
      `<div class="stats">${info(l('Tonight', '今晚'), r.tonight)}${info(l('Hotel bus', '酒店巴士'), r.bus)}${info(l('Taxi', '出租车'), r.taxi)}${info(l('Planned', '已安排'), 10 - remaining.length + '/10')}</div>` +
      (remaining.length || game.edit
        ? `<div class="persona">${pic(id)}<h2>${pair ? l('Mei & Lio', '小梅和利奥') : name(id)}</h2></div>${cancellationUI(s, id, opt.zh)}` +
          Object.keys(r)
            .map((k) => line('book:' + k, reasons[k][z], 'arrow', !canPlan(s, id, k)))
            .join('') +
          (s.arrangements[id] ? line('book:clear', l('Clear draft', '清除草案'), 'return') : '') +
          hint(
            l(
              'Select a traveler below to revise. Save a taxi for Nia if she stays overnight.',
              '选择下方旅客修改安排。若妮娅留宿，请为她预留出租车。',
            ),
          )
        : h2(l('Incident report', '事件报告')) +
          hint(
            l(
              'Snow cancellation · Who will oversee the last transfer?',
              '大雪取消 · 由谁跟进最后的接送？',
            ),
          ) +
          primary('report:stay', l('Stay through pickup', '留守至接送完成')) +
          line(
            'report:handover',
            away(s)
              ? l('Mina returns in ', '米娜返回倒计时 ') + minaETA()
              : l('Hand over to Mina', '交接给米娜'),
            'return',
            away(s),
          )) +
      s.ps.map((p) => entry(p, 'select')).join('')
    )
  }
  const upgrades = {
    gate: [
      l('Expand A1', '扩建 A1'),
      l(
        'Seven more seats, a larger plane and a help kiosk that gives you 8s more per desk request.',
        '新增七个座位，迎接更大机型。服务台让每次柜台接待多出 8 秒。',
      ),
    ],
    cafe: [
      l('Café counter', '升级咖啡厅'),
      l(
        'Earn rent and serve up to three orders per shift.',
        '获得租金和分成，每班可完成三份订单。',
      ),
    ],
    hall: [
      l('Quiet lounge', '安静休息室'),
      l(
        'Give tired travelers a quiet place to wait during delays.',
        '延误期间，旅客可以在安静的休息室等候。',
      ),
    ],
  }
  const journeyUI = journey(game, {
    l,
    icon,
    line,
    button,
    primary,
    h2,
    small,
    coin,
    level,
    upgrades,
    hand,
    wings,
  })
  function upgrade() {
    return (
      row(h2(l('Improve your terminal', '改善航站楼')), coin) +
      hint(
        l(
          'Choose a project to build now, or save up for a later shift.',
          '选择一项工程立即开工，或保留点数。',
        ),
      ) +
      Object.keys(upgrades)
        .map((k) => {
          const bought = c.bought.includes(k),
            work = c.works === k
          return `<div class="project" data-site="${k}"><img alt="" class="projectPhoto" src="${document.getElementById('photo_' + k).src}">${row('<b>' + upgrades[k][0] + '</b>', bought ? check : icon('money', 16) + ' ' + costs[k])}${hint(upgrades[k][1])}${bought ? '' : work ? line('watchAgain', l('Replay opening', '重播开幕'), 'play') : !c.works ? primary('buy:' + k, k === 'gate' ? l('Expand', '扩建') : l('Improve', '升级'), 'arrow', c.credits < costs[k]) : ''}</div>`
        })
        .join('') +
      line('debrief', c.works ? l('Back to shift', '返回结算') : l('Later', '稍后'), 'return')
    )
  }
  function debrief() {
    if (reportDue(s)) return incidentPanel(s, l)
    const r = s.result
    const job = s.jobs?.find((j) => j.puzzle && j.status === 'served')
    const regular = line(
      'next',
      l('Regular shift · ', '普通班次 · ') + ports[shiftNumber(c) % 5][z],
      'plane',
    )
    const passengerRow = (p) => {
      // A desk request and the trip that followed belong to the same person.
      const request = s.jobs?.find((j) => j.puzzle && j.id === p.id)
      const service = !request
        ? ''
        : request.status === 'served'
          ? (request.puzzle === 'transfer'
              ? l('Transfer route', '转机路线')
              : l('Express bag', '加急行李')) +
            ' · +' +
            request.earned
          : request.status === 'kiosk'
            ? l('Used kiosk', '已使用自助机')
            : l('Request unfinished', '柜台求助未完成')
      const location = ['wait', 'miss', 'late'].includes(p.reason)
        ? p.area >= 0
          ? loc[p.area][z]
          : l('Gate', '登机口')
        : ''
      const details = [reasons[p.reason]?.[z] || '—', location, service]
        .filter(Boolean)
        .join('<br>')
      return row(
        pic(p.id) + name(p.id),
        '<span class="out" data-outcome="' + p.id + '">' + details + '</span>',
      )
    }
    const headline = s.report
      ? s.report === 'stay'
        ? l('You stayed through pickup.', '你留守至接送完成。')
        : l('Mina took the last transfer.', '米娜接手了最后的接送。')
      : (r.totalAboard ?? r.count) < (r.totalPassengers ?? size)
        ? l('See who missed the flight below.', '查看下方未登机旅客。')
        : job
          ? name(job.id) +
            (job.puzzle === 'transfer'
              ? l(' got a faster route.', '拿到了快速转机路线。')
              : l(' got the express tag.', '拿到了加急牌。'))
          : l('Everyone made the flight.', '全员赶上航班。')
    return `<div class="receipt">${journeyUI.reward()}${small(day + '   /   ' + flight + '   /   ' + dest)}<h2>${r.totalAboard ?? r.count} / ${r.totalPassengers ?? size} ${s.report ? l('rebooked', '已改签') : l('aboard', '已登机')}</h2>
 <div class="stats">${level}<b class="${game.paying ? 'earn' : 'payAmount'}">${c.works ? l('Build −', '建设 −') + costs[c.works] : '+' + r.gain} ${icon('money', 17)}</b>${coin}</div>
 ${r.starter && !c.works ? '<div class="payDetail">' + l('Flight income', '航班收入') + ' +' + (r.gain - r.starter) + ' · ' + l('First upgrade grant', '首次扩建补贴') + ' +' + r.starter + '</div>' : ''}
 <nav class="receiptNav">
 ${button('reportJump:people', icon('staff', 16) + l('Travelers', '旅客'))}
 ${button('reportJump:money', icon('money', 16) + l('Earnings', '收支'))}
 ${button('reportJump:next', l('Next steps', '下一步') + icon('arrow', 16))}
 </nav>
 ${office.summary()}
 ${familyReport(s, l)}
 ${readerReport(s, l)}
 ${connectionReport(s, l)}
 ${hint(headline)}
 ${r.perfectDeparture ? '<div class="wingsBravo">' + pic(-1) + '<div><b>' + l('Perfect departure', '完美启航') + '</b><small>' + l('Mina · “All ' + r.totalAboard + ' aboard, every request handled. You did it!”', '米娜 · “' + r.totalAboard + ' 人全部登机，柜台求助也都处理好了。干得漂亮！”') + '</small></div></div>' : r.grade === 'S' && !s.report ? small(l('Mina · “Everyone’s on board. Nice work!”', '米娜 · “全员登机，辛苦了！”')) : ''}
 ${yearBanner(s, l)}
 ${earlyReport(s, l)}
 ${passengerReport(s, l)}
 ${photoUI(c, c.day, l)}
 ${s.bagClearance ? bagRecord(s, l) : ''}
 ${incidentReport(s, l)}
 ${arrivalReport(s, l)}
 ${orderReport(s, l)}
 ${surgeReport(s, l)}
 ${s.f.international ? flightAudit(s, l) : ''}
 ${game.trial ? small(l('PRACTICE · Rewards stay in this session', '体验模式 · 奖励仅在本次体验中生效')) : ''}
 ${
   s.earlyNews
     ? '<div class="radioCard"><strong>' +
       l('Fog delay · +3 min', '大雾延误 · 3 分钟') +
       '</strong>' +
       (s.earlyNews.first === 'lounge'
         ? l('You told the lounge first. ', '你先通知了候机旅客。')
         : s.earlyNews.first === 'page'
           ? l('You paged Theo first. ', '你先呼叫了西奥。')
           : '') +
       (s.ps[0].reason === 'call'
         ? s.earlyNews.first === 'lounge'
           ? l('Theo replied in 18s. ', '西奥 18 秒后回应了。')
           : l('Theo replied in 7s. ', '西奥 7 秒后回应了。')
         : '') +
       (s.updated
         ? s.missed
           ? l(
               'Omar asked for news. Your apology helped recover trust.',
               '奥马尔追问了。你的致歉挽回了部分信任。',
             )
           : l(
               'You shared the new time before anyone had to ask.',
               '你在旅客追问前说明了新的离港时间。',
             )
         : l('The lounge never heard the new departure time.', '旅客一直没收到新的离港时间。')) +
       '</div>'
     : ''
 }
 ${c.level === 1 && !c.trainingPending ? '<div class="contractLock">' + l('Contracts at Lv. 2 · ', '合约 2 级解锁 · 还差 ') + (c.xp >= 100 ? l('Finish all journeys and restore trust', '妥善安排所有旅客并恢复信任') : 100 - c.xp + l(' XP to go', ' XP')) + '</div>' : ''}
 <div class="careerActions"></div>
 ${r.unlocked ? button('opening', '<span>' + small(l('NEW GATE · EARNED FREE', '新登机口 · 免费解锁')) + '<b>' + l('Watch ', '观看 ') + r.unlocked + l(' take shape', ' 建设与开幕') + '</b></span>' + icon('play'), 'primary wingInvite') : ''}
 ${game.trial && f.international ? regular : journeyUI.coaching(regular)}
 ${
   f.international && signed(c, partner('pacifica'))
     ? primary(
         'operate:pacifica',
         (game.trial
           ? l('Next practice · ', '下一次体验 · ')
           : l('Next B1 flight · ', '下一班 B1 · ')) +
           (c.signed.pacifica.flights % 2 === 1
             ? l('Tight connections', '紧急转机')
             : l('Swim team', '游泳队')),
         'plane',
       )
     : ''
 }
 ${r.earned?.length ? line('observe:' + (r.earned.some((i) => i === 'teams' || i === 'summit' || i === 'globe') ? 'awards' : 'models'), l('Staff room · ', '员工室 · ') + r.earned.map((k) => honours[k][z]).join(' + '), 'gift') : ''}
 ${c.gates >= 6 ? line('gala:start', c.inauguration ? l('Replay B1 opening', '重温 B1 剪彩') : l('Open B1 · Name & ribbon ceremony', '国际航站区开幕 · 命名与剪彩'), 'globe') : ''}
 ${r.unlocked === 'A2' || r.earned?.includes('summit') ? line('editAirport', l('New airport logo · Try it', '新机场标识 · 试用'), 'globe') : ''}
 ${n ? '<div class="teamReport">' + n.f.gate + ' · ' + (n.lastDeparture?.number || n.f.number) + '  ' + (n.lastDeparture?.aboard ?? boarded(n)) + '/' + (n.lastDeparture?.bookings ?? total(n)) + ' ' + l('aboard', '已登机') + ' · ' + (n.income ? (n.departures || 1) + l(' departures · +', ' 班离港 · +') + n.income : l('Still with gate staff', '仍由该登机口负责')) + (n.verified && n.income ? '<small>' + l('Mina checked ' + n.verified + ' passes · Team trust +2', '米娜协助验票 ' + n.verified + ' 次 · 团队信任 +2') + '</small>' : '') + '</div>' : ''}
 ${game.trial ? line('home', l('End practice · Main menu', '结束体验 · 返回主菜单'), 'home') : ''}
 ${line('observe:bird', l('Aerial view & entrance', '鸟瞰机场与航站楼入口'), 'map')}
 ${line('observe:fleet', l('Aircraft collection', '飞机收藏室'), 'plane')}
 ${line('office', l('Airport reviews & earnings', '机场评价与收支'), 'map')}
 ${networkReport(s, l)}
 ${callReport(s, l)}
 ${s.groups ? groupReport(s, opt.zh) : ''}
 ${caseSummary(s, opt.zh)}

 ${journeyUI.rewardLink()}
 ${albumLink()}
 ${line('upgrade', c.works ? l('Completed · ', '已完工 · ') + upgrades[c.works][0] : l('All airport upgrades', '所有机场升级'))}
 <div class="reportLinks">${journeyUI.access()}${line('career', l('My airport', '我的机场'), 'map')}</div>

 ${game.trial ? '' : workdayUI(s, { l, line, small })}
 ${canReturnToA1(c) ? line('operate:quiet', l('Quiet shift · A1', '轻松值班 · A1'), 'home') : ''}
 ${
   r.ledger
     ? '<details class="payout"><summary>' +
       l('Airport income', '机场收入') +
       '　+' +
       r.gain +
       '</summary>' +
       row(l('Passenger service', '旅客服务'), '+' + r.ledger.service) +
       row(l('Departure', '航班离港'), '+' + r.ledger.departure) +
       office.fees() +
       rosterUI(s, opt.zh, 'report') +
       (r.ledger.cafe
         ? row(l('Bakery rent & sales share', '面包店租金与分成'), '+' + r.ledger.cafe)
         : '') +
       (r.starter ? row(l('First upgrade grant', '首次扩建补贴'), '+' + r.starter) : '') +
       '</details>'
     : ''
 }
 ${trust()}${small((s.missed ? l('Late delay update', '延误通知不及时') : s.updated ? l('Update given', '已通知') : l('Passenger care', '旅客服务')) + ' ' + (s.changes[0] >= 0 ? '+' : '') + s.changes[0] + '  ·  ' + l('Team', '团队') + ' ' + (s.changes[1] >= 0 ? '+' : '') + s.changes[1])}
 ${r.unlocked ? hint(l('Milestone · New gate ', '里程碑 · 新登机口 ') + r.unlocked + l(' earned free!', ' 已免费获得！')) : ''}
 ${game.trial ? '' : button('home', l('Save & return to title', '保存并返回主页'), 'textlink')}
 <div class="outcomesTitle">${h2(l('Passenger outcomes', '旅客结果'))}</div>
 ${s.ps.map(passengerRow).join('')}
 ${line('help', l('Staff guide', '员工指南'), 'help')}${h2(l('Shift log', '班次记录'))}${s.notice.map((n) => hint(nowTime(n.t) + ' · ' + message(n))).join('')}</div>`
  }

  function device() {
    const steps = lessons
    const field = fieldTips.find((item) => item[0] === game.fieldTip)
    return (
      pocket(game, { l, button, line, icon, name, clock, nowTime, doNext, size, cnt }) +
      '<div class="miniGuide">' +
      pic(-1) +
      '<div>' +
      small(l('MINA · GATE TEAM', '米娜 · 登机组')) +
      '<b>' +
      (game.title
        ? l('Get everyone aboard.', '送所有旅客登机。')
        : l('Pick a lesson', '选择一项指引')) +
      '</b></div></div>' +
      '<div class="tutorialPath">' +
      steps
        .map(([i, t], idx) =>
          button(
            'lesson:' + idx,
            icon(i, 25) + '<span>' + t + '</span>',
            game.lesson === idx ? 'shown' : '',
          ),
        )
        .join('') +
      '</div>' +
      (game.lesson != null ? '<div class="lessonTip">' + lessons[game.lesson][2] + '</div>' : '') +
      (game.title
        ? primary(
            'guided',
            game.saved ? l('Continue with Mina', '跟米娜继续') : l('Play with Mina', '跟米娜上岗'),
            'play',
          )
        : s.result
          ? game.lesson === 5
            ? journeyUI.access()
            : line('upgrade', l('Airport upgrades', '机场升级'))
          : guided
            ? line('back', l('Back to work', '返回值班'), 'return') +
              line('noGuide', l('Hide tips', '隐藏提示'), 'close')
            : primary('guided', l('Show tips', '显示指引'), 'play')) +
      (!game.title
        ? (s.result ? '' : line('tasks', l('Optional tasks', '可选任务'), 'list')) +
          journeyUI.rewardLink() +
          albumLink() +
          line('career', l('My airport', '我的机场'), 'map') +
          (s.result && game.lesson === 5 ? '' : journeyUI.access())
        : '') +
      (!game.title
        ? '<details class="practiceLinks" ' +
          (field ? 'open' : '') +
          '><summary>' +
          l('Replay a quick lesson', '重温操作指引') +
          '</summary>' +
          (field
            ? '<div class="lessonTip">' +
              field[3 + z] +
              (practiceStep(field[0], l)
                ? line('drill:' + field[0], l('Practice here', '在设备上练习'), 'play')
                : '') +
              button(
                'replayTip:' + field[0],
                l('Show me in game', '在游戏中提示我') + hand,
                'line',
              ) +
              '</div>'
            : '') +
          '<div>' +
          [...fieldTips]
            .sort((a, b) => {
              const first = [
                tipForProgress(s, game.panel),
                'staff',
                'clockIn',
                'desk',
                'flightList',
                'rampReady',
                'cabinReady',
                'open',
                'firstScan',
                'seat',
                'radioOrder',
                'page',
                'checkFlight',
                'manifest',
                'expand',
                'contract',
                'terms',
                'duration',
                'stamp',
              ]
              return (
                (first.includes(a[0]) ? first.indexOf(a[0]) : 99) -
                (first.includes(b[0]) ? first.indexOf(b[0]) : 99)
              )
            })
            .map((t) => button('fieldTip:' + t[0], t[1 + z], field === t ? 'shown' : ''))
            .join('') +
          '</div></details>'
        : '') +
      '<div class="moveTip">' +
      icon('pin', 16) +
      l('Tap floor to walk · Drag to look', '点击地面行走 · 拖动转向') +
      '</div>'
    )
  }
  function tasks() {
    const [id, t, d] = doNext()
    return (
      flightLine() +
      h2(l('Your assignment', '你的任务')) +
      (id ? hint(d) + primary(id, t) : progress(t, d)) +
      (active(s)
        ? s.ps
            .filter((p) => (p.issue && p.issue !== 'seats') || (p.id === 9 && p.issue === 'seats'))
            .map((p) => entry(p))
            .join('')
        : '') +
      ((s.cups || 0) < order(s).max && ['arrival', 'boarding'].includes(s.stage)
        ? line(
            'extra',
            l('Pine & Co. · Help serve orders (+20)', '松岭咖啡 · 协助出餐（+20）'),
            'pin',
          )
        : '') +
      line('help', l('Staff guide', '员工指南'), 'help') +
      line('map', l('Airport map', '机场地图'), 'map')
    )
  }
  function map() {
    const x = Math.max(
        2,
        Math.min(98, ((s.pose.x + bayWidth / 2 - gateX(s)) / (bayWidth * c.gates)) * 100),
      ),
      y = Math.min(96, 20 + ((s.pose.z + 7) / 17) * 80)
    const markers = gates
      .slice(0, c.gates)
      .map((g, i) => {
        const tag =
          g === gate
            ? button('walk:desk', g, 'mGate')
            : g === n?.f.gate
              ? button('walkNeighbor', g, 'mVisit')
              : s.stage === 'arrival'
                ? button('visitGate:' + i, g, 'mVisit')
                : '<span>' + g + '</span>'
        return '<div>' + tag + '</div>'
      })
      .join('')
    return (
      h2(l('Terminal map', '航站楼地图')) +
      (s.stage === 'arrival'
        ? line('observe:bird', l('See airport from above', '鸟瞰机场'), 'map')
        : '') +
      (c.learned?.walk || s.guided === false
        ? hint(l('The orange dot is you.', '橙色圆点是你的位置。'))
        : '') +
      `<div class="terminalPlan"><div class="mapplane">${icon('plane', 33)} ${l('Apron', '停机坪')}</div><div class="mapGates" style="--count:${c.gates}">${markers}</div>${button('walk:cafe', l('A1 Café', 'A1 咖啡厅'), 'mCafe')}${button('walk:lounge', l('Lounge', '候机区'), 'mLounge')}<i class="you" style="left:${x}%;top:${y}%"></i><span class="entrance">${l('Entrance', '入口')}</span></div>` +
      (c.gates >= 6
        ? hint(
            l('Behind the seats · Teal to B1 · Blue to A1', '座椅后方 · 青绿色往 B1 · 蓝色往 A1'),
          )
        : '') +
      (c.gates >= 6
        ? '<h3>' +
          l('B1 · Summit Hall', 'B1 · 雪峰大厅') +
          '</h3>' +
          arcade
            .map((a) => line('visitShop:' + a.id, l(...a.name) + ' · ' + l(...a.keeper), 'pin'))
            .join('')
        : '') +
      (c.tenant
        ? line(
            'walk:store',
            c.tenant === 'books'
              ? l('A1 · Page & Peak', 'A1 · 峰页书屋')
              : c.tenant === 'vinyl'
                ? l('A1 · Echo', 'A1 · 回声唱片店')
                : l('A1 · Northbell', 'A1 · 北铃礼坊'),
            'pin',
          )
        : '') +
      (c.gates >= 6 && s.stage === 'arrival'
        ? line('walk:staff', l('Staff room · Sky deck lift', '员工室 · 观景台电梯'), 'pin')
        : '') +
      line('walk:desk', l('Walk to gate ', '前往登机口 ') + gate, 'pin') +
      (n
        ? line('roster', l('Live flights', '实时航班') + ' · ' + gate + ' + ' + n.f.gate, 'plane')
        : '') +
      (c.gates > 1 ? line('walk:cafe', l('Walk to A1 café', '前往 A1 咖啡厅'), 'pin') : '')
    )
  }
  function prefs() {
    return (
      `<div class="prefs">${[
        ['language', l('Language', '语言'), l('English', '中文')],
        ['volume', l('Sound & voices', '声音与语音'), opt.audio],
        ['eco', l('Performance mode', '性能模式'), opt.eco],
        ['xp', l('Display level', '显示等级'), opt.xp],
        ['transactions', l('Credit alerts', '收支提醒'), opt.transactions],
      ]
        .map(([key, a, b]) =>
          line(
            key,
            a + '  ·  ' + (typeof b === 'string' ? b : b ? l('On', '开') : l('Off', '关')),
            'gear',
          ),
        )
        .join('')}</div>` +
      hint(
        l(
          'English and Mandarin voices are included. Dialogue is also shown on screen.',
          '内置英语和普通话语音。对话同时显示文字。',
        ),
      )
    )
  }
  function pause() {
    return (
      h2(l('Shift paused', '已暂停')) +
      hint(day + '  ·  ' + gate + '  ·  ' + flight) +
      trust() +
      prefs() +
      primary('back', l('Resume', '继续'), 'play') +
      line(
        'home',
        game.trial
          ? l('Leave practice · Career unchanged', '退出体验 · 不影响职业存档')
          : l('Save & return to title', '保存并返回主页'),
        game.trial ? 'home' : 'save',
      )
    )
  }
  function roster() {
    if (!n) return ''
    let message = ''
    if (available(s)) {
      message =
        '<div class="supportChoice"><b>' +
        n.f.gate +
        l(' needs help checking passes', ' 需要人手协助验票') +
        '<em data-await="' +
        responseWindow +
        '">' +
        sec(responseWindow - n.elapsed) +
        's</em></b><p>' +
        l(
          'Faster boarding for them. No cover here for ' + supportTime + 's.',
          '加快对方登机速度，但本岗 ' + supportTime + ' 秒内无人代班。',
        ) +
        '</p><div>' +
        button('coordinate:send', l('Send Mina', '派米娜过去')) +
        button('coordinate:keep', l('Keep her here', '留在本岗')) +
        '</div></div>'
    } else if (away(s))
      message =
        '<div class="supportMessage">' +
        l('Mina is helping ', '米娜正协助 ') +
        n.f.gate +
        l(' · Back in ', ' · 返回倒计时 ') +
        minaETA() +
        '</div>'
    else if (n.choice || s.cover)
      message =
        '<div class="supportMessage">' +
        (s.cover
          ? l('Mina is covering your gate.', '米娜正在为你代班。')
          : n.choice === 'send'
            ? l(
                'Mina checked ' + (n.verified || 0) + ' passes and is back.',
                '米娜协助验票 ' + (n.verified || 0) + ' 次，已返回。',
              )
            : l('Mina stayed at your gate.', '米娜留在你的登机口。')) +
        '</div>'
    return rosterUI(s, opt.zh, 'page').replace('<!--coordination-->', message)
  }
  function visitor() {
    const p = n.ps[game.visitor]
    return (
      small(n.f.gate + ' · ' + n.f.number + ' · ' + p.seat) +
      h2(z ? p.zh : p.name) +
      hint(
        z
          ? '“我搭乘的是飞往' + ports[n.f.port][z] + '的航班，在 ' + n.f.gate + ' 登机。”'
          : '“I’m flying to ' + ports[n.f.port][z] + '. I board at ' + n.f.gate + '.”',
      ) +
      line('roster', l('Check both flights', '查看两个航班'), 'list') +
      line('back', l('Have a good flight', '祝您旅途愉快'), 'return')
    )
  }
  function panel() {
    const id = game.panel
    if (!id) return ''
    let page = {
      office: office.office,
      terms: office.terms,
      intake: () => office.identity(),
      editAirport: () => office.identity(true),
      staff: office.staff,
      grant: () => grantPanel(game, { l, h2, hint, line, primary }),
      roster,
      visitor,
      incident: () => incidentPanel(s, l),
      ride: () => connectionPanel(s, { l, h2, hint, line, name, pic }),
      desk: () =>
        incidentLink(s, l) + surgeLink(s, l) + arrivalLink(s, l) + connectionLink(s, l) + desk(),
      early: () => earlyPanel(s, { l, line, name, pic, hint, primary }),
      ops: () =>
        incidentLink(s, l) + surgeLink(s, l) + arrivalLink(s, l) + connectionLink(s, l) + ops(),
      arrivalCall: () => arrivalPanel(s, l),
      surge: () => surgePanel(s, l),
      seats: seatPicker,
      person: () => passenger(s.ps[game.person]),
      drill: () => drillUI(game, { button, line, l, hand }),
      help: device,
      mentor: device,
      settings: () => h2(l('Settings', '设置')) + prefs(),
      pause,
      map,
      tasks,
      rebook,
      upgrade,
      groups: () =>
        surgeLink(s, l) +
        arrivalLink(s, l) +
        (f.international
          ? '<div class="jetAction">' +
            (s.stage === 'arrival'
              ? line('desk', l('Flight checks', '航班检查'), 'return')
              : cnt === size
                ? primary('manifest', l('Check manifest', '核对舱单'), 'check')
                : held(s)
                  ? primary('desk', laneHold, f.connection ? 'staff' : 'bag')
                  : waiting(s).length
                    ? line('request:' + waiting(s)[0].id, l('Desk request', '柜台求助'), 'chat')
                    : line('back', l('Gate view', '返回登机口'), 'return')) +
            (cnt < size ? line('lanes', l('Queues', '看队伍'), 'staff') : '') +
            (cnt < size && s.stage === 'arrival'
              ? line('lanes:lounge', l('Lounge', '候机厅'), 'map')
              : '') +
            (quietLane(s)
              ? line('advanceTeams', l('Fast-forward', '快进'), 'fast')
              : active(s) && cnt < size
                ? line('stairs', l('Watch bridge', '查看登机桥'), 'plane')
                : '') +
            '</div>'
          : '') +
        (s.groups?.rush && s.cover && active(s)
          ? line(
              'retake',
              l('Return to B1 to free Mina', '回 B1 接班，让米娜支援其他队伍'),
              'return',
            )
          : '') +
        (s.groups?.rush && !grouped.blocked && s.groups.viewTeam == null
          ? reservePanel(s, l)
          : '') +
        groupUI(s, opt.zh) +
        line(s.stage === 'arrival' ? 'desk' : 'back', l('Return to flight', '返回航班'), 'return'),
      album: () => memory(s, l, button) + albumUI(s, opt.zh),
      replay,
      guest: () => guestPanel(s, game.guest, { l, h2, hint, line }),
      arcade: () => shopPanel(s, shopHere, { l, h2, hint, primary, line }),
      shop: () =>
        retailUI(s, opt.zh) +
        (s.result && s.c.tenant ? primary('tourShop', l('Step inside', '进店看看')) : ''),
      rewards: () => albumLink() + journeyUI.rewards(),
      career: journeyUI.career,
      airlines: journeyUI.airlines,
      debrief,
      coverCheck: () =>
        unavailable
          ? h2(busy) +
            hint(l('Keep supervising until she returns.', '米娜回来之前，请留在登机口。')) +
            line('back', l('Stay at gate', '留在登机口'))
          : away(s)
            ? h2(l('Mina is at ', '米娜正在协助 ') + n.f.gate) +
              hint(l('Cover available in ', '可代班倒计时 ') + minaETA()) +
              line('back', l('Stay at the gate', '留在登机口'))
            : h2(l('Leaving the desk?', '要离开柜台吗？')) +
              hint(
                l(
                  'Mina is available. Ask her to supervise the queue so self-boarding can continue while you’re away.',
                  '米娜现在可以代班。请她照看队伍，你离开期间旅客可以继续自助登机。',
                ),
              ) +
              primary('cover', l('Ask Mina to cover', '请米娜代班'), 'check') +
              line('back', l('Stay at the gate', '留在登机口')),
      reset: () =>
        h2(l('Start over?', '重新开始？')) +
        hint(
          l(
            'This will replace your saved career on this device.',
            '此操作将替换本设备已保存的进度。',
          ),
        ) +
        primary('begin', l('Start new career', '开始新职业生涯')) +
        line('back', l('Keep my save', '保留存档')),
      request: counter.request,
      cafe: counter.cafe,
    }[id]
    return `<div class="veil ${['drill', 'grant', 'shop', 'album', 'replay', 'office', 'terms', 'intake', 'editAirport', 'pause', 'settings', 'reset', 'debrief', 'upgrade', 'career', 'rewards', 'airlines', 'help', 'mentor'].includes(id) ? 'center' : ''}" data-shade><section class="panel ${id}${game.atComputer && ['desk', 'ops'].includes(id) ? ' atConsole' + (s.dispatch?.induction && s.stage === 'arrival' && guided ? ' withMina' : '') : ''}${f.international ? ' international' : ''}${guided ? ' guided' : ''}"><div class="panelbar">${wings} ${{ help: l('STAFF DEVICE', '员工设备'), mentor: l('STAFF DEVICE', '员工设备'), staff: l('STAFF ROOM', '员工室'), groups: l('GROUP DESK', '团队柜台'), roster: l('GATE OPERATIONS', '登机口运行'), rewards: l('REWARDS CENTER', '奖励中心'), career: l('MY AIRPORT', '我的机场'), airlines: l('AIRLINES', '航空公司'), cafe: l('PINE & CO.', '松岭咖啡'), request: l('PASSENGER SERVICE', '旅客服务'), desk: l('GATE COMPUTER', '登机口电脑'), ops: l('LIVE OPERATIONS', '实时运行'), pause: l('BREAK', '休息'), rebook: l('REBOOKING', '改签'), debrief: l('FLIGHT REPORT', '航班报告'), person: l('BOARDING PASS', '登机牌'), upgrade: l('AIRPORT', '机场') }[id] || 'SKYWARD'}${id === 'debrief' ? '' : ico('back', 'close', l('Close', '关闭'))}</div><div class="scroll">${page?.() || ''}</div></section></div>`
  }
  return {
    hand,
    hud,
    panel,
    message,
    notice: messages,
    doNext,
    l,
    clock,
    name,
    trust,
    status,
    coin,
    day,
    pic,
  }
}

import { capacity, loadCount } from './bags.js'
import { prepared } from './dispatch.js'

const mayCall = (s) =>
  s.stage === 'arrival' &&
  s.c.day > 1 &&
  s.checkIn !== 'waiting' &&
  !s.result &&
  s.f.kind !== 'cancel'
export function preboard(s) {
  if (!mayCall(s) || s.preboard) return false
  s.preboard = { time: s.clock, ready: prepared(s) }
  s.event++
  return true
}
export function preboardText(s, l) {
  return l(
    'Flight ' +
      s.f.number +
      ' at ' +
      s.f.gate +
      '. Please have your boarding pass ready. Wait for your group.',
    s.f.number + ' 航班的旅客请注意。请准备好登机牌，在 ' + s.f.gate + ' 登机口等候分组通知。',
  )
}
export function preboardLink(s, l, line) {
  if (!mayCall(s)) return ''
  if (s.preboard)
    return '<p class="paSent">✓ ' + l('Pass reminder sent', '已广播提醒准备登机牌') + '</p>'
  return line('preboard', l('PA · Have passes ready', '广播 · 请准备好登机牌'), 'mic')
}
// Each sender reads the live flight. No synthetic countdowns or random messages.
export function radio(s, l, nowTime) {
  const d = s.dispatch || {}
  const notes = []
  const add = (who, text) =>
    notes.push('<div><strong>' + who + '</strong><span>' + text + '</span></div>')
  if (s.f.kind === 'cancel') {
    add(
      l('Captain', '机长'),
      l('Service cancelled. Keep the doors closed.', '航班已取消，请保持舱门关闭。'),
    )
    add(l('Airline', '航司'), l('Rebook each traveler before release.', '请逐位确认后续行程。'))
  } else {
    const stop = d.blocked
    const clearance = prepared(s)
    add(
      l('Captain', '机长'),
      s.delay && !s.updated
        ? l('Delay confirmed. Tell the lounge.', '延误已确认，请通知候机厅。')
        : s.stage === 'closed'
          ? l('Awaiting departure slot.', '等待放行。')
          : stop
            ? l('Boarding paused by cabin crew.', '乘务组已暂停登机。')
            : clearance
              ? l('Cleared for boarding.', '已批准登机。')
              : l('Waiting for ground and cabin crew.', '等待地面及客舱确认。'),
    )
    const hold = {
      pickup: l('Confirm the pickup exit.', '核对接机出口。'),
      link: l('Check the connection time.', '核对转机时间。'),
      bags: l('Cabin bins full. Check the bag.', '行李架已满，请处理随身行李。'),
      seat: l('Seat mismatch. Check the record.', '座位不符，请查记录。'),
      group: l('Group out of order. Check the pass.', '有旅客提前排队，请核对组别。'),
      aisle: l('Aisle blocked. Give us a moment.', '过道暂时受阻，请稍候。'),
    }
    add(
      l('Cabin', '乘务组'),
      stop
        ? d.waitUntil
          ? l('Resolving hold. Stand by.', '正在处理，请稍候。')
          : d.jam
            ? l('Pass unread. Reset the reader.', '未能读卡，请重启。')
            : hold[d.kind] || l('Please call the desk.', '请联系柜台。')
        : d.cabin === false
          ? l('Confirm cabin release at the desk.', '请在柜台确认客舱放行。')
          : l('Door team ready.', '舱门处准备就绪。'),
    )
    add(
      l('Ground', '地勤'),
      d.fault
        ? d.repairAt
          ? l('Technician on site.', '技术人员已到场。')
          : l('Reader fault. Request support.', '读卡器故障，需技术支持。')
        : d.ramp === false
          ? l('Check stand readiness.', '请确认机位状态。')
          : loadCount(s) + ' / ' + capacity(s) + l(' bags loaded', ' 件已装载'),
    )
    if (s.f.airline)
      add(
        l('Airline', '航司'),
        s.f.number +
          ' · ' +
          (s.f.international
            ? l('Confirm group leads.', '请确认各组负责人。')
            : l('Confirm final manifest.', '请核对最终名单。')),
      )
    if (s.neighbor)
      add(
        l('Next gate', '相邻登机口'),
        s.neighbor.f.gate +
          ' · ' +
          s.neighbor.f.number +
          ' · ' +
          s.neighbor.ps.filter((p) => p.state === 'aboard').length +
          '/' +
          s.neighbor.ps.length +
          l(' aboard', ' 人已登机'),
      )
  }
  if (s.preboard)
    add(l('PA', '广播'), nowTime(s.preboard.time) + ' · ' + l('Pass reminder', '登机牌提醒'))
  return (
    '<section class="opsFeed"><header>' +
    l('Flight radio', '班组动态') +
    ' <b>● ' +
    l('LIVE', '实时') +
    '</b></header>' +
    notes.join('') +
    '</section>'
  )
}

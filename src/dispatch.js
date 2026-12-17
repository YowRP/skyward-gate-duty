import { eligibleReader, tryReader, readerPanel } from './readerPause.js'
import { initSurge } from './surge.js'
// The ramp and cabin are independent sources. Scans cannot override a crew hold.
export function startDuty(s) {
  if (s.checkIn !== 'waiting' || s.stage !== 'arrival') return false
  s.checkIn = 'working'
  if (s.f.kind !== 'cancel' && s.c.day === 1) {
    // The introductory flight uses the same release and manifest gates.
    // Nobody has to handle a reader failure while learning to open it.
    s.dispatch = {
      kind: null,
      fault: false,
      ramp: false,
      cabin: false,
      checked: false,
      induction: true,
    }
  } else if (s.f.kind !== 'cancel') {
    const fault =
      s.f.plan?.fault ??
      (!s.f.international && !s.f.quiet && s.f.kind !== 'calm' && s.c.day % 4 === 0)
    const kind = s.f.plan
      ? s.f.plan.reader
      : s.f.international
        ? s.f.connection
          ? 'group'
          : 'bags'
        : s.f.quiet || s.f.kind === 'calm'
          ? null
          : ['aisle', 'bags', 'group', 'seat'][s.c.day % 4]
    s.dispatch = { kind, fault, ramp: s.c.level >= 5 && !fault, cabin: false, checked: false }
    initSurge(s)
  }
  if (s.dispatch && eligibleReader(s)) s.dispatch.watchLane = true
  s.event++
  return true
}
export const prepared = (s) =>
  !s.dispatch || (s.dispatch.cabin && s.dispatch.ramp && !s.dispatch.fault)
export function prepare(s, key) {
  const d = s.dispatch
  if (!d || s.stage !== 'arrival' || d[key] || d.repairAt || d.pending) return false
  if (d.induction && (key === 'ramp' || key === 'cabin')) {
    if (key === 'cabin' && !d.ramp) return false
    d.pending = { key, due: s.elapsed + (key === 'ramp' ? 1.25 : 1) }
    s.event++
    return true
  }
  if (key === 'tech' && d.fault) d.repairAt = s.elapsed + 5
  else if (key === 'cabin' || (key === 'ramp' && !d.fault)) d[key] = true
  else return false
  s.event++
  return true
}
export function maintenance(s) {
  const d = s.dispatch
  if (d?.pending && s.elapsed >= d.pending.due) {
    d[d.pending.key] = true
    delete d.pending
    s.event++
  }
  if (d?.repairAt && s.elapsed >= d.repairAt) {
    d.repairAt = null
    d.fault = false
    d.ramp = true
    s.event++
  }
}
export function review(s) {
  const all = s.groups ? [...s.ps, ...s.groups.people] : s.ps
  if (
    !s.dispatch ||
    s.stage !== 'boarding' ||
    !all.every((p) => p.state === 'aboard') ||
    new Set(all.map((p) => p.seat)).size !== all.length
  )
    return false
  s.dispatch.checked = true
  s.event++
  return true
}
export function canScan(s, p, time, notice) {
  const d = s.dispatch
  const retry = tryReader(s, p, time, notice)
  if (retry !== undefined) return retry
  if (!d?.kind || d.solved) return true
  if (d.waitUntil) {
    if (time < d.waitUntil) return false
    d.solved = true
    d.blocked = false
    s.event++
    return true
  }
  if (d.blocked) return false
  const count = s.ps.filter((p) => p.scannedAt != null).length
  if (count < (s.f.plan?.stopAt ?? (d.kind === 'bags' ? 6 : 2))) return true
  d.blocked = true
  d.traveler = p.id
  d.stopped = time
  notice(s, 'hold', p.id)
  return false
}
export function handle(s, key, trust) {
  const d = s.dispatch
  if (!d?.blocked || d.jam || d.waitUntil || s.stage !== 'boarding') return false
  const choices = {
    pickup: ['north', 'south'],
    link: ['direct', 'change'],
    group: ['invite', 'wait'],
    aisle: ['notify', 'silent'],
    bags: ['stow', 'tag'],
    seat: ['pass', 'record'],
  }
  if (!choices[d.kind]?.includes(key)) return false
  const p = s.ps[d.traveler]
  if (d.kind === 'pickup' && key !== (s.f.plan.tight ? 'south' : 'north')) {
    if (!d.rushed) trust(s, 0, -1)
    d.rushed = true
    s.event++
    return true
  }
  if (d.kind === 'link') {
    d.mismatch = key === 'direct' && s.f.plan.tight
    trust(s, 0, d.mismatch ? -2 : 2)
  }
  if (d.kind === 'seat' && key === 'pass') {
    if (!d.rushed) trust(s, 1, -2)
    d.rushed = true
    s.event++
    return true
  }
  d.response = key
  const assisted = !!s.cover
  const duration = {
    north: 3,
    south: 3,
    direct: 2,
    change: 8,
    invite: 1,
    wait: 6,
    notify: 8,
    silent: 8,
    tag: 5,
    stow: 10,
    record: 4,
  }[key]
  d.waitUntil = s.elapsed + Math.max(1, duration - (assisted ? 2 : 0))
  if (key === 'tag') p.checkedAtGate = true
  if (key === 'silent' || key === 'invite') trust(s, 0, -2)
  else if (key === 'notify' || key === 'wait' || key === 'stow') trust(s, 0, 2)
  s.event++
  return true
}
export function dispatchUI(s, { l, name, hint, line, primary }) {
  const d = s.dispatch
  if (!d) return ''
  const wrap = (content) => '<section class="dispatch">' + content + '</section>'
  if (s.stage === 'arrival') {
    const state = d.fault
      ? l('Reader offline', '扫码器离线')
      : d.ramp
        ? l('Ramp ready', '机坪就绪')
        : l('Ramp report', '机坪报告')
    const cabin = d.cabin
      ? l('Crew cleared boarding', '客舱已放行')
      : l('Cabin message', '客舱消息')
    return wrap(
      '<div class="shiftFlags"><b class="' +
        (d.ramp ? 'ok' : '') +
        '">' +
        state +
        '</b><b class="' +
        (d.cabin ? 'ok' : '') +
        '">' +
        cabin +
        '</b></div>' +
        (d.pending
          ? '<div role="status" class="crewWait">' +
            (d.pending.key === 'ramp'
              ? l('Ground crew checking the stand…', '地勤正在检查机位…')
              : l('Cabin crew checking the aisle…', '乘务组正在检查客舱通道…')) +
            '</div>'
          : d.repairAt
            ? hint(l('Technician testing the reader…', '维修员正在测试扫码器…'))
            : d.fault
              ? primary('prepare:tech', l('Call technical support', '呼叫技术支持'))
              : !d.ramp
                ? line('prepare:ramp', l('Check ramp report', '核对机坪报告'))
                : '') +
        (!d.pending && !d.cabin && (!d.induction || d.ramp)
          ? line('prepare:cabin', l('Check cabin clearance', '确认客舱已准备好'))
          : '') +
        (prepared(s) && !d.induction
          ? hint(
              l(
                'Doors ready. Use the PA to invite passengers to scan.',
                '舱门已就绪。请广播通知旅客扫码登机。',
              ),
            )
          : ''),
    )
  }
  if (!held(s)) return ''
  if (d.jam) return readerPanel(s, { l, name, line, primary })
  const who = name(d.traveler)
  const ask = (title, body, ...options) =>
    wrap(
      '<strong>' +
        title +
        '</strong>' +
        hint(body) +
        options.map(([key, text]) => line('handle:' + key, text)).join(''),
    )
  if (d.waitUntil)
    return wrap(
      '<strong>' +
        holdReason(d.kind, l) +
        '</strong><div class="laneResume" role="status">' +
        l('Boarding resumes in ', '恢复登机还需 ') +
        '<time data-await="' +
        d.waitUntil +
        '">' +
        Math.max(0, Math.ceil(d.waitUntil - s.elapsed)) +
        l('s', '秒') +
        '</time></div>',
    )
  switch (d.kind) {
    case 'link':
      return ask(
        who + l(' · Gate change', ' · 转机口变更'),
        (s.f.plan.tight
          ? l('6 min to connect. ', '转机剩 6 分钟。')
          : l('18 min to connect. ', '转机剩 18 分钟。')) +
          l(
            'The walk takes 10 min. A later flight is available.',
            '步行需 10 分钟，可改签下一班。',
          ),
        ['direct', l('Print walking route · 2s', '打印步行路线 · 2 秒')],
        ['change', l('Protect a later seat · 8s', '保留下一班座位 · 8 秒')],
      )
    case 'pickup':
      return ask(
        who + l(' · Meet my driver', ' · 接机地点'),
        (d.rushed
          ? l('That exit is closed. Check the update. ', '该出口已关闭，请核对最新消息。')
          : '') +
          (s.f.plan.tight
            ? l('Airport update · North exit closed.', '机场通知 · 北出口关闭。')
            : l('Airport update · South exit closed.', '机场通知 · 南出口关闭。')),
        ['north', l('Send driver to North', '通知司机去北出口')],
        ['south', l('Send driver to South', '通知司机去南出口')],
      )
    case 'seat':
      return ask(
        who + ' · ' + l('Pass and booking disagree', '登机牌与预订座位不符'),
        (d.rushed ? l('The old pass conflicts. ', '旧登机牌有冲突。') : '') +
          l(
            'The old pass shows ' +
              (s.ps[d.traveler].seat === '1A' ? '2A' : '1A') +
              '. The live booking shows ',
            '旧登机牌上是 ' + (s.ps[d.traveler].seat === '1A' ? '2A' : '1A') + '。实时预订显示 ',
          ) +
          s.ps[d.traveler].seat +
          l('.', '。'),
        ['pass', l('Retry the paper pass', '重扫纸质登机牌')],
        ['record', l('Reissue from the booking', '按最新预订补打登机牌')],
      )
    case 'bags':
      return ask(
        who + ' · ' + l('No overhead room', '行李架已满'),
        l(
          'This soft bag fits under a seat. Checking it is faster, but they need it on arrival.',
          '软包可放在座位下。托运较快，但旅客落地就需要用。',
        ),
        ['stow', l('Help fit it under the seat', '协助放在座位下')],
        ['tag', l('Offer gate check', '办理登机口托运')],
      )
    case 'aisle':
      return ask(
        l('Cabin crew · Hold boarding', '客舱通知 · 暂停登机'),
        l(
          'The aisle is blocked by a trolley. We need eight seconds. The line cannot see why.',
          '餐车挡住了过道，清理需要八秒。排队的人不知道原因。',
        ),
        ['notify', l('Explain the hold over PA', '广播解释原因')],
        ['silent', l('Wait for clearance', '等候放行')],
      )
    case 'group':
      return ask(
        who + ' · ' + l('Group 2 wants to board early', '第二组旅客想提前登机'),
        l(
          '“My connection is tight.” Group 1 is still waiting. There is room for either choice.',
          '“我转机很赶。” 第一组仍在等候。两种处理方式都有足够时间。',
        ),
        ['invite', l('Make an exception', '破例放行')],
        ['wait', l('Finish group 1 first', '让第一组先登机')],
      )
  }
  return ''
}
// Keep the unresolved record for the report. Never offer a closed lane as a live action.
export const held = (s) => s.stage === 'boarding' && !!s.dispatch?.blocked
export function holdReason(kind, l) {
  const reasons = {
    group: ['Early boarding request', '旅客申请提前登机'],
    bags: ['Overhead bins full', '行李架已满'],
    seat: ['Seat mismatch', '座位信息不符'],
    aisle: ['Cabin aisle blocked', '客舱过道堵塞'],
    link: ['Connection gate changed', '转机登机口变更'],
    pickup: ['Pickup exit closed', '接机出口关闭'],
  }
  return l(...(reasons[kind] || ['Boarding paused', '暂停登机']))
}
export function dispatchReview(s, l) {
  const d = s.dispatch
  if (!d?.response) return ''
  return {
    north: l('Driver redirected to the open north exit.', '司机已改去开放的北出口。'),
    south: l('Driver redirected to the open south exit.', '司机已改去开放的南出口。'),
    direct: d.mismatch
      ? l(
          'Too little walking time. Transfers arranged a later flight.',
          '步行时间不足，中转组已安排下一班。',
        )
      : l('The printed route fit the transfer time.', '按指引步行，转机时间充足。'),
    change: l('A later connection was protected.', '已保留下一班转机座位。'),
    record: l('The new pass matched the seat record.', '新登机牌与座位记录一致。'),
    stow: l('Cabin crew made space under the seat.', '机组协助把包放在座位下。'),
    tag: s.ps[d.traveler]?.checked?.some((b) => b.gateAt != null)
      ? l('The carry-on was tagged at the gate and loaded.', '随身行李已在登机口办理托运并装机。')
      : l(
          'The traveler kept the bag. The scan was never completed.',
          '旅客未完成扫码，随身行李仍由本人携带。',
        ),
    wait: l('Boarding order respected.', '按顺序完成登机。'),
    invite: l('The exception upset the queue.', '破例放行引起了排队旅客的不满。'),
    notify: l('The queue understood the hold.', '排队的旅客了解了暂停原因。'),
    silent: l('The queue waited without news.', '旅客等待期间没有得到解释。'),
  }[d.response]
}

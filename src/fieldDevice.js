import { firstDemo, tipForProgress } from './firstDay.js'
import { lessons } from './lessons.js'

// Rehearsals never dispatch live actions. Even a traveler who is already
// aboard can be used as a reference without changing the real manifest.
export function practiceStep(id, l) {
  const t = l
  const boarding = {
    staff: [
      t('Look for your gate on the roster.', '查看排班表上的登机口。'),
      t('Staff room', '员工室'),
      t('Find your row before clocking in.', '打卡前先找到自己的班次。'),
    ],
    clockIn: [
      'A1 · SW 201',
      t('Clock in', '打卡'),
      t('Your shift starts. Boarding stays closed.', '已开始值班，登机口仍未开放。'),
    ],
    desk: [
      'A1 · SW 201',
      t('Desk', '柜台'),
      t('Follow the aisle behind the counter.', '沿着通道绕到柜台后方。'),
    ],
    flightList: [
      'SW 201 · A1',
      t('Passenger list', '旅客名单'),
      t('Ten bookings. Check the crew reports next.', '共十位旅客。接下来查看机组报告。'),
    ],
    rampReady: [
      t('Stand check pending', '机坪待确认'),
      t('Check ramp report', '核对机坪报告'),
      t('Ramp ready. Cabin release still needed.', '机坪就绪，仍需客舱放行。'),
    ],
    cabinReady: [
      t('✓ Ramp ready', '✓ 机坪就绪'),
      t('Read cabin release', '查看客舱放行消息'),
      t('✓ Both teams ready. You may invite travelers.', '✓ 两组都已就绪，可以通知旅客登机。'),
    ],
    open: [
      t('✓ Ramp   ✓ Cabin', '✓ 机坪   ✓ 客舱'),
      t('Call boarding on PA', '广播开始登机'),
      t('Travelers start walking to the reader.', '旅客开始走向扫码器。'),
    ],
    firstScan: [
      t('Reader ready · 0/10', '扫码器就绪 · 0/10'),
      t('Present pass', '出示登机牌'),
      t(
        '✓ Scanned 1/10. Count aboard only after cabin entry.',
        '✓ 已扫码 1/10。进入客舱后才计入登机人数。',
      ),
    ],
    radioOrder: [
      t('Fog · One missing traveler', '大雾 · 一位旅客未到'),
      t('Page the traveler', '呼叫旅客'),
      t('Earlier reply. The lounge still needs news.', '旅客更早回复，候机区还在等通知。'),
      t('Update the lounge', '通知候机区'),
      t('Travelers can plan. A reply may take longer.', '旅客可以调整安排，被呼叫者可能较晚回应。'),
    ],
    seat: [
      t('Family · 5A and 6B', '家人 · 5A 和 6B'),
      t('Offer 5B', '提供 5B'),
      t('The pair can stay in row 5.', '两人可以一起坐第 5 排。'),
      t('Keep seats', '保留座位'),
      t('They remain in different rows.', '两人仍坐在不同行。'),
    ],
    page: [
      t('One traveler missing', '一位旅客未到'),
      t('Make a PA call', '广播找人'),
      t('A reply is a clue. Check they actually return.', '回复只是线索，还要确认旅客是否到达。'),
    ],
    checkFlight: [
      t('10 names · 10 seats', '10 人 · 10 座'),
      t('Verify names & seats', '核对名单和座位'),
      t('Unique seats confirmed. The gate can close.', '座位无重复，可以关闸。'),
    ],
    manifest: [
      t('10/10 aboard · Checked', '10/10 已登机 · 已核对'),
      t('Sign off & close gate', '确认舱单并关闭登机口'),
      t('Ground work continues until departure.', '地勤继续为离港做准备。'),
    ],
    expand: [
      t('200 credits · A1 costs 100', '余额 200 点 · A1 需 100 点'),
      t('Expand', '扩建'),
      t(
        '100 left. Seven more seats and a longer service window.',
        '剩下 100 点。新增七座，服务时间更充裕。',
      ),
      t('Later', '稍后'),
      t('Keep 200. You can return after a flight.', '保留 200 点。可在航班结束后回来。'),
    ],
    contract: [
      t('Pine Air · Free to sign', '松岭航空 · 免费签约'),
      t('Review offer', '查看邀约'),
      t('Compare the fee and term before signing.', '签约前先比较报酬和期限。'),
    ],
    terms: [
      t('Pine Air · Pick a plan', '松岭航空 · 选择方案'),
      t('Steady fee', '固定报酬'),
      t('More predictable income.', '收入更稳定。'),
      t('Performance', '绩效报酬'),
      t('High grades bring a bonus.', '高评级有额外奖励。'),
    ],
    duration: [
      t('How many flights?', '签约多少班？'),
      t('3 flights', '3 班'),
      t('Renegotiate sooner.', '更早重新议价。'),
      t('8 flights', '8 班'),
      t('Finish the longer term for a bonus.', '完成长期合约有奖励。'),
    ],
    receipt: [
      t('Two tags · One carry-on', '两张行李牌 · 一件随身行李'),
      t('Draft for 2', '开具 2 件证明'),
      t('Matches the two checked tags.', '与两张托运行李牌相符。'),
      t('Draft for 3', '开具 3 件证明'),
      t('The extra item goes in the cabin. Review the count.', '另一件在客舱，请复核件数。'),
    ],
    spending: [
      t('150 credits · A1 needs 100', '余额 150 点 · A1 需 100 点'),
      t('Reserve 100', '保留 100 点'),
      t('A1 is still affordable.', '仍能支付 A1 扩建费用。'),
      t('Spend 80', '使用 80 点'),
      t('70 left. You need 30 more for A1.', '剩 70 点，扩建 A1 还缺 30 点。'),
    ],
    assignPair: [
      t('Two parties · Two leads', '两队 · 两位负责人'),
      t('Assign a care lead', '安排关怀专长负责人'),
      t('Consider who needs more time.', '想想谁需要更多时间。'),
      t('Assign a speed lead', '安排效率专长负责人'),
      t('Consider which queue is growing.', '看看哪一队等候的人在增加。'),
    ],
    service: [
      t('Reader error · Paper pass', '读卡器报错 · 纸质登机牌'),
      t('Check the booking', '核对预订'),
      t('Resolve any mismatch before scanning again.', '重新扫码前先解决信息不符的问题。'),
    ],
    voucher: [
      t('Fog delay', '大雾延误'),
      t('Offer meal vouchers', '发放餐券'),
      t('Travelers can eat during the wait.', '旅客等候时可以用餐。'),
    ],
    rest: [
      t('Tired traveler', '旅客疲惫'),
      t('Offer a seat', '安排座位'),
      t('The new seats help during a delay.', '新增座位可在延误时帮助旅客。'),
    ],
    stamp: [
      t('Pine Air · 3 flights', '松岭航空 · 3 班'),
      t('Stamp', '盖章'),
      t('Partner flights become available.', '可以执勤合作航班。'),
      t('Decline', '拒绝'),
      t('Regular flights continue. No penalty.', '可继续执勤普通航班，无惩罚。'),
    ],
  }
  const aliases = {
    priorityPair: 'assignPair',
    early: 'receipt',
    reviewClaim: 'receipt',
    holdQueue: 'service',
    case: 'seat',
    seats: 'seat',
    locate: 'page',
    clearance: 'checkFlight',
    delay: 'radioOrder',
    renew: 'contract',
  }
  return boarding[aliases[id] || id]
}

export function drillUI(game, { button, l, hand, line }) {
  const d = game.drill
  const task = practiceStep(d.id, l)
  const lesson = lessons.find((x) => x[0] === d.id)
  const tryStep = (i) => button('drillPick:' + i, task[i] + (task.length === 3 ? hand : ''), 'line')
  return (
    '<section class="tryIt"><small>' +
    l('MINA · PRACTICE ONLY', '米娜 · 练习模式') +
    '</small><h2>' +
    lesson[1 + Number(game.opt.zh)] +
    '</h2>' +
    '<strong>' +
    task[0] +
    '</strong>' +
    (d.pick
      ? '<p role="status">' +
        task[d.pick + 1] +
        '</p>' +
        line('drill:' + d.id, l('Try again', '再试一次'), 'return')
      : '<p>' +
        lesson[3 + Number(game.opt.zh)] +
        '</p>' +
        tryStep(1) +
        (task[3] ? tryStep(3) : '')) +
    (game.s.stage === 'boarding'
      ? '<small>' + l('Your flight clock is running.', '航班倒计时仍在继续。') + '</small>'
      : '') +
    line('help', l('Back to device', '返回员工设备'), 'staff') +
    '</section>'
  )
}
export function pocket(game, { l, button, icon, name, clock, nowTime, doNext, size, cnt }) {
  const s = game.s
  if (game.title || s.result) return ''
  const task = tipForProgress(s, game.panel)
  const tip = lessons.find((r) => r[0] === task)
  const [next, label] = doNext()
  const z = Number(game.opt.zh)
  const a = s.stage === 'boarding'
  return (
    '<article class="pocket"><header>' +
    icon('staff', 17) +
    s.f.gate +
    ' · ' +
    s.f.number +
    '<b>' +
    (a
      ? '<span data-mobile-clock>' + clock(s.deadline - s.elapsed) + '</span>'
      : '<span data-clock>' + nowTime(s.clock) + '</span>') +
    '</b></header>' +
    '<div><b>' +
    cnt +
    '/' +
    size +
    ' ' +
    l('aboard', '已登机') +
    '</b><span>' +
    l('Checked bags', '托运行李') +
    ' · ' +
    s.ps.reduce((n, p) => n + p.checked.length, 0) +
    (s.groups?.people || []).reduce((n, p) => n + (p.checked?.length || 0), 0) +
    '</span></div>' +
    '<details class="pocketList"><summary>' +
    l('Your travelers', '你负责的旅客') +
    ' · ' +
    s.ps.length +
    '</summary>' +
    s.ps
      .map(
        (p) =>
          '<div><b>' +
          p.seat +
          ' · ' +
          name(p.id) +
          '</b><span>' +
          (p.state === 'aboard'
            ? l('Aboard', '已登机')
            : p.state === 'passing'
              ? l('Scanned', '已扫码')
              : p.issue === 'missing'
                ? l('Missing', '未到')
                : p.issue
                  ? l('Needs help', '需要协助')
                  : l('Waiting', '等候')) +
          '</span></div>',
      )
      .join('') +
    '</details>' +
    (tip ? '<p>' + tip[3 + z] + '</p>' : '') +
    (next ? button('resumeTask', label + icon('arrow', 17), 'pocketAction') : '') +
    '</article>'
  )
}

export function stuckPrompt(game, now, moving, onHelp) {
  const s = game.s
  if (
    game.title ||
    s.result ||
    s.guided === false ||
    game.panel === 'pause' ||
    game.arrival ||
    game.construction != null ||
    game.lookout ||
    s.watchNeighbor ||
    s.skipping ||
    s.ramp ||
    game.panel === 'drill' ||
    firstDemo(s) ||
    moving
  ) {
    game.idleSince = now
    return
  }
  const stage = [s.c.day, s.stage, s.checkIn, game.panel, tipForProgress(s, game.panel)].join('.')
  if (stage !== game.stuckStep) {
    game.stuckStep = stage
    game.idleSince = now
    game.offeredHelp = false
  }
  if (
    !game.offeredHelp &&
    now - game.idleSince >= 22000 &&
    (game.panel ? ['desk', 'staff', 'ops', 'person', 'seats'].includes(game.panel) : true)
  ) {
    game.offeredHelp = true
    onHelp()
  }
}

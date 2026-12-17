import { staffOptions, staffSchedule } from './staffSpaces.js'
import { yearSummary } from './accounts.js'
import { workdayUI } from './duty.js'
import { gates } from './layout.js'
import { nextRank } from './progression.js'
import { goals, stars, categories, stylePrice } from './profession.js'
import { people, ports, nowTime } from './state.js'
import {
  termOptions,
  termLength,
  rank,
  partners,
  preferredOffer,
  scheduledPort,
  nextBookings,
} from './career.js'
import { dispatchReview } from './dispatch.js'

import { emblems, marks } from './honours.js'
const escape = (v) => String(v ?? '').replace(/[&<>"']/g, (ch) => '&#' + ch.charCodeAt(0) + ';')
const reviews = {
  noReceipt: [
    'You promised to check my bags. Boarding started without an answer.',
    '你答应核实托运行李，但登机时我还没等到回复。',
  ],
  receiptConcern: [
    'The receipt was right, but I was left wondering what had happened.',
    '证明正确，但一直没人解释刚才怎么回事。',
  ],
  receiptRepair: [
    'Thanks for explaining what happened and fixing my receipt.',
    '谢谢你说明情况，帮我核实了托运证明。',
  ],
  seatWait: [
    'We waited for the seat change until the gate closed.',
    '我们等着调座，直到登机口关闭。',
  ],
  lateGroup: [
    'We reached B1 but our connection group wasn’t cleared in time.',
    '我们赶到了 B1，但转机小组没能及时获准登机。',
  ],
  transferWait: [
    'We waited for the new gate directions and missed boarding.',
    '我们等不到新的转机指引，错过了登机。',
  ],
  reader: [
    'Our group waited for the reader and missed boarding.',
    '我们组一直在等扫码器恢复，没赶上飞机。',
  ],
  escort: [
    'I couldn’t hear the boarding call. Having someone walk with me made all the difference.',
    '我听不清广播。有人陪着我登机，心里踏实多了。',
  ],
  brief: [
    'The printed directions meant I could follow along without hearing the call.',
    '我听不清广播，还好有打印的登机指引。',
  ],
  staffing: [
    'Our group was ready. We kept waiting for someone to clear us to board.',
    '我们团都准备好了，可一直等不到登机确认。',
  ],
  cutoff: ['Boarding ended before our group got through.', '我们团还没全部通过，登机就结束了。'],
  miss: ['I missed my flight. Nobody reached me in time.', '我误机了，没人及时联系到我。'],
  late: ['I was still on my way when boarding ended.', '停止登机时，我还在赶往飞机的路上。'],
  wait: ['I was still waiting for help when the gate closed.', '登机口关闭时，我还在等人帮忙。'],
  split: [
    'We made it, but I wanted to sit with my brother.',
    '我们赶上了，可惜没能和哥哥坐在一起。',
  ],
  seats: ['We got to sit together.', '我们坐到一起了。'],
  meiWindow: [
    'Lio sat beside me and I got the window. I could see the whole valley!',
    '哥哥坐在旁边，我如愿靠窗，整个山谷都看得见！',
  ],
  lioWindow: [
    'We sat together. My brother got the window I asked for.',
    '我们坐在一起了，不过我想要的靠窗座位给了哥哥。',
  ],
  hotel: [
    'They arranged another way home after the cancellation.',
    '航班取消了，地勤帮我安排了后续行程。',
  ],
  fog: [
    'We could see the fog. What we needed was an update.',
    '我们知道有雾，只是一直没等到通知。',
  ],
  repair: [
    'We had to ask for news. Thanks for coming back to us.',
    '我们追问后才收到消息。谢谢你回来说明情况。',
  ],
  return: [
    'I almost missed it. Thank you for getting me back to the gate.',
    '差点错过！谢谢你让我及时回到登机口。',
  ],
  assist: ['My boarding lift was ready when I needed it.', '我登机时升降车已经准备好了。'],
  medical: ['Someone came to check on me before I boarded.', '登机前有人来确认我的身体状况。'],
  scan: ['I scanned my pass and walked straight to the plane.', '扫完登机牌就能走向飞机，很方便。'],
}
export function officeUI(game, { l, hint, line, primary, button, coin, small, pic, hand }) {
  const { s } = game,
    c = s.c,
    z = +!!game.opt.zh,
    r = s.result,
    a = c.airport || { name: l('Alpine Regional', '雪岭机场'), code: 'ALP', logo: 0 }
  const labels = {
    rescue: l('Bring a missing traveler back', '找回未到旅客'),
    level: l('Level', '等级'),
    perfect: l('Complete flights', '全员妥善安排'),
    trust: l('Passenger trust', '旅客信任'),
    team: l('Team trust', '团队信任'),
    help: l('Flights with cases solved', '完成旅客求助的航班'),
    work: l('Different improvements', '不同设施升级'),
    kinds: l('Skills used', '运用技能种类'),
    snow: l('Rebooked passengers', '完成改签人数'),
  }
  function goalsView() {
    const targets = goals(c)
    const list = targets
      .map(
        ([kind, v, m]) =>
          '<div class="goal ' +
          (v >= m ? 'done' : '') +
          '"><b>' +
          (v >= m ? '✓' : '○') +
          '</b><span>' +
          labels[kind] +
          '</span><strong>' +
          v +
          ' / ' +
          m +
          '</strong></div>',
      )
      .join('')
    return (
      '<section class="promotionGoals">' +
      (targets.length
        ? '<h3>' +
          l('Next gate · ', '下一登机口 · ') +
          gates[c.gates] +
          '</h3>' +
          list +
          small(
            l(
              'Meet all goals on a completed shift. Each gate finish counts once.',
              '在全员安排妥当的班次达成所有目标。每个登机口的装修只算一次。',
            ),
          )
        : '') +
      nextRank(c, l) +
      '</section>'
    )
  }
  function identity(edit = false) {
    return (
      '<section class="letter"><div class="postmark">' +
      marks[a.logo] +
      '</div>' +
      small(edit ? l('AIRPORT RECORD', '机场档案') : l('LETTER OF APPOINTMENT', '录用通知')) +
      '<h2>' +
      (edit ? l('Airport identity', '机场标识') : l('Welcome to the team', '欢迎加入我们')) +
      '</h2>' +
      hint(
        edit
          ? l('Your flight history stays with you.', '更名后保留值班记录。')
          : l(
              'Your first post is Gate A1. Meet me in the staff room before boarding.',
              '你将从 A1 登机口开始。登机前，先来员工室找我。',
            ),
      ) +
      (edit ? '' : '<b>— ' + l('Mina · Duty supervisor', '米娜 · 值班主管') + '</b>') +
      '</section>' +
      '<div class="nameFields"><label>' +
      l('Airport name', '机场名称') +
      '<input id="stationName" value="' +
      escape(a.name) +
      '" maxlength="28"></label><label>' +
      l('Code', '代码') +
      '<input id="stationCode" value="' +
      escape(a.code) +
      '" maxlength="3" autocapitalize="characters"></label></div>' +
      '<div class="crest">' +
      emblems(c)
        .map(
          (m, i) =>
            '<label><input type="radio" name="crest" value="' +
            i +
            '" ' +
            (a.logo === i ? 'checked' : '') +
            '><span>' +
            m +
            ' ' +
            [
              l('Alpine', '雪峰'),
              l('Star', '星辰'),
              l('Flight', '飞翔'),
              l('Snow', '雪花'),
              l('Summit', '巅峰'),
            ][i] +
            '</span></label>',
        )
        .join('') +
      '</div>' +
      primary(
        edit ? 'rename' : 'register',
        edit ? l('Save identity', '保存标识') : l('Get my staff ID', '领取工作证'),
        'check',
      ) +
      small(l('Use any three letters for your airport code.', '机场代码可用任意三个英文字母。'))
    )
  }
  function staff() {
    const waiting = s.checkIn === 'waiting'
    return (
      '<div class="crewWelcome">' +
      pic(-1) +
      '<div>' +
      small(
        s.f.overnight
          ? l('MINA · NIGHT SHIFT', '米娜 · 深夜班')
          : l('MINA · STAFF ROOM', '米娜 · 员工室'),
      ) +
      '<b>' +
      (s.f.overnight
        ? l(
            'Check the last shuttle when a traveler asks about getting home.',
            '如有旅客询问回家路线，请留意末班接驳车时间。',
          )
        : l(
            'Check your gate and destination. Clock in to start your shift.',
            '核对登机口和目的地，打卡开始值班。',
          )) +
      '</b></div></div>' +
      '<article class="badgeCard"><div><b>' +
      marks[a.logo] +
      ' ' +
      escape(a.name) +
      '</b>' +
      small(escape(a.code) + ' • ' + l('STAFF ID', '员工证') + ' 001') +
      '</div>' +
      '<div><strong>' +
      s.f.gate +
      '</strong><span>' +
      s.f.number +
      ' · ' +
      ports[s.f.port][z] +
      '<br>' +
      nowTime(s.f.start) +
      ' · ' +
      rank(c.level, z) +
      '</span></div></article>' +
      (waiting
        ? primary('clockIn', l('Clock in', '上班打卡') + hand, '') +
          (c.day === 1 && !s.skippedTraining
            ? line('startSolo', l('Skip training · Start at level 1', '跳过培训 · 从 1 级开始'))
            : '')
        : line('desk', l('Return to desk', '返回柜台'))) +
      (waiting ? workdayUI(s, { l, line, small }) : '') +
      staffSchedule(s, z) +
      (game.panel ? line('explore', l('Explore first', '先参观机场')) : '')
    )
  }
  function review(rv, can) {
    if (!rv) return ''
    return (
      '<article class="reviewRow">' +
      (rv.guest ? '<span class="groupSeat">' + rv.seat + '</span>' : pic(rv.id)) +
      '<div>' +
      small((rv.guest || people[rv.id])[z] + ' · ' + rv.flight) +
      '<b>“' +
      reviews[rv.why][z] +
      '”</b>' +
      (rv.replied
        ? small(l('You apologized · Thank you for listening.', '已致歉 · 谢谢你听我说。'))
        : rv.negative && can
          ? line('apology:' + rv.day, l('Apologize and acknowledge', '致歉并承认疏忽'))
          : '') +
      '</div></article>'
    )
  }
  function summary() {
    if (!r.review) return ''
    const detail = dispatchReview(s, l)
    return (
      '<div class="gradeLine"><strong>' +
      r.grade +
      '</strong><b>' +
      l('Airport', '机场') +
      ' ' +
      r.stars +
      ' ★</b>' +
      small('+' + r.xp + ' XP') +
      '</div>' +
      (r.variety
        ? small(l('Included · Varied service +', '含轮岗奖励 +') + r.variety + ' XP')
        : '') +
      review(r.review, true) +
      (detail ? hint(detail) : '')
    )
  }
  function fees() {
    return [
      'arrivals',
      'payroll',
      'maintenance',
      'rent',
      'partner',
      'overtime',
      'support',
      'reserve',
      'tenant',
      'groups',
      'lounge',
      'studio',
      'loyalty',
      'network',
      'cargo',
      'executive',
      'arcade',
      'connections',
    ]
      .map((k, i) => {
        const n = r.ledger?.[k]
        return n
          ? '<div class="row"><div>' +
              l(
                [
                  'Arrivals',
                  'Staff pay',
                  'Maintenance',
                  'Commercial rent',
                  'Contract bonus',
                  'Overtime',
                  'Team support',
                  'Operating reserve',
                  'Shop lease',
                  'Managed groups',
                  'Pacifica lounge',
                  'Aurora instrument desk',
                  'Long contract completed',
                  'Other gates',
                  'Cargo handling',
                  'Charter handling',
                  'Summit Hall sales',
                  'Onward transport',
                ][i],
                [
                  '到港收入',
                  '员工工资',
                  '维护费',
                  '商铺租金',
                  '合约奖金',
                  '加班费',
                  '跨组协助',
                  '运营补助',
                  '商铺租金',
                  '团队旅客',
                  '太平洋航空贵宾区',
                  '极光乐器服务台',
                  '完成长约',
                  '其他登机口',
                  '货运保障',
                  '包机保障',
                  '云峰候机厅销售分成',
                  '后续接送费用',
                ][i],
              ) +
              '</div><b>' +
              (n > 0 ? '+' : '') +
              n +
              '</b></div>'
          : ''
      })
      .join('')
  }
  function office() {
    const history = c.accounts?.slice(-12) || []
    const peak = Math.max(1, ...history.map((h) => h.gain))
    const selected = game.accountTab || 'standing'
    const body =
      selected === 'standing'
        ? '<div class="reviewMeter">' +
          categories(c)
            .map(
              (n, i) =>
                '<div>' +
                small(l(['Service', 'Updates', 'Facilities'][i], ['服务', '沟通', '设施'][i])) +
                '<strong>' +
                n.toFixed(1) +
                '</strong><i><em style="width:' +
                n * 20 +
                '%"></em></i></div>',
            )
            .join('') +
          '</div>' +
          goalsView() +
          (c.reviews || []).map((r) => review(r, !!s.result)).join('') +
          line('editAirport', l('Name & logo', '机场名称与标识'))
        : selected === 'works'
          ? hint(
              l(
                'Pick a gate, then walk through both finishes before you buy.',
                '选择一个登机口，装修前可进入现场预览两种风格。',
              ),
            ) +
            staffOptions(s, l, line) +
            (s.result ? line('shop', l('A1 · Choose a shop tenant', 'A1 · 选择入驻商户')) : '') +
            gates
              .slice(0, c.gates)
              .map((g, i) =>
                line(
                  'design:' + i,
                  g +
                    ' · ' +
                    (c.facilities?.[g]
                      ? c.facilities[g] === 'cedar'
                        ? l('Cedar', '雪松')
                        : l('Glacier', '冰川')
                      : l('Original', '原装')),
                  'arrow',
                  !r,
                ),
              )
              .join('') +
            (!r
              ? small(l('Available after duty', '下班后开放'))
              : line('upgrade', l('Structural improvements', '设施扩建')))
          : yearSummary(c, l) +
            '<h3>' +
            l('Flight earnings', '每班净收入') +
            '</h3><div class="historyBars">' +
            history
              .map(
                (h) =>
                  '<div style="height:' +
                  Math.round((h.gain * 100) / peak) +
                  '%"><span>' +
                  h.gain +
                  '</span></div>',
              )
              .join('') +
            '</div>' +
            small(
              l(
                'Latest 12 duties · Net after operations, before grants and gifts',
                '最近 12 班 · 已扣运营成本，不含补贴和礼物',
              ),
            ) +
            [...history]
              .reverse()
              .map(
                (h) =>
                  '<div class="goal"><b>' +
                  h.grade +
                  '</b><span>' +
                  h.flight +
                  ' · ' +
                  h.stars +
                  ' ★</span><strong>+' +
                  h.gain +
                  '</strong></div>',
              )
              .join('')
    return (
      '<div class="officeName">' +
      small(marks[a.logo] + ' ' + escape(a.code) + ' · ' + escape(a.name)) +
      '<h2>' +
      stars(c).toFixed(1) +
      ' ★ / 5 ' +
      coin +
      '</h2></div>' +
      '<div class="officeTabs">' +
      ['standing', 'works', 'money']
        .map((k, i) =>
          button(
            'account:' + k,
            l(['Reputation', 'Interiors', 'Accounts'][i], ['口碑', '装修', '财务'][i]),
            selected === k ? 'selected' : '',
          ),
        )
        .join('') +
      '</div>' +
      body +
      line(r ? 'debrief' : 'back', r ? l('Flight report', '返回结算') : l('Back', '返回'))
    )
  }
  function preview() {
    const g = gates[game.previewBay],
      current = c.facilities?.[g] || 'base',
      chosen = game.previewFinish
    return (
      '<div class="finishDock"><div><strong>' +
      g +
      '</strong>' +
      coin +
      '</div><div class="officeTabs">' +
      ['base', 'cedar', 'glacier']
        .map((k, i) =>
          button(
            'finish:' + k,
            l(['Original', 'Cedar', 'Glacier'][i], ['原装', '雪松', '冰川'][i]),
            chosen === k ? 'selected' : '',
          ),
        )
        .join('') +
      '</div>' +
      (current !== chosen && chosen !== 'base'
        ? primary(
            'fitOut',
            l('Remodel · ', '装修 · ') + stylePrice,
            'money',
            c.credits < stylePrice,
          )
        : '') +
      button('finishExit', l('Back to interiors', '返回装修'), 'finishExit') +
      '</div>'
    )
  }
  function terms() {
    const airline = partners.find((a) => a.id === game.offer)
    if (!airline) return ''
    const selected = c.terms?.[airline.id] || 'steady'
    const preferred = preferredOffer(c, airline)
    const booked = nextBookings(c, airline)
    const goodPay = (selected === 'service' ? 24 : 12) + (preferred ? 8 : 0)
    return (
      '<article class="letter">' +
      small(l('MEETING ROOM · OFFER', '洽谈室 · 合约邀约')) +
      '<h2>' +
      airline.name[z] +
      '</h2>' +
      hint(
        ports[scheduledPort(c, airline)][z] +
          ' · ' +
          airline.type +
          ' · ' +
          booked +
          l(' travelers', ' 位旅客'),
      ) +
      '</article>' +
      (preferred
        ? hint(
            l(
              'Preferred renewal · +8 on A and S grades. The new destination alternates with ',
              '优先续约 · 获 A 或 S 评级再加 8 点。新航点与原航点轮流执飞，原航点为 ',
            ) + ports[airline.port][z],
          )
        : '') +
      (airline.id === 'pacifica'
        ? hint(
            l(
              'B1 · You handle 10 bookings and special requests. Five managers check the other ' +
                (booked - 10) +
                ' passes.',
              'B1 · 你接待 10 人并处理特殊情况。另有 ' + (booked - 10) + ' 人由 5 名主管验票。',
            ),
          )
        : airline.id === 'aurora' && c.gates >= 2
          ? hint(
              l(
                'Lead two managers and handle requests at your own desk.',
                '带领两名主管，并处理柜台请求。',
              ),
            )
          : '') +
      '<div class="dealMath">' +
      l('Per flight · Base / A or S', '每班奖金 · 保底 / A 或 S 级') +
      '<b>' +
      (selected === 'service' ? 0 : 8) +
      ' / ' +
      goodPay +
      '</b></div>' +
      [
        ['steady', l('Steady · 8 minimum, 12 for good service', '稳定 · 保底 8，优质服务 12')],
        [
          'service',
          l('Performance · 24 for good service, otherwise 0', '绩效 · 优质服务 24，否则为 0'),
        ],
      ]
        .map(([id, t]) => line('terms:' + id, (selected === id ? '✓ ' : '') + t))
        .join('') +
      small(
        l(
          'For the bonus, account for everyone and earn an A or S.',
          '需安排好每位旅客且评级 A 或 S，才能获得服务奖金。',
        ),
      ) +
      '<div class="termChoices"><strong>' +
      l('Flights until renewal', '续约前执飞班次') +
      '</strong><div class="officeTabs">' +
      termOptions
        .map((n) =>
          button(
            'duration:' + n,
            n + l(' flights', ' 班'),
            (c.durations?.[airline.id] || termLength) === n ? 'selected' : '',
            'aria-pressed="' + ((c.durations?.[airline.id] || termLength) === n) + '"',
          ),
        )
        .join('') +
      '</div>' +
      small(
        l(
          'Short terms let you renegotiate sooner. Finish 8 together for +60. Other flights do not count.',
          '短合约可更早洽谈续约。完成 8 班长约额外奖励 60 点。其他航班不计入。',
        ),
      ) +
      '</div>' +
      primary('stamp:' + airline.id, l('Stamp & sign · Free', '盖章签约 · 免费'), 'check') +
      line('airlines', l('Decline without penalty', '暂不签约 · 无惩罚'))
    )
  }
  return { identity, office, summary, staff, goalsView, preview, fees, terms }
}

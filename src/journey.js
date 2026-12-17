import { partnership, musicOffer } from './club.js'
import { jetSignature } from './international.js'
import { nextRank } from './progression.js'
import { nextBookings, scheduledPort, welcomes } from './career.js'
import {
  rank,
  rankBenefit,
  titles,
  gifts,
  readyGifts,
  expired,
  flownThisTerm,
  termFor,
  termLength,
  canReturnToA1,
  partners,
  offers,
  signed,
  nextGateLevel,
  partner,
} from './career.js'
import { ports, gates, costs } from './state.js'
import { reservedForGate } from './grant.js'

const color = (n) => '#' + n.toString(16).padStart(6, '0')
function profile(air) {
  if (air?.id === 'pacifica') return jetSignature()
  const ink = color(air?.ink ?? 0x113961),
    trim = color(air?.trim ?? 0xeaa544)
  return `<svg class="profile" aria-hidden="true" viewBox="0 0 220 75">
    <ellipse cx="112" cy="67" rx="88" ry="4" fill="#071f3730"/>
    <g stroke="#314458" stroke-width="3"><path d="M41 53v8m63-8v8"/><circle cx="41" cy="61" r="2.5"/><circle cx="104" cy="61" r="3.5"/></g>
    <path d="M154 36L182 6H195L192 37" fill="${ink}"/>
    <path d="M167 26L194 11L193 17L177 26" fill="${trim}"/>
    <path d="M8 47Q12 41 22 39Q30 26 48 26H143L202 36Q185 43 144 53Q138 55 112 55H42Q14 54 8 47" fill="white"/>
    <path d="M12 49Q31 43 73 43H174L156 48H71Q31 47 17 51" fill="${ink}"/>
    <path d="M22 39L33 31H43L40 38Z" fill="#13394c"/>
    ${Array.from({ length: 10 }, (_, i) => '<rect x="' + (61 + i * 8) + '" y="34" height="6" width="4" rx="2" fill="#2c5465"/>').join('')}
    <path d="M138 41L203 34L212 36L184 40Z" fill="${ink}"/>
    <path d="M93 44L136 52L139 56L88 51Z" fill="#bacfd7"/>
    <path d="M76 42Q98 39 115 50Q99 53 78 53L71 48Z" fill="${ink}"/>
    <path d="M81 42V53" stroke="${trim}" stroke-width="4"/>
    <path d="M75 34V61" stroke="#24405a" stroke-width="3" stroke-linecap="round"/></svg>`
}
export function journey(
  game,
  { l, icon, line, button, primary, h2, small, coin, level, upgrades, wings, hand },
) {
  const { s } = game,
    c = s.c,
    z = +game.opt.zh,
    stats = c.service,
    flight = partner(s.f.airline)
  const lv = l('Lv. ', '等级 '),
    available = offers(c),
    newOffer = available.find((a) => a.level === c.level)
  const next = nextGateLevel(c)
  const offerLabel =
    l('Airline contracts', '航司合约') +
    (available.length ? ' · ' + available.length + l(' available', ' 份待处理') : '')
  const access = () => line('airlines', offerLabel, 'plane')
  const bookingLabel = (air) => nextBookings(c, air) + l(' travelers', ' 位旅客')
  const back = () =>
    line(
      s.result ? 'debrief' : 'back',
      s.result ? l('Flight report', '航班报告') : l('Back to gate', '返回登机口'),
      'return',
    )
  function airlines() {
    return (
      h2(l('Airline contracts', '航司合约')) +
      partnership(s, l, line) +
      musicOffer(s, l, line) +
      (s.result && available.length && !Object.keys(c.signed || {}).length
        ? small(
            l(
              'Sign for free. Choose a partner flight or stay on your roster.',
              '免费签约。可选合作航班，也可照常值班。',
            ),
          )
        : '') +
      partners
        .map((a) => {
          const booked = signed(c, a),
            declined = !booked && !welcomes(c, a),
            locked = c.level < a.level || declined
          const status = locked
            ? a.gate && c.gates < 6
              ? 'B1 · ' + lv + a.level
              : declined
                ? l('Rebuild reputation', '恢复口碑')
                : lv + a.level
            : booked
              ? l('SIGNED', '已签约')
              : expired(c, a)
                ? l('TERM ENDED', '合约到期')
                : l('NEW', '新邀约')
          return `<section class="offerCard ${locked ? 'locked' : ''}" style="--air:${color(a.ink)}">
        <header><div>${small(a.name[z])}<b>${a.type}</b></div>${profile(a)}<span class="seal ${booked ? 'booked' : ''}">${status}</span></header>
        <div class="airbody"><b>${icon('plane', 16)} ${ports[scheduledPort(c, a)][z]}</b><small>${bookingLabel(a)} · ${a.id === 'aurora' && c.gates >= 2 ? l('Assign two managers and handle accessibility requests', '指派两名主管并安排无障碍协助') : a.case[z]}</small>
        ${locked ? '' : booked ? '<div class="signedInfo">' + l('Term ', '本期 ') + flownThisTerm(c.signed[a.id]) + '/' + termFor(c.signed[a.id]) + ' · ' + c.signed[a.id].flights + l(' flown overall', ' 班累计') + ' · ' + l('Trust ', '信任 ') + (c.signed[a.id].trust ?? 65) + '%</div>' : small(termLength + l(' flights per term', ' 班 / 期'))}
        ${locked ? '' : s.result ? (booked ? line('operate:' + a.id, l('Take guest flight', '执勤合作航班'), 'plane') : primary('sign:' + a.id, expired(c, a) ? l('Renew · Free', '免费续约') : l('Sign contract · Free', '免费签约'), 'check')) : booked ? '' : small(l('Sign after your shift', '班次结束后可签约'))}</div></section>`
        })
        .join('') +
      (s.result && canReturnToA1(c)
        ? line(
            'operate:quiet',
            l('Quiet A1 shift · Keep airline progress', '轻松值班 A1 · 保留航司进度'),
            'home',
          )
        : '') +
      (s.result ? line('next', l('Take regular shift', '普通班次'), 'plane') : '') +
      line('career', l('My airport', '我的机场'), 'map') +
      back()
    )
  }
  function career() {
    const tally = (n, t) => '<span><b>' + n + '</b>' + t + '</span>'
    const completed = c.bought.concat(c.works ? [c.works] : [])
    const reserve = reservedForGate(c)
    return `<section class="careerSky"><div>${wings}${level}${coin}</div>
      ${profile(flight)}<b>${flight?.name[z] || l('Skyward', '天际航空')} · ${s.f.gate}</b>
      <div class="terminalStrip">${gates.map((g, i) => '<b class="' + (g === s.f.gate ? 'here' : i < c.gates ? 'open' : '') + '">' + g + '</b>').join('')}</div></section>
      <div class="tallies">${tally(stats?.flights || 0, l('Flights', '执勤航班')) + tally(stats?.helped || 0, l('Travelers', '服务旅客')) + tally(c.gates + '/10', l('Gates', '登机口'))}</div>
      ${nextRank(c, l)}
      ${c.trainingPending ? trainingNote() : ''}
      ${reserve ? '<div class="reserveFlag">' + l('Saved for A1 · ', 'A1 预留 · ') + reserve + l(' credits', ' 点') + '</div>' : ''}
      ${line('office', next ? l('Goals for ', '查看解锁条件 · ') + gates[c.gates] : l('Airport reviews', '机场评价'), 'map')}
      ${rewardLink()}${access()}
      <div class="miniWorks">${Object.keys(upgrades)
        .map((key) =>
          button(
            s.result ? 'project:' + key : 'tasks',
            '<img alt="" src="' +
              document.getElementById('photo_' + key).src +
              '"><b>' +
              upgrades[key][0] +
              '</b><span>' +
              (completed.includes(key) ? icon('check', 17) : icon('money', 15) + costs[key]) +
              '</span>',
            '',
            s.result ? '' : 'disabled',
          ),
        )
        .join('')}</div>
      ${s.result ? line('upgrade', l('Improve airport', '升级机场'), 'arrow') : small(l('Build after your shift', '班次结束后可建设'))}${back()}`
  }
  function coaching(regular) {
    const r = s.result
    const justSigned = partner(r.signedNow)
    const renewal = available.find((a) => expired(c, a) && !c.deferredOffers?.[a.id])
    const offerB1 = available.find((a) => a.gate === 'B1' && !c.deferredOffers?.[a.id])
    const air = justSigned || offerB1 || renewal || available.find((a) => !c.deferredOffers?.[a.id])
    const build =
      !justSigned &&
      !renewal &&
      !c.works &&
      !c.bought.includes('gate') &&
      !s.tip &&
      !c.deferredGate &&
      c.credits >= costs.gate
    const act = (key, text) =>
      button(
        key,
        '<span>' + text + '</span>' + (s.guided === false ? icon('arrow') : hand),
        'primary',
      )
    const later = (key) => button(key, l('Later', '稍后'), 'defer')
    if (build) {
      const image = document.getElementById('photo_gate').src
      const balance = c.credits - costs.gate
      return (
        '<section class="fieldLesson" data-lesson="expandTip">' +
        '<div class="lessonHeader">' +
        small(
          c.bought.length
            ? l('MINA · A1 UPGRADE', '米娜 · A1 扩建')
            : l('MINA · FIRST UPGRADE', '米娜 · 首次扩建'),
        ) +
        later('later') +
        '</div>' +
        '<div class="lessonBody"><img src="' +
        image +
        '" alt=""><div><b>' +
        l('More room at A1', '扩大 A1 候机区') +
        '</b><span>' +
        l('7 seats · +8s per request', '新增 7 座 · 柜台服务多 8 秒') +
        '</span><strong>' +
        l('After purchase · ', '扩建后剩余 ') +
        balance +
        ' ' +
        l('credits', '点') +
        '</strong></div></div>' +
        act('buy:gate', l('Expand A1 · ', '扩建 A1 · ') + costs.gate + l(' credits', ' 点')) +
        '</section>' +
        regular
      )
    }
    if (!air) return regular
    const firstChoice = c.day === 1 && c.works === 'gate' && !justSigned && !renewal
    const where = ports[scheduledPort(c, air)][z]
    const renewing = expired(c, air)
    const badge = justSigned
      ? l('SIGNED', '签约成功')
      : renewing
        ? l('RENEW CONTRACT?', '续签合约？')
        : l('MINA · NEW CONTRACT', '米娜 · 新合约')
    return (
      '<section class="fieldLesson contractLesson"' +
      (!justSigned && !renewing ? ' data-lesson="offerTip"' : '') +
      '>' +
      '<div class="lessonHeader">' +
      small(badge) +
      (justSigned ? icon('check', 19) : later('later:' + air.id)) +
      '</div>' +
      '<div class="lessonBody"><div class="lessonPlane" style="background:' +
      color(air.ink) +
      '">' +
      profile(air) +
      '</div><div><b>' +
      air.name[z] +
      ' · ' +
      where +
      '</b><span>' +
      air.type +
      ' · ' +
      bookingLabel(air) +
      ' · ' +
      (air.id === 'aurora' && c.gates >= 2
        ? l('2 groups', '2 个团队')
        : air.id === 'pacifica'
          ? air.case[z]
          : scheduledPort(c, air) === air.renewalPort
            ? l('Medical support', '医疗协助')
            : air.case[z].split(' · ')[0]) +
      '</span><strong>' +
      (justSigned
        ? l('Your regular shift stays available.', '原班次保留，可自由选择。')
        : l('3, 5 or 8 flights · Regular shifts remain', '3、5 或 8 班 · 常规班次保留')) +
      '</strong></div></div>' +
      (firstChoice
        ? '<div class="firstChoice">' +
          button('next', l('Regular shift · Rush', '普通班次 · 高峰'), 'shiftChoice') +
          button('sign:' + air.id, l('View free offer', '查看免费合约'), 'offerChoice') +
          '</div>'
        : justSigned
          ? act('operate:' + air.id, l('Work flight to ', '执勤 · ') + where)
          : act(
              'sign:' + air.id,
              renewing ? l('Renew · Free', '免费续约') : l('Sign contract · Free', '免费签约'),
            )) +
      '</section>' +
      (firstChoice ? '' : regular)
    )
  }
  function trainingNote() {
    return (
      '<div class="prize trainingNote"><span class="trainingMark">' +
      icon('staff', 26) +
      '</span>' +
      '<span class="prizeCopy"><small>' +
      l('MINA · TRAINING IN PROGRESS', '米娜 · 培训进行中') +
      (s.result ? ' · +' + s.result.xp + ' XP' : '') +
      '</small><b>' +
      l(
        'Level 2 & ' + costs.gate + ' credits still available',
        '仍可升至 2 级并领取 ' + costs.gate + ' 点',
      ) +
      '</b><span>' +
      l(
        'Help a traveler and board everyone on a regular regional flight.',
        '普通支线航班中，帮助有需要的旅客并让全员登机。',
      ) +
      '</span></span></div>'
    )
  }
  function benefitNote(r) {
    const b = r.benefits
    if (!b) return ''
    const earned = [
      b.dual ? l('Neighbor support +', '邻门协助 +') + b.dual : '',
      b.care ? l('Cabin care +', '客舱服务 +') + b.care : '',
      b.partnership ? l('Airline trust +', '航司信任 +') + b.partnership : '',
    ].filter(Boolean)
    return '<div class="rankEarned">' + icon('check', 15) + earned.join(' · ') + '</div>'
  }
  function reward() {
    const r = s.result
    if (c.trainingPending) return trainingNote()
    const levelUp = r.previous != null && r.previous < c.level
    const extras = benefitNote(r)
    if (!levelUp && !r.unlocked) return extras
    const fresh = levelUp && newOffer
    const role = levelUp && rankBenefit(c.level, z)
    const heading =
      r.training === 'complete' || r.training === 'recovered'
        ? l('TRAINING COMPLETE', '培训完成')
        : role
          ? l('PROMOTED', '职位晋升')
          : levelUp
            ? l('LEVEL UP', '等级提升')
            : l('GATE EARNED', '新登机口')
    const text =
      [
        role,
        r.unlocked ? r.unlocked + l(' · Free gate', ' · 免费解锁') : '',
        fresh ? newOffer.name[z] + l(' offer', ' 邀约') : '',
      ]
        .filter(Boolean)
        .join(' · ') ||
      (next
        ? l('Next gate ', '下个登机口 ') + gates[c.gates] + l(' · Check goals', ' · 查看目标')
        : l('All gates open', '所有登机口已开放'))
    const party = game.celebrate
      ? '<div class="confetti" aria-hidden="true">' +
        Array.from(
          { length: 32 },
          (_, i) =>
            '<i style="left:' +
            (i % 2 ? 99 - 0.75 * i : 1 + 0.75 * i) +
            '%;--delay:' +
            ((i * 17) % 29) / 18 +
            's;--drift:' +
            (((i * 73) % 170) - 85) +
            'px"></i>',
        ).join('') +
        '</div>'
      : ''
    return (
      party +
      `<div class="prize promotionBadge${game.celebrate ? ' livePrize' : ''}"><span class="rank"><span>${wings}</span><strong>${levelUp ? c.level : r.unlocked}</strong></span><span class="prizeCopy"><small>${heading} · +${r.xp} XP</small><b>${levelUp ? rank(c.level, z) : l('New gate · ', '新登机口 · ') + r.unlocked}</b><span>${text}</span></span></div>` +
      extras
    )
  }
  function rewardLink() {
    const n = readyGifts(c).length
    return line(
      'rewards',
      l('Rewards Center', '奖励中心') + (n ? ' · ' + n + l(' to open', ' 份可领取') : ''),
      'gift',
    )
  }
  function rewards() {
    const available = readyGifts(c)
    const track = gates.map((g, i) => {
      const level = i * 2 + 1
      return [
        level,
        l('Gate ', '登机口 ') + g + (i >= c.gates ? l(' · Service goals', ' · 服务目标') : ''),
        i < c.gates,
      ]
    })
    for (const [level] of titles)
      if (rankBenefit(level, z))
        track.push([
          level,
          '<strong>' + rank(level, z) + '</strong> · ' + rankBenefit(level, z),
          c.level >= level,
        ])
    for (const a of partners)
      track.push([a.level, a.name[z] + ' · ' + ports[a.port][z], !!c.signed?.[a.id]])
    return (
      '<section class="awardHeader">' +
      wings +
      '<div>' +
      small(lv + c.level + ' · ' + c.xp + ' XP') +
      '<b>' +
      rank(c.level, z) +
      '</b></div>' +
      coin +
      '</section>' +
      (s.result || s.stage === 'arrival'
        ? line('observe:awards', l('Staff room display', '员工室荣誉陈列台'), 'gift')
        : '') +
      h2(l('Service awards', '服务成就')) +
      '<div class="giftList">' +
      [...available, ...gifts.filter((g) => !available.includes(g))]
        .map((g) => {
          const open = c.claimed?.[g.id],
            ready = available.includes(g)
          return (
            '<div class="giftRow ' +
            (open ? 'collected' : ready ? 'eligible' : '') +
            '">' +
            '<i class="giftBox ' +
            (game.justOpened === g.id ? 'unwrap' : '') +
            '">' +
            (open ? icon('check', 21) : icon('gift', 25)) +
            '</i><div><b>' +
            g.name[z] +
            '</b><span>' +
            g.help[z] +
            (g.id === 'arrivals' ? '　' + (c.service?.arrivalTopics?.length || 0) + '/3' : '') +
            '</span></div>' +
            (ready
              ? button('claim:' + g.id, l('Open', '领取') + ' +' + g.value, 'openGift')
              : '<strong>' + (open ? l('Claimed', '已领取') : '+' + g.value) + '</strong>') +
            '</div>'
          )
        })
        .join('') +
      '</div>' +
      (s.result ? line('upgrade', l('Airport upgrades', '机场升级'), 'arrow') : '') +
      h2(l('Career milestones', '职业里程碑')) +
      '<div class="rewardTrack">' +
      track
        .sort(([a], [b]) => a - b)
        .map(
          ([n, text, done = n <= c.level]) =>
            '<div class="' +
            (done ? 'achieved' : '') +
            '"><b>' +
            lv +
            n +
            '</b><span>' +
            text +
            '</span>' +
            (done ? icon('check') : icon('plane', 16)) +
            '</div>',
        )
        .join('') +
      '</div>' +
      back()
    )
  }
  return { career, airlines, access, reward, coaching, rewards, rewardLink }
}

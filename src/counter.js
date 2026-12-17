import { order, waiting, options, portCodes, fill, bonus, challenge } from './service.js'
import lines from './lines.json'
import { ports } from './state.js'
import { careDesk, careDone } from './passengerCare.js'
const cup = (i) => `<svg width="40" height="46" viewBox="0 0 60 66" aria-hidden="true">
<ellipse cx="29" cy="60" rx="17" ry="3" fill="#0e2b4222"/>
<path d="M11 12H49L44 58Q30 63 16 58Z" fill="#fff6de" stroke="#ac7942" stroke-width="1.5"/>
<path d="m13 27 34 0-2 19-30 0Z" fill="${['#106656', '#b54835', '#648539'][i]}"/>
<path d="M8 10h43v8H8zM12 5h35v6H12z" fill="#28404b"/><circle cx="30" cy="36" r="6" fill="#ffe8a1"/></svg>`
const pastry = (i) =>
  `<svg width="48" height="46" viewBox="0 0 64 60" aria-hidden="true"><ellipse cx="32" cy="51" rx="24" ry="4" fill="#0e2b4222"/>${i ? '<path d="M12 26h40l-6 26H18Z" fill="#c26131"/><path d="M21 32l3 18m8-17v17m10-18-3 18" stroke="#ffbc71" stroke-width="3"/><path d="M12 33Q0 18 14 15Q18 3 32 7Q46 2 51 17Q62 17 53 33Z" fill="#84472d"/><g fill="#461f19"><circle cx="20" cy="21" r="3"/><circle cx="32" cy="15" r="3"/><circle cx="41" cy="25" r="3"/></g>' : '<g fill="#ee9930" stroke="#b86021" stroke-width="2"><path d="M18 25Q1 32 7 51L25 33M45 23Q63 32 56 51L40 34"/><path d="M12 30Q8 9 33 16L26 39Z"/><path d="M52 30Q56 9 31 16L38 39Z"/><path d="M19 14Q32 4 45 14L37 36H26Z" fill="#ffbd53"/></g>'}</svg>`
export function counters(game, { l, name, pic, button, icon, primary, line, small, hint }) {
  const { s } = game,
    z = +game.opt.zh
  const jobs = waiting(s)
  const opened = jobs.find((j) => j.id === game.job)
  const title = (j) =>
    ({
      power: l('Boarding pass', '登机牌'),
      tag: l('Bag tag', '行李牌'),
      quiet: l('Quiet seat', '安静座位'),
      guide: l('Transfer map', '转机地图'),
    })[j.kind]
  const alert = () =>
    jobs.length && s.stage === 'boarding'
      ? button(
          'request:' + jobs[0].id,
          `${pic(jobs[0].id)}<span>${small(l('DESK', '柜台') + ' · <time class="seconds"></time>')}<b>${name(jobs[0].id)}</b><i><em class="remaining"></em></i></span>${icon('arrow', 16)}`,
          'ringBell',
        )
      : ''
  function puzzle(j) {
    const { cards, limit, express } = challenge(s, j)
    const t = l(' min', ' 分钟')
    const routes = l(['Shuttle', 'Tram', 'Bus'], ['接驳车', '小火车', '巴士'])
    const chosen = cards[j.pick]
    const feedback = !chosen
      ? ''
      : express
        ? chosen.b <= limit
          ? l('Standard works here.', '普通转运来得及。')
          : l('Even express is too late.', '加急也来不及。')
        : chosen.a +
          ' + ' +
          chosen.b +
          ' = ' +
          (chosen.a + chosen.b) +
          t +
          ' · ' +
          l('Too late', '来不及')
    return (
      '<div class="match">' +
      pic(j.id) +
      '<b>' +
      name(j.id) +
      '</b><span class="seconds"></span></div><div class="jobClock"><em class="remaining"></em></div>' +
      '<div class="puzzleLimit">' +
      icon(express ? 'bag' : 'plane', 24) +
      (express
        ? j.bagTag || l('One express tag', '一张加急牌')
        : l('Catch the connection', '赶上转机')) +
      '<b>' +
      limit +
      t +
      '</b></div>' +
      '<p class="quizPrompt">' +
      (express
        ? l('Which bag needs express to make it?', '哪个行李箱必须加急才能赶上？')
        : l('Wait + ride must fit. Pick a route.', '等待加车程不能超时，选一条路线。')) +
      '</p>' +
      '<div class="routeCards">' +
      cards
        .map(({ key, i, a, b }) =>
          button(
            'issue:' + key,
            '<strong>' +
              (express ? icon('bag', 24) + ' ' + ['A', 'B', 'C'][i] : routes[i]) +
              '</strong><span>' +
              (express ? l('Regular', '普通') : l('Wait', '等待')) +
              ' <b>' +
              (express ? b : a) +
              '</b></span><span>' +
              (express ? l('Express', '加急') : l('Ride', '车程')) +
              ' <b>' +
              (express ? a : b) +
              '</b></span>',
            j.pick === i ? 'missedRoute' : '',
          ),
        )
        .join('') +
      '</div>' +
      (feedback ? hint(feedback) : '')
    )
  }
  function request() {
    if (!opened) return successful()
    const j = opened,
      id = j.id,
      p = s.ps[id],
      type = j.kind
    if (j.puzzle) return puzzle(j)
    if (j.special) {
      const others = jobs.filter((o) => o !== j)
      return (
        careDesk(s, j, { l, pic, name, hint, button, primary }) +
        (others.length
          ? '<div class="jobLine">' +
            others
              .map((o) => button('request:' + o.id, pic(o.id) + name(o.id).split(' ')[0]))
              .join('') +
            '</div>'
          : '')
      )
    }
    const clue = {
      guide: l('Choose a connection map for the arrival airport.', '选择目的地机场的转机地图。'),
      power: l('Match the printed pass to the seat on file.', '找出与预订座位一致的登机牌。'),
      tag:
        (j.bagTag ? j.bagTag + ' · ' : '') +
        l('Tag the bag for the arrival airport.', '选择正确的到达机场行李牌。'),
      quiet: l('Choose the seat away from boarding noise.', '选一个远离登机队伍的座位。'),
    }[type]
    const items = options(s, j)
      .map((choice, i) => {
        const captions =
          type === 'power'
            ? [choice, s.f.number]
            : type === 'quiet'
              ? {
                  quiet: s.c.bought.includes('hall')
                    ? [l('Sky lounge', '云端厅'), l('Quiet zone', '安静区')]
                    : [l('Window', '窗边'), l('West side', '西侧')],
                  lane: [l('Scanner', '扫码器'), l('Gate queue', '登机队伍')],
                  shop: [l('Café', '咖啡厅'), l('Grinder', '磨豆机')],
                }[choice]
              : [portCodes[choice], ports[choice][z]]
        return button(
          'issue:' + choice,
          `<small>${type === 'power' ? name(id) : title(j)}</small><strong>${captions[0]}</strong><span>${captions[1]}</span><i></i>`,
          'paper p' + i,
        )
      })
      .join('')
    return `<div class="jobLine">${jobs.map((o) => button('request:' + o.id, pic(o.id) + name(o.id).split(' ')[0], o === j ? 'sel' : '')).join('')}</div>
  <div class="jobClock"><em class="remaining"></em></div>
  <p class="quote">“${lines[type][z]}”</p>
  <div class="match"><b>${name(id)}</b><strong>${ports[s.f.port][z]} · ${p.seat}</strong><span class="seconds"></span></div>
  ${hint(clue)}<div class="papers">${items}</div>
  ${j.attempts ? hint(l('That won’t match. Try again before the kiosk takes over.', '信息不符。请在自助机接手前重试。')) : hint(l('Select one to hand it over. Self-service is the backup.', '选择正确选项交给旅客。超时后可前往自助机办理。'))}
  `
  }
  function successful() {
    const j = s.jobs?.find((o) => o.id === game.job)
    const response = j?.earned && j.special ? hint(careDone(j, l)) : ''
    return (
      `<div class="gotIt">${j ? pic(j.id) : ''}<h2>${j?.earned ? (j.puzzle === 'transfer' ? l('Connection saved!', '能赶上转机了！') : j.puzzle === 'express' ? l('Express tag sent!', '已发送加急牌！') : l('Thank you!', '谢谢你！')) : l('Using self-service', '已转自助办理')}</h2>
   ${j?.earned ? '<b>+' + j.earned + ' ' + l('credits', '点数') + '</b>' : ''}</div>` +
      response +
      (jobs.length ? primary('request:' + jobs[0].id, l('Next traveler', '下一位旅客')) : '') +
      line('back', l('Back to gate', '返回登机口'))
    )
  }
  function cafe() {
    const ticket = order(s),
      t = s.tray || {},
      count = s.cups ?? +!!s.extra,
      full = count >= ticket.max
    const drink = [l('Latte', '拿铁'), l('Cocoa', '热可可'), l('Tea', '茶')],
      food = [l('Croissant', '牛角包'), l('Muffin', '松饼')]
    const to = [
      l('Mina · Gate team', '米娜 · 登机组'),
      l('Baggage team', '行李组'),
      l('Flight crew', '机组人员'),
    ][count]
    if (full)
      return (
        `<div class="gotIt">${icon('check', 54)}<h2>${l('Ready for pickup!', '订单已备好！')}</h2><b>+${count * 20} ${l('credits', '点数')}</b></div>` +
        hint(lines.coffee[z]) +
        primary('back', l('Done', '完成'), 'check')
      )
    return `<div class="slip">${small(l('PINE & CO.   /   TO GO ', '松岭咖啡 · 外带 ') + (count + 1) + ' / ' + ticket.max)}<h2>${to}</h2>
  <b>${drink[ticket.drink]} &nbsp; + &nbsp; ${food[ticket.food]}</b></div>
  <div class="till">${drink.map((d, i) => button('pour:' + i, cup(i) + d, t.drink === i ? 'sel' : '', t.start != null ? 'disabled' : '')).join('')}</div>
  <div class="pourGauge"><i></i><em id="pourBar"></em></div>
  ${t.start != null ? primary('pour:' + t.drink, l('Stop in the green', '在绿色区停止'), 'pause') : hint({ short: l('A little short. Pour again.', '倒得不够，请重试。'), spill: l('Overflow! Try a fresh cup.', '溢出来啦！再试一次。'), good: l('Perfect pour. Pack the pastry.', '刚刚好！请打包点心。'), check: l('Check the order before handing it over.', '请核对订单再交给顾客。') }[t.feedback] || l('Choose a drink. Tap Stop in the green zone.', '选择饮料，在绿色区点停止。'))}
  <div class="till">${food.map((d, i) => button('pack:' + i, pastry(i) + d, t.food === i ? 'sel' : '')).join('')}</div>
  ${primary('handoff', l('Hand over tray · +20', '交付餐盘 · +20'), 'check', !t.fill || t.food == null)}
  `
  }
  return { request, alert, cafe }
}
export function updateCounters(s, game) {
  const job = waiting(s).find((j) => game.panel !== 'request' || j.id === game.job)
  if (job) {
    document.querySelectorAll('.seconds').forEach((o) => {
      const left = Math.max(0, Math.ceil(job.due - s.elapsed))
      const label = left + (game.opt.zh ? '秒' : 's')
      if (o.textContent !== label) o.textContent = label
      o.classList.toggle('hurry', left <= 8)
    })
    document
      .querySelectorAll('.remaining')
      .forEach(
        (o) =>
          (o.style.transform =
            'scaleX(' + Math.max(0, (job.due - s.elapsed) / (job.due - job.ready)) + ')'),
      )
  }
  const fillBar = document.getElementById('pourBar')
  if (fillBar) fillBar.style.transform = 'scaleX(' + fill(s.tray || {}, s.elapsed) / 1.2 + ')'
}

import { networkBoard } from './network.js'
import { incidentLink } from './incident.js'
import { arrivalLink } from './arrivalCall.js'
import { traffic } from './bookings.js'
import { loadCount, capacity } from './bags.js'
import { partner } from './career.js'
import { boarded, finalCall, nowTime, ports, total } from './state.js'

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => entities[c])
const symbols = {
  watch: 'M3 12Q12-2 21 12Q12 26 3 12ZM15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0Z',
  walk: 'M15 4a1.5 1.5 0 1 1-3 0a1.5 1.5 0 1 1 3 0M6 13l2-4 5-2 2 5 4 1m-6-6-2 7 5 3v5m-5-8-2 5-4 2',
  next: 'm9 5 7 7-7 7',
  check: 'm4 12 5 5L20 6',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
}
const icon = (name, size = 17) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${symbols[name]}"/></svg>`

// Present live flight records without creating another timer or counting a scan as a boarding.
export function rosterUI(s, zh, mode) {
  const n = s.neighbor
  if (!n) return ''
  const z = zh ? 1 : 0
  const l = (en, cn) => (zh ? cn : en)
  const gate = escape(n.f.gate)
  if (mode === 'report') {
    if (!(n.income > 0)) return ''
    return `<div class="row"><div>${gate} · ${escape(n.lastDeparture?.number || n.f.number)} ${l('departures', '离港收入')} ×${n.departures || 1}</div><b>+${escape(n.income)}</b></div>`
  }
  const phases = {
    inbound: l('Taxiing in', '滑入机位'),
    unloading: l('Arrivals', '旅客下机'),
    service: l('Cabin service', '客舱整备'),
    arrival: l('Preparing', '准备中'),
    boarding: l('Boarding', '登机中'),
    closed: l('Gate closed', '已停止登机'),
    departed: l('Departed', '已离港'),
    cancel: l('Cancelled', '已取消'),
  }
  const inbound = n.from && ['inbound', 'unloading', 'service'].includes(n.stage)
  const live = inbound ? n.from : n.f
  const neighborStatus = phases[n.stage] ?? '—'
  const load = (flight) =>
    inbound ? (n.arrived || 0) + '/' + n.arrivals.length : boarded(flight) + '/' + total(flight)
  const city = (f) => escape(ports[f.port]?.[z] ?? '—')
  if (mode === 'hud') {
    if (s.watchNeighbor) return ''
    const title = [
      l('Live flights', '实时航班'),
      gate,
      escape(live.number),
      city(live),
      neighborStatus,
      load(n),
    ].join(' · ')
    return `<button class="rosterChip" data-go="roster" aria-label="${title}" title="${title}">
      <b>${gate}</b><span>${neighborStatus}</span><strong>${load(n)}</strong>${icon('next', 13)}
    </button>`
  }
  if (mode !== 'page') return ''

  function card(flight, own) {
    const { f, stage, departure } = flight
    const cancelled = stage === 'cancel' || !!flight.report
    const count = cancelled ? Object.keys(flight.arrangements).length : boarded(flight)
    const status = cancelled
      ? phases.cancel
      : own && finalCall(s)
        ? l('Final call', '最后召集')
        : phases[stage]
    const name = partner(f.airline)?.name[z] ?? l('Skyward', '天际航空')
    const staff = own
      ? s.cover
        ? l('Mina covering', '米娜代班')
        : l('You', '你')
      : l('Gate team', '登机组')
    // The player's departure is set only when boarding opens. No guessed times.
    const time = cancelled || !Number.isFinite(departure) ? '—' : nowTime(s.f.start + 2 * departure)
    return `<section class="rosterCard ${own ? 'assignedFlight' : 'adjacentFlight'}">
      <div class="rosterCaption"><span>${own ? l('Your flight', '你的航班') : l('Neighboring gate', '相邻登机口')}</span><b>${escape(status)}</b></div>
      <div class="rosterRoute">
        <b>${escape(f.gate)}</b>
        <div><strong>${city(f)}</strong><span>${escape(f.number)} · ${escape(name)}</span></div>
        <div><span>${l('Departure', '离港时间')}</span><time>${time}</time></div>
      </div>
      <div class="rosterDetails"><span>${l('Staff', '值班')} · ${staff}</span>
        <strong>${count}/${total(flight)} ${cancelled ? l('rebooked', '已改签') : l('aboard', '已登机')}</strong>
      </div>
      <meter min="0" max="${total(flight)}" value="${count}" aria-label="${cancelled ? l('Rebooked', '已改签') : l('Aboard', '已登机')}"></meter>
      ${cancelled ? '' : `<div class="rosterDetails"><span>${l('Checked bags', '托运行李')}</span><strong>${loadCount(flight)}/${capacity(flight)} ${l('in hold', '件在货舱')}</strong></div>`}
    </section>`
  }
  const states = {
    waiting: l('Waiting', '候机'),
    approach: l('Approaching', '正在前往登机口'),
    queued: l('In line', '排队中'),
    scan: l('Scanning', '扫码中'),
    passing: l('To aircraft', '前往飞机'),
    aboard: l('Aboard', '已登机'),
  }
  const list = n.ps
    .map((p) => {
      const name = escape(zh ? p.zh || p.name : p.name)
      const checked = p.state === 'aboard'
      const seat = p.seat ? `<b>${escape(p.seat)}</b> ` : ''
      const tags = p.checked?.length
        ? p.checked.map((b) => escape(b.tag)).join(' · ')
        : l('No checked bags', '无托运行李')
      return `<li><span>${seat}${name}<br><small>${tags}</small></span><span${checked ? ' class="rosterAboard"' : ''}>${checked ? icon('check', 14) : ''}${states[p.state] ?? l('At gate', '在登机口')}</span></li>`
    })
    .join('')
  const volume = traffic(s.c)
  return `<div class="rosterBoard">
    <div class="rosterHeading"><h2>${l('Live flights', '实时航班')}</h2>
      <span>${icon('clock', 15)}<time data-clock>${nowTime(s.clock)}</time></span>
    </div>
    ${volume ? '<div class="rosterDetails"><strong>' + (volume === 'holiday' ? l('Holiday rush', '圣诞出行高峰') : l('Peak travel day', '出行高峰日')) + '</strong><span>' + l('Watch both queues', '留意两个登机口的队伍') + '</span></div>' : ''}
    ${card(s, true)}
    ${incidentLink(s, l)}
    ${arrivalLink(s, l)}
    ${inbound ? `<div class="rosterDetails"><span>${gate} · ${l('From ', '来自 ')}${city(live)} · ${escape(live.number)}</span><strong>${load(n)} ${l('arrived', '人已到达')}</strong></div>` : ''}
    ${card(n, false)}

    <!--coordination-->
    <div class="rosterActions">
      ${n.departures ? `<small>${n.departures} ${l('departures', '班已离港')} · ${n.arrived || 0} ${l('arrivals', '人已到达')}</small>` : ''}
${`<button class="rosterWatch" data-go="watchNeighbor">${icon('watch')}${l('Watch ', '查看 ')}${gate}</button>`}
      <button data-go="walkNeighbor">${icon('walk')}${l('Walk to ', '步行至 ')}${gate}</button>
    </div>
    ${networkBoard(s, l)}
    <details class="rosterNames">
      <summary>${gate} · ${l('Passenger list', '旅客名单')} (${n.ps.length})</summary>
      <ul>${list}</ul>
    </details>
  </div>`
}

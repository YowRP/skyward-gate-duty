// Additional stands use the assignment clock. The player's gate and their
// full-detail neighbor are never represented or billed here.
import { gates } from './layout.js'
import { ports } from './state.js'
import { traffic } from './bookings.js'

const services = {
  regional: { code: 'SW', capacity: 10, arrival: 3, departure: 7, period: 187 },
  commuter: { code: 'SW', capacity: 18, arrival: 5, departure: 11, period: 193 },
  cargo: { code: 'SF', capacity: 12, arrival: 5, departure: 14, period: 206 },
  executive: { code: 'EV', capacity: 6, arrival: 6, departure: 13, period: 262 },
}
const purpose = {
  regional: [
    ['Regional departures', '支线客运'],
    ['Mountain connection', '山区接驳'],
  ],
  commuter: [
    ['City shuttle', '城际快线'],
    ['Connecting service', '联程客运'],
  ],
  cargo: [
    ['Express parcels', '加急快件'],
    ['Fresh produce', '生鲜运输'],
  ],
  executive: [
    ['Festival artists', '艺术节演出团'],
    ['Visiting team', '来访代表团'],
  ],
}
const stageNames = {
  inbound: ['Taxiing in', '滑入机位'],
  unloading: ['Unloading', '卸载中'],
  service: ['Ground service', '地勤整备'],
  boarding: ['Boarding', '登机中'],
  loading: ['Loading', '装运中'],
  ready: ['Doors closed', '舱门已关'],
  departure: ['Taxiing out', '滑出机位'],
  away: ['Stand clear', '机位空闲'],
}
const addTime = (a, b) => Math.round((a + b) * 1e7) / 1e7
const roles = ['regional', 'commuter']
function plan(r, c) {
  const f = services[r.kind]
  const seed = c.day * 17 + r.slot * 23 + r.sequence * 7
  const demand = traffic(c)
  const freight = r.kind === 'cargo'
  const n =
    demand === 'holiday'
      ? f.capacity
      : f.capacity - (seed % (demand === 'peak' ? 2 : r.kind === 'commuter' ? 5 : 3))
  const totalIn = freight ? 4 + (seed % 4) : r.kind === 'executive' ? 2 + (seed % 3) : n - 2
  const no = 1000 + r.slot * 500 + ((c.day * 26 + r.sequence * 2) % 498)
  r.flight = f.code + ' ' + no
  r.origin = (seed + 4) % 9
  r.destination = (seed + 7) % 9
  r.inbound = f.code + ' ' + (no - 1)
  r.purpose = seed % 2
  r.capacity = f.capacity
  r.crew = {
    lead: ['Yun', 'Liv', 'Kai', 'Bo', 'Jin', 'Emi', 'Ava', 'Dan', 'May', 'Eli', 'Kim', 'Lee'][
      r.slot
    ],
    preparation: 0,
    scanned: 0,
    loaded: 0,
    unloaded: 0,
  }
  const ref = r.gate + '-' + c.day + '-' + r.sequence + '-'
  // Each passenger clears the scanner, then has time to reach the cabin.
  // Cargo has a corresponding owner reference for every pallet.
  r.manifest = Array.from({ length: n }, (_, id) => ({
    ref: ref + (freight ? 'F' : 'P') + id,
    seat: freight ? null : 1 + Math.floor(id / 2) + 'AB'[id % 2],
    start: freight ? 58 + id * 6 : 69 + id * (57 / (n - 1)),
    state: 'waiting',
  }))
  r.incoming = Array.from({ length: totalIn }, (_, id) => ({
    ref: ref + 'I' + id,
    start: freight ? 24 + id * 4 : 24 + (id * 23) / totalIn,
  }))
  r.loads = freight ? n : Math.max(2, n - 1 + (seed % 3))
  r.aboard = 0
}
function update(r) {
  const age = r.age
  const cargo = r.kind === 'cargo'
  const c = r.crew
  r.stage =
    age < 20
      ? 'inbound'
      : age < 55
        ? 'unloading'
        : age < (cargo ? 58 : 69)
          ? 'service'
          : age < 146
            ? cargo
              ? 'loading'
              : 'boarding'
            : age < 150
              ? 'ready'
              : age < 174
                ? 'departure'
                : 'away'
  c.preparation = Math.max(0, Math.min(100, Math.floor((100 * (age - 32)) / 25)))
  c.scanned = c.unloaded = r.aboard = 0
  for (const p of r.incoming) {
    p.through = age >= p.start + (cargo ? 4 : 8)
    if (p.through) c.unloaded++
  }
  for (const p of r.manifest) {
    p.state = age < p.start ? 'waiting' : age < p.start + (cargo ? 4 : 8) ? 'passing' : 'aboard'
    if (p.state !== 'waiting') c.scanned++
    if (p.state === 'aboard') r.aboard++
  }
  c.loaded = cargo
    ? r.aboard
    : Math.max(0, Math.min(r.loads, Math.floor(((age - 47) * r.loads) / 85)))
}
function newStand(c, gate, slot, kind, age) {
  const stand = { gate, slot, kind, sequence: 0, age, income: 0, departures: 0, landings: 0 }
  plan(stand, c)
  update(stand)
  return stand
}
export function initNetwork(s) {
  if (s.result || s.c.gates < 3 || !s.neighbor) return
  if (s.network && s.network.primary === s.f.gate && s.network.near === s.neighbor.f.gate) return
  const c = s.c
  const stands = []
  for (let i = 0; i < c.gates && i < gates.length; i++) {
    const gate = gates[i]
    if (gate === s.f.gate || gate === s.neighbor.f.gate) continue
    const phase = (i * 41 + c.day * 9 + 37) % 153
    stands.push(newStand(c, gate, i, i >= 5 ? 'commuter' : 'regional', phase))
  }
  stands.push(newStand(c, 'F1', 10, 'cargo', 62 + ((c.day * 7) % 24)))
  if (c.gates >= 5) stands.push(newStand(c, 'V1', 11, 'executive', 80 + (c.day % 14)))
  s.network = {
    primary: s.f.gate,
    near: s.neighbor.f.gate,
    stands,
    receipts: [],
    clock: s.elapsed || 0,
  }
}
function bill(net, r, what, at) {
  const incoming = what === 'arrival'
  const amount = services[r.kind][what]
  const count = incoming ? r.incoming.length : r.aboard
  const ticket = {
    at,
    gate: r.gate,
    kind: r.kind,
    what,
    flight: incoming ? r.inbound : r.flight,
    count,
    amount,
  }
  r.income += amount
  r[incoming ? 'landings' : 'departures']++
  let k = net.receipts.length
  while (
    k > 0 &&
    (net.receipts[k - 1].at > at ||
      (net.receipts[k - 1].at === at && net.receipts[k - 1].gate > ticket.gate))
  )
    k--
  net.receipts.splice(k, 0, ticket)
  // Saved totals cover the entire shift even after the live log rolls over.
  if (net.receipts.length > 64) net.receipts.shift()
}
export function advanceNetwork(s, dt) {
  const net = s.network
  if (!net || s.result || !(dt > 0) || !Number.isFinite(dt)) return
  const until = addTime(net.clock, dt)
  for (const r of net.stands) {
    let t = net.clock
    const period = services[r.kind].period
    while (t < until) {
      const age = r.age
      const step = Math.min(period - age, until - t)
      const at = addTime(t, step)
      r.age = addTime(age, step)
      update(r)
      if (age < 20 && r.age >= 20) bill(net, r, 'arrival', addTime(t, 20 - age))
      if (
        age < 174 &&
        r.age >= 174 &&
        r.aboard === r.manifest.length &&
        r.crew.loaded === r.loads &&
        r.crew.preparation === 100
      )
        bill(net, r, 'departure', addTime(t, 174 - age))
      if (r.age >= period) {
        r.sequence++
        r.age = 0
        plan(r, s.c)
        update(r)
      }
      t = at
    }
  }
  net.clock = until
}
export function settleNetwork(s, ledger) {
  if (!s.network) return
  const totals = {}
  for (const r of s.network.stands) {
    const key = roles.includes(r.kind) ? 'network' : r.kind
    if (r.income) totals[key] = (totals[key] || 0) + r.income
  }
  Object.assign(ledger, totals)
}
const signed = (n) => '+' + n
const stageText = (r, l) =>
  r.stage === 'unloading' && r.kind !== 'cargo'
    ? l('Arrivals', '旅客下机')
    : l(...stageNames[r.stage])
const trafficLabel = (r, l) => l(...purpose[r.kind][r.purpose])
const arrival = (r) => ['inbound', 'unloading'].includes(r.stage)
const color = (r) =>
  r.kind === 'cargo' ? 'freight' : r.kind === 'executive' ? 'charter' : 'passenger'
const title = (r, l) => l(...ports[arrival(r) ? r.origin : r.destination])
const flight = (r) => (arrival(r) ? r.inbound : r.flight)
function workload(r, l) {
  if (r.stage === 'away')
    return l('Next taxi in ', '下个航班滑入 ') + Math.ceil(services[r.kind].period - r.age) + 's'
  if (r.stage === 'service') return l('Crew ', '整备 ') + r.crew.preparation + '%'
  if (arrival(r))
    return (
      r.crew.unloaded +
      '/' +
      r.incoming.length +
      ' ' +
      l(r.kind === 'cargo' ? 'unloaded' : 'arrivals', r.kind === 'cargo' ? '已卸' : '到达')
    )
  return (
    r.aboard +
    '/' +
    r.manifest.length +
    ' ' +
    l(r.kind === 'cargo' ? 'pallets' : 'aboard', r.kind === 'cargo' ? '托盘' : '登机')
  )
}
export function networkBoard(s, l) {
  if (!s.network) return ''
  const sorted = [...s.network.stands].sort(
    (a, b) => +roles.includes(a.kind) - +roles.includes(b.kind),
  )
  return (
    '<section class="networkBoard"><h3>' +
    l('Other stands', '其他机位') +
    '<small>' +
    l('Live · tap to watch', '实时 · 点击查看') +
    '</small></h3>' +
    sorted
      .map(
        (r) =>
          '<button type="button" data-go="watchNeighbor:network-' +
          r.gate +
          '" class="networkLeg ' +
          color(r) +
          '"><b>' +
          r.gate +
          '</b><span><strong>' +
          flight(r) +
          ' · ' +
          title(r, l) +
          '</strong><small>' +
          trafficLabel(r, l) +
          '</small></span><span><strong>' +
          stageText(r, l) +
          '</strong><small>' +
          workload(r, l) +
          '</small></span><i>›</i></button>',
      )
      .join('') +
    '</section>'
  )
}
export function selectedStand(s) {
  return s.network?.stands.find((r) => s.watchNeighbor === 'network-' + r.gate)
}
export function networkCameraUI(s, l, remaining) {
  const r = selectedStand(s)
  const back =
    '<button type="button" data-go="watchNeighbor:back" class="camButton walkOut">↩ ' +
    l('Back to ', '返回 ') +
    s.f.gate +
    '</button>'
  if (!r) return '<div class="cameraDock">' + back + '</div>'
  const load = l('Load ', '装载 ') + r.crew.loaded + '/' + r.loads
  return (
    '<div class="liveView networkView"><div class="otherTicket"><button data-go="roster" class="otherFlight ' +
    color(r) +
    '"><b>' +
    r.gate +
    '</b><span><small>' +
    flight(r) +
    ' · ' +
    title(r, l) +
    '</small><strong>' +
    trafficLabel(r, l) +
    '</strong></span><em>' +
    stageText(r, l) +
    '<small>' +
    workload(r, l) +
    '</small></em></button>' +
    (s.stage === 'boarding'
      ? '<div class="myTimer"><b>' +
        s.f.gate +
        '</b> <strong id="left">' +
        remaining +
        '</strong></div>'
      : '') +
    '<button data-go="pause" aria-label="' +
    l('Pause', '暂停') +
    '" class="camButton">Ⅱ</button></div>' +
    '<div class="networkDock"><div class="networkStrip">' +
    l('Lead ', '主管 ') +
    l(
      r.crew.lead,
      ['芸', '莉芙', '凯', '博', '金', '美惠', '艾娃', '丹', '梅', '伊莱', '金', '李'][r.slot],
    ) +
    ' · ' +
    load +
    ' · ' +
    l('Fees ', '服务费 ') +
    signed(r.income) +
    '</div><div class="cameraDock"><button data-go="roster" class="camButton">' +
    l('Flights', '航班') +
    '</button>' +
    back +
    '</div></div></div>'
  )
}
export function networkReport(s, l) {
  const net = s.network
  if (!net?.receipts.length) return ''
  const income = net.stands.reduce((n, r) => n + r.income, 0)
  const category = (kind) =>
    kind === 'cargo'
      ? l('Cargo', '货运')
      : kind === 'executive'
        ? l('Charter', '包机')
        : l('Other gates', '其他登机口')
  return (
    '<details class="networkReport"><summary>' +
    l('Other stands', '其他机位') +
    ' · ' +
    signed(income) +
    '</summary>' +
    net.stands
      .map(
        (r) =>
          '<p><b>' +
          r.gate +
          ' · ' +
          category(r.kind) +
          '</b><span>' +
          r.landings +
          l(' in · ', ' 到达 · ') +
          r.departures +
          l(' out', ' 离港') +
          '</span><b>' +
          signed(r.income) +
          '</b></p>',
      )
      .join('') +
    '<small>' +
    l('Latest movements', '最近动态') +
    '</small>' +
    net.receipts
      .slice(-4)
      .reverse()
      .map(
        (t) =>
          '<p><b>' +
          t.gate +
          ' · ' +
          t.flight +
          '</b><span>' +
          (t.what === 'arrival' ? l('Arrived', '到达') : l('Departed', '离港')) +
          ' · ' +
          t.count +
          '</span><b>' +
          signed(t.amount) +
          '</b></p>',
      )
      .join('') +
    '</details>'
  )
}

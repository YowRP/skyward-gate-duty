import { nowTime, ports, total } from './state.js'
import { briefingRows } from './roomFittings.js'

const safe = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';')

export function dayRoster(s, zh = false) {
  const l = (en, cn) => (zh ? cn : en)
  const stamp = (sec) => (Number.isFinite(sec) ? nowTime(s.f.start + Math.floor(sec * 2)) : null)
  const waiting = s.checkIn === 'waiting'
  const rows = briefingRows(s, zh)
  const disruption = s.stage === 'cancel' || s.report
  const primary = s.f.gate + ' · ' + s.f.number
  const phases = [
    {
      id: 'start',
      time: stamp(0),
      text: waiting
        ? l('Meet Mina and clock in', '与米娜会合，打卡上班')
        : l('Clocked in', '已打卡上班'),
      complete: !waiting,
    },
    {
      id: 'prep',
      time: l('Prep', '准备'),
      text: primary + ' · ' + l(...ports[s.f.port]) + ' · ' + total(s) + l(' travelers', ' 位旅客'),
      complete: s.openAt != null,
    },
  ]
  if (disruption) {
    phases.push({
      id: 'rescue',
      time: stamp(s.openAt) || l('Next', '接下来'),
      text: l('Rebook travelers and check overnight plans.', '为旅客改签并核对住宿安排。'),
      complete: !!s.report,
    })
  } else {
    phases.push(
      {
        id: 'gate',
        time: stamp(s.openAt) || l('On clearance', '获准后'),
        text: l('Open boarding and handle requests', '开放登机，协助旅客'),
        complete: s.closed != null,
      },
      {
        id: 'final',
        time: stamp(s.closed ?? s.deadline) || l('Last call', '最后召集'),
        text: l('Reconcile passengers and checked bags', '核对旅客和托运行李'),
        complete: !!s.bagClearance,
      },
    )
  }
  phases.push({
    id: 'finish',
    time: (!disruption && stamp(s.departure)) || l('After duty', '班后'),
    text: disruption
      ? l('Handover and debrief', '交接与复盘')
      : l('Departure and debrief', '离港与复盘'),
    complete: !!s.result,
  })
  const extra =
    !s.overtime && !disruption && (s.c.level >= 2 || (s.c.day === 1 && !s.skippedTraining))
  if (extra)
    phases.push({
      id: 'extra',
      time: l('Optional', '可选'),
      text: l('Check for extra duty after the report.', '班后查看是否可以加班。'),
      complete: false,
    })
  const gates = []
  const n = s.neighbor
  if (n) {
    const incoming = n.stage === 'inbound' || n.stage === 'unloading'
    gates.push({
      gate: n.f.gate,
      number: incoming && n.from ? n.from.number : n.f.number,
      city: l(...ports[incoming && n.from ? n.from.port : n.f.port]),
      state: rows[1].state,
      due: stamp(n.departure),
      load: incoming ? n.arrivals?.length || 0 : total(n),
    })
  }
  for (const r of s.network?.stands || []) {
    const inbound = r.stage === 'inbound' || r.stage === 'unloading'
    const label =
      r.kind === 'cargo'
        ? l('Freight', '货运')
        : r.kind === 'executive'
          ? l('Charter', '包机')
          : l('Gate team', '登机组')
    gates.push({
      gate: r.gate,
      number: inbound ? r.inbound : r.flight,
      city: l(...ports[inbound ? r.origin : r.destination]),
      state: label,
      due: r.stage === 'away' ? null : stamp(s.network.clock + 174 - r.age),
      load: inbound ? r.incoming.length : r.manifest.length,
    })
  }
  gates.sort((a, b) => a.gate.localeCompare(b.gate))
  return { phases, gates }
}

export function staffSchedule(s, zh) {
  const l = (a, b) => (zh ? b : a)
  const { phases, gates } = dayRoster(s, zh)
  const duty = phases
    .map(
      (p) =>
        '<div class="staffStep"><time>' +
        safe(p.time) +
        '</time><span>' +
        (p.complete ? '✓  ' : '') +
        safe(p.text) +
        '</span></div>',
    )
    .join('')
  const other = gates.length
    ? '<h4>' +
      l('Other crews · Current flights', '其他团队 · 当班航班') +
      '</h4>' +
      gates
        .map(
          (f) =>
            '<div class="staffStep"><time>' +
            safe(f.gate) +
            '</time><span>' +
            safe(f.number) +
            ' · ' +
            safe(f.city) +
            '<small>' +
            safe(f.state) +
            ' · ' +
            f.load +
            l(
              f.gate === 'F1' ? ' pallets' : ' travelers',
              f.gate === 'F1' ? ' 个托盘' : ' 位旅客',
            ) +
            '</small></span></div>',
        )
        .join('')
    : ''
  return (
    '<details class="staffSchedule"><summary>' +
    l('Today’s roster', '今日排班') +
    ' · ' +
    l('Day ', '第 ') +
    s.c.day +
    l('', ' 天') +
    '</summary>' +
    duty +
    '<h4>' +
    l('On your team', '当班同事') +
    '</h4><p>' +
    l('Mina · Gate support', '米娜 · 登机支援') +
    '<br>' +
    l('Rui · Duty swaps', '小芮 · 换班联络') +
    '<br>' +
    l('Bo · Ground crew', '阿博 · 机坪地勤') +
    '</p>' +
    other +
    '</details>'
  )
}

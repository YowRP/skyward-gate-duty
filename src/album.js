import { passengerCards, cardGallery } from './passengerCare.js'
import { photoUI } from './flightPhotos.js'
import { people, ports, reasons } from './state.js'
import { rank } from './career.js'

// All timing follows workdays in this career. No wall-clock deadlines.
const week = (day) => Math.floor((day - 1) / 7) + 1
const weeklyTarget = 4
const weeklyCredits = 40
const designs = {
  cedar: ['Cedar desk', '雪松柜台'],
  peak: ['Peak terminal', '雪峰航站楼'],
  dusk: ['Twilight', '暮色'],
}
const goals = {
  international: ['Resolve the group alert and board everyone', '处理团队求助，让全员登机'],
  full: ['Account for everyone', '妥善安排所有旅客'],
  seats: ['Board the siblings in the same row', '让兄妹同排登机'],
  assist: ['Board the traveler with assistance', '安排协助并送旅客登机'],
  team: ['Arrange assistance and board both groups', '安排登机协助，并让两组旅客全部登机'],
  medical: ['Get help and see the traveler aboard', '安排照护并送旅客登机'],
  fog: ['Announce the delay before complaints', '在旅客投诉前广播延误'],
  cancel: ['Rebook all travelers', '为所有旅客完成改签'],
}
function goal(f, managed) {
  if (f.international) return 'international'
  if (f.kind === 'cancel') return 'cancel'
  if (managed && f.kind === 'assist') return 'team'
  if (f.kind === 'seats') return 'seats'
  if (f.sky === 1) return 'fog'
  return ['seats', 'assist', 'medical'].includes(f.kind) ? f.kind : 'full'
}
function achieved(s, task, manifest, full) {
  const aboard = manifest.filter((p) => p.state === 'aboard' && p.reason === task)
  switch (task) {
    case 'international':
      return full && !!s.groups?.fault?.choice
    case 'team':
      return full && manifest.some((p) => p.state === 'aboard' && p.reason === 'assist')
    case 'seats':
      return aboard.length === 2 && aboard[0].seat.slice(0, -1) === aboard[1].seat.slice(0, -1)
    case 'assist':
    case 'medical':
      return aboard.length > 0
    case 'fog':
      return !!s.delay && s.updated && !s.missed
    case 'cancel':
      return !!s.report && manifest.every((p) => p.state === 'resolved')
    default:
      return full
  }
}

// Store facts rather than rendered strings or a second copy of the simulation.
// Earlier cards survive changes to gate count, airport identity and review history.
export function archive(s) {
  const { c, f, result: r } = s
  if (!r || c.album?.some((m) => m.day === c.day)) return false
  const album = (c.album ??= [])
  const account = c.accounts?.find((a) => a.day === c.day && a.flight === f.number)
  const review = r.review || c.reviews?.find((v) => v.day === c.day)
  // Original saves only have count for the ten passengers at the desk.
  const managed = s.groups?.people ?? []
  const manifest = [...s.ps, ...managed]
  const finished = managed.filter((p) => p.state === 'aboard' || p.state === 'resolved').length
  const total = r.totalPassengers ?? manifest.length
  const count = r.totalAboard ?? r.count + finished
  const full = count === total
  const challenge = goal(f, managed.length)
  const met = achieved(s, challenge, manifest, full)
  const awarded = album.filter((m) => m.choice).length
  const completes = album.filter((m) => week(m.day) === week(c.day) && m.count === m.total).length
  album.push({
    passengerCards: passengerCards(s),
    ...(s.incident ? { incident: structuredClone(s.incident) } : {}),
    day: c.day,
    number: f.number,
    gate: f.gate,
    port: f.port,
    airline: f.airline || null,
    sky: f.sky,
    code: c.airport?.code || 'ALP',
    grade: r.grade,
    stars: r.stars,
    level: c.level,
    previous: r.previous,
    unlocked: r.unlocked,
    count,
    total,
    report: s.report || null,
    ...(s.arrivalCall ? { arrivalCall: structuredClone(s.arrivalCall) } : {}),
    ...(s.orders ? { orders: structuredClone(s.orders) } : {}),
    ...(s.surge ? { surge: structuredClone(s.surge) } : {}),
    ...(s.bagClearance
      ? {
          baggage: { ...s.bagClearance },
          noShows: [...(s.noShows || [])],
          autoReturn: !!s.offload?.automatic,
          offloaded: [...(s.offload?.indices || [])],
        }
      : {}),
    ...(s.earlyNews ? { radio: { ...s.earlyNews, missed: !!s.missed } } : {}),
    ...(f.international
      ? {
          teams: s.groups.teams.map(({ manager, completedAt }) => ({ manager, completedAt })),
          support: s.groups.support,
          intervention: s.groups.fault?.kind || 'reader',
          repair: s.groups.fault?.choice,
          ...(s.groups.rush ? { rush: structuredClone(s.groups.rush) } : {}),
        }
      : {}),
    people: manifest.map(
      ({
        id,
        seat,
        reason,
        state,
        name,
        zh,
        ref,
        scannedAt,
        boardedAt,
        transfer,
        carryOn,
        checked,
      }) => ({
        ...(checked ? { carryOn, checked: checked.map((b) => ({ ...b })) } : {}),
        ...(transfer ? { transfer } : {}),
        ...(f.international ? { ref, scannedAt, boardedAt } : {}),
        id,
        seat,
        reason,
        state,
        ...(name ? { name, zh } : {}),
      }),
    ),
    xp: r.xp,
    gain: r.gain,
    starter: r.starter || 0,
    net: account?.gain ?? r.gain - (r.starter || 0),
    partner: account?.ledger?.partner || 0,
    reviewer: review?.id,
    streak: full ? c.service?.run || 0 : 0,
    challenge,
    met,
    // Gift amounts are fixed at settlement. Reopening a save never rerolls one.
    daily: met ? 10 + 5 * ((c.day + f.port + count) % 3) : 0,
    weekly: full && completes === weeklyTarget - 1 ? weeklyCredits : 0,
    choice:
      full &&
      awarded < Object.keys(designs).length &&
      (awarded === 0 || c.level > r.previous || !!r.unlocked),
  })
  return true
}

const gifts = (m) =>
  Number(!!m.daily && !m.dayPaid) +
  Number(!!m.weekly && !m.weekPaid) +
  Number(!!m.choice && !m.theme)
export const unopened = (c) => (c.album || []).reduce((n, m) => n + gifts(m), 0)
// Transient animations are separate from saved claims.
const reveals = new WeakMap()
export function souvenir(s, arg) {
  const { c } = s,
    album = c.album || []
  const owns = (key) => album.some((m) => m.theme === key)
  let reward = ''
  if (arg === 'dismiss' || arg === 'guide') {
    c.albumGuideHidden = arg === 'dismiss'
  } else {
    const match = /^(day|week|choose|wear)-(\d+)(?:-(cedar|peak|dusk|base))?$/.exec(arg)
    if (!match) return false
    const [, action, day, theme] = match
    const card = album.find((m) => m.day === Number(day))
    if (action === 'wear') {
      if (
        day !== '0' ||
        !theme ||
        (theme !== 'base' && !owns(theme)) ||
        theme === (c.souvenirTheme || 'base')
      )
        return false
      c.souvenirTheme = theme
    } else if (!card) return false
    else if (action === 'choose') {
      if (!card.choice || card.theme || !theme || theme === 'base' || owns(theme)) return false
      c.souvenirTheme = card.theme = reward = theme
    } else {
      if (theme) return false
      const paid = action === 'week' ? 'weekPaid' : 'dayPaid'
      const value = action === 'week' ? card.weekly : card.daily
      if (!value || card[paid]) return false
      card[paid] = true
      c.credits += value
      reward = value
    }
  }
  s.event = (s.event || 0) + 1
  if (reward) {
    c.albumGuideHidden = true
    reveals.set(s, { reward, event: s.event })
  }
  return true
}

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';')
const icon =
  '<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 11v10h16V11M2 7h20v4H2zM12 7v14M12 7C2 8 4-1 9 3l3 4c10 1 8-8 3-4z"/></svg>'
const cue =
  '<svg class="tapCue" aria-hidden="true" viewBox="0 0 32 37"><path d="M9 32 2 20Q1 16 5 16L10 20V5Q10 1 14 2Q16 2 16 5V14Q18 11 21 14Q25 13 26 17Q31 16 30 23L27 33Z" fill="#fffdf3" stroke="#08263d" stroke-width="2"/></svg>'

export function albumUI(s, zh) {
  const { c } = s,
    z = +!!zh
  const t = (en, cn) => (zh ? cn : en)
  const day = (d) => t('Day ', '第 ') + d + t('', ' 天')
  const album = c.album || [],
    today = album.find((m) => m.day === c.day)
  const w = week(c.day),
    start = w * 7 - 6
  const progress = album.filter((m) => week(m.day) === w && m.count === m.total).length
  const pending = album.filter(gifts)
  const taught = c.albumGuideHidden ?? s.guided === false
  const submit = (arg, label, css = '') =>
    '<button class="' + css + '" data-go="souvenir:' + arg + '">' + label + '</button>'
  const hint = !taught
    ? '<div class="tryLesson lessonNote"><span>' +
      (pending.some((m) => (m.daily && !m.dayPaid) || (m.weekly && !m.weekPaid))
        ? t('Tap the gift to add credits to your airport.', '点开礼物，领取机场点数。')
        : pending.length
          ? t(
              'Pick a theme for your staff device. You can change it later.',
              '为员工设备自选主题，以后可以切换。',
            )
          : t(
              'Finish today’s task for a mystery gift. Open a flight to see each traveler.',
              '完成今日任务可获神秘礼物。展开航班查看每位旅客的去向。',
            )) +
      '</span>' +
      submit('dismiss', t('Skip tip', '跳过提示')) +
      '</div>'
    : ''
  const reveal = reveals.get(s)
  const result =
    reveal && reveal.event === s.event
      ? '<div class="bookReveal" role="status">' +
        icon +
        (typeof reveal.reward === 'number'
          ? '+' + reveal.reward + t(' airport credits', ' 机场点数')
          : designs[reveal.reward][z] + t(' equipped', ' · 已启用')) +
        '</div>'
      : ''
  const active = c.souvenirTheme || 'base'
  const unlocked = Object.keys(designs).filter((id) => album.some((m) => m.theme === id))
  const swatch = (key, action) => {
    const label = designs[key]?.[z] ?? t('Original', '原版')
    const sample = '<i class="swatch-' + key + '"></i>' + label
    if (key === active) return '<span aria-current="true">' + sample + ' ✓</span>'
    return submit(action + '-' + key, sample)
  }
  const pick = pending.find((m) => m.choice && !m.theme)
  const choose = pick
    ? '<div class="bookChoice"><b>' +
      day(pick.day) +
      ' · ' +
      t('Pick a device theme', '自选员工设备主题') +
      '</b><div class="bookSkins">' +
      Object.keys(designs)
        .filter((key) => !unlocked.includes(key))
        .map((key) => swatch(key, 'choose-' + pick.day))
        .join('') +
      '</div></div>'
    : ''
  let pointing = !taught
  const unwrap = (key, label) => {
    const hand = pointing ? cue : ''
    pointing = false
    return submit(key, icon + '<span>' + label + '</span>' + hand, 'bookOpen')
  }
  const claims = pending
    .flatMap((m) => [
      m.weekly && !m.weekPaid
        ? unwrap(
            'week-' + m.day,
            t('Week ', '第 ') + week(m.day) + t(' · Claim +', ' 周 · 领取 +') + m.weekly,
          )
        : '',
      m.daily && !m.dayPaid
        ? unwrap('day-' + m.day, day(m.day) + t(' · Open mystery gift', ' · 打开神秘礼物'))
        : '',
    ])
    .filter(Boolean)
  const rewards = claims.length
    ? '<div class="bookClaims">' +
      claims.slice(0, 2).join('') +
      (claims.length > 2
        ? '<details><summary>' +
          t('More gifts', '更多礼物') +
          ' · ' +
          (claims.length - 2) +
          '</summary>' +
          claims.slice(2).join('') +
          '</details>'
        : '') +
      '</div>'
    : ''
  const customize = unlocked.length
    ? '<details class="bookCloset"><summary>' +
      t('Device themes', '设备主题') +
      ' · ' +
      unlocked.length +
      '/3</summary><div class="bookSkins">' +
      ['base', ...unlocked].map((key) => swatch(key, 'wear-0')).join('') +
      '</div></details>'
    : ''

  const memory = (m) => {
    const intervention =
      m.teams &&
      ({
        mina: t('D · Mina brought a spare reader', 'D 队 · 米娜送来备用扫码器'),
        tech: t('D · Technician', 'D 队 · 技术支援'),
        borrow: t('D and E shared a reader', 'D、E 两队共用扫码器'),
        meet: t('C · Transfer escort', 'C 队 · 转机接应'),
        cards: t('C · Printed directions', 'C 队 · 纸质指引'),
      }[m.repair] ||
        t('Unresolved group alert', '团队求助未处理'))
    const markers = [
      intervention,
      m.rush?.reserve?.choice === 'stay'
        ? t('Mina stayed at the desk', '米娜留守柜台')
        : Number.isInteger(m.rush?.reserve?.choice)
          ? 'ABCDE'[m.rush.reserve.choice] +
            ' · ' +
            m.rush.reserve.checks +
            t(' faster checks', ' 次加速核验')
          : '',
      m.rush?.seats &&
        ({
          window: t('B · Window seats', 'B 队 · 靠窗连座'),
          aisle: t('B · Aisle seats', 'B 队 · 靠过道连座'),
        }[m.rush.seats.choice] ||
          t('B · Seats unresolved', 'B 队 · 调座未解决')),
      m.rush?.late &&
        ({
          mina: t('C · Mina met the group', 'C 队 · 米娜接应'),
          express: t('C · Manual check', 'C 队 · 人工核验'),
        }[m.rush.late.choice] ||
          (!m.rush.late.choice ? t('C · No clearance', 'C 队 · 未放行') : '')),
      m.offloaded?.length ? t('Bags returned ', '卸下行李 ') + m.offloaded.length : '',
      m.radio?.first === 'page'
        ? t('Theo paged first', '先呼叫西奥')
        : m.radio?.first === 'lounge'
          ? t('Lounge updated first', '先通知候机旅客')
          : '',
      m.radio
        ? m.radio.updateAt != null
          ? m.radio.missed
            ? t('Apology and update', '致歉并通知')
            : t('Timely update', '及时通知')
          : t('Delay never announced', '未广播延误')
        : '',
      m.level > m.previous ? t('Promoted', '晋升') + ' · ' + rank(m.level, z) + ' ' + m.level : '',
      m.unlocked ? t('New gate ', '新增登机口 ') + m.unlocked : '',
      m.streak >= 3 ? m.streak + t(' in a row', ' 连胜') : '',
      m.partner ? t('Airline bonus +', '航司奖金 +') + m.partner : '',
      m.weekPaid ? t('Week ', '第 ') + week(m.day) + t(' bonus +', ' 周奖励 +') + m.weekly : '',
      m.theme ? designs[m.theme]?.[z] : '',
    ].filter(Boolean)
    const outcomes = m.people
      .map(
        (p) =>
          '<div><b>' +
          esc(p.seat) +
          ' ' +
          esc((zh ? p.zh : p.name) || people[p.id]?.[z] || p.name) +
          (p.id === m.reviewer ? ' <em>' + t('Review', '评价') + '</em>' : '') +
          '</b><span>' +
          esc(
            reasons[p.reason]?.[z] ||
              (p.state === 'aboard'
                ? t('Aboard', '已登机')
                : p.state === 'resolved'
                  ? t('Rebooked', '已改签')
                  : t('Not aboard', '未登机')),
          ) +
          '</span></div>',
      )
      .join('')
    return (
      '<article class="flightMemory"><div class="memoryRoute"><div><small>' +
      day(m.day) +
      ' · ' +
      esc(m.number) +
      ' · ' +
      esc(m.gate) +
      '</small><b>' +
      esc(m.code) +
      ' → ' +
      esc(ports[m.port]?.[z]) +
      '</b></div><strong>' +
      esc(m.grade) +
      '</strong></div>' +
      '<div class="memoryStats"><b>' +
      m.count +
      '/' +
      m.total +
      (m.report ? t(' rebooked', ' 已改签') : t(' aboard', ' 已登机')) +
      '</b><span>+' +
      m.xp +
      ' XP</span><span>★ ' +
      m.stars +
      '</span></div>' +
      (markers.length
        ? '<div class="memoryBadges">' +
          markers.map((a) => '<span>' + esc(a) + '</span>').join('') +
          '</div>'
        : '') +
      cardGallery(m.passengerCards, t) +
      photoUI(c, m.day, t, true) +
      '<details><summary>' +
      t('Passenger outcomes', '旅客去向') +
      '</summary>' +
      '<div class="memoryPeople">' +
      outcomes +
      '</div>' +
      '<p>' +
      t('Flight income +', '航班净收入 +') +
      m.net +
      (m.starter ? t(' · Grant +', ' · 补贴 +') + m.starter : '') +
      '</p>' +
      '<p>' +
      (m.met ? '✓ ' : '○ ') +
      esc(goals[m.challenge][z]) +
      (m.dayPaid ? ' · +' + m.daily : '') +
      '</p>' +
      '</details><button class="memoryPlay" data-go="replayFlight:' +
      m.day +
      '">▶ ' +
      t('Replay', '重温') +
      '</button></article>'
    )
  }
  const cards = [...album].reverse()
  return (
    '<div class="memoryBook"><header><div><small>' +
    esc(c.airport?.name || t('Alpine Regional', '雪岭机场')) +
    '</small><strong>' +
    t('Flight album', '航班纪念册') +
    '</strong></div><b>' +
    c.credits +
    t(' credits', ' 点') +
    '</b></header>' +
    '<div class="bookStats">' +
    c.gates +
    t(c.gates === 1 ? ' gate' : ' gates', ' 个登机口') +
    ' · ' +
    (c.service?.helped || 0) +
    t(' journeys', ' 人次') +
    ' · ' +
    t('Level ', '等级 ') +
    c.level +
    '</div>' +
    '<section class="bookGoals"><div><b>' +
    day(c.day) +
    '</b><span>' +
    goals[today?.challenge ?? goal(s.f, s.groups?.people?.length)][z] +
    '</span><strong>' +
    (today ? (today.met ? '✓' : t('Ended', '已结束')) : t('Active', '进行中')) +
    '</strong></div>' +
    '<div><b>' +
    t('Days ', '第 ') +
    start +
    '–' +
    (start + 6) +
    t('', ' 天') +
    '</b><span>' +
    t('Full flights or rebookings', '全员登机或改签') +
    '</span><strong>' +
    Math.min(progress, weeklyTarget) +
    '/' +
    weeklyTarget +
    '</strong></div>' +
    '<progress value="' +
    Math.min(progress, weeklyTarget) +
    '" max="' +
    weeklyTarget +
    '" aria-label="' +
    t('Weekly goal', '每周目标') +
    '"></progress></section>' +
    hint +
    result +
    rewards +
    choose +
    customize +
    (cards.length
      ? '<h3>' +
        t('Flight memories', '航班回忆') +
        ' · ' +
        cards.length +
        '</h3><div class="memoryGrid">' +
        cards.map(memory).join('') +
        '</div>'
      : '<p>' +
        t(
          'Your first flight card will appear after duty.',
          '完成首次值班后，将在这里留下第一张航班卡。',
        ) +
        '</p>') +
    (taught ? submit('guide', t('Show tips', '显示指引'), 'textlink') : '') +
    '<button class="line" data-go="rewards">← ' +
    t('Rewards Center', '奖励中心') +
    '</button></div>'
  )
}

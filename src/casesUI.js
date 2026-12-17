import { people, loc, nowTime, finalCall } from './state.js'
import { away } from './coordination.js'
import {
  noPhone,
  searchAreas,
  searchBusy,
  travelTime,
  preference,
  preferenceScore,
  resources,
} from './cases.js'

const tr = (zh) => (en, cn) => (zh ? cn : en)
const name = (id, zh) => people[id][zh ? 1 : 0]
const zone = (id, zh) => loc[id]?.[zh ? 1 : 0] ?? ''
const atTime = (clock) => nowTime(clock) + ':' + String(Math.floor(clock % 60)).padStart(2, '0')
export function caseMessage(s, n, zh) {
  const t = tr(zh),
    a = zone(n.area, zh)
  const messages = {
    paged: t('PA announcement made.', '已广播寻人。'),
    call: t('Heard the PA and headed back.', '听到广播后返回。'),
    silence: t('No response to the PA.', '广播无人回应。'),
    reply: t(
      'Staff reported a possible sighting near the ' + a + '.',
      '工作人员说可能在' + a + '附近。',
    ),
    found: t('Found in person.', '亲自找到旅客。'),
    missed: t('Still missing at close.', '登机结束时仍未找到。'),
    returning: t('Still returning at close.', '登机结束时仍在返回途中。'),
    dialed: t('Phone call placed.', '已拨打电话。'),
    dial: t('Calling…', '正在拨号…'),
    voicemail: t('Voicemail. Try the PA or ask around.', '转入语音信箱。试试广播或打听一下。'),
    answered: t('Answered. Heading to the scanner.', '已接听，正前往扫码。'),
    unheard: t('No reply to the PA. Try another way.', '广播无人回应。换个方式试试。'),
    sent: t('Mina is checking the ' + a + '.', '米娜正在前往' + a + '寻找。'),
    empty: t('Mina checked the ' + a + '. No match.', '米娜没在' + a + '找到这位旅客。'),
    back: t('Mina is back at the gate.', '米娜已返回登机口。'),
    located: t(
      'Mina found them at the ' + a + '. Returning now.',
      '米娜在' + a + '找到了旅客，正在返回。',
    ),
    already: t('Already on the way to the gate.', '旅客已在返回途中。'),
    busy: t('Mina is on a search. Stay with the queue.', '米娜正在找人，请留在柜台照看队伍。'),
    held: t(
      'Crew approved 20s. Later departure · Team trust −2',
      '机组同意多等 20 秒。起飞推迟，团队信任 −2',
    ),
    denied: t('Crew declined. Tight onward connection.', '机组拒绝延时，以免影响后续转机。'),
  }
  const subject = ['back', 'busy', 'held', 'denied'].includes(n.type) ? '' : name(n.id, zh) + ' · '
  if (n.type === 'staff')
    return (
      subject +
      t('Staff saw a similar coat near the ' + a + '.', '工作人员在' + a + '附近见过相似的外套。')
    )
  if (n.type === 'witness')
    return (
      subject +
      t('Traveler · ', '旅客目击 · ') +
      [
        t('Queued for a pastry at A1.', '在 A1 排队买面包。'),
        t('Went behind the lounge seats.', '走到了候机区座椅后面。'),
        t('Took a photo by the west windows.', '在西窗边拍照。'),
        t('Watched planes at the east end.', '在东边看飞机。'),
        t('Walked past the west seats.', '从西侧座位区走过。'),
      ][n.area]
    )
  return subject + (messages[n.type] ?? '')
}

export function searchUI(s, id, zh) {
  if (s.c.day === 1) return ''
  const c = s.cases,
    p = s.ps[id],
    t = tr(zh)
  if (p?.issue !== 'missing' || s.stage !== 'boarding') return ''
  const btn = (action, label, disabled = false, area = null) =>
    '<button data-go="case:' +
    action +
    '-' +
    id +
    (area == null ? '' : '-' + area) +
    '"' +
    (disabled ? ' disabled' : '') +
    '>' +
    label +
    '</button>'
  const clues = (c?.notes || []).filter((n) => n.id === id && ['witness', 'staff'].includes(n.type))
  const asked = (source) => clues.some((n) => n.type === source)
  const unavailable = s.connectionJob?.until > s.elapsed || searchBusy(s) || away(s) || s.cover
  const dispatch = c?.dispatch
  const transfer =
    s.connectionJob?.until > s.elapsed
      ? t('Mina is calling Transfers', '米娜正在联系中转组')
      : dispatch
        ? t(
            'Mina · ' +
              zone(dispatch.area, false) +
              ' · Back ' +
              atTime(s.f.start + 2 * dispatch.back),
            '米娜 · ' +
              zone(dispatch.area, true) +
              ' · ' +
              atTime(s.f.start + 2 * dispatch.back) +
              ' 返回',
          )
        : s.cover
          ? t('Mina is covering your gate', '米娜正在代班')
          : away(s)
            ? t('Mina is at another gate', '米娜正在其他登机口帮忙')
            : c?.areasFor === id
              ? t('Hide search areas', '收起搜索区域')
              : t('Send Mina to look', '派米娜寻找')
  const areas =
    c?.areasFor === id && !unavailable
      ? '<small>' +
        t('Stay with the queue. Times include her return walk.', '你留守柜台，时间包含往返。') +
        '</small><div class="caseButtons">' +
        searchAreas(s)
          .map((area) =>
            btn('send', zone(area, zh) + ' · ' + travelTime(s, area) + t('s', ' 秒'), false, area),
          )
          .join('') +
        '</div>'
      : ''
  const phone = noPhone(s, p)
    ? '<b class="caseNoPhone">' + t('No phone on file', '未登记电话') + '</b>'
    : btn(
        'phone',
        c?.phone?.id === id
          ? t('Calling…', '拨号中…')
          : p.dialed
            ? t('No answer', '无人接听')
            : t('Call phone', '打电话'),
        p.dialed || !!c?.phone,
      )
  const hold = c?.hold
    ? '<small>' +
      caseMessage(s, { ...c.hold, type: c.hold.granted ? 'held' : 'denied' }, zh) +
      '</small>'
    : finalCall(s)
      ? '<div class="caseHold">' +
        btn('hold', t('Request 20s hold', '申请多等 20 秒')) +
        '<small>' +
        t(
          'One request. Approval delays departure and costs 2 team trust.',
          '仅可申请一次。批准后起飞推迟，团队信任 −2。',
        ) +
        '</small></div>'
      : ''
  const leads = clues
    .map((n) => '<small>' + atTime(n.t) + ' · ' + caseMessage(s, n, zh) + '</small>')
    .join('')
  return (
    '<section class="caseTools">' +
    hold +
    '<div class="caseButtons">' +
    phone +
    btn('areas', transfer, unavailable) +
    btn('staff', t('Ask staff', '询问工作人员'), asked('staff')) +
    btn('witness', t('Ask a traveler', '询问旅客'), asked('witness')) +
    '</div>' +
    areas +
    leads +
    '</section>'
  )
}

function wish(s, id, zh) {
  const t = tr(zh),
    want = preference(s, id)
  const preferenceText =
    want === 'tonight'
      ? t('Prefers tonight.', '希望今晚出发。')
      : want
        ? t('Prefers the morning flight.', '希望搭明早的航班。')
        : ''
  if (id === 7)
    return (
      t('Nia needs an accessible taxi if staying overnight. ', '妮娅若留宿，须安排无障碍出租车。') +
      preferenceText
    )
  if (id >= 8) return t('Keep the siblings together. ', '兄妹必须同行。') + preferenceText
  if (id === 3)
    return t('Milo hopes to make a family dinner tonight.', '米洛希望赶上今晚的家庭聚餐。')
  if (!want) return t('Flexible about staying overnight.', '今晚或明早出发都可以。')
  if (want === 'overnight')
    return t(
      'A long trip already. I’d prefer a bed and a morning flight.',
      '旅途太累了。我想休息一晚，明早再飞。',
    )
  return [
    t('I start work early tomorrow. Can I go tonight?', '明早要上班，我今晚能走吗？'),
    t('My family is picking me up tonight.', '家人约好今晚来接我。'),
    t('My train leaves early tomorrow. I’d prefer tonight.', '明早要赶火车，希望今晚走。'),
  ][id % 3]
}

export function cancellationUI(s, id, zh) {
  const t = tr(zh),
    r = resources(s)
  const score = preferenceScore(s)
  const left =
    r.beds === 0 || r.onward === 0
      ? t(
          'Overnight places full. Change a draft below to free a place.',
          '留宿名额已满，可在下方修改草案腾出名额。',
        )
      : t(
          'A transfer reserves both a bed and a morning seat.',
          '安排接送时会同时预订酒店床位和早班机。',
        )
  return (
    '<div class="casePlan"><b>' +
    wish(s, id, zh) +
    '</b><div>' +
    '<span>' +
    t('Beds left', '剩余床位') +
    ' <strong>' +
    r.beds +
    '</strong></span>' +
    '<span>' +
    t('Morning seats', '早班机余座') +
    ' <strong>' +
    r.onward +
    '</strong></span></div><small>' +
    left +
    '</small>' +
    (r.round
      ? '<small>' +
        t('Preferences met', '已满足意愿') +
        ' · ' +
        score.met +
        ' / ' +
        score.total +
        '</small>'
      : '') +
    '</div>'
  )
}

export function caseSummary(s, zh) {
  const t = tr(zh)
  if (s.report) {
    const score = preferenceScore(s)
    const count = Object.values(s.arrangements).filter((a) => a !== 'tonight').length
    return (
      '<div class="casePlan"><b>' +
      t('Preferences met', '已满足意愿') +
      ' · ' +
      score.met +
      ' / ' +
      score.total +
      '</b><small>' +
      t(
        count + ' travelers have a transfer, bed and morning seat.',
        count + ' 位旅客已安排接送、酒店和早班机。',
      ) +
      '</small></div>'
    )
  }
  if (s.c.day === 1) return ''
  const events = (s.cases?.notes || [])
    .filter((n) => n.type !== 'back')
    .map((n) => (n.type === 'dial' ? { ...n, type: 'dialed' } : n))
  for (const n of s.notice) {
    if (['paged', 'call', 'silence', 'reply', 'found'].includes(n.key))
      events.push({ ...n, type: n.key, area: s.ps[n.id].area })
  }
  if (s.closed != null) {
    for (const p of s.ps) {
      if (p.area < 0 || !['miss', 'late'].includes(p.reason)) continue
      events.push({
        id: p.id,
        type: p.reason === 'miss' ? 'missed' : 'returning',
        t: s.f.start + Math.floor(2 * s.closed),
      })
    }
  }
  events.sort((a, b) => a.t - b.t)
  if (!events.length) return ''
  return (
    '<details class="casePlan"><summary>' +
    t('Search log', '寻找记录') +
    ' · ' +
    events.length +
    '</summary>' +
    events
      .map((n) => '<small>' + atTime(n.t) + ' · ' + caseMessage(s, n, zh) + '</small>')
      .join('') +
    '</details>'
  )
}

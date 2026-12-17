// Optional service always belongs to an existing booking. Keep an airline's
// promised challenge, the quiet assignment and Mina's first day intact.
import { people } from './state.js'
const escape = (value) =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
const sender = (p) => [p.name || people[p.id][0], p.zh || people[p.id][1]]

export function offerCare(s) {
  if (s.c.day < 2 || s.f.quiet || s.f.airline || s.f.international) return
  if (s.f.overnight) {
    const j = s.jobs.find((j) => !j.puzzle)
    if (j) {
      j.special = 'night'
      // Estimates belong to this journey. Do not treat the flight clock as local arrival time.
      j.landing = (Math.floor(s.c.day / 8) % 2 ? 10 : 20) + (s.delay ? 10 : 0)
      j.collect = s.ps[j.id].checked?.length ? 17 : 6
    }
    return
  }
  const rotation = s.c.day % 8
  const special =
    rotation === 2 || rotation === 6
      ? 'translate'
      : rotation === 4
        ? 'vip'
        : rotation === 5
          ? 'instrument'
          : null
  if (!special) return
  const j = s.jobs.find(
    (j) =>
      !j.puzzle &&
      (special === 'instrument'
        ? j.bagTag
        : special === 'vip'
          ? j.kind === 'quiet'
          : j.kind === 'power'),
  )
  if (!j) return
  j.special = special
  if (special === 'translate') j.language = rotation === 2 ? 'es' : 'fr'
  if (special === 'instrument') j.pickup = Number(j.bagTag.at(-1)) % 2 === 0 ? 'studio' : 'oversize'
}

export function careAnswer(j) {
  if (j.special === 'night') return j.landing + j.collect <= 32 ? 'shuttle' : 'nightBus'
  if (j.special === 'translate') return j.language === 'fr' ? 'map' : 'print'
  if (j.special === 'vip') return 'private'
  if (j.special === 'instrument') return j.pickup
}

const titles = {
  night: ['Night transfer', '深夜接驳'],
  vip: ['VIP · Festival singer', '贵宾 · 音乐节歌手'],
  translate: ['Language help', '语言协助'],
  instrument: ['Touring cellist', '巡演大提琴手'],
}
function careTitle(j, l) {
  return l(...titles[j.special])
}

function dialogue(j, l) {
  if (j.special === 'night')
    return l(
      'I’m on a budget. Which is the cheapest ride I can catch after landing?',
      '我得省着点花。落地后能赶上的车，哪班最便宜？',
    )
  if (j.special === 'vip')
    return l(
      'People recognized me at the café. Could you tell me when to board without calling my name?',
      '刚才在咖啡厅被歌迷认出来了。轮到我登机时，能别广播我的名字吗？',
    )
  if (j.special === 'instrument')
    return l(
      'My cello is checked in. Where do I collect it after landing?',
      '我的大提琴已经托运了。落地后去哪里取？',
    )
  if (j.language === 'fr')
    return j.interpretedAt == null
      ? '<span lang="fr">Je change de vol. Vous avez un plan de l’aéroport d’arrivée ?</span>'
      : l(
          'I’m changing flights. Do you have a map of the arrival airport?',
          '我要转机。能给我一份到达机场的地图吗？',
        )
  return j.interpretedAt == null
    ? '<span lang="es">Se me apagó el móvil. ¿Puede imprimir mi tarjeta de embarque?</span>'
    : l('My phone died. Can you print my boarding pass?', '我的手机没电了。能帮我打印登机牌吗？')
}

export function careDesk(s, j, { l, pic, name, hint, button, primary }) {
  const p = s.ps[j.id]
  const translating = j.special === 'translate'
  const language = j.language === 'fr' ? l('French', '法语') : l('Spanish', '西班牙语')
  const subtitle = translating
    ? language + (j.interpretedAt == null ? '' : l(' → English', ' → 中文'))
    : careTitle(j, l)
  const heading =
    '<div class="match">' +
    pic(j.id) +
    '<b>' +
    escape(name(j.id)) +
    '</b><strong>' +
    escape(p.seat) +
    '</strong><span class="seconds"></span></div>' +
    '<div class="jobClock"><em class="remaining"></em></div><div class="careRequest"><b>' +
    subtitle +
    '</b><p>“' +
    dialogue(j, l) +
    '”</p></div>'
  if (translating && j.interpretedAt == null)
    return (
      heading + primary('issue:interpret', l('Translate on staff device', '用工作平板翻译'), 'chat')
    )
  const pickup =
    j.pickup === 'studio' ? l('Instrument desk', '乐器专柜') : l('Oversize desk', '大件行李处')
  const record =
    j.special === 'night'
      ? l(
          'Estimated landing 03:' +
            j.landing +
            ' · ' +
            j.collect +
            ' min to stop' +
            (j.collect > 6 ? ' including bag pickup.' : '.'),
          '预计 03:' +
            j.landing +
            ' 到达 · 到车站需 ' +
            j.collect +
            ' 分钟' +
            (j.collect > 6 ? '（含取行李）。' : '。'),
        )
      : j.special === 'instrument'
        ? escape(j.bagTag) + ' · ' + pickup
        : j.special === 'vip'
          ? l('Booking · Standard boarding group', '预订记录 · 按正常顺序登机')
          : ''
  const choices =
    j.special === 'night'
      ? [
          ['shuttle', l('03:32 · Shuttle · Free', '03:32 · 接驳车 · 免费')],
          ['nightBus', l('03:45 · Night bus · $4', '03:45 · 夜班巴士 · $4')],
          ['taxi', l('Any time · Taxi · $32', '随时 · 出租车 · $32')],
        ]
      : translating
        ? [
            ['print', l('Print pass', '打印登机牌') + ' · ' + escape(p.seat)],
            ['map', l('Transfer map', '转机地图')],
            ['receipt', l('Bag receipt', '行李收据')],
          ]
        : j.special === 'vip'
          ? [
              ['early', l('Skip the line', '插队登机')],
              ['private', l('Show a private boarding note', '私下递上登机提示卡')],
              ['page', l('Page by name', '广播姓名')],
            ]
          : [
              ['studio', l('Instrument desk', '乐器专柜')],
              ['carousel', l('Regular belt', '普通转盘')],
              ['oversize', l('Oversize desk', '大件行李处')],
            ]
  const spin = (s.c.day + p.id + j.n) % choices.length
  const feedback =
    j.special === 'night'
      ? l('Allow time to reach the stop, then compare fares.', '先算到站时间，再比较车费。')
      : j.special === 'vip'
        ? j.tried === 'early'
          ? l('VIP status doesn’t change the boarding group.', '贵宾也要按原来的组别登机。')
          : l('That would share their name.', '这样会公开旅客的姓名。')
        : translating
          ? l('Read the translated request again.', '再看一遍翻译后的需求。')
          : l('Check the pickup desk on the tag.', '请核对行李牌上的领取地点。')
  return (
    heading +
    (record ? '<div class="careRecord">' + record + '</div>' : '') +
    (j.attempts ? hint(feedback) : '') +
    '<div class="careChoices">' +
    [...choices.slice(spin), ...choices.slice(0, spin)]
      .map(([key, label]) => button('issue:' + key, label, key === j.tried ? 'careRetry' : ''))
      .join('') +
    '</div>'
  )
}

export function careDone(j, l) {
  if (j.special === 'night')
    return careAnswer(j) === 'shuttle'
      ? l('Free shuttle directions given', '已提供免费接驳车路线')
      : l('Night bus directions given', '已提供夜班巴士路线')
  if (j.special === 'vip') return l('Boarding time shared privately', '已私下告知登机时间')
  if (j.special === 'instrument') return l('Pickup directions given', '已告知领取地点')
  return j.language === 'fr'
    ? l('Map handed over', '已交付地图')
    : l('Pass reprinted', '已补打登机牌')
}

// The note is earned by the person the player helped. Their booking must
// have made the flight. No gifts for pending requests or kiosk resolutions.
export function passengerCards(s) {
  if (!s.result || s.report) return []
  const notes = individualCards(s)
  if (s.groups?.international) {
    const guest =
      s.groups.people.find((p) => p.state === 'aboard' && p.chat?.matched && p.sale) ??
      s.groups.people.find((p) => p.state === 'aboard' && p.chat?.choice === 'lane')
    if (guest)
      notes.push({ id: guest.id, kind: guest.chat.matched ? 'gift' : 'lane', from: sender(guest) })
  }
  return notes
}

function individualCards(s) {
  const boarded = (id) => s.ps[id]?.state === 'aboard'
  const solved = (s.jobs || []).filter((j) => j.status === 'served' && boarded(j.id))
  const j = solved.find((j) => j.special) ?? solved[0]
  if (j) {
    const kind =
      j.special === 'translate' ? (j.language === 'fr' ? 'guide' : 'power') : j.special || j.kind
    return [
      {
        id: j.id,
        kind,
        from: sender(s.ps[j.id]),
        keepsake: !j.attempts && (kind === 'instrument' || kind === 'vip'),
      },
    ]
  }
  const rescued = s.ps.find((p) => boarded(p.id) && ['found', 'assist'].includes(p.reason))
  return rescued ? [{ id: rescued.id, kind: rescued.reason, from: sender(rescued) }] : []
}

const letters = {
  gift: [
    'I found exactly what I wanted at the shop. Thanks for listening!',
    '你推荐的那款正合我意。谢谢你听我说！',
  ],
  lane: [
    'I spotted our lane letter through the crowd and found my group. Thank you!',
    '看到你说的通道字母，我一下就找到大家了。谢谢！',
  ],
  guide: [
    'I circled the turn on my map. I can find my next gate now.',
    '我在地图上圈出了转弯的地方。这下知道怎么去下一个登机口了。',
  ],
  quiet: [
    'That quiet spot gave me a moment to breathe. Thank you.',
    '那个安静的角落让我缓了一口气。谢谢你。',
  ],
  tag: [
    'I checked the tag twice. Now I can stop worrying about my suitcase.',
    '我又看了两遍行李牌。这下总算放心了。',
  ],
  power: [
    'I held that little paper pass all the way to my seat. Thank you!',
    '我一直攥着你打印的登机牌，直到找到座位。谢谢你！',
  ],
  vip: [
    'That quiet little note meant the world. The next song is for you.',
    '那张悄悄递来的提示卡让我特别感动。下一首歌，送给你。',
  ],
  instrument: [
    'I’ve tucked the pickup directions into my sheet music. See you at the concert!',
    '我把取琴的路线夹进了乐谱。音乐会见！',
  ],
  night: [
    'Your note saved me a long wait at the wrong stop.',
    '多亏你的便条，我才没在错误的车站白等。',
  ],
  found: ['You came looking for me. I won’t forget that.', '你特意来找我。这份心意，我会记得。'],
  assist: [
    'You made sure I had the help I asked for. Thank you for listening.',
    '你帮我安排好了需要的协助。谢谢你认真听我说。',
  ],
}
const stamp = (musical) =>
  '<svg class="careStamp" viewBox="0 0 52 52" aria-hidden="true"><rect x="2" y="2" width="48" height="48" fill="#115e61" stroke="#115e61" stroke-width="3" stroke-dasharray="2 2"/><circle cx="35" cy="16" r="7" fill="#ffc763"/><path d="M5 39 19 17 31 34 37 26 47 41H5Z" fill="#e8f9ec"/><path d="M5 43 19 28 36 43Z" fill="#71beb1"/>' +
  (musical ? '<path d="M31 31V12l10-2v5l-8 2v14a4 4 0 1 1-2-3Z" fill="#fc846c"/>' : '') +
  '</svg>'
export function cardGallery(cards, l) {
  return (cards || [])
    .map(({ id, kind, from, keepsake }) => {
      if (!Object.hasOwn(letters, kind) || (!people[id] && (!from?.[0] || !from?.[1]))) return ''
      const name = escape(l(from?.[0] || people[id][0], from?.[1] || people[id][1]))
      const music = kind === 'instrument' || kind === 'vip'
      const gift =
        keepsake && music
          ? '<div class="careGift">♫ ' +
            (kind === 'vip'
              ? l('Festival tour pin', '音乐节巡演徽章')
              : l('Signed concert ticket', '签名音乐会门票')) +
            '</div>'
          : ''
      return (
        '<details class="carePost"><summary>' +
        stamp(music) +
        '<span>' +
        l('A note from ', '感谢卡 · ') +
        name +
        '</span><i aria-hidden="true">⌄</i></summary><blockquote>' +
        l(...letters[kind]) +
        '<b>— ' +
        name +
        '</b>' +
        gift +
        '</blockquote></details>'
      )
    })
    .join('')
}
export function passengerReport(s, l) {
  const j = s.jobs?.find((j) => j.special)
  const outcome = !j
    ? ''
    : '<div class="careOutcome">' +
      escape(l(...sender(s.ps[j.id]))) +
      ' · ' +
      (j.status === 'served'
        ? careDone(j, l)
        : j.status === 'kiosk'
          ? l('Used self-service', '转为自助办理')
          : l('Request unfinished', '未处理完毕')) +
      '</div>'
  return outcome + cardGallery(passengerCards(s), l)
}

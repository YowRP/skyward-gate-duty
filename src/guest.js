// Replies live on a single booking. Across flights, the same passenger can
// occupy a different seat and id, so use the name-list index for recognition.
import { groupPose, laneSignal } from './internationalMotion.js'
import { goods, shopVisit } from './shopLife.js'
import { trust } from './state.js'

const lane = (p) => 'ABCDE'[p.team]
const identity = (p) => p.look ?? p.id - 10
function findGuest(s, id) {
  if (!s.groups?.international || s.result || !['arrival', 'boarding'].includes(s.stage)) return
  return s.groups.people.find((p) => p.id === id)
}
export function openGuest(s, id) {
  const p = findGuest(s, id)
  return (
    !!p &&
    !['passing', 'aboard', 'resolved'].includes(p.state) &&
    !groupPose(s.groups, p, s.elapsed).outside
  )
}

const trips = [
  [
    [
      'My grandson thinks I’ve never flown. I used to work in the cabin!',
      '外孙以为我没坐过飞机。其实我以前是乘务员！',
    ],
    [
      'We met on a hike. Today is our fortieth anniversary.',
      '我们爬山时认识的，今天结婚四十周年了。',
    ],
    [
      'My walking club is meeting at sunrise. I packed two alarms.',
      '明天一早要跟徒步团集合，我带了两个闹钟。',
    ],
  ],
  [
    [
      'We take turns by the window. I’ve got the list right here.',
      '我们轮流坐靠窗的位子。名单在我这儿呢。',
    ],
    [
      'We’re taking a picture at every gate for Grandma.',
      '每到一个登机口，我们都拍张照片给奶奶看。',
    ],
    [
      'Our family bets on the first suitcase off the belt. Mine’s never won.',
      '我们全家都猜哪件行李最先出来。我的一次也没赢过。',
    ],
  ],
  [
    [
      'I’ve already seen two sunrises today. A nap sounds lovely.',
      '今天看了两次日出，真想睡一会儿。',
    ],
    [
      'I’m keeping both boarding passes for my travel journal.',
      '两张登机牌我都留着，回去贴进旅行手账。',
    ],
    ['One more flight and I get to see my dog again.', '再飞一程就能见到我家小狗了。'],
  ],
  [
    ['Our relay starts tomorrow. I’m swimming the last leg.', '明天接力赛，我游最后一棒。'],
    [
      'We count goggles before every flight. Someone always forgets.',
      '每次登机前都得数一遍泳镜，总有人忘带。',
    ],
    [
      'Coach says no race talk till we land. That’s harder than training.',
      '教练说落地前不许聊比赛。这比训练还难！',
    ],
  ],
  [
    [
      'Our teacher wants a sketch of the skyline. I drew the control tower.',
      '老师让我们画天际线，我画了座塔台。',
    ],
    ['Our class saved up for this trip all year.', '为了这次旅行，我们班攒了一年的钱。'],
    [
      'I promised to bring a postcard back for our classroom wall.',
      '我答应带张明信片回来贴在教室墙上。',
    ],
  ],
]

const prompts = {
  altitude: [
    ['I never know where to rest my head on a flight.', '上了飞机，总不知道头往哪儿靠才舒服。'],
    ['I can’t sleep with the reading lights on.', '旁边开着阅读灯，我就睡不着。'],
  ],
  cacao: [
    ['My sister loves anything with citrus.', '妹妹最喜欢柑橘味的甜点。'],
    ['My friend grows mint on her balcony. Any gift ideas?', '朋友在阳台上种薄荷，送她点什么好？'],
  ],
  nore: [
    ['I want a scent that reminds me of the forest.', '想找一款能让我想起森林的香味。'],
    ['My hands get so dry on long flights.', '每次坐长途航班，手都会特别干。'],
  ],
}
const stories = [
  ['What’s your travel story?', '说说你的旅行故事吧。'],
  ['Any family travel traditions?', '全家出门有什么小习惯？'],
  ['How’s the journey so far?', '这一路还顺利吗？'],
  ['Big race coming up?', '快比赛了吧？'],
  ['What’s the class trip like?', '这次研学旅行怎么样？'],
]
function question(s, p) {
  const v = shopVisit(s, p)
  return v?.buyer && !p.sale && s.elapsed < v.at ? v : null
}

export function answerGuest(s, id, choice) {
  const p = findGuest(s, id)
  if (!p || p.chat || !openGuest(s, id)) return false
  const v = question(s, p)
  const recommending = choice === 'item0' || choice === 'item1'
  if (recommending ? !v : !['lane', 'trip'].includes(choice)) return false
  const matched = recommending && +choice.slice(-1) === v.pick
  // One trust gain per party, regardless of repeated greetings or reloads.
  const first = !s.groups.people.some((q) => q.team === p.team && q.chat?.helped)
  const helped = choice === 'lane' || matched
  const before = s.c.trust[0]
  if (helped && first) trust(s, 0, 1)
  const book = (s.c.guestBook ??= {})
  const old = book[identity(p)]
  p.chat = {
    at: s.elapsed,
    choice,
    helped,
    matched,
    gain: s.c.trust[0] - before,
    previous: old?.day,
  }
  book[identity(p)] = { day: s.c.day, choice }
  s.event++
  return true
}
const waiting = {
  reader: [
    'The reader is down. Our coach is keeping us together.',
    '扫码器出了故障，教练让我们先别散开。',
  ],
  seats: ['We’re waiting for the seating check.', '我们在等座位核对结果。'],
  connect: ['We made the connection. What a run!', '总算赶上转机了！一路跑过来的。'],
  arrivals: ['The rest of our group is just getting here.', '我们团里其他人刚到。'],
  maps: ['Could you check the connection signs?', '能帮我们看看转机指示牌吗？'],
}
function greeting(s, p, l) {
  const v = question(s, p)
  const signal = laneSignal(s.groups, p.team, s.elapsed)
  if (v) return l(...prompts[v.shop][v.pick])
  if (waiting[signal]) return l(...waiting[signal])
  if (p.sale)
    return (
      l('I picked up ', '我买了') +
      l(...goods[p.sale.shop][p.sale.pick]) +
      l('. Now for my flight!', '，现在可以安心登机了！')
    )
  if (p.parcel) return l('I’ve got my order, thank you!', '取好货了，谢谢！')
  const pose = groupPose(s.groups, p, s.elapsed)
  if (pose.reading === 'book')
    return l('One more chapter. Will I hear our call?', '再看一章。不会错过广播吧？')
  if (pose.reading === 'phone')
    return l('I’m texting home. Which lane should I watch?', '我在给家里发消息。该留意哪条通道？')
  if (pose.reading === 'tablet')
    return l('I saved my pass here. Can you check my lane?', '登机牌存在这里了。能帮我确认通道吗？')
  if (pose.browse)
    return l('Just looking. Are we near the right gate?', '我随便看看。登机口就在这附近吗？')
  return (
    l('Could you check my lane? My seat is ', '能帮我确认登机通道吗？我的座位是 ') +
    p.seat +
    l('.', '。')
  )
}

function response(s, p, l) {
  const chat = p.chat
  if (chat.choice === 'lane')
    return l(
      'Lane ' + lane(p) + ' for seat ' + p.seat + '. Thank you for checking!',
      p.seat + ' 走 ' + lane(p) + ' 通道。谢谢你帮我核对！',
    )
  if (chat.choice === 'trip') return l(...trips[p.team][identity(p) % 3])
  const v = shopVisit(s, p)
  const item = l(...goods[v.shop][v.pick])
  if (!chat.matched)
    return l('Thanks! I think I’ll go with ', '谢谢！我还是想选') + item + l(' instead.', '。')
  return p.sale
    ? l('I got your pick. Thank you!', '就买了你推荐的那款，谢谢！')
    : l('Just right. I’ll take it to the till.', '正合我意，这就去结账。')
}

export function guestPanel(s, id, { l, h2, hint, line }) {
  const p = findGuest(s, id)
  const leave = line('back', l('Back to the hall', '返回大厅'))
  if (!p || !openGuest(s, id))
    return hint(l('They’ve moved on to boarding.', '旅客已前往登机。')) + leave
  const v = question(s, p)
  const last = p.chat ? p.chat.previous : s.c.guestBook?.[identity(p)]?.day
  let html =
    '<div class="guestPass"><strong>' +
    lane(p) +
    '</strong><div><small>' +
    s.f.number +
    '　·　' +
    l('Seat ', '座位 ') +
    p.seat +
    '</small>' +
    h2(l(p.name, p.zh)) +
    '</div></div>'
  if (last)
    html +=
      '<div class="guestNote">' +
      l(
        'Good to see you again! Last time was day ' + last + '.',
        '又见面了！上次见你是第 ' + last + ' 天。',
      ) +
      '</div>'
  html +=
    '<blockquote class="guestWords">' +
    (p.chat ? response(s, p, l) : greeting(s, p, l)) +
    '</blockquote>'
  if (!p.chat) {
    if (v) {
      const first = Math.floor(identity(p) / 3) % 2
      for (const i of [first, 1 - first])
        html += line('guestReply:item' + i, l('Suggest ', '推荐') + l(...goods[v.shop][i]), 'bag')
    } else html += line('guestReply:trip', l(...stories[p.team]))
    html += line('guestReply:lane', l('Confirm lane ', '确认通道 ') + lane(p), 'plane')
  } else if (p.chat.gain)
    html += '<div class="guestNote">✓ ' + l('Passenger trust +1', '旅客信任 +1') + '</div>'
  return html + line('groups:view-' + p.team, l('View group ', '查看团队 ') + lane(p)) + leave
}

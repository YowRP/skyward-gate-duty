import { arcade } from './internationalHall.js'
import { gateX } from './layout.js'
import { groupPose } from './internationalMotion.js'
import { trust } from './state.js'
import { goods, shopIncome, shopServing } from './shopLife.js'
export { shopAdvance, shopIncome, shopServing } from './shopLife.js'
export { openGuest, answerGuest, guestPanel } from './guest.js'

const orders = {
  altitude: ['Leather luggage tag', '皮质行李牌'],
  cacao: ['Mountain pralines', '雪峰巧克力'],
  nore: ['Travel fragrance set', '旅行香氛套装'],
}
export function byShop(s) {
  if (s.c.gates < 6 || !s.pose || s.ramp || s.result) return
  const x = s.pose.x - gateX(s, 5)
  if (x < 35.14 || x > 39) return
  return arcade.find((a) => Math.abs(a.z - s.pose.z) < 2.26)
}
export function storeTrip(s, key) {
  const a = arcade.find((a) => a.id === key)
  if (!a || s.c.gates < 6 || s.result) return
  const x = gateX(s, 5)
  return [x + 37.93, a.z, null, [x + 40.12, a.z]]
}
// These are actual passengers still in the shop. A PA, a reload or a completed
// sale never spawns substitute customers or changes a boarding group.
export function patrons(s, shop) {
  if (
    !shop ||
    !s.f.international ||
    !s.groups?.dispersed ||
    !['arrival', 'boarding'].includes(s.stage)
  )
    return []
  return s.groups.people.filter(
    (p) =>
      p.state === 'waiting' && !p.inbound && groupPose(s.groups, p, s.elapsed).browse === shop.id,
  )
}
export function matchOrder(s, shop, who) {
  if (!shop || shop !== byShop(s) || s.orders?.[shop.id] != null) return
  const p = patrons(s, shop).find((p) => p.id === who)
  if (!p) return
  // Freeze the printed ticket, so nobody else can be given the order if
  // the intended recipient has started walking to the reader.
  if (s.claims?.[shop.id] !== who) return false
  const before = s.c.trust[0]
  trust(s, 0, 1)
  s.orders ??= {}
  s.orders[shop.id] = {
    id: p.id,
    at: s.elapsed,
    seat: p.seat,
    name: [p.name, p.zh],
    gain: s.c.trust[0] - before,
  }
  p.parcel = shop.id
  s.event++
  return true
}
export function shopPanel(s, shop, { l, h2, hint, line }) {
  if (!shop) return line('back', l('Back to the hall', '返回大厅'))
  const shoppers = patrons(s, shop),
    detail = s.orders?.[shop.id]
  const header =
    '<div class="summitShop ' +
    shop.id +
    '"><small>B1　/　' +
    l('SUMMIT HALL', '雪峰大厅') +
    '</small>' +
    h2(l(...shop.name)) +
    '<b>' +
    l(...shop.keeper) +
    '　·　' +
    l(...orders[shop.id]) +
    '</b></div>' +
    shopActivity(s, shop, l) +
    (s.c.storeVisits?.[shop.id] < s.c.day
      ? '<div class="guestNote">' +
        l(...shop.keeper) +
        l(' · Welcome back!', ' · 欢迎回来！') +
        '</div>'
      : '')
  const leave = line('shopDesk', l('Back to the flight', '返回航班柜台'), 'plane')
  if (detail)
    return (
      header +
      hint(l('Order collected by ', '订单已领取 · ') + l(...detail.name) + ' · ' + detail.seat) +
      (shoppers.some((p) => p.id === detail.id)
        ? line(
            'guest:' + detail.id,
            l('Talk to ', '和') + l(...detail.name) + l('', '聊一聊'),
            'chat',
          )
        : '') +
      leave
    )
  if (!shoppers.length)
    return (
      header +
      hint(
        l(
          'No one from your flight is shopping here right now.',
          '目前没有你负责的航班旅客在此购物。',
        ),
      ) +
      leave
    )
  const guest = shoppers.find((p) => p.id === s.claims?.[shop.id])
  if (!guest)
    return (
      header +
      hint(
        l(
          'They’ve left the shop. The clerk will keep the order.',
          '旅客已离开商店，店员会保管好商品。',
        ),
      ) +
      leave
    )
  const candidates = s.groups.people
    .filter((p) => p.id !== guest.id && p.state === 'waiting')
    .sort((a, b) => Math.abs(a.id - guest.id) - Math.abs(b.id - guest.id))
    .slice(0, 2)
  candidates.push(guest)
  const turn = (s.c.day + arcade.indexOf(shop)) % candidates.length
  candidates.push(...candidates.splice(0, turn))
  return (
    header +
    hint(
      l(
        'Who ordered this? Match the collection slip to a boarding pass.',
        '谁订了这件商品？核对取货单和登机牌。',
      ),
    ) +
    '<div class="shopSlip"><span>' +
    s.f.number +
    '　' +
    guest.ref +
    '</span><b>' +
    l('Seat ', '座位 ') +
    guest.seat +
    '</b></div>' +
    '<div class="pickupChoices">' +
    candidates
      .map((p) => line('pickup:' + p.id, l(p.name, p.zh) + '　' + p.seat + '　' + p.ref, 'bag'))
      .join('') +
    '</div>' +
    leave
  )
}
export function openShop(s, shop) {
  if (!shop || shop !== byShop(s)) return false
  const visitors = patrons(s, shop)
  const visits = (s.c.storeVisits ??= {})
  visits[shop.id] ??= s.c.day
  if (visitors.length) {
    s.claims ??= {}
    s.claims[shop.id] ??= visitors[(s.c.day + arcade.indexOf(shop)) % visitors.length].id
  }
  return true
}
export function orderReport(s, l) {
  const sales = salesReport(s, l)
  if (!s.orders) return sales
  return (
    sales +
    '<div class="surgeReport"><b>' +
    l('Summit Hall · Pickups', '雪峰大厅 · 已取货') +
    '</b>' +
    arcade
      .map((a) => {
        const v = s.orders[a.id]
        return v
          ? '<p>' +
              l(...a.name) +
              ' · ' +
              l(...v.name) +
              ' · ' +
              v.seat +
              (v.gain ? l(' · Trust +1', ' · 信任 +1') : '') +
              '</p>'
          : ''
      })
      .join('') +
    '</div>'
  )
}

function shopActivity(s, shop, l) {
  if (!s.groups?.international) return ''
  const last = s.groups.people
    .filter((p) => p.sale?.shop === shop.id)
    .sort((a, b) => b.sale.at - a.sale.at)[0]
  if (shopServing(s, shop.id))
    return (
      '<div class="guestNote">' +
      l('At the till', '正在结账') +
      ' · ' +
      l(...shop.keeper) +
      '</div>'
    )
  return last
    ? '<div class="guestNote">' +
        (last.sale.regular ? l('Regular · ', '熟客 · ') : '') +
        l(last.name, last.zh) +
        ' · ' +
        l(...goods[shop.id][last.sale.pick]) +
        '　+' +
        last.sale.cut +
        l(' at close', ' 离港后入账') +
        '</div>'
    : ''
}
function salesReport(s, l) {
  if (!s.groups?.international) return ''
  const sales = s.groups.people.filter((p) => p.sale)
  if (!sales.length) return ''
  return (
    '<details class="surgeReport"><summary>' +
    l('Summit Hall · Sales share', '雪峰大厅 · 销售分成') +
    '　+' +
    shopIncome(s) +
    '</summary>' +
    sales
      .map(
        (p) =>
          '<p>' +
          (p.sale.regular ? l('Regular · ', '熟客 · ') : '') +
          l(p.name, p.zh) +
          ' · ' +
          l(...goods[p.sale.shop][p.sale.pick]) +
          '　+' +
          p.sale.cut +
          '</p>',
      )
      .join('') +
    '</details>'
  )
}

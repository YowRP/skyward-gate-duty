// Transactions belong to the booking, independent of the camera and the
// optional prepaid collection slip. Credit the airport once, at settlement.
import { walkFor } from './internationalMotion.js'
import { paymentAt } from './loungePaths.js'

export const goods = {
  altitude: [
    ['Cloud pillow', '云朵颈枕'],
    ['Sunrise eye mask', '晨光眼罩'],
  ],
  cacao: [
    ['Orange truffles', '香橙松露巧克力'],
    ['Mint chocolate', '薄荷巧克力'],
  ],
  nore: [
    ['Cedar balm', '雪松香膏'],
    ['Rose hand cream', '玫瑰护手霜'],
  ],
}

export function shopVisit(s, p) {
  const g = s.groups
  if (!g?.international || !g.dispersed || p.inbound) return
  const home = walkFor(g, p)?.home
  if (!home?.shop) return
  return {
    shop: home.shop,
    at: paymentAt(g, home),
    buyer: home.x > 35,
    pick: (Number(!!home.entry) + Number(home.shop === 'nore') + s.c.day) % 2,
  }
}

function trading(s) {
  return (
    s.groups?.international &&
    s.groups.dispersed &&
    !s.result &&
    (s.stage === 'boarding' || s.stage === 'arrival')
  )
}
// The manifest is fixed during a shift. Cache only candidate identities and
// retrieve timing from the live call, which may be delayed or still pending.
const tills = new WeakMap()
function customers(s) {
  const g = s.groups
  if (!tills.has(g))
    tills.set(
      g,
      g.people.filter((p) => shopVisit(s, p)?.buyer),
    )
  return tills.get(g)
}

export function shopServing(s, key) {
  if (!trading(s)) return false
  return customers(s).some((p) => {
    const v = shopVisit(s, p)
    return v.shop === key && p.state === 'waiting' && Math.abs(s.elapsed - v.at) < 1.48
  })
}

export function shopAdvance(s) {
  if (!trading(s) || s.elapsed < 13.5) return
  for (const p of customers(s)) {
    if (p.sale || p.state !== 'waiting' || p.startedAt != null) continue
    const { shop, at, pick } = shopVisit(s, p)
    if (at > s.elapsed) continue
    // A traveler can bring their prepaid order along in the same bag.
    // Only their new purchase generates a cut for the airport.
    const customers = (s.c.shopRegulars ??= {})
    const key = shop + '-' + (p.look ?? p.id - 10)
    p.sale = {
      shop,
      at,
      pick,
      cut: { altitude: 4, cacao: 2, nore: 5 }[shop] + pick,
      regular: !!customers[key],
    }
    customers[key] = s.c.day
    p.parcel = shop
    s.event++
  }
}

export function shopIncome(s) {
  if (!s.groups?.international) return 0
  return s.groups.people.reduce((total, p) => total + (p.sale?.cut || 0), 0)
}

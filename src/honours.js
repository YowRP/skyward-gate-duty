// Sample award criteria. A missed flight can lower stars, never erase a keepsake.
export const marks = ['▲', '★', '✈', '❄', '✦']
export const emblems = (c) => marks.slice(0, c.honours?.summit ? 5 : c.gates >= 2 ? 4 : 3)
export const honours = {
  summit: ['Summit service cup', '雪峰服务奖杯'],
  teams: ['Aurora team award', '极光团队奖'],
  pine: ['Pine Air miniature', '松岭航空模型'],
  aurora: ['Aurora miniature', '极光航空模型'],
  pacifica: ['Pacifica miniature', '太平洋航空模型'],
  globe: ['International cup', '国际服务奖杯'],
}
export function award(s, termLength) {
  const { c, result: r } = s
  const shelf = (c.honours ??= {})
  const earned = []
  function give(id) {
    if (shelf[id]) return
    shelf[id] = { day: c.day, flight: s.f.number }
    earned.push(id)
  }
  if (r.stars >= 4 && c.service?.bestRun >= 3 && r.grade === 'S') give('summit')
  if (s.f.airline === 'aurora' && r.totalAboard === 20) give('teams')
  if (s.f.international && r.totalAboard === 120) give('globe')
  const id = s.f.airline,
    agreement = c.signed?.[id]
  if (id && agreement && !agreement.ended && agreement.flights - (agreement.start || 0) >= (agreement.duration||termLength))
    give(id)
  r.earned = earned
}

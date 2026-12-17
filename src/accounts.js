// Prototype accounting calendar. The duty history is capped, so fold each
// settled ledger into its year before it can fall off the recent chart.
const yearOf = (day) => 1 + Math.floor((day - 1) / 365)
function book(c, row) {
  const yr = yearOf(row.day)
  const account = (c.years[yr] ??= {
    first: row.day,
    last: 0,
    duties: 0,
    perfect: 0,
    income: 0,
    costs: 0,
    away: 0,
  })
  if (row.day <= account.last) return
  account.duties++
  account.last = row.day
  if (row.grade === 'S') account.perfect++
  for (const value of Object.values(row.ledger || { net: row.gain })) {
    if (value < 0) account.costs -= value
    else account.income += value
  }
  return account
}
function backfill(c, limit) {
  if (c.years) return
  c.years = {}
  for (const row of c.accounts || []) if (row.day < limit) book(c, row)
}
export function closeBooks(s) {
  const c = s.c,
    row = c.accounts?.at(-1)
  if (!row || row.day !== c.day) return
  backfill(c, c.day)
  const year = book(c, row)
  if (!year || c.day % 365) return
  year.award =
    year.perfect * 2 >= year.duties
      ? 'service'
      : year.income + year.away > year.costs
        ? 'operations'
        : 'resilience'
  s.result.yearEnd = yearOf(c.day)
}
// Saved profile time, never simulation time. A resume can only pay once.
// A closed year remains closed even if its final report is still on screen.
export function resumeIncome(s, now) {
  const { c, savedAt } = s
  if (!Number.isFinite(savedAt) || !Number.isFinite(now) || savedAt >= now || !c.accounts?.length)
    return 0
  s.savedAt = now
  const elapsed = Math.min(8 * 3600000, now - savedAt + (c.awayRemainder || 0))
  c.awayRemainder = elapsed % 3600000
  const hours = Math.floor(elapsed / 3600000)
  if (!hours) return 0
  const amount = hours * (1 + Number(!!c.tenant) + Number(c.gates >= 2) + Number(c.gates >= 6))
  backfill(c, Infinity)
  const day = c.day + Number(!!s.result)
  const account = (c.years[yearOf(day)] ??= {
    first: day,
    last: 0,
    duties: 0,
    perfect: 0,
    income: 0,
    costs: 0,
    away: 0,
  })
  account.away += amount
  c.credits += amount
  return amount
}
const awardTitle = (award, l) =>
  award === 'service'
    ? l('Passenger service award', '旅客服务奖')
    : award === 'operations'
      ? l('Airport operations award', '机场运营奖')
      : l('Resilience award', '坚守服务奖')
export function yearBanner(s, l) {
  const id = s.result.yearEnd
  if (!id) return ''
  const a = s.c.years[id]
  return (
    '<div class="yearPrize"><b>★ ' +
    l('Year ', '第 ') +
    id +
    l(' · ', ' 年 · ') +
    awardTitle(a.award, l) +
    '</b><br>' +
    a.duties +
    l(' duties · Net +', ' 班 · 净收入 +') +
    (a.income + a.away - a.costs) +
    '</div>'
  )
}
export function yearSummary(c, l) {
  const rows = Object.entries(c.years || {}).reverse()
  if (!rows.length) return ''
  return (
    '<section class="yearSummary"><h3>' +
    l('Airport accounts', '机场年报') +
    '</h3>' +
    rows
      .map(
        ([id, a], index) =>
          '<details ' +
          (!index ? 'open' : '') +
          '><summary>' +
          l('Year ', '第 ') +
          id +
          l(' · ', ' 年 · ') +
          a.duties +
          l(' duties', ' 班') +
          ' · +' +
          (a.income + a.away - a.costs) +
          '</summary>' +
          (a.award ? '<b>★ ' + awardTitle(a.award, l) + '</b><br>' : '') +
          l('Flights & tenants', '航班与商户') +
          ' +' +
          a.income +
          ' · ' +
          l('Expenses', '支出') +
          ' −' +
          a.costs +
          '<br>' +
          l('Away income', '离线收益') +
          ' +' +
          a.away +
          ' · ' +
          l('S grades', 'S 级') +
          ' × ' +
          a.perfect +
          ((a.first - 1) % 365
            ? '<br>' + l('Records from day ', '从第 ') + a.first + l(' onward', ' 天开始记录')
            : '') +
          '</details>',
      )
      .join('') +
    '<small>' +
    l(
      '365 duties per year. Up to 8 hours of rent while away. Excludes rewards and construction.',
      '每年 365 班。离线租金最多计 8 小时。不含奖励及建设支出。',
    ) +
    '</small></section>'
  )
}

// The seat map and flight review both use the manifest. A seat letter alone
// doesn't say who has the view, or whether the pair will travel together.
export function seatPlan(s, choice) {
  const lio = s.ps[8],
    mei = s.ps[9]
  if (s.f.kind !== 'seats' || lio?.issue !== 'seats' || mei?.issue !== 'seats') return
  const pair =
    choice === 'keep'
      ? [lio.seat, mei.seat]
      : choice === '5B'
        ? [choice, lio.seat]
        : choice === '6A'
          ? [choice, mei.seat]
          : null
  if (!pair || pair[0] === pair[1]) return
  const occupied = [...s.ps, ...(s.groups?.people || [])].some(
    (p) => p !== lio && p !== mei && pair.includes(p.seat),
  )
  if (!occupied) return pair
}

export function seatOutcome(s) {
  const lio = s.ps[8],
    mei = s.ps[9]
  if (s.f.kind !== 'seats' || !lio || !mei || lio.issue || mei.issue) return
  if (!s.familyResolved && ![lio, mei].some((p) => ['seats', 'split'].includes(p.reason))) return
  if (lio.seat.slice(0, -1) !== mei.seat.slice(0, -1)) return 'apart'
  return mei.seat.endsWith('A') ? 'mei' : 'lio'
}

export function reaction(outcome, l) {
  if (outcome === 'mei')
    return l(
      'Mei · “I got the window! Lio, look at the mountains!”',
      '小梅 · “我靠窗啦！哥哥，快看雪山！”',
    )
  if (outcome === 'lio')
    return l(
      'Mei · “At least we’re together. Lio, next time the window’s mine!”',
      '小梅 · “还好能一起坐。哥哥，下次换我靠窗哦！”',
    )
  return l(
    'Mei · “We’re in different rows? I wanted to sit with Lio.”',
    '小梅 · “我们不在一排吗？我想和哥哥坐。”',
  )
}

export function familyReport(s, l) {
  const outcome = seatOutcome(s)
  if (!outcome) return ''
  const mei = s.ps[9],
    lio = s.ps[8]
  const both = mei.state === 'aboard' && lio.state === 'aboard'
  const text =
    outcome === 'mei'
      ? l('Together · Mei has the window', '相邻座位 · 小梅靠窗')
      : outcome === 'lio'
        ? l(
            'Together · Lio has the window. Mei asked for it.',
            '相邻座位 · 利奥靠窗，小梅的心愿未满足',
          )
        : l('Separate rows · Mei wanted to sit with Lio.', '分开坐 · 小梅希望和哥哥同排')
  const detail = both
    ? text
    : l('Seat assignment only · Both needed to board.', '仅为座位安排 · 兄妹未能一起登机。')
  return (
    '<div class="radioCard familyResult" data-seating="' +
    outcome +
    '"><strong>' +
    l('Mei ', '小梅 ') +
    mei.seat +
    ' · ' +
    l('Lio ', '利奥 ') +
    lio.seat +
    '</strong>' +
    detail +
    '</div>'
  )
}

// International status is earned by opening B1. The ceremony records the
// opening name once. Replays are visual and never rerun the flight ledger.
export function ribbon(s) {
  if (!s.result || s.c.gates < 6 || s.c.inauguration) return false
  const c = s.c
  c.inauguration = { day: c.day, name: c.airport?.name || 'Alpine', code: c.airport?.code || 'ALP' }
  s.event++
  return true
}
export function premiere(game, l, button, icon) {
  const done = game.ribbonTime != null
  const repeat = game.replayingOpening
  return (
    '<div class="ribbonHead"><span>B1　/　' +
    l('International opening', '国际航站区开幕') +
    '</span>' +
    button('gala:end', l('Back', '返回'), 'lang') +
    '</div>' +
    '<div class="ribbonFoot">' +
    (done
      ? '<b>' +
        l('Mina · “Remember when it was just A1?”', '米娜 · “还记得我们只有 A1 的时候吗？”') +
        '</b>' +
        button('gala:end', l('Return to the team', '回到团队'), 'primary')
      : '<b>' +
        l('Mina · “The team’s ready. You do the honors!”', '米娜 · “大家准备好了，请你来剪彩！”') +
        '</b><div>' +
        (repeat ? '' : button('gala:rename', l('Edit name', '更改名称'), 'lang')) +
        button('gala:cut', icon('check', 16) + l('Cut the ribbon', '剪彩'), 'primary') +
        '</div>') +
    '</div>'
  )
}
export function memory(s, l, button) {
  const saved = s.c.inauguration
  if (!saved) return ''
  const photo = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(saved.image || '')
    ? '<img alt="" src="' + saved.image + '">'
    : ''
  return (
    '<div class="galaMemory">' +
    photo +
    '<b>' +
    l('Day ', '第 ') +
    saved.day +
    l(' · International opening', ' 天 · 国际航站区开幕') +
    '</b>' +
    (s.result ? button('gala:start', l('Replay ceremony', '重温剪彩'), 'line') : '') +
    '</div>'
  )
}

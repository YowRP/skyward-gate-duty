import { connectionLink } from './connection.js'
import { incidentLink } from './incident.js'
import { arrivalLink } from './arrivalCall.js'
import { surgeLink } from './surge.js'
import { reserveOpen, spare } from './reserve.js'
import { rushTasks } from './rush.js'

// These are shortcuts to live decisions. Never mark a request dealt with
// merely because its notice was shown or the player opened its file.
export function calls(s, l, button) {
  if (s.stage !== 'boarding') return ''
  if (!s.groups?.rush) {
    const alerts = incidentLink(s, l) + surgeLink(s, l) + arrivalLink(s, l) + connectionLink(s, l)
    return alerts ? '<div class="gateCalls" aria-live="polite">' + alerts + '</div>' : ''
  }
  const g = s.groups,
    r = g.rush
  const items = []
  if (s.dispatch?.blocked && !s.dispatch.waitUntil)
    items.push(button('desk', '<b>!</b>' + l('Desk hold', '柜台暂停'), 'callHot'))
  const transfer = g.fault?.kind === 'transfer'
  for (const key of rushTasks(g)) {
    const [tag, label] = {
      fault: transfer ? ['C', l('Gate change', '转机变更')] : ['D', l('Offline', '故障')],
      seating: ['B', l('Yu family', '余家调座')],
      catchup: ['C', l('8 arrivals', '8 人到达')],
    }[key]
    items.push(
      button('groups:focus-' + key, '<b>' + tag + '</b>' + label, key === 'fault' ? 'callHot' : ''),
    )
  }
  if (!items.length && reserveOpen(s) && spare(s))
    items.push(button('groups:reserve', '<b>+</b>' + l('Mina · available', '可调派米娜'), 'callOk'))
  if (!items.length && r.minaUntil > s.elapsed)
    items.push(
      button(
        'groups:view-' + r.minaTeam,
        '<b>' +
          'ABCDE'[r.minaTeam] +
          '</b>' +
          l('Mina · busy', '米娜忙碌') +
          ' <time data-await="' +
          r.minaUntil +
          '">' +
          Math.ceil(r.minaUntil - s.elapsed) +
          's</time>',
        'callOk',
      ),
    )
  const arrivals = arrivalLink(s, l)
  if (arrivals) items.push(arrivals)
  const call = surgeLink(s, l)
  if (call) items.unshift(call)
  return items.length
    ? '<div class="gateCalls" aria-live="polite">' + items.join('') + '</div>'
    : ''
}

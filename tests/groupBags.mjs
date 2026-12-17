import assert from 'node:assert/strict'
import { manifest } from '../src/state.js'
import { loadCount } from '../src/bags.js'

// A no-show without checked baggage is still a no-show. A guest checking
// two bags appears once on the return list, with two distinct piece IDs.
export function assertGroupBags(s) {
  const list = manifest(s)
  const pieces = list.flatMap((p) => {
    assert.equal(p.checked.length, p.bag)
    for (const b of p.checked) {
      assert.equal(b.owner, p.id)
      if (p.state === 'aboard') assert.equal(b.status, 'hold')
      else assert.ok(['cart', 'intercepted'].includes(b.status))
    }
    return p.checked
  })
  assert.equal(new Set(pieces.map((b) => b.tag)).size, pieces.length)
  assert.equal(new Set(pieces.map((b) => b.index)).size, pieces.length)
  const returned = pieces.filter((b) => b.status === 'cart').sort((a, b) => a.index - b.index)
  assert.deepEqual(
    s.offload?.indices ?? [],
    returned.map((b) => b.index),
  )
  assert.deepEqual(s.offload?.ids ?? [], [...new Set(returned.map((b) => b.owner))])
  const onBoard = list.filter((p) => p.state === 'aboard').flatMap((p) => p.checked)
  assert.equal(loadCount(s), onBoard.length)
}

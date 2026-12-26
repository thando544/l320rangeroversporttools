import test from 'node:test'
import assert from 'node:assert/strict'
import { emptyCase, nextCheck, status, review, report } from '../src/domain.ts'
const make = (patch = {}) => ({ ...structuredClone(emptyCase), ...patch })
test('new record has no invented evidence or diagnosis', () => {
  const c = make()
  assert.equal(status(c), 'Unconfirmed')
  assert.equal((report(c).match(/Missing\./g) || []).length, 5)
  assert.match(report(c), /Not recorded/)
})
test('even a full checklist does not confirm a pump', () => {
  const c = make({ entries: Array(5).fill('note') })
  assert.equal(status(c), 'Unconfirmed')
  assert.ok(review(c).some((v) => v.includes('technician')))
})
test('clearing findings removes the reported outcome', () => {
  const c = make({ outcome: 'Pump fault reported' })
  c.entries[4] = 'Workshop statement'
  assert.equal(status(c), 'Pump fault reported')
  c.entries[4] = '  '
  assert.equal(status(c), 'Unconfirmed')
})
test('no crank leads to starter checks and a quote warning', () => {
  const c = make({ answers: [1, 1, 0] })
  assert.match(nextCheck(c), /starter circuit/)
  assert.ok(review(c).some((x) => x.includes('no-crank')))
})
test('crank no start leads to testing', () => {
  assert.match(nextCheck(make({ answers: [0, 2, 0] })), /actual rail pressure/)
})
test('stalls and unknown answers have distinct paths', () => {
  assert.match(nextCheck(make({ answers: [2, 2, 1] })), /stalls/)
  assert.match(nextCheck(make()), /actually turns/)
})
test('different pump types and part references remain flagged', () => {
  const c = make({
    answers: [0, 2, 1],
    pumpType: 'In-tank lift pump',
    oldRef: 'AA',
    newRef: 'BB',
  })
  assert.match(review(c).join(' '), /differs/)
  assert.match(review(c).join(' '), /References differ/)
})
test('text report carries over observations, currency and supplier details', () => {
  const output = report(
    make({
      notes: 'cold only',
      price: '500',
      currency: 'ZAR',
      supplier: 'Example supplier',
    }),
  )
  for (const field of ['cold only', 'ZAR 500', 'Example supplier'])
    assert.ok(output.includes(field))
})

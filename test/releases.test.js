import { test } from 'node:test'
import assert from 'node:assert/strict'
import pkg from '../package.json' with { type: 'json' }
import lock from '../package-lock.json' with { type: 'json' }
import { releases } from '../src/releases.js'
import { newer, recommendReset, releaseInfo, watchUpdates } from '../src/updates.js'

test('the latest logbook entry matches the game version', () => {
  assert.equal(releases[0].version, pkg.version)
  assert.equal(lock.version, pkg.version)
  assert.equal(lock.packages[''].version, pkg.version)
})

test('logbook entries are complete and ordered from newest to oldest', () => {
  for (const [index, entry] of releases.entries()) {
    assert.match(entry.version, /^\d+\.\d+\.\d+$/)
    if (index > 0) {
      const newer = releases[index - 1].version
      assert.ok(newer.localeCompare(entry.version, 'de', { numeric: true }) > 0)
    }
    assert.ok(entry.title.trim())
    assert.ok(entry.story.trim())
    if ('recommendReset' in entry) assert.equal(entry.recommendReset, true)
  }
})

test('only newer numeric versions trigger an update', () => {
  for (const invalid of [null, {}, 1, '1.2', '1.0.0-beta', '0.19.99', '0.20.9']) {
    assert.equal(newer(invalid, '0.20.9'), false)
  }
  assert.ok(newer('0.20.10', '0.20.9'))
  assert.ok(newer('0.21.0', '0.20.10'))
  assert.ok(newer('1.0.0', '0.21.0'))
})

test('only marked mechanics changes recommend a reset, even across skipped releases', () => {
  const plain = releaseInfo([{version:'1.0.0'}])
  assert.equal(recommendReset(plain, '0.1.0'), false)
  const info = releaseInfo([
    {version:'1.2.1'},
    {version:'1.2.0', recommendReset:true},
    {version:'1.1.0', recommendReset:true},
  ])
  assert.deepEqual(info, {version:'1.2.1', resetSince:'1.2.0'})
  assert.ok(recommendReset(info, '0.0.0'))
  assert.ok(recommendReset(info, '1.1.0'))
  assert.equal(recommendReset(info, '1.2.0'), false)
  assert.equal(recommendReset(info, '1.2.1'), false)
  assert.equal(recommendReset({...info, resetSince:'2.0.0'}, '1.1.0'), false)
})

test('update checks retry quietly, skip hidden tabs and notify only once per release', async t => {
  globalThis.document = new EventTarget()
  globalThis.window = new EventTarget()
  t.after(() => {
    delete globalThis.document
    delete globalThis.window
  })
  let poll
  t.mock.method(globalThis, 'setInterval', (check, delay) => {
    assert.equal(delay, 300000)
    poll = check
  })
  let version = '0.20.21'
  const request = t.mock.method(globalThis, 'fetch', async () => Response.json({version}))
  request.mock.mockImplementationOnce(async () => { throw new Error('offline') })
  request.mock.mockImplementationOnce(async () => new Response('<html>'), 1)
  const seen = []
  watchUpdates('0.20.20', info => seen.push(info.version))
  const settle = () => new Promise(resolve => setImmediate(resolve))
  await settle()
  await poll()
  assert.deepEqual(seen, [])
  document.hidden = true
  await poll()
  assert.equal(request.mock.callCount(), 2)
  document.hidden = false
  document.dispatchEvent(new Event('visibilitychange'))
  await settle()
  assert.deepEqual(seen, ['0.20.21'])
  await poll()
  version = '0.21.0'
  window.dispatchEvent(new Event('online'))
  await settle()
  assert.deepEqual(seen, ['0.20.21', '0.21.0'])
})

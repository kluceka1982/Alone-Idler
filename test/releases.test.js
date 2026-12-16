import { test } from 'node:test'
import assert from 'node:assert/strict'
import pkg from '../package.json' with { type: 'json' }
import lock from '../package-lock.json' with { type: 'json' }
import { releases } from '../src/releases.js'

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
  }
})

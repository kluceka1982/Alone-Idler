import test from 'node:test'
import assert from 'node:assert/strict'
import { warningDue, exportStatus } from '../src/closeWarning.js'
import { exportProgress, hasWarningChoice, importProgress, newGame, replacement } from '../src/game/state.js'

test('only an explicit warning level or a previous answer skips the storage question', () => {
  for (const closeWarning of [undefined, null, 'invalid', 'off', 'always', '15', '30', '60']) {
    const state = { ...newGame(1000), closeWarning }
    const chosen = ['off', 'always', '15', '30', '60'].includes(closeWarning)
    assert.equal(hasWarningChoice(state), chosen)
    const restored = importProgress(exportProgress(state, false), false)
    assert.equal(restored.closeWarning, chosen ? closeWarning : undefined)
  }
})

test('warning intervals run from the export request, independently of autosave and game time', () => {
  const start = 1000
  for (const [level, minutes] of [['always',5], ['15',15], ['30',30], ['60',60], [undefined,15], ['invalid',15]]) {
    const state = { closeWarning:level, paused:true, savedAt:start }
    assert.ok(warningDue(state, start))
    state.lastExportAt = start
    const end = start + minutes * 60_000
    state.savedAt = end
    assert.equal(warningDue(state, end-1), false)
    assert.ok(warningDue(state, end))
    assert.ok(warningDue(state, start-1))
  }
  assert.equal(warningDue({closeWarning:'off'}, start), false)
})

test('only the preference follows a backup or reset, not the last export time', () => {
  const state = { ...newGame(1000), closeWarning:'60', lastExportAt:900 }
  const file = exportProgress(state, false)
  assert.equal(JSON.parse(file).progress.lastExportAt, undefined)
  const imported = importProgress(file, false)
  for (const next of [replacement(state, 1100, false), replacement(newGame(1100), 1100, false, imported)]) {
    assert.equal(next.closeWarning, '60')
    assert.ok(warningDue(next, 1100))
  }
})

test('export reminder shows whole minutes and hours', () => {
  const label = minutes => exportStatus({lastExportAt:0}, minutes * 60_000)
  assert.match(label(0), /gerade eben$/)
  assert.match(label(1), /vor 1 Minute$/)
  assert.match(label(60), /vor 1 Stunde$/)
  assert.match(label(134), /vor 2 Stunden und 14 Minuten$/)
})

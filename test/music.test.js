import { test } from 'node:test'
import assert from 'node:assert/strict'
import { seasons } from '../src/game/calendar.js'
import { playPhrase } from '../src/music.js'

test('each season has a distinct score that decays completely before the rest', () => {
  const scores = new Set()
  for (const [season,name] of seasons.entries()) {
    const pitches = []
    const played = new Set()
    let index = 0, time = 0, end = 0
    do {
      assert.ok(!played.has(index),name)
      played.add(index)
      const {next,seconds} = playPhrase(season,index,(pitch,offset,duration,level,attack) => {
        assert.ok(Number.isInteger(pitch) && pitch>=0 && pitch<=127,name)
        assert.ok(offset>=0 && attack>0 && duration>attack && level>0,name)
        pitches.push(pitch)
        end = Math.max(end,time+offset+duration)
      })
      time += seconds
      index = next
    } while (index!==0)
    assert.ok(pitches.length>0 && Math.abs(time-end)<1e-6,name)
    scores.add(pitches.join(','))
  }
  assert.equal(scores.size,seasons.length)
})

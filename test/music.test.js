import { test } from 'node:test'
import assert from 'node:assert/strict'
import { calendar, DAY, seasons, yearEnd } from '../src/game/calendar.js'
import { playPhrase, songFor } from '../src/music.js'

test('all day and night scores are distinct and decay completely before the rest', () => {
  const scores = new Set()
  for (const [season,label] of seasons.entries()) for (const night of [false,true]) {
    const name = label + (night ? ' night' : ' day')
    const song = songFor({season,night})
    const pitches = []
    const played = new Set()
    let index = 0, time = 0, end = 0
    do {
      assert.ok(!played.has(index),name)
      played.add(index)
      const {next,seconds} = playPhrase(song,index,(pitch,offset,duration,level,attack) => {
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
  assert.equal(scores.size,2*seasons.length)
})

test('music follows the night from 21 to 05 and changes season at midnight', () => {
  const midnight = yearEnd(1)
  const hour = DAY/24
  const songAt = at => songFor(calendar(at))
  assert.equal(songAt(midnight-3*hour-1),songFor({season:3,night:false}))
  assert.equal(songAt(midnight-3*hour),songFor({season:3,night:true}))
  assert.equal(songAt(midnight-1),songFor({season:3,night:true}))
  assert.equal(songAt(midnight),songFor({season:0,night:true}))
  assert.equal(songAt(midnight+5*hour-1),songFor({season:0,night:true}))
  assert.equal(songAt(midnight+5*hour),songFor({season:0,night:false}))
  assert.equal(songAt(midnight+DAY-1),songAt(midnight+DAY))
})

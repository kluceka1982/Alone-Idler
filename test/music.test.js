import { test } from 'node:test'
import assert from 'node:assert/strict'
import { calendar, clock, DAY, seasons, yearEnd } from '../src/game/calendar.js'
import { musicBalance, playPhrase, songFor } from '../src/music.js'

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

test('all four seasons follow the visible sun while the night watch stays at 21 to 05', () => {
  const lullaby=songFor(calendar(0),true)
  for(const season of seasons.keys()) {
    const midnight=yearEnd(1)+season*5*DAY
    const day=songFor({season,night:false}), night=songFor({season,night:true})
    let changes=0, previous=night
    for(let elapsed=midnight;elapsed<midnight+DAY;elapsed+=1000) {
      const date=calendar(elapsed), score=songFor(date)
      assert.equal(score,clock({elapsed}).sun ? day : night)
      assert.equal(date.night,date.hours<5 || date.hours>=21)
      assert.equal(songFor(date,true),lullaby)
      if(score!==previous) changes++
      previous=score
    }
    assert.equal(changes,2)
    if(season===3) assert.equal(songFor(calendar(midnight+20*60000)),night)
    if(season===1) assert.equal(songFor(calendar(midnight+4.5*60000)),day)
  }
})

test('the night song changes at the turn of the season, not at every midnight', () => {
  const midnight = yearEnd(1)
  const songAt = at => songFor(calendar(at))
  assert.equal(songAt(midnight-1),songFor({season:3,night:true}))
  assert.equal(songAt(midnight),songFor({season:0,night:true}))
  assert.equal(songAt(midnight+DAY-1),songAt(midnight+DAY))
})

test('rain and fog soften the music, storms scale with strength and sleep keeps its own mix',()=>{
  const date={hours:22}
  const clear=musicBalance(date)
  assert.equal(clear.level,1)
  assert.equal(clear.treble,0)
  for(const front of ['rain','fog','storm','thunderstorm']) {
    const mild=musicBalance(date,{[front]:.3}), strong=musicBalance(date,{[front]:1})
    assert.ok(strong.level>0 && strong.level<mild.level && mild.level<clear.level)
    assert.ok(strong.treble<mild.treble && mild.treble<clear.treble)
    assert.equal(strong.backing,clear.backing)
    assert.deepEqual(musicBalance({hours:10},{[front]:1},true),clear)
  }
  const storm=musicBalance(date,{storm:1})
  assert.ok(storm.level<musicBalance(date,{rain:1}).level)
  assert.deepEqual(musicBalance(date,{rain:1,thunderstorm:1}),storm)
})

test('only the backing follows the continuous tide and both voices retain their original timing',()=>{
  const at=hours=>musicBalance({hours})
  assert.equal(at(22).backing,1)
  assert.ok(at(10).backing>.8)
  for(let i=0;i<24;i++) {
    const a=at((i+22)%24), b=at((i+23)%24)
    assert.equal(a.level,b.level)
    assert.equal(a.treble,b.treble)
    assert.ok(i<12?a.backing>b.backing:a.backing<b.backing)
    assert.ok(Math.abs(a.backing-b.backing)<.02)
  }
  for(const season of seasons.keys()) for(const night of [true,false]) {
    const song=songFor({season,night})
    for(const i of song.phrases.keys()) {
      const all=[], melody=[], backing=[]
      const timing=playPhrase(song,i,(...args)=>all.push(args))
      assert.deepEqual(playPhrase(song,i,(...args)=>melody.push(args),(...args)=>backing.push(args)),timing)
      assert.ok(melody.length && backing.length)
      assert.deepEqual([...backing,...melody],all)
    }
  }
})

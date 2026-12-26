import test from 'node:test'
import assert from 'node:assert/strict'
import { archiveMatcher, entryWeather } from '../src/archive.js'
import { readingState } from '../src/game/reading.js'

const note=['shell','Muscheln','Watt',0,'Das weiße Ohr','Eine Muschel an der Küste']

test('the ship keeps its fog alongside frost and snowfall in the book and filters',()=>{
  const at=109570000
  assert.deepEqual(entryWeather('mistShip',53440000),['Nebel','Frost'])
  assert.deepEqual(entryWeather('mistShip',at),['Nebel','Schneefall','Frost'])
  assert.deepEqual(entryWeather('shell',at),['Schneefall'])
  for(const condition of ['Nebel','Schneefall','Frost','Trocken','Regen']) {
    const matches=archiveMatcher(readingState({filters:{condition}}))
    assert.equal(matches('mistShip','Schiffe','Obere Klippen',at),!['Trocken','Regen'].includes(condition))
  }
})

test('winter archive conditions follow the island time of the observation',()=>{
  const matches=(condition,at)=>archiveMatcher(readingState({filters:{condition}}))('shell','Muscheln','Watt',at)
  assert.ok(matches('Frost',20590000))
  assert.ok(matches('Nebel',630000) && !matches('Trocken',630000))
  assert.ok(matches('Schneefall',26550000))
  assert.ok(!matches('Regen',26550000) && !matches('Trocken',26550000))
  assert.ok(matches('Regen',90000) && matches('Trocken',0))
})

test('archive terms match across fields, regardless of case, order and German spelling',()=>{
  const search=query=>archiveMatcher(readingState({filters:{query}}))(...note)
  assert.ok(search('  kueste  WEISSE watt '))
  assert.ok(search('Ohr Muscheln'))
  assert.ok(search('   '))
  assert.equal(search('Ohr Flasche'),false)
  assert.equal(search('.*'),false)
})

test('archive combines text, conditions, unread status and bookmarks',()=>{
  const filters={query:'Ohr',category:'Muscheln',place:'Watt',condition:'Hochwasser',unreadOnly:true,bookmarkedOnly:true}
  const reading=readingState({filters,bookmarks:['shell']})
  assert.ok(archiveMatcher(reading)(...note))
  assert.equal(archiveMatcher({...reading,bookmarks:[]})(...note),false)
  reading.read.push('shell')
  assert.equal(archiveMatcher(reading)(...note),false)
  const open=new Set(['shell'])
  assert.ok(archiveMatcher(reading,open)(...note))
  reading.filters.condition='Ebbe'
  assert.equal(archiveMatcher(reading,open)(...note),false)
})

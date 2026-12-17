import test from 'node:test'
import assert from 'node:assert/strict'
import { archiveMatcher } from '../src/archive.js'
import { readingState } from '../src/game/reading.js'

const note=['shell','Muscheln','Watt',0,'Das weiße Ohr','Eine Muschel an der Küste']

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

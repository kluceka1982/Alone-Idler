import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { enterGameOnLoad } from './enterGame.mjs'
import { readEntry } from './readEntry.mjs'
import { afterMist } from './yearsFixture.mjs'
import { readingState } from '../src/game/reading.js'
import { collectFind } from '../src/game/collections.js'
import { islandNotes } from '../src/game/watch.js'

// Leave just one shared note unread. Other entries must not mask a missing
// feather, and reading the note in any book must clear all its previews.
const seed=afterMist()
islandNotes(seed)
assert.ok(collectFind(seed,'post0',false))
const entries=['arrival','bench',...Object.keys(seed.journal),...Object.keys(seed.built),
  ...seed.surveys.map((_,i)=>'survey-'+i)]
seed.reading=readingState({page:'album',season:0,read:entries})
const server=await createServer({server:{host:'127.0.0.1',port:0,watch:null,hmr:false}})
await server.listen()
let browser
try {
  browser=await chromium.launch({channel:'chrome'})
  for(const [width,height] of [[1440,900],[320,568]]) {
    const page=await browser.newPage({locale:'de-DE',viewport:{width,height},isMobile:width<500,hasTouch:width<500})
    page.setDefaultTimeout(7000)
    await page.addInitScript(enterGameOnLoad)
    await page.addInitScript(s=>{
      Date.now=()=>s.savedAt
      const key=sessionStorage.getItem('unread')
      if(!key) return
      sessionStorage.removeItem('unread')
      s.reading.read=s.reading.read.filter(k=>k!==key)
      localStorage.setItem('licht-ueber-der-see:v1',JSON.stringify(s))
    },seed)
    await page.goto(server.resolvedUrls.local[0])
    const tabs=()=>page.locator('#logbook .book-tabs .unread').evaluateAll(nodes=>nodes.map(el=>el.dataset.page).sort())
    async function open(key,expected) {
      await page.evaluate(k=>sessionStorage.setItem('unread',k),key)
      await page.reload()
      await page.click('#journal')
      assert.deepEqual(await tabs(),expected,key)
    }
    const seen=key=>page.evaluate(k=>JSON.parse(localStorage.getItem('licht-ueber-der-see:v1')).reading.read.includes(k),key)
    async function read(key) {
      await readEntry(page,key)
      assert.ok(await seen(key),key)
      assert.deepEqual(await tabs(),[],key)
      assert.equal(await page.locator('#records .unread').count(),0,key)
    }
    await open('catch0',['album','book'])
    assert.ok(await page.isVisible('[data-action=season-0].unread'))
    await page.click('[data-preview=catch0].unread')
    await page.evaluate(()=>document.querySelector('#pause-dialog').showModal())
    await page.waitForTimeout(1150)
    assert.equal(await seen('catch0'),false,'a covered page does not count')
    await page.evaluate(()=>document.querySelector('#pause-dialog').close())
    // Small scrolling movements leave this short entry fully visible.
    await page.locator('#specimen p').first().evaluate(async p=>{
      const book=p.closest('dialog')
      p.scrollIntoView({block:'center'})
      for(let i=0;i<8;i++) {
        book.scrollTop+=2
        await new Promise(resolve=>setTimeout(resolve,200))
      }
    })
    assert.ok(await seen('catch0'),'slow scrolling must not reset the reading time')
    assert.deepEqual(await tabs(),[])
    await open('herb',['album','archive','diary'])
    assert.ok(await page.isVisible('[data-preview=herb].unread'))
    await page.click('[data-preview=herb]')
    await page.click('[data-page=archive]')
    await page.waitForTimeout(1100)
    assert.equal(await seen('herb'),false,'leaving a page cancels pending reading time')
    await page.click('#record-herb > summary.unread')
    await read('herb')
    await page.click('[data-page=album]')
    assert.equal(await page.locator('#records .unread').count(),0)
    await open('post0',['album'])
    await page.click('[data-preview=post0]')
    await page.locator('#specimen p').first().evaluate(p=>{
      const book=p.closest('dialog')
      book.scrollTop+=p.getBoundingClientRect().top-book.getBoundingClientRect().bottom+55
    })
    await page.waitForTimeout(1200)
    assert.equal(await seen('post0'),false,'a couple of lines do not count as the whole letter')
    await page.click('[data-page=archive]')
    await page.click('#archive-filters summary')
    await page.click('#includeBooks')
    assert.deepEqual(await tabs(),['album','archive'])
    await page.click('#record-post0 > summary.unread')
    await read('post0')
    await open('survey-0',['album','archive'])
    await page.click('[data-action=surveys].unread')
    await page.selectOption('#sheet','0')
    await read('survey-0')
    await open('mistShip',['album','archive','diary'])
    await page.waitForTimeout(1100)
    await page.click('#mist-ship > summary.unread')
    await read('mistShip')
    await open('arrival',['diary'])
    await page.click('[data-page=diary]')
    await page.click('#record-arrival > summary.unread')
    await read('arrival')
    await open('three',['album','archive','diary'])
    await page.click('[data-action=surveys].unread')
    await page.selectOption('#sheet','three')
    assert.ok(await page.locator('#sheet option:checked').evaluate(o=>o.label.startsWith('• ')))
    await read('three')
    await page.reload()
    await page.click('#journal')
    assert.deepEqual(await tabs(),[])
    assert.equal(await page.locator('#sheet option').count(),12)
    assert.deepEqual(await page.locator('#sheet option').evaluateAll(nodes=>nodes.filter(o=>o.label!==o.text).map(o=>o.value)),[])
    await page.close()
    console.log('OK',width,'shared notes, closed previews, annual and named sketches, reload')
  }
} finally {
  await browser?.close()
  await server.close()
}

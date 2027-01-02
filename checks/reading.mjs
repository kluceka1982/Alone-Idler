import { navigate } from './watchNavigation.mjs'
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
    page.setDefaultTimeout(15000)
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
      await page.waitForSelector('#journal img', {state:'attached'})
      await navigate(page,'#journal')
      await page.waitForSelector('#logbook[open]')
      assert.deepEqual(await tabs(),expected,key)
    }
    const seen=key=>page.evaluate(k=>JSON.parse(localStorage.getItem('licht-ueber-der-see:v1')).reading.read.includes(k),key)
    async function read(key) {
      await readEntry(page,key)
      assert.ok(await seen(key),key)
      assert.deepEqual(await tabs(),[],key)
      assert.equal(await page.locator('#records .unread').count(),0,key)
    }
    await page.click('#loading-start')
    await page.click('#prologue-skip')
    await page.click('#start-version')
    const lettering=selector=>page.locator(selector).first().evaluate(el=>{
      const {fontFamily,fontSize,color,fontVariantNumeric}=getComputedStyle(el)
      return {fontFamily,size:parseFloat(fontSize),color,fontVariantNumeric}
    })
    const prose=await lettering('#entries article p')
    const version=await lettering('#entries h3 span')
    assert.match(prose.fontFamily,/Nunito/)
    assert.ok(version.size<prose.size && version.color!==prose.color)
    assert.equal(version.fontVariantNumeric,'tabular-nums')
    assert.match((await lettering('#entries h3')).fontFamily,/Jersey 10/)
    await page.addInitScript(enterGameOnLoad)
    await open('catch0',['album','book'])
    assert.match((await lettering('#records .season-tabs button')).fontFamily,/Jersey 10/)
    assert.ok(await page.isVisible('[data-action=season-0].unread'))
    await page.click('[data-preview=catch0].unread')
    assert.deepEqual(await lettering('#specimen p'),prose)
    assert.deepEqual(await lettering('#specimen article small'),version)
    await page.evaluate(()=>document.querySelector('#pause-dialog').showModal())
    await page.waitForTimeout(1150)
    assert.equal(await seen('catch0'),false,'a covered page does not count')
    // At full desktop height the entry is too short to scroll behind the tabs.
    await page.setViewportSize({width,height:568})
    await page.evaluate(()=>document.querySelector('#pause-dialog').close())
    await page.locator('#specimen p').first().evaluate(p=>{
      const book=p.closest('dialog')
      book.scrollTop+=p.getBoundingClientRect().top-book.getBoundingClientRect().top-
        book.querySelector('.book-bar').offsetHeight-book.querySelector('.book-tabs').offsetHeight-book.querySelector('#reading-tools').offsetHeight-28
      if (p.getBoundingClientRect().top>=book.querySelector('.season-tabs').getBoundingClientRect().bottom)
        throw new Error('First line is not covered by the season tabs')
    })
    await page.waitForTimeout(1100)
    assert.equal(await seen('catch0'),false,'lines behind the season tabs do not count')
    await page.setViewportSize({width,height})
    // Small scrolling movements leave this short entry fully visible.
    await page.locator('#specimen p').first().evaluate(async p=>{
      const book=p.closest('dialog')
      book.scrollTop+=p.getBoundingClientRect().top-book.querySelector('.season-tabs').getBoundingClientRect().bottom-36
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
    await navigate(page,'#journal')
    assert.deepEqual(await tabs(),[])
    assert.equal(await page.locator('#sheet option').count(),12)
    assert.deepEqual(await page.locator('#sheet option').evaluateAll(nodes=>nodes.filter(o=>o.label!==o.text).map(o=>o.value)),[])
    // Both the single and double row of tabs must stay usable in landscape.
    for (const size of [{width,height},width<500?{width:480,height:320}:{width:844,height:390}]) {
      await page.setViewportSize(size)
      for (const section of ['diary','archive','album']) {
        await page.click('[data-page='+section+']')
        assert.ok(await page.locator('#logbook').evaluate((book,expected)=>{
          book.scrollTop=book.scrollHeight
          const extra=book.querySelector('.archive-search,.season-tabs')
          if(extra && extra.getBoundingClientRect().top<book.querySelector('#reading-tools').getBoundingClientRect().bottom) return false
          const buttons=book.querySelectorAll('[data-page],#reading-tools button,.season-tabs button,#archive-search,[data-filter]')
          return (book.scrollHeight<=book.clientHeight || book.scrollTop>0) && buttons.length===expected && [...buttons].every(button=>{
            const r=button.getBoundingClientRect()
            return button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
          })
        },{diary:6,archive:8,album:10}[section]), section+' controls at '+size.width+' × '+size.height)
      }
      await page.click('[data-action=season-3]')
      await page.click('[data-action=slot-0]')
      assert.ok(await page.locator('#specimen').evaluate(el=>
        el.getBoundingClientRect().top>=document.querySelector('.season-tabs').getBoundingClientRect().bottom))
      await page.click('[data-page=archive]')
      assert.ok(await page.isVisible('#archive-search'))
    }
    await page.close()
    console.log('OK',width,'shared notes, closed previews, annual and named sketches, reload')
  }
} finally {
  await browser?.close()
  await server.close()
}

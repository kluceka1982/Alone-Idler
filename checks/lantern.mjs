import { navigate } from './watchNavigation.mjs'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { afterMist, follow } from './yearsFixture.mjs'
import { nextStep } from '../src/game/chapters.js'
import { lanternPieces, recipes } from '../src/game/recipes.js'

const translations=JSON.parse(await readFile('translation/en.json','utf8'))

const server=await preview({preview:{host:'127.0.0.1',port:0}})
let browser
try {
  browser=await chromium.launch({channel:'chrome'})
  const url=server.resolvedUrls.local[0]+'?update=1'
  const fresh=await browser.newPage({locale:'de-DE',viewport:{width:1280,height:800},reducedMotion:'reduce'})
  const errors=[]
  fresh.on('pageerror',err=>errors.push(err.message))
  fresh.setDefaultTimeout(6000)
  await fresh.addInitScript(()=>{
    window.now=100000
    Date.now=()=>window.now
  })
  await fresh.goto(url)
  await navigate(fresh,'#tasks')
  await fresh.click('[data-key=light]')
  await fresh.evaluate(()=>window.now+=5999)
  await fresh.waitForFunction(()=>document.querySelector('#current').textContent.includes('Lampe'))
  assert.ok(await fresh.isHidden('#to-lantern'))
  await fresh.evaluate(()=>window.now++)
  await fresh.waitForSelector('#to-lantern')
  assert.ok(await fresh.isHidden('#lantern-controls'))
  await navigate(fresh,'#tasks')
  await fresh.click('[data-key=wood]')
  await fresh.click('#to-lantern')
  assert.ok(await fresh.isHidden('#lantern-windows'))
  await fresh.waitForSelector('#tend-lamp:disabled')
  assert.equal(await fresh.textContent('#tend-lamp'),'Leuchtkraft voll')
  await fresh.evaluate(()=>window.now+=5000)
  await fresh.waitForFunction(()=>document.querySelector('#wood b').textContent==='15')
  assert.equal(await fresh.textContent('#tend-lamp'),'Lampe warten')
  await fresh.click('#settings')
  await fresh.click('#diorama-tab')
  await fresh.click('#start-diorama')
  await fresh.keyboard.press('ArrowRight')
  assert.equal(await fresh.getAttribute('#scene','aria-label'),'Küste – bei Zoom mit Pfeiltasten oder Ziehen verschieben')
  await fresh.keyboard.press('ArrowLeft')
  assert.equal(await fresh.getAttribute('#scene','aria-label'),'Laternenkammer')
  await fresh.keyboard.press('Escape')
  await fresh.click('#tower-stairs')
  assert.equal(await fresh.evaluate(()=>JSON.parse(localStorage.getItem('licht-ueber-der-see:v1')).task),'wood')
  await fresh.click('#to-lantern')
  await fresh.click('#tend-lamp')
  assert.equal(await fresh.textContent('#work'),'Lampe warten')
  assert.equal(await fresh.textContent('#tend-lamp'),'Wartung beenden')
  await fresh.click('#tend-lamp')
  assert.equal(await fresh.textContent('#work'),'Keine Aufgabe')
  await fresh.click('#tend-lamp')
  await fresh.evaluate(()=>window.now+=6000)
  await fresh.waitForSelector('#tend-lamp:disabled')
  assert.equal(await fresh.textContent('#work'),'Keine Aufgabe')
  assert.equal(await fresh.getAttribute('#scene','aria-label'),'Laternenkammer')
  await fresh.close()
  console.log('OK first service, work in progress and manual diorama')
  const s=afterMist()
  while(nextStep(s)) follow(s)
  s.journal.light=6000
  s.journal.inside=false
  s.levels.lens=5
  s.autoSleep=false
  s.gameVersion='0.39.5'
  delete s.horizon
  delete s.lantern
  s.workshop.plans=[
    {kind:'wood',amount:10000,title:'Holz sammeln',progress:0,started:s.elapsed,finished:null},
    {kind:'fish',amount:5000,title:'Am Steg',progress:0,started:s.elapsed,finished:null},
  ]
  s.workshop.active=0
  const page=await browser.newPage({locale:'de-DE',viewport:{width:1260,height:820}})
  page.setDefaultTimeout(6000)
  page.on('pageerror',err=>{errors.push(err.message);console.error(err.message)})
  await page.addInitScript(seed=>{
    const slot='licht-ueber-der-see:v1'
    if(!localStorage.getItem(slot)) localStorage.setItem(slot,JSON.stringify(seed))
    let now=JSON.parse(localStorage.getItem(slot)).savedAt
    Date.now=()=>now
    window.step=ms=>{now+=ms}
  },s)
  const click=selector=>page.click(selector)
  const close=()=>page.keyboard.press('Escape')
  const advance=ms=>page.evaluate(ms=>window.step(ms),ms)
  await page.goto(url)
  await click('#storage-question [value=yes]')
  await page.waitForSelector('#settings')
  if(await page.isVisible('#update-later')) await click('#update-later')
  await click('#galerie')
  await click('[data-lantern]')
  await click('#tower-stairs')
  await click('#to-lantern')
  await click('#laterne')
  await click('[data-break=towerTea]')
  await click('#tower-bench')
  assert.equal(await page.locator('#crafts article').count(),lanternPieces.length)
  assert.ok(await page.isDisabled('[data-buy=towerChair]'))
  const icons=await page.locator('#crafts img.piece').evaluateAll(async images=>{
    const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d',{willReadFrequently:true})
    for(const image of images) {
      await image.decode()
      canvas.width=image.naturalWidth
      canvas.height=image.naturalHeight
      ctx.drawImage(image,0,0)
      if(!ctx.getImageData(0,0,canvas.width,canvas.height).data.some(value=>value)) return image.dataset.pieceIcon
    }
    return null
  })
  assert.equal(icons,null)
  await click('[data-buy=paddedSeat]')
  await advance(1200000)
  await click('[data-piece=paddedSeat]')
  await click('[data-piece=paddedSeat]')
  assert.ok(await page.isEnabled('[data-buy=towerChair]'))
  await close()
  const stairs=await page.getAttribute('#tower-stairs','style')
  for(const dir of ['north','east','south','west']) {
    await click('[data-window='+dir+']')
    await page.waitForSelector('[data-window='+dir+'][aria-pressed=true]')
    assert.ok(await page.isVisible('#from-panorama'))
    assert.ok(await page.isHidden('#tower-stairs'))
    assert.ok(await page.isHidden('#tend-lamp'))
    assert.equal(await page.getAttribute('#scene','aria-label'),'Meerblick')
  }
  await close()
  await page.waitForSelector('#tower-stairs')
  assert.equal(await page.getAttribute('#tower-stairs','style'),stairs)
  await click('[data-window=west]')
  const book=page.locator('#observation-book')
  await page.waitForSelector('#observation-book[data-timing]')
  assert.ok(await book.evaluate(el=>getComputedStyle(el).fontVariantNumeric==='tabular-nums'))
  await advance(12000)
  await page.waitForSelector('[data-window=west].marked')
  assert.ok(await book.evaluate(el=>getComputedStyle(el).fontFamily.includes('Jersey 10')))
  await click('#observation-book')
  await click('[data-action=pin-east]')
  await click('[data-action=keep-west]')
  await page.waitForSelector('#records [data-entry=unlitTower]',{state:'attached'})
  await close()
  await click('#from-panorama')
  for(const lang of ['de','en','de']) {
    const english=lang==='en'
    if((await page.getAttribute('html','lang'))!==lang) {
      await click('#settings')
      await page.selectOption('#language',lang)
      await page.waitForSelector('html[lang='+lang+'] #lantern-controls:not([hidden])')
    }
    for(const reload of [false,true]) {
      if(reload) {
        await page.reload()
        await click('#loading-start')
        await click('#prologue-skip')
        await click('#continue-game')
      }
      await click('[data-window=east]')
      await page.waitForSelector('[data-window=east][aria-pressed=true]')
      assert.equal(await page.getAttribute('#scene','aria-label'),english?'Sea view':'Meerblick')
      assert.equal(await page.textContent('#from-panorama'),english?'To the lantern room':'Zur Laternenkammer')
      await click('#from-panorama')
      await click('#observation-book')
      const name=english?'The dark lantern':'Die dunkle Laterne'
      const kind=english?'Horizon sightings':'Horizontbeobachtungen'
      assert.match(await page.textContent('#records'),new RegExp(name))
      assert.equal(await page.getAttribute('[data-action=pin-east]','aria-pressed'),'true')
      if(!await page.isVisible('#record-unlitTower img')) await click('#record-unlitTower summary')
      assert.equal(await page.getAttribute('#record-unlitTower img','alt'),name)
      await click('[data-page=archive]')
      await click('#archive-filters summary')
      if(!await page.isChecked('#includeBooks')) await page.check('#includeBooks')
      if(!await page.isVisible('#category')) await click('#archive-filters summary')
      await page.selectOption('#category',kind)
      await page.fill('#archive-search',name)
      assert.equal(await page.locator('#archive-results [data-entry]').count(),1)
      await click('[data-action=reset-filters]')
      await close()
      await click('#tower-bench')
      assert.deepEqual(await page.locator('#crafts article h3').allTextContents(),lanternPieces.map(key=>{
        const name=recipes[key].name
        return english?translations[name]:name
      }))
      const needs=page.locator('#crafts article:has([data-buy=towerThrow]) small').first()
      assert.equal(await needs.textContent(),english?'Make first · Green reading chair':'Zuerst herstellen · Grüner Lesesessel')
      await click('[data-shop=plans]')
      assert.deepEqual(await page.locator('#crafts article h3').allTextContents(),[english?'Gather wood':'Holz sammeln','Am Steg'])
      await close()
    }
    console.log('OK',lang,'lantern room, book, archive and goal names before and after reload')
  }
  await page.setViewportSize({width:320,height:568})
  await click('#observation-book')
  await click('[data-action=observe-north]')
  await page.waitForSelector('[data-window=north][aria-pressed=true]')
  await click('#from-panorama')
  await click('#from-lantern')
  await click('#to-cliffs')
  await click('#hoehe')
  await click('[data-lantern]')
  await click('#tower-stairs')
  assert.deepEqual(errors,[])
  console.log('OK mobile, gallery, tower glass, stairs and upper cliffs')
} finally {
  await browser?.close()
  await server.close()
}

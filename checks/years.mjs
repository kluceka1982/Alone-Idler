import { navigate } from './watchNavigation.mjs'
import { enterGameOnLoad } from './enterGame.mjs'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { afterMist } from './yearsFixture.mjs'
import { firstWindow, nextStep } from '../src/game/chapters.js'
import { OFFLINE_LIMIT } from '../src/game/rules.js'

const server=await createServer({server:{host:'127.0.0.1',port:0,watch:null,hmr:false}})
await server.listen()
let browser
try {
  browser=await chromium.launch({channel:'chrome'})
  for(const [width,height] of [[1280,800],[320,568]]) {
    const page=await browser.newPage({locale:'de-DE',viewport:{width,height},isMobile:width<500,hasTouch:width<500})
    await page.addInitScript(enterGameOnLoad)
    const errors=[]
    page.on('pageerror',e=>{errors.push(e.message); if(errors.length<3) console.error(e.message)})
    page.setDefaultTimeout(9000)
    const seed=afterMist()
    seed.motion=width>500
    seed.oil=24
    await page.addInitScript(data=>{
      const key='licht-ueber-der-see:v1'
      if(!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(data))
      window.watch=()=>JSON.parse(localStorage.getItem(key))
      window.now=watch().savedAt
      Date.now=()=>window.now
    },seed)
    const saved=()=>page.evaluate(()=>watch())
    const jump=async end=>{
      let now=(await saved()).elapsed
      while(now<end) {
        now=Math.min(end,now+OFFLINE_LIMIT)
        await page.evaluate(t=>window.now=t,now-seed.elapsed)
        await page.waitForFunction(t=>watch().elapsed===t,now)
      }
    }
    const shot=async label=>{
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))))
      if(process.env.PREVIEW_DIR) await page.screenshot({path:join(process.env.PREVIEW_DIR,'years-'+width+'-'+label+'.png')})
    }
    const act=key=>page.click('.lead [data-action="'+key+'"]')
    await page.goto(server.resolvedUrls.local[0])
    await page.waitForSelector('#to-bay')
    await shot('coast')
    await page.click('#to-cliffs')
    await page.click('#cliff-chartroom')
    await page.waitForSelector('#wall-papers')
    assert.ok((await saved()).chartroom)
    assert.ok(!await page.isVisible('#cliff-chartroom'))
    await page.click('#from-chartroom')
    await page.click('#exit')
    await page.click('#to-bay')
    await page.click('#bucht')
    await page.click('[data-break=breakwaterWatch]')
    await jump(seed.elapsed+14000)
    assert.ok((await saved()).journal.sandpipers)
    await shot('bay')
    await page.click('#from-bay')
    await navigate(page,'#enter')
    await page.waitForTimeout(300)
    await shot('study')
    await page.click('#to-chartroom')
    await page.click('#wall-papers')
    const hang=()=>page.click('[data-action=hang]')
    for(let i=0;i<5;i++) {
      await page.selectOption('#sheet',String(i))
      await hang()
    }
    assert.deepEqual((await saved()).wall,[0,1,2,3,4])
    await hang()
    assert.deepEqual((await saved()).wall,[0,1,2,3])
    await page.selectOption('#sheet','homecoming')
    await hang()
    assert.deepEqual((await saved()).wall,[0,1,2,3,'homecoming'])
    await page.keyboard.press('Escape')
    await page.reload()
    await page.click('#wall-next')
    assert.deepEqual((await saved()).wall,[0,1,2,3,'homecoming'])
    for(const id of ['wall-papers','wall-books','wall-next','from-chartroom'])
      await page.click('#'+id,{trial:true})
    await shot('room')
    await page.click('#chart-table')
    assert.equal(await page.locator('#records svg.sketch').count(),2)
    await page.keyboard.press('Escape')
    await page.click('#wall-books')
    assert.equal(await page.locator('#compare-year').count(),0)
    await page.click('[data-page=diary]')
    for(const key of ['oldBooks','springInk','autumnInk','sameHand','starChart','oldMap','thirdLight','twoPlaces','twoCups']) {
      const s=await saved(), step=nextStep(s)
      assert.equal(step.key,key)
      await jump(Math.max(s.elapsed,firstWindow(s,step)))
      for(const move of ['go-chartroom','go-study','go-cliffs','move']) {
        if(await page.isVisible('.lead [data-action="'+move+'"]')) await act(move)
      }
      if(key==='sameHand') {
        await act('retry')
        assert.match(await page.textContent('#attempt'),/Westen/)
      }
      await act(key)
      assert.ok((await saved()).journal[key],key)
    }
    assert.match(await page.textContent('#records'),/zwei Tassen auf den Tisch/)
    await page.reload()
    await navigate(page,'#journal')
    await page.click('#timeline')
    assert.match(await page.textContent('#jump-9'),/Abgeschlossen.*Der Platz am Fenster/)
    await page.click('[data-page=archive]')
    await page.click('#record-starChart summary')
    assert.ok(await page.isVisible('#record-starChart svg'))
    await page.keyboard.press('Escape')
    await shot('morning')
    await page.click('#to-chartroom')
    await page.click('#wall-books')
    await page.selectOption('#compare-year','1')
    assert.match(await page.textContent('#records'),/noch keine Bilanz/)
    assert.deepEqual(await page.locator('.year-table td:first-of-type').allTextContents(),['3.260','724','5 h 0 min','0'])
    assert.deepEqual(await page.locator('.year-table td:last-child').allTextContents(),['–','–','–','–'])
    assert.equal(await page.locator('.year-pair section').count(),2)
    await shot('books')
    assert.deepEqual(errors,[])
    await page.close()
    console.log('OK',width,'Bilderwand, Kapitel IX und X, Sternenkarte und Jahrgänge')
  }
} finally {
  await browser?.close()
  await server.close()
}

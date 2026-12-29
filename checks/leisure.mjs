import { enterGameOnLoad } from './enterGame.mjs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { newGame } from '../src/game/state.js'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const server=await createServer({server:{host:'127.0.0.1',port:0}})
await server.listen()
let browser
try {
  browser=await chromium.launch({channel:'chrome'})
  for (const [width,height] of [[1440,900],[320,568],[844,390]]) {
    const mobile=width<1000
    const page=await browser.newPage({locale:'de-DE',viewport:{width,height},isMobile:mobile,hasTouch:mobile})
    await page.addInitScript(enterGameOnLoad)
    const errors=[]
    page.on('pageerror',error=>errors.push(error.message))
    page.setDefaultTimeout(5000)
    await page.addInitScript(state=>{
      const saved=localStorage.getItem('licht-ueber-der-see:v1')
      window.islandNow=saved?JSON.parse(saved).savedAt:state.savedAt
      Date.now=()=>window.islandNow
      if (!saved) localStorage.setItem('licht-ueber-der-see:v1',JSON.stringify(state))
    },{...newGame(0),elapsed:990000,wood:496})
    await page.goto(server.resolvedUrls.local[0])
    await page.waitForFunction(()=>document.querySelector('#bank').style.left)
    const press=selector=>mobile?page.tap(selector):page.click(selector)
    const tray=page.locator('#cards')
    async function switchAtEnd(last,next) {
      const tabs=tray.locator('.duty-tabs')
      const before=await tabs.boundingBox()
      await tray.locator(last).scrollIntoViewIfNeeded()
      assert.deepEqual(await tabs.boundingBox(),before,'Task tabs at '+width+' × '+height)
      await press('[data-duty='+next+']')
      assert.equal(await tray.getAttribute('data-layout'),next)
    }
    async function check(name) {
      assert.ok(await tray.evaluate(el=>{
        const {left,right,top,bottom}=el.getBoundingClientRect()
        return left>=0 && right<=innerWidth+1 && top>=0 && bottom<=innerHeight+1 && el.scrollWidth<=el.clientWidth
      }),name+' at '+width)
      if(process.argv.includes('--preview')) await tray.screenshot({path:join(tmpdir(),name+width+'.png')})
    }
    await press('#steg')
    await check('jetty')
    await press('[data-jetty]')
    await press('#tasks')
    await switchAtEnd('#visit-bed','leisure')
    await switchAtEnd('#auto-leisure','tasks')
    await press('[data-duty=leisure]')
    await check('free')
    assert.equal(await page.textContent('#work'),'Fischen')
    assert.match(await page.textContent('#pause-note'),/beendet „Fischen“/)
    for (const [key,place] of [['benchPipe','bank'],['read','bank'],['tea','bank'],['bench','bank'],['jetty','steg'],['jettyPipe','steg']]) {
      if (await tray.isHidden()) await press('#'+place)
      await press('[data-break='+key+']')
      assert.ok(await tray.isHidden())
      assert.ok(await page.isHidden('#current .meter'))
      assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('licht-ueber-der-see:v1')).task),null)
      await page.evaluate(()=>window.islandNow+=3000)
      if (process.argv.includes('--preview') && !mobile) {
        await page.mouse.move(0,0)
        await page.waitForTimeout(300)
        const box=await page.locator('#'+place).boundingBox()
        await page.screenshot({path:join(tmpdir(),key+'.png'),clip:{x:box.x-84,y:box.y-90,width:270,height:196}})
      }
    }
    await press('#current')
    await press('[data-stop]')
    assert.equal(await page.textContent('#work'),'Keine Aufgabe')
    await press('#bank')
    await check('bank')
    await press('[data-duty=leisure]')
    await press('#auto-leisure')
    await page.reload()
    await press('#tasks')
    await press('[data-duty=leisure]')
    assert.equal(await page.isChecked('#auto-leisure'),false)
    await press('#auto-leisure')
    await page.keyboard.press('Escape')
    await page.evaluate(()=>window.islandNow=210000)
    await page.waitForSelector('#current.free')
    await press('#tasks')
    await press('[data-key=fish]')
    assert.equal(await page.textContent('#work'),'Fischen')
    await press('#settings')
    await page.selectOption('#art-preview','1')
    await page.keyboard.press('Escape')
    await press('#plus')
    await press('#bank')
    await check('zoom')
    await press('[data-break=benchPipe]')
    await page.waitForSelector('#current.free')
    await press('#enter')
    await press('#current')
    await press('[data-break=read]')
    assert.ok(await page.isVisible('#entry'))
    await press('#current')
    await press('[data-coast]')
    assert.ok(await page.isHidden('#entry'))
    assert.equal(await page.textContent('#work'),'Liest draußen')
    await page.reload()
    await page.waitForSelector('#current.free')
    assert.equal(await page.textContent('#work'),'Liest draußen')
    await page.locator('#steg').press('Enter')
    await page.keyboard.press('Escape')
    assert.ok(await page.locator('#steg:focus').count())
    await press('#tasks')
    await press('[data-key=wood]')
    await page.locator('#current').press('Enter')
    await page.keyboard.press('Enter')
    assert.equal(await page.textContent('#work'),'Keine Aufgabe')
    await press('#steg')
    await press('[data-jetty]')
    await press('#waldweg')
    await check('waldweg')
    assert.equal(await page.textContent('[data-chop]'),'Holz hacken')
    await press('[data-chop]')
    assert.equal(await page.textContent('#work'),'Holz sammeln')
    await page.evaluate(()=>window.islandNow+=5000)
    await page.waitForFunction(()=>document.querySelector('#wood b').textContent==='499')
    await press('#waldweg')
    assert.equal(await page.textContent('[data-chop]'),'Holzhacken beenden')
    await press('[data-chop]')
    assert.equal(await page.textContent('#work'),'Keine Aufgabe')
    await press('#waldweg')
    await press('[data-chop]')
    await press('#waldweg')
    await page.evaluate(()=>window.islandNow+=5000)
    await page.waitForSelector('[data-chop]:disabled')
    assert.equal(await page.textContent('[data-chop]'),'Holz hacken · Lager voll')
    assert.equal(await page.textContent('#wood b'),'500')
    assert.ok(await page.isEnabled('[data-break=walk]'))
    assert.deepEqual(errors,[])
    console.log('OK',width,height)
    await page.close()
  }
} finally {
  await browser?.close()
  await server.close()
}

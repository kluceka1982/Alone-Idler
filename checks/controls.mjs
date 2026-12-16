import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const server=await createServer({server:{host:'127.0.0.1',port:0}})
await server.listen()
let browser
try {
  browser=await chromium.launch({channel:'chrome'})
  for(const [width,height] of [[320,568],[390,844],[844,390],[900,600],[1440,900],[2560,1080]]) {
    const mobile=width<=844
    const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile})
    const errors=[]
    page.on('pageerror',error=>errors.push(error.message))
    page.setDefaultTimeout(3500)
    await page.goto(server.resolvedUrls.local[0])
    await page.waitForFunction(()=>document.querySelector('#door').style.left)
    const press=selector=>mobile?page.tap(selector):page.click(selector)
    const bounds=()=>page.locator('#scene').boundingBox()
    const initial=await bounds()
    await press('#tasks')
    await press('[data-key=fish]')
    assert.equal(await page.textContent('#work'),'Fischen')
    assert.deepEqual(await bounds(),initial)
    assert.ok(await page.isHidden('#cards'))
    await press('#upgrades')
    assert.equal(await page.locator('#cards button').count(),3)
    await page.keyboard.press('Escape')
    await press('#door')
    assert.ok(await page.isVisible('#entry'))
    await page.waitForFunction(()=>document.querySelector('#desk').style.left)
    await press('#desk')
    assert.ok(await page.isVisible('#logbook'))
    await page.keyboard.press('Escape')
    assert.ok(await page.isVisible('#entry'))
    await press('#scope')
    assert.equal(await page.textContent('#zoom'),'150 %')
    assert.ok(await page.isHidden('#entry'))
    await press('#zoom')
    for(const zoom of [125,150]) {
      await press('#plus')
      assert.equal(await page.textContent('#zoom'),zoom+' %')
      assert.equal((await bounds()).width,width*zoom/100)
    }
    await page.focus('#scene')
    await page.keyboard.press('ArrowLeft')
    assert.ok((await bounds()).x > -width/4)
    if(!mobile) {
      await page.mouse.move(width/2,height/2)
      await page.mouse.down()
      await page.mouse.move(1,1,{steps:5})
      await page.mouse.up()
      assert.equal((await bounds()).x,-width/2)
    }
    const before=await bounds()
    await press('#enter')
    await press('#exit')
    assert.deepEqual(await bounds(),before)
    await press('#zoom')
    assert.deepEqual(await bounds(),initial)
    await press('#journal')
    assert.ok(await page.isVisible('#logbook'))
    await page.keyboard.press('Escape')
    await press('#settings')
    assert.ok(await page.isVisible('#guide'))
    await page.keyboard.press('Escape')
    assert.ok(await page.locator('.toolbar').evaluate(e=>e.scrollWidth<=e.clientWidth))
    if(!mobile) {
      for(let i=0;i<2;i++) {
        await press('#sound')
        await page.waitForSelector('#sound[title="Ton ausschalten"]')
        await page.waitForTimeout(300)
        await press('#sound')
        await page.waitForSelector('#sound[title="Ton einschalten"]')
        await page.waitForTimeout(300)
      }
    }
    assert.deepEqual(errors,[])
    console.log('OK',width,height)
    await page.close()
  }
} finally {
  await browser?.close()
  await server.close()
}

import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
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
    if(width===900) await page.addInitScript(()=>{
      const connect=AudioNode.prototype.connect
      window.channels=[]
      AudioNode.prototype.connect=function(destination,...args) {
        if(destination instanceof AudioDestinationNode) window.master=this
        if(destination===window.master) window.channels.push(this.gain)
        return connect.call(this,destination,...args)
      }
    })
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
    assert.equal(await page.locator('#cards .card').count(),3)
    await press('[data-section=supplies]')
    assert.equal(await page.locator('#cards .card').count(),4)
    await press('[data-key=oil]')
    assert.match(await page.textContent('[data-key=oil] small'),/1 \/ 3/)
    assert.equal(await page.textContent('#work'),'Fischen')
    await press('[data-section=gear]')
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
    assert.ok(await page.isVisible('#preferences'))
    await press('#help-tab')
    assert.ok(await page.isVisible('#income'))
    await press('#save-tab')
    assert.ok(await page.locator('#guide').evaluate(e=>e.scrollWidth<=e.clientWidth))
    assert.match(await page.textContent('#last-save'),/\d\d:\d\d:\d\d Uhr/)
    assert.equal(await page.textContent('#island-day'),'1')
    assert.deepEqual(await page.locator('#game-stats dd').allTextContents().then(values=>values.slice(2)),
      [...Array(4).fill('Stufe 0 / 5'), '1 / 3', 'Unbebaut'])
    if(width===900) {
      await page.evaluate(()=>{
        window.restoreStorage = Storage.prototype.setItem
        Storage.prototype.setItem = () => { throw new Error('Storage disabled') }
      })
      const last = (await page.textContent('#last-save')).split(' Uhr')[0]
      const elapsed = await page.textContent('#play-time')
      await press('#preferences-tab')
      await press('#motion')
      await press('#save-tab')
      assert.match(await page.textContent('#storage'),/fehlgeschlagen/)
      await page.waitForFunction(old=>document.querySelector('#play-time').textContent!==old,elapsed)
      assert.ok((await page.textContent('#last-save')).startsWith(last))
      await page.evaluate(()=>{ Storage.prototype.setItem = window.restoreStorage })
      await page.waitForFunction(old=>!document.querySelector('#last-save').textContent.startsWith(old),last,{timeout:7500})
      assert.match(await page.textContent('#storage'),/Automatisch/)
    }
    await press('#reset-save')
    await press('#cancel-save')
    assert.equal(await page.textContent('#work'),'Fischen')
    if(width===320) {
      const download = page.waitForEvent('download')
      await press('#export-save')
      const buffer = await readFile(await (await download).path())
      const upload = buffer => page.setInputFiles('#save-file',{name:'test.json',mimeType:'application/json',buffer})
      await upload(Buffer.from('invalid'))
      await page.waitForSelector('#save-error:not(:empty)')
      assert.ok(await page.isHidden('#confirm-save'))
      await press('#reset-save')
      await Promise.all([page.waitForEvent('load'), press('#replace-save')])
      assert.equal(await page.textContent('#work'),'Keine Aufgabe')
      await press('#settings')
      await press('#save-tab')
      await upload(buffer)
      await Promise.all([page.waitForEvent('load'), press('#replace-save')])
      assert.equal(await page.textContent('#work'),'Fischen')
      await press('#settings')
    }
    await press('#preferences-tab')
    if(width===900) {
      assert.ok(await page.isVisible('#muted-hint'))
      await press('#audio')
      await page.waitForSelector('#muted-hint',{state:'hidden'})
      const levels=[1,1,1]
      for(const [i,name] of ['music','environment','feedback'].entries()) {
        const slider=page.locator('[data-volume='+name+']')
        await slider.press('Home')
        levels[i]=0
        await page.waitForFunction(expected=>expected.every((v,j)=>channels[j]?.value===v),levels)
        await slider.click()
        levels[i]=0.25
        await page.waitForFunction(expected=>expected.every((v,j)=>channels[j]?.value===v),levels)
        assert.equal(await slider.getAttribute('aria-valuetext'),'50 %')
      }
      await press('#audio')
      await page.waitForSelector('#muted-hint')
    }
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

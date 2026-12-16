import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const server=await createServer({server:{host:'127.0.0.1',port:0}})
await server.listen()
let browser
try {
  browser=await chromium.launch({channel:'chrome'})
  for(const [width,height] of [[1440,900],[320,568]]) {
    const mobile=width<500
    const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'})
    const errors=[]
    page.on('pageerror',error=>errors.push(error.message))
    page.setDefaultTimeout(5000)
    await page.addInitScript(()=>{
      // Apply the jump on the next load, never during the current page's final tick.
      const now=1750000000000+Number(sessionStorage.getItem('away'))
      Date.now=()=>now
      window.bells=0
      const start=OscillatorNode.prototype.start
      OscillatorNode.prototype.start=function(...args) {
        if(Math.abs(this.frequency.value-1760)<0.1) window.bells++
        return start.apply(this,args)
      }
    })
    const click=selector=>mobile?page.tap(selector):page.click(selector)
    const action=key=>click('[data-action="'+key+'"]')
    const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('licht-ueber-der-see:v1')))
    async function reload() {
      await page.reload()
      await page.waitForFunction(()=>document.querySelector('#scene').width!==300)
    }
    await page.goto(server.resolvedUrls.local[0])
    await click('#tasks')
    await click('[data-key=fish]')
    await click('#journal')
    await action('follow')
    await click('#map')
    await action('map')
    await reload()
    assert.ok(await page.isVisible('#entry'))
    await click('#scope')
    await click('#arch')
    await action('wrong')
    assert.ok(await page.textContent('#answer'))
    assert.equal((await save()).journal.three,undefined)
    await action('three')
    assert.match(await page.textContent('.lead'),/22:00/)
    await reload()
    await click('#enter')
    await click('#glass')
    assert.match(await page.textContent('#records'),/Mitte/)
    await page.evaluate(()=>sessionStorage.setItem('away','800000'))
    await reload()
    assert.match(await page.textContent('#toast'),/Neue Spur im Tagebuch/)
    assert.equal((await save()).journal.tide,150000)
    assert.equal((await save()).journal.fish,8000)
    assert.equal((await save()).motion,false)
    assert.equal((await save()).sound,false)
    for(const [id,key] of [['glass','glass'],['arch','shore'],['cat-clue','cat']]) {
      await click('#'+id)
      await action(key)
      await action('follow')
      await reload()
      assert.equal((await save()).journal[key],800000)
    }
    await click('#enter')
    await reload()
    await click('#cup')
    await action('cup')
    await reload()
    const before=await save()
    assert.equal(before.journal.cup,800000)
    assert.equal(before.task,'fish')
    await click('#desk')
    await click('[data-page=archive]')
    await click('[data-kind=Skizzen]')
    assert.equal(await page.locator('#records article').count(),3)
    await click('#records summary >> nth=0')
    assert.ok(await page.isVisible('details[open] svg'))
    await page.keyboard.press('Escape')
    await click('#version')
    assert.ok(await page.isVisible('#entries'))
    assert.ok(await page.isHidden('.book-tabs'))
    await page.keyboard.press('Escape')
    await click('#journal')
    assert.deepEqual(await page.locator('.book-tabs button:visible').allTextContents(),['Tagebuch','Logbuch','Archiv'])
    assert.ok(await page.isHidden('#entries'))
    assert.match(await page.textContent('#records'),/Für wen\?/)
    assert.doesNotMatch(await page.textContent('#records'),/Der erste Fang/)
    await click('[data-page=log]')
    assert.match(await page.textContent('#records'),/Der erste Fang/)
    assert.doesNotMatch(await page.textContent('#records'),/Für wen\?|Die erste Nacht/)
    assert.ok(await page.isHidden('.lead'))
    await page.keyboard.press('Escape')
    await page.goto(server.resolvedUrls.local[0]+'?wache=flut&start')
    await page.waitForSelector('#trial')
    if(!mobile) {
      await click('#sound')
      await page.waitForFunction(()=>window.bells===1)
      await click('#exit')
      await click('#enter')
      assert.equal(await page.evaluate(()=>window.bells),1)
    }
    await click('#glass')
    await action('glass')
    await reload()
    await click('#trial')
    await page.waitForSelector('#trial',{state:'hidden'})
    assert.deepEqual(await save(),before)
    await page.evaluate(()=>sessionStorage.setItem('away','44000000'))
    await reload()
    assert.match(await page.textContent('#toast'),/8 h angerechnet/)
    assert.doesNotMatch(await page.textContent('#toast'),/Neue Spur/)
    const capped = await save()
    assert.equal(capped.elapsed,before.elapsed + 28800000)
    assert.equal(capped.coins,before.coins)
    assert.equal(capped.fish,250)
    await reload()
    assert.deepEqual(await save(),capped)
    assert.ok(await page.isHidden('#toast'))
    assert.deepEqual(errors,[])
    console.log('OK',width,height,'watch, offline tide, reloads, archive, trial isolation')
    await page.close()
  }
} finally {
  await browser?.close()
  await server.close()
}

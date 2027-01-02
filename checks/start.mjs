import { navigate } from './watchNavigation.mjs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { releases } from '../src/releases.js'

const server = await createServer({ server:{ host:'127.0.0.1', port:0, watch:null, hmr:false } })
await server.listen()
let browser
try {
  browser = await chromium.launch({ channel:'chrome' })
  for (const [width,height] of [[1440,900],[320,568],[844,390]]) {
    const mobile = width < 1000
    const page = await browser.newPage({locale:'de-DE', viewport:{width,height}, isMobile:mobile, hasTouch:mobile, reducedMotion:'no-preference' })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.setDefaultTimeout(5000)
    page.setDefaultNavigationTimeout(15000)
    await page.addInitScript(() => {
      window.now = Number(sessionStorage.getItem('now'))
      Date.now = () => window.now
      window.slot = 'licht-ueber-der-see:v1'
      window.readSave = () => JSON.parse(localStorage.getItem(slot))
      window.clips = []
      const connect = AudioNode.prototype.connect
      AudioNode.prototype.connect = function(target,...args) {
        if (target instanceof AudioDestinationNode) window.master = this
        return connect.call(this,target,...args)
      }
      const ramp = AudioParam.prototype.linearRampToValueAtTime
      AudioParam.prototype.linearRampToValueAtTime = function(value, end) {
        if (this === window.master?.gain && value > 0) {
          window.fade = { from:this.value, to:value, duration:end-master.context.currentTime }
        }
        return ramp.call(this,value,end)
      }
      const play = HTMLMediaElement.prototype.play
      HTMLMediaElement.prototype.play = function() {
        if (!clips.includes(this)) clips.push(this)
        return play.call(this)
      }
    })
    const press = selector => mobile ? page.tap(selector) : page.click(selector)
    const saved = () => page.evaluate(() => readSave())
    const lettering = selector => page.locator(selector).evaluate(el => {
      const { fontFamily, fontSize, color, backgroundImage } = getComputedStyle(el)
      return { fontFamily, fontSize, color, backgroundImage }
    })
    let releaseTrack
    const pending = new Promise(resolve => { releaseTrack = resolve })
    await page.route(/\/ashore[^/?]*\.mp3$/, async route => {
      await pending
      await route.continue()
    }, {times:1})
    await page.goto(server.resolvedUrls.local[0])
    await page.waitForFunction(() => {
      const bar = document.querySelector('#loading-progress')
      return bar.value > 0 && bar.value === bar.max-1
    })
    assert.ok(await page.isDisabled('#loading-start'))
    assert.ok(await page.isHidden('#prologue'))
    const title = await lettering('#loading-title')
    assert.match(title.fontFamily, /Jersey 10/)
    assert.match((await lettering('#loading-status')).fontFamily, /Nunito/)
    releaseTrack()
    await page.waitForSelector('#loading-start:enabled')
    assert.ok(await page.locator('#loading-progress').evaluate(bar => bar.value === bar.max))
    assert.ok(await page.isHidden('#loading-error'))
    const startButton = await lettering('#loading-start')
    assert.equal(await page.evaluate(() => clips.length),0)
    if (mobile) await press('#loading-start')
    else await page.keyboard.press('Enter')
    await page.waitForFunction(() => {
      const screen = document.querySelector('#loading-screen')
      if (!screen) return false
      const opacity = Number(getComputedStyle(screen).opacity)
      return opacity > .1 && opacity < .9
    })
    assert.ok(await page.isDisabled('#loading-start'))
    assert.ok(await page.isHidden('#prologue'))
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor),'rgb(0, 0, 0)')
    await page.waitForSelector('#prologue.opening[open]')
    assert.ok(await page.isHidden('#start-screen'))
    assert.equal(await saved(),null)
    assert.ok(await page.isHidden('#loading-screen'))
    await page.waitForFunction(() => clips.length === 1 && !clips[0].paused)
    assert.ok(await page.evaluate(() => clips[0].currentTime < 1))
    await page.waitForFunction(() => clips[0].currentTime > 2.55)
    assert.ok(await page.evaluate(() => clips[0].src.startsWith('blob:') && clips[0].duration > 6))
    assert.ok(await page.isHidden('.prologue-credit'))
    await press('#prologue-pause')
    assert.ok(await page.evaluate(() => clips[0].paused))
    await press('#prologue-pause')
    await page.waitForSelector('.prologue-credit')
    assert.equal((await lettering('.prologue-credit b')).backgroundImage, title.backgroundImage)
    assert.ok(await page.isHidden('#start-screen'))
    assert.equal((await page.textContent('.prologue-credit')).trim(), 'A Browser-Idle-Companion-Diorama Game by chleb')
    assert.equal(await page.textContent('#prologue p'), '')
    assert.equal(await page.locator('#prologue').evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(0, 0, 0)')
    await page.waitForFunction(() => {
      const opacity = selector => Number(getComputedStyle(document.querySelector(selector)).opacity)
      const coast = opacity('#start-screen')
      return coast > 0 && coast < 1 && opacity('.start-heading') > opacity('.start-actions')
    }, null, {timeout:9000})
    await page.waitForFunction(() => ['#start-screen','.start-heading','.start-actions','.start-footer']
      .every(selector => getComputedStyle(document.querySelector(selector)).opacity === '1'))
    await page.waitForSelector('#new-game:enabled', {timeout:9000})
    await page.waitForFunction(() => window.master?.gain.value > 0)
    const fade = await page.evaluate(() => window.fade)
    assert.ok(fade.from < .01 && fade.to > 0 && fade.to < .45)
    assert.ok(Math.abs(fade.duration - 3.2) < .1)
    assert.equal(await page.getAttribute('#start-sound','aria-label'),'Ton ausschalten')
    assert.ok(await page.evaluate(() => !clips[0].hasAttribute('src')))
    assert.equal(await saved(),null)
    const menuTitle = await lettering('#start-title')
    assert.equal(menuTitle.fontFamily, title.fontFamily)
    assert.equal(menuTitle.backgroundImage, title.backgroundImage)
    const newGame = await lettering('#new-game')
    assert.equal(newGame.fontFamily, startButton.fontFamily)
    assert.equal(newGame.fontSize, startButton.fontSize)
    assert.equal(newGame.color, startButton.color)
    const coastSize = () => page.locator('#start-coast').evaluate(el => [el.width,el.height])
    const moving = () => page.locator('#start-coast').evaluate(async coast => {
      const sample = document.createElement('canvas')
      const ctx = sample.getContext('2d')
      function picture() {
        ctx.drawImage(coast,0,0,sample.width,sample.height)
        return sample.toDataURL()
      }
      const before = picture()
      await new Promise(resolve => setTimeout(resolve,250))
      return before !== picture()
    })
    await page.waitForFunction(() => document.querySelector('#start-coast').width > 300)
    const detailed = await coastSize()
    assert.equal(await page.inputValue('#art-preview'),'4')
    const version = 'v' + releases[0].version
    async function checkFooter() {
      assert.ok(await page.locator('.start-footer button').evaluateAll(buttons => {
        const actions = document.querySelector('.start-actions').getBoundingClientRect()
        return buttons.length === 3 && buttons.every(button => {
          const r = button.getBoundingClientRect()
          return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight &&
            (r.top >= actions.bottom || r.left >= actions.right) &&
            button.contains(document.elementFromPoint(r.x + r.width/2, r.y + r.height/2))
        })
      }), 'Footer fits at ' + width + ' × ' + height)
    }
    await checkFooter()
    await press('#start-about')
    assert.ok(await page.isVisible('#project:modal'))
    assert.equal(await page.textContent('#project-title'), 'Über das Projekt')
    await page.locator('#project .project-info img').evaluate(logo => logo.decode())
    assert.ok(await page.locator('#project').evaluate(el => el.scrollWidth <= el.clientWidth))
    await press('#project .close')
    assert.ok(await page.isHidden('#project'))
    assert.equal(await page.textContent('#start-version'),version)
    await press('#start-version')
    assert.ok(await page.isVisible('#entries'))
    assert.ok(await page.isHidden('#logbook .book-tabs'))
    assert.equal(await page.textContent('#logbook-title'),'Insellogbuch')
    assert.deepEqual(await page.locator('#entries article').evaluateAll(nodes => nodes.map(n => n.dataset.version)),
      releases.map(entry => entry.version))
    assert.equal(await page.textContent('#entries article:first-child p'),releases[0].story)
    await press('#logbook .done')
    assert.equal(await saved(),null)
    assert.ok(await page.isDisabled('#continue-game'))
    assert.ok(await page.isHidden('#continue-game'))
    assert.ok(await moving())
    // Sample open sky and sea after the initial fade, away from the captions.
    // Both layers should move while the menu and the island clock stand still.
    await press('#prologue-play')
    await page.waitForFunction(() => {
      const menu = document.querySelector('#start-screen')
      const opacity = Number(getComputedStyle(menu).opacity)
      return menu.inert && opacity > 0 && opacity < 1 && master.gain.value > 0 && master.gain.value < .3
    })
    assert.ok(await page.isHidden('#prologue'))
    assert.ok(await page.evaluate(() => clips.slice(1).every(clip => clip.muted || clip.paused)))
    await page.waitForSelector('#prologue[open]')
    await page.waitForFunction(() => clips.length === 3 && clips.slice(1).every(clip => !clip.muted && clip.currentTime > .9))
    assert.equal(await page.evaluate(() => master.gain.value),0)
    assert.equal(await page.locator('#start-screen').evaluate(menu => getComputedStyle(menu).opacity),'0')
    assert.equal(await page.evaluate(() => master.context.state),'suspended')
    assert.equal(await page.textContent('#prologue p'),'Von See aus sah der Turm ganz klein aus.')
    const caption = await lettering('#prologue p')
    assert.match(caption.fontFamily, /Nunito/)
    assert.ok(parseFloat(caption.fontSize) >= 16)
    assert.equal((await lettering('#prologue-skip')).fontFamily, startButton.fontFamily)
    assert.ok(await page.isHidden('.prologue-credit'))
    const film = () => page.locator('#prologue canvas').evaluate(canvas => {
      const sample = document.createElement('canvas')
      sample.width = 140
      sample.height = 38
      const context = sample.getContext('2d')
      return [[385,120],[720,500]].map(([x,y]) => {
        context.drawImage(canvas,x,y,700,190,0,0,140,38)
        return sample.toDataURL()
      })
    })
    const sailing = await film()
    await page.waitForTimeout(300)
    await press('#prologue-pause')
    const still = await film()
    assert.ok(await page.locator('.prologue-controls button, .prologue-picture p').evaluateAll(elements =>
      elements.every(el => {
        const { top, right, bottom, left } = el.getBoundingClientRect()
        return top >= 0 && right <= innerWidth && bottom <= innerHeight && left >= 0 && el.scrollWidth <= el.clientWidth
      })), 'Prologue captions and paused controls fit at ' + width + ' × ' + height)
    assert.notEqual(sailing[0],still[0])
    assert.notEqual(sailing[1],still[1])
    assert.ok(await page.evaluate(() => clips.every(clip => clip.paused)))
    await page.waitForTimeout(150)
    assert.deepEqual(await film(),still)
    await press('#prologue-skip')
    await page.waitForFunction(() => clips.every(clip => !clip.hasAttribute('src')))
    await page.waitForFunction(() => master.context.state === 'running')
    assert.ok(await page.locator('#start-screen').evaluate(menu => !menu.inert && getComputedStyle(menu).opacity === '1'))
    assert.equal(await saved(),null)
    assert.ok(await page.isHidden('#scene'))
    assert.ok(await page.locator('.start-actions button').evaluateAll(buttons => buttons.length === 4 &&
      buttons.every(button => {
        const { top,left,right,bottom } = button.getBoundingClientRect()
        return left>=0 && top>=0 && right<=innerWidth && bottom<=innerHeight && button.scrollWidth<=button.clientWidth
      })))
    await page.keyboard.press('p')
    assert.ok(await page.isHidden('#pause-dialog'))
    if (!mobile) {
      await press('#prologue-play')
      await page.waitForFunction(() => {
        const shade = Number(getComputedStyle(document.querySelector('#prologue'),'::after').opacity)
        const score = clips.at(-2)
        return shade > .1 && shade < .9 && !score.paused && score.volume > 0 && score.volume < .8
      },null,{timeout:26000})
      await page.waitForFunction(() => {
        const menu = document.querySelector('#start-screen')
        const opacity = Number(getComputedStyle(menu).opacity)
        return !menu.inert && opacity > 0 && opacity < 1 && master.gain.value > 0 && master.gain.value < .31
      })
      await page.waitForFunction(() => getComputedStyle(document.querySelector('#start-screen')).opacity === '1')
      assert.equal(await saved(),null)
    }
    await press('#start-sound')
    await page.waitForFunction(() => master.gain.value === 0)
    assert.equal(await page.getAttribute('#start-sound','aria-label'),'Ton einschalten')
    await press('#start-options')
    assert.ok(!await page.isChecked('#audio'))
    assert.ok(await page.isHidden('#save-tab'))
    assert.ok(await page.isHidden('#return-start'))
    if (!mobile) {
      await press('#audio')
      await page.waitForSelector('#muted-hint',{ state:'hidden' })
    }
    assert.ok(await page.isChecked('#parallax'))
    await press('#parallax')
    assert.ok(await page.isChecked('#motion'))
    assert.ok(await page.isChecked('#lightning'))
    await press('#motion')
    assert.ok(await page.isDisabled('#parallax'))
    assert.ok(await page.isDisabled('#lightning'))
    assert.equal(await moving(),false)
    await page.fill('[data-volume=music]', '35')
    await page.selectOption('#art-preview','1')
    const original = await coastSize()
    assert.deepEqual(detailed,original.map(n => n*4))
    await page.selectOption('#art-preview','4')
    assert.deepEqual(await coastSize(),detailed)
    await page.selectOption('#art-preview','1')
    await press('#close-guide')
    await page.evaluate(() => { window.now = 60000 })
    assert.equal(await saved(),null)
    await press('#new-game')
    assert.ok(await page.isVisible('#storage-question'))
    assert.equal(await saved(),null)
    assert.deepEqual(await page.locator('#storage-question button').allTextContents(), ['Ja','Nein','Weiß ich nicht'])
    assert.ok(await page.locator('#storage-question').evaluate(el => el.scrollWidth <= el.clientWidth))
    await page.keyboard.press('Escape')
    assert.equal(await saved(),null)
    assert.ok(await page.locator('#start-screen').evaluate(menu => !menu.inert && getComputedStyle(menu).opacity === '1'))
    await press('#new-game')
    const answer = width === 320 ? 'unsure' : width === 844 ? 'no' : 'yes'
    await press('#storage-question [value=' + answer + ']')
    await page.waitForSelector('#prologue[open]')
    assert.ok(await page.locator('#start-screen').evaluate(menu => menu.inert && getComputedStyle(menu).opacity === '0'))
    assert.equal(await page.evaluate(() => master.gain.value),0)
    assert.equal(await saved(),null)
    await press('#prologue-skip')
    await page.waitForSelector('#settings')
    if (mobile) await page.waitForFunction(() => master.context.state === 'suspended')
    const first = await saved()
    assert.equal(first.closeWarning,answer === 'no' ? 'off' : '15')
    assert.equal(first.elapsed,0)
    assert.equal(first.sound,!mobile)
    assert.equal(first.motion,false)
    assert.equal(first.parallax,false)
    assert.equal(first.volumes.music,.35)
    assert.equal(await page.inputValue('#art-preview'),'1')
    assert.equal(await page.locator('#version,#about,#start-version,#start-about,#entries,#project').count(),0)
    assert.equal(await page.locator('#logbook .done,#close-guide,#shop-content .done').count(),0)
    await navigate(page,'#journal',press)
    assert.ok(await page.isVisible('#logbook .book-tabs'))
    assert.ok(await page.isHidden('#entries'))
    await page.keyboard.press('Escape')
    await press('#settings')
    assert.ok(await page.isVisible('#save-tab'))
    assert.equal(await page.locator('[data-volume=music] ~ span').count(),1)
    const guide = page.locator('#guide')
    // Each tab remembers its own scroll position until the menu closes.
    const positions = new Map()
    for (const next of ['diorama','save','help','preferences']) {
      assert.ok(await guide.evaluate(menu => {
        menu.scrollTop = menu.scrollHeight
        const tabs = menu.querySelectorAll('[role=tab]')
        return tabs.length === 4 && [...tabs].every(tab => {
          const r = tab.getBoundingClientRect()
          return tab.contains(document.elementFromPoint(r.x + r.width/2, r.y + r.height/2))
        })
      }), 'Game menu tabs at ' + width + ' × ' + height)
      const current = await guide.locator('[aria-selected=true]').getAttribute('id')
      positions.set(current, await guide.evaluate(menu => menu.scrollTop))
      await press('#' + next + '-tab')
      assert.equal(await guide.locator('[aria-selected=true]').getAttribute('id'), next + '-tab')
      assert.equal(await guide.evaluate(menu => menu.scrollTop), positions.get(next + '-tab') ?? 0)
    }
    await page.keyboard.press('Escape')
    await navigate(page,'#tasks',press)
    await press('[data-key=fish]')
    await press('#settings')
    assert.equal(await page.textContent('#return-start'),'Zurück zum Startbildschirm')
    const beforeReturn = await saved()
    await page.evaluate(() => {
      sessionStorage.setItem('now','80000')
      window.write = Storage.prototype.setItem
      Storage.prototype.setItem = () => { throw Error('full') }
      window.now = 63500
    })
    await press('#return-start')
    assert.ok(await page.isVisible('#return-error'))
    assert.ok(await page.isVisible('#guide'))
    assert.deepEqual(await saved(),beforeReturn)
    await page.evaluate(() => { Storage.prototype.setItem = window.write })
    await press('#return-start')
    await page.waitForSelector('#continue-game:enabled')
    assert.equal(await page.locator('#start-screen').evaluate(el => getComputedStyle(el).animationName),'none')
    const working = await saved()
    assert.equal(working.savedAt,63500)
    assert.equal(working.task,'fish')
    assert.equal(working.progress,3500)
    assert.ok(await page.isEnabled('#continue-game'))
    assert.equal(await page.textContent('#watch-summary'),'Frühling · Tag 1 · 19:33')
    assert.match((await lettering('#watch-summary')).fontFamily, /Nunito/)
    assert.equal(await page.locator('#watch-summary').evaluate(el => getComputedStyle(el).fontVariantNumeric), 'tabular-nums')
    await press('#prologue-play')
    await page.waitForFunction(() => document.querySelector('#prologue p').textContent === 'Von See aus sah der Turm ganz klein aus.')
    await press('#prologue-pause')
    assert.equal(await page.textContent('#prologue-pause'),'Fortsetzen')
    await press('#prologue-sound')
    await press('#prologue-pause')
    await page.keyboard.press('Escape')
    await page.waitForSelector('#prologue',{state:'hidden'})
    assert.deepEqual(await saved(),working)
    assert.equal(await page.locator('.start-actions button:visible').first().getAttribute('id'),'continue-game')
    assert.equal(await moving(),false)
    if (!mobile) {
      // Another tab saves a winter watch and lets the beacon go out.
      const update = data => page.evaluate(data => {
        localStorage.setItem(slot,JSON.stringify(data))
        window.dispatchEvent(new StorageEvent('storage',{key:slot}))
      },data)
      const winter = {...working,elapsed:23800000,levels:{...working.levels,pier:2}}
      const picture = () => page.locator('#start-coast').evaluate(el => el.toDataURL())
      const spring = await picture()
      await update(winter)
      assert.equal(await page.textContent('#watch-summary'),'Winter · Tag 18 · 08:10')
      const lit = await picture()
      assert.ok(lit !== spring)
      await update({...winter,light:0})
      assert.ok(await picture() !== lit)
      await update(working)
      assert.ok(await picture() === spring)
    }
    await checkFooter()
    for (const button of ['#start-version','#start-about']) {
      await press(button)
      await page.keyboard.press('Escape')
    }
    assert.deepEqual(await saved(),working)
    await press('#new-game')
    await press('#cancel-save')
    await press('#start-options')
    await press('#motion')
    assert.ok(await page.isEnabled('#parallax'))
    assert.equal(await page.isChecked('#parallax'),false)
    await page.keyboard.press('Escape')
    assert.ok(await moving())
    assert.deepEqual(await saved(),working)
    await page.evaluate(() => { window.now = 90000 })
    await press('#continue-game')
    await page.waitForSelector('#settings img[data-icon=menu-gear]')
    const resumed = await saved()
    assert.equal(resumed.elapsed,30000)
    assert.ok(resumed.fish > first.fish)
    assert.equal(resumed.motion,true)
    assert.equal(resumed.parallax,false)
    await press('#settings')
    await press('#parallax')
    assert.equal((await saved()).parallax,true)
    await page.keyboard.press('Escape')
    await press('#pause')
    await page.reload()
    await press('#loading-start')
    await press('#prologue.opening #prologue-skip')
    assert.ok(await page.isHidden('#pause-dialog'))
    await page.waitForSelector('#continue-game:enabled')
    assert.equal(await page.locator('#start-screen').evaluate(el => getComputedStyle(el).animationName),'none')
    assert.equal(await page.textContent('#watch-summary'),'Frühling · Tag 1 · 20:00 · Pausiert')
    await press('#continue-game')
    assert.ok(await page.isVisible('#pause-dialog'))
    assert.equal((await saved()).elapsed,30000)
    await press('#continue-watch')
    await press('#settings')
    await press('#save-tab')
    await press('#time-shared')
    await press('#wait-on-return')
    await page.evaluate(() => sessionStorage.setItem('now','250000'))
    await press('#return-start')
    await press('#continue-game')
    assert.ok(await page.isVisible('#pause-dialog'))
    assert.equal((await saved()).elapsed,30000)
    await page.reload()
    await press('#loading-start')
    await press('#prologue.opening #prologue-skip')
    await press('#new-game')
    const paused = await saved()
    await page.evaluate(() => {
      window.write = Storage.prototype.setItem
      Storage.prototype.setItem = () => { throw Error('full') }
    })
    await press('#replace-save')
    assert.ok(await page.isVisible('#confirm-error'))
    assert.deepEqual(await saved(),paused)
    await page.evaluate(() => { Storage.prototype.setItem = window.write })
    await press('#replace-save')
    if (mobile) await press('#prologue-skip')
    else {
      await page.waitForFunction(() => {
        const opacity = Number(getComputedStyle(document.querySelector('main')).opacity)
        return !document.querySelector('#prologue') && opacity > 0 && opacity < 1
      },null,{timeout:27000})
      await page.waitForFunction(() => getComputedStyle(document.querySelector('main')).opacity === '1')
    }
    await page.waitForSelector('#settings')
    assert.ok(await page.isHidden('#pause-dialog'))
    assert.ok((await saved()).waitOnReturn)
    assert.equal((await saved()).closeWarning,first.closeWarning)
    assert.equal((await saved()).elapsed,0)
    assert.equal((await saved()).volumes.music,.35)
    if (!mobile) {
      const mainWatch = await saved()
      await page.goto(server.resolvedUrls.local[0]+'?wache=flut&start')
      await press('#settings')
      await press('#return-start')
      await page.waitForSelector('#continue-game:enabled')
      assert.deepEqual(await saved(),mainWatch)
      assert.ok(await page.evaluate(() => JSON.parse(localStorage.getItem(slot+':trial')).trial))
    }
    await page.addInitScript(() => localStorage.setItem('licht-ueber-der-see:v1','broken'))
    await page.reload()
    await press('#loading-start')
    await press('#prologue.opening #prologue-skip')
    assert.ok(await page.isDisabled('#continue-game'))
    await press('#new-game')
    await page.keyboard.press('Escape')
    assert.equal(await page.evaluate(() => localStorage.getItem(slot)),'broken')
    assert.deepEqual(errors,[])
    await page.close()
    console.log('OK',width,height,'start, options, continuation, pause and replacement')
  }
} finally {
  await browser?.close()
  await server.close()
}

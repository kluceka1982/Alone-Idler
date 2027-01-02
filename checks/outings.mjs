import { navigate } from './watchNavigation.mjs'
import { enterGameOnLoad } from './enterGame.mjs'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { newGame } from '../src/game/state.js'

const server=await createServer({server:{host:'127.0.0.1',port:0,watch:null,hmr:false},plugins:[{
  name:'outings',
  transform(code,id) {
    if(id.endsWith('/src/main.js')) return code+'\nwindow.watch={state,tick,leisure,view}'
    if(id.endsWith('/src/scene.js')) return code
      .replace('const pose = keeperPose(', 'const pose = window.pose = keeperPose(')
      .replace('world.x = current.x','window.world=world; window.frame=current; world.x = current.x')
  },
}]})
await server.listen()
let browser
const outings=[
  ['klippen','stars',0,4],['haustuer','shower',75,5],['galerie','lookout',990,4],
  ['galerie','binoculars',1000,40],['waldweg','walk',1050,12],['waldweg','carve',1070,3.5],
  ['garten','blossoms',1080,6],['klippen','harmonica',1090,3],['ofen','warm',1100,4],
]

async function preview(page,width,key) {
  if(!process.argv.includes('--preview')) return
  const png=await page.evaluate(()=>{
    const source=document.querySelector('#scene')
    const scale=source.width/world.w
    const canvas=document.createElement('canvas')
    const inside=!!pose.indoor
    const x=inside?world.roomLayout.stove+55:frame.x+pose.x
    const y=inside?world.roomLayout.desk+9:frame.y+pose.y-12
    const w=inside?190:90,h=inside?190:72
    canvas.width=w*4
    canvas.height=h*4
    const ctx=canvas.getContext('2d')
    ctx.imageSmoothingEnabled=false
    ctx.drawImage(source,Math.max(0,Math.min(x-w/2,world.w-w))*scale,
      Math.max(0,Math.min(y-h/2,world.h-h))*scale,w*scale,h*scale,0,0,w*4,h*4)
    return canvas.toDataURL().split(',')[1]
  })
  await writeFile(join(process.env.PREVIEW_DIR??tmpdir(),'outing-'+width+'-'+key+'.png'),Buffer.from(png,'base64'))
}

try {
  browser=await chromium.launch({channel:'chrome'})
  for(const [width,height] of [[1440,900],[320,568],[844,390]]) {
    const mobile=width<1000
    const page=await browser.newPage({locale:'de-DE',viewport:{width,height},isMobile:mobile,hasTouch:mobile})
    await page.addInitScript(enterGameOnLoad)
    page.setDefaultTimeout(7500)
    const errors=[]
    page.on('pageerror',error=>{errors.push(error.message); console.error(error)})
    await page.addInitScript(game=>{
      window.now=0
      Date.now=()=>window.now
      localStorage.setItem('licht-ueber-der-see:v1',JSON.stringify(game))
    },{...newGame(0),motion:true,autoSleep:false,autoLeisure:false,plot:2,store:4,task:'fish'})
    const press=id=>mobile?page.tap(id):page.click(id)
    const advance=async seconds=>{
      await page.evaluate(t=>{window.now=t*1000;watch.tick()},seconds)
      await page.waitForFunction(t=>frame.elapsed===t*1000,seconds)
    }
    await page.goto(server.resolvedUrls.local[0])
    await page.waitForFunction(()=>window.frame && document.querySelector('#galerie').style.left)
    await navigate(page,'#tasks',press)
    await press('[data-duty=leisure]')
    for(const [,key] of outings) assert.equal(await page.locator('[data-break='+key+']').count(),1)
    assert.ok(await page.isDisabled('[data-break=binoculars]'))
    assert.ok(await page.isDisabled('[data-break=shower]'))
    assert.equal(await page.evaluate(()=>watch.state.task),'fish')
    await page.keyboard.press('Escape')
    for(const [place,key,start,age] of outings) {
      await advance(start)
      if(place==='ofen') {
        await press('#door')
        await page.waitForFunction(()=>document.querySelector('#ofen').style.left)
      }
      await press('#'+place)
      assert.ok(await page.locator('#cards').evaluate(el=>{
        const {left,right,top,bottom}=el.getBoundingClientRect()
        return left>=0 && right<=innerWidth+1 && top>=0 && bottom<=innerHeight+1 && el.scrollWidth<=el.clientWidth
      }),place+' at '+width)
      await press('[data-break='+key+']')
      await advance(start+age)
      assert.equal(await page.evaluate(()=>pose.indoor?.action??pose.action),key)
      assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('licht-ueber-der-see:v1')).manualLeisure),key)
      assert.deepEqual(errors,[])
      await preview(page,width,key)
    }
    await press('#current')
    await press('[data-break=walk]')
    assert.equal(await page.evaluate(()=>watch.view.room),'study')
    await press('#exit')
    await page.reload()
    await page.waitForFunction(()=>window.frame)
    await press('#settings')
    await page.selectOption('#art-preview','1')
    await press('#motion')
    await page.keyboard.press('Escape')
    for (const [place,key,start] of outings) {
      await advance(start)
      if(place==='ofen') await navigate(page,'#enter',press)
      await navigate(page,'#tasks',press)
      await press('[data-duty=leisure]')
      await press('[data-break='+key+']')
      await advance(start+1)
      const pose=await page.evaluate(()=>window.pose)
      assert.equal(pose.indoor?.action??pose.action,key)
      await advance(start+3)
      assert.deepEqual(await page.evaluate(()=>window.pose),pose)
      await preview(page,width,key+'-1x')
    }
    assert.deepEqual(errors,[])
    console.log('OK',width,height,'nine outings, direct and menu access, tasks, camera and reduced motion')
    await page.close()
  }
} finally {
  await browser?.close()
  await server.close()
}

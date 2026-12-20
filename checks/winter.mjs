import { writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

export async function checkWinter(page,name) {
  const shots=await page.evaluate(capture=>{
    const state=window.gameState
    const saved=structuredClone(state)
    const images={}
    const group=label=>app.stage.children.find(item=>item.label===label)
    function tick(seconds,key) {
      state.elapsed=seconds*1000
      app.ticker.speed=1
      app.ticker.update(app.ticker.lastTime+100)
      const png=app.canvas.toDataURL()
      if(capture && key) images[key]=png.split(',')[1]
      return png
    }
    const check=(ok,message)=>{ if(!ok) throw Error(message) }
    const texture=label=>group(label).children[0].texture.source.resource.toDataURL()
    Object.assign(state,{motion:false,task:null,light:100,plot:2})
    tick(20590,'raureif')
    const bare=texture('house')
    tick(21000)
    const dusting=texture('house')
    const night=tick(26550,'schneefall')
    const covered=texture('house')
    check(new Set([bare,dusting,covered]).size===3,'Missing accumulation on the roof')
    check(night===tick(26550),'Snow moving despite reduced motion')
    document.getElementById('enter').click()
    const pane=tick(26550,'scheibe')
    check(pane===tick(26550),'Window moving despite reduced motion')
    tick(26280,'eisblumen')
    const ice=texture('room')
    tick(25740)
    check(ice!==texture('room'),'Window frost did not recede')
    document.getElementById('exit').click()
    check(night===tick(26550),'Snow changed after returning to the same island time')
    tick(26820,'schneedecke')
    check(texture('house')!==bare,'Roof cleared as soon as the snow stopped')
    for(const [at,key] of [[4450,'nebelnacht'],[5000,'nebelmeer'],[23860,'verwehung'],[24040,'schneepause']]) {
      const coast=tick(at,key)
      document.getElementById('enter').click()
      const study=tick(at,key+'-stube')
      document.getElementById('to-bedroom').click()
      const bedroom=tick(at,key+'-oben')
      check(group('bedroom').visible && bedroom===tick(at),'Unstable upper window')
      check(new Set([coast,study,bedroom]).size===3,'Missing weather view')
      document.getElementById('to-study').click()
      check(study===tick(at),'Study changed during trip upstairs')
      document.getElementById('exit').click()
      check(coast===tick(at),'Weather changed during room trip')
    }
    state.motion=true
    tick(27120,'flocken')
    const flakes=texture('foreground')
    tick(27120)
    check(flakes!==texture('foreground'),'Frozen foreground')
    Object.assign(state,saved)
    tick(saved.elapsed/1000)
    return images
  },process.argv.includes('--screenshots'))
  for(const [key,png] of Object.entries(shots)) {
    await writeFile(join(tmpdir(),'alone-'+name+'-'+key+'.png'),Buffer.from(png,'base64'))
  }
  console.log('OK',name,'snowfall, accumulation, window frost, reduced motion')
}

// Render the real Web Audio graph without playing a minute of music on the
// test machine. This runs last in an isolated tab with a stopped Pixi ticker.
export async function checkAudio(page) {
  await page.evaluate(async ()=>{
    const {createAudio}=await import('/src/audio.js')
    const {coastalWeather}=await import('/src/art/weather.js')
    const {createSceneFrame,viewport}=await import('/src/sceneFrame.js')
    const rate=24000
    // [season, night, phrase duration in ms] across dusk, midnight and dawn.
    const changes=[
      [0,true,8160], [1,true,7760], [1,false,6240],
      [2,false,7560], [2,true,8320], [3,true,9300],
      [3,false,8800], [3,true,9300], [0,true,8160], [0,false,7200],
    ]
    const starts=changes.map((_,i)=>58+4*i)
    const calm=starts.at(-1)+5
    const duration=calm+14
    const context=new OfflineAudioContext(1,rate*duration,rate)
    const check=(ok,message)=>{ if(!ok) throw Error(message) }
    const mix=createAudio()
    const scene=createSceneFrame(), view=viewport(1440,900)
    const seasonal=elapsed=>scene.step(0,view,{elapsed,motion:false,light:90,levels:{lens:2}})
    const gains=[]
    const createGain=context.createGain.bind(context)
    context.createGain=()=>{
      const node=createGain()
      const target=node.gain.setTargetAtTime.bind(node.gain)
      node.gain.setTargetAtTime=(value,...args)=>{
        gains.push(value)
        return target(value,...args)
      }
      return node
    }
    const calls=[]
    const source=context.createBufferSource.bind(context)
    context.createBufferSource=()=>{
      const node=source()
      const start=node.start.bind(node)
      node.start=(...args)=>{
        if(!node.loop) calls.push(node.buffer)
        start(...args)
      }
      return node
    }
    // Drive the music timer from the offline clock.
    const timer=window.setTimeout, clear=window.clearTimeout, Audio=window.AudioContext
    let phrase, delay
    window.setTimeout=(callback,ms)=>{
      check(!phrase,'Two music timers active')
      phrase=()=>{ phrase=null; callback() }
      delay=ms
      return 1
    }
    window.clearTimeout=id=>{ if(id===1) phrase=null }
    window.AudioContext=class { constructor() { return context } }
    context.resume=async ()=>{}
    try {
      await mix.enable(true,{environment:0})
      delete context.resume
      const sunny={wind:0.6,surf:0.5,rain:0,sky:{daylight:1}}
      const night={...sunny,rain:1,sky:{daylight:0}}
      const stops=[7.2,14.4,21.6,36,41,49,53,...starts,calm,calm+2,calm+11].map(t=>context.suspend(t))
      const rendered=context.startRendering()
      for(const [i,stop] of stops.entries()) {
        await stop
        if(i<3) {
          check(Math.abs(delay-7200)<0.001,'Spring phrase timing: '+delay)
          phrase()
          if(i===2) {
            const morning={...sunny,seasonal:seasonal(2115000).seasonal}
            mix.ambience(morning,{},false,'sit')
            check(new Set(calls).size===2,'Missing gull or pier creak')
            check(gains.includes(morning.seasonal.birds*0.041),'Missing spring birds')
            const count=gains.length
            mix.ambience(morning,{},false,'sit')
            check(gains.length===count,'Identical frame restarted the audio ramps')
          }
        } else if(i===3) {
          check(delay>=34540 && delay<=58540,'Missing music rest')
          mix.setLevels({environment:1})
        } else if(i===4) {
          const rumble={...night,...coastalWeather(3750000,true,false)}
          mix.ambience(rumble,{},true,'sleep')
          mix.ambience(rumble,{},false,'sit')
          check(calls.filter(buffer=>buffer.duration===6).length===1,'Missing or repeated thunder')
          mix.ambience(night,{},true,'sleep')
        } else if(i===5) {
          mix.setLevels({environment:0})
        } else if(i===6) {
          mix.ambience(night,{},true,'watch')
          check(calls.some(buffer=>buffer.duration===1.4),'Missing indoor timber creak')
          const gale={...night,...coastalWeather(3400000,true)}
          mix.ambience(gale,{},false,'sit')
          const shutters=()=>calls.filter(buffer=>buffer.duration===1.1).length
          check(!shutters(),'Indoor shutter played outside')
          mix.ambience(gale,{},true,'sit')
          mix.ambience(gale,{},false,'sit')
          mix.ambience(gale,{},true,'sit')
          check(shutters()===1,'Missing or repeated shutter')
          mix.ambience({...night,...coastalWeather(630000,true)}, {},false,'sit')
          check(calls.some(b=>b.duration===4) && calls.some(b=>[1.3,1.5].includes(b.duration)),'Missing horn or storm sounds')
          const book={indoor:{action:'read',room:'bedroom',since:0}}
          const read=(elapsed,upstairs)=>mix.ambience({...night,motion:true,elapsed},book,true,'sit',upstairs)
          const pages=()=>calls.filter(b=>b.duration===.81).length
          read(3700,false)
          read(4100,false)
          read(4200,true)
          read(42000,true)
          check(!pages(),'Replayed a page turn after changing rooms or returning')
          read(95700,true)
          read(96000,true)
          read(96100,true)
          check(pages()===1,'Missing or repeated page turn in the bedroom')
          const step=(elapsed,jetty)=>mix.ambience({...night,elapsed,snowCover:1},{jetty},false)
          step(97000,true)
          step(97200,false)
          step(97300,false)
          check(calls.filter(b=>b.duration===1.66).length===1,'Missing or repeated steps in snow')
          const oscillator=context.createOscillator.bind(context)
          let reeds=0
          context.createOscillator=()=>{ reeds++; return oscillator() }
          const play=(elapsed,inside=false)=>mix.ambience({...sunny,elapsed},{action:'harmonica',since:0},inside)
          play(1500)
          play(1600)
          play(2500,true)
          play(98000)
          check(reeds===2,'Replayed a harmonica note, played indoors or skipped a rest')
          play(169500)
          check(reeds===4,'Missing second harmonica phrase')
          context.createOscillator=oscillator
          check(mix.effect('bell'),'Feedback disabled in music rest')
        } else if(i===7+starts.length) {
          mix.setMusic({season:2,night:false})
          mix.ambience(seasonal(3464000),{},true,'sleep')
          check(mix.effect('collect')===false,'Automatic reward interrupted the eaves')
        } else if(i===8+starts.length) {
          mix.setLevels({environment:1})
        } else if(i===9+starts.length) {
          mix.ambience(seasonal(3500000),{},true,'sleep')
        } else {
          // Change once during the rest, then mid-phrase through the new year.
          const [season,night,ms]=changes[i-7]
          const frame=seasonal([2115000,8759000,19105000,26550000][season])
          gains.length=0
          mix.ambience(frame,{},false,'sit')
          if(i===8) check(gains.includes(frame.seasonal.crickets*0.047),'Missing summer crickets')
          if(i===10) check(gains.includes(frame.seasonal.howl*0.13) && gains.includes(frame.seasonal.rustle*0.15),'Missing autumn wind or leaves')
          if(i===12) check(gains.includes(1-frame.seasonal.hush),'Missing winter hush')
          mix.setMusic({season,night})
          check(Math.abs(delay-ms)<0.001,'Wrong seasonal tempo')
          const pending=phrase
          mix.setMusic({season,night})
          check(phrase===pending,'Restarted the same song')
        }
        await context.resume()
      }
      const samples=(await rendered).getChannelData(0)
      function peak(a,b) {
        return samples.subarray(a*rate,b*rate).reduce((max,x)=>Math.max(max,Math.abs(x)),0)
      }
      check(peak(0,duration)<1,'Clipping or invalid samples')
      check(peak(1,3)>0 && peak(33,35)===0,'Music did not decay to silence')
      check(peak(37,39)>0 && peak(43,48)>0,'Silent coast or room')
      check(peak(50,52)===0 && peak(53,54)>0,'Environment and feedback mixed together')
      for(const start of starts) {
        check(peak(start+2,start+4)>0.01,'Silent seasonal music')
      }
      check(peak(calm+1,calm+1.9)===0,'Music audible under the last drops')
      const drops=samples.subarray((calm+2.5)*rate,(calm+10.5)*rate)
      check(drops.some(x=>Math.abs(x)>0.001) && drops.filter(x=>x===0).length>4*rate,
        'Expected isolated eaves with silence between drops')
      check(peak(calm+12,calm+13)>0,'Room did not return after the storm')
    } finally {
      window.AudioContext=Audio
      window.setTimeout=timer
      window.clearTimeout=clear
    }
  })
  console.log('OK offline audio, day and night music, music rest, coast, room, separate feedback')
}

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
    // Let even the longest gull cooldown expire before the winter watch.
    const winter=calm+110
    const duration=winter+10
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
    const calls=[], cues=[]
    const source=context.createBufferSource.bind(context)
    context.createBufferSource=()=>{
      const node=source()
      const start=node.start.bind(node)
      node.start=(...args)=>{
        if(!node.loop) {
          calls.push(node.buffer)
          cues.push([node.buffer.duration,args[0]??context.currentTime])
        }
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
      const stops=[7.2,14.4,21.6,36,41,49,53,...starts,calm,calm+2,calm+11,winter,winter+5].map(t=>context.suspend(t))
      const rendered=context.startRendering()
      for(const [i,stop] of stops.entries()) {
        await stop
        if(i<3) {
          check(Math.abs(delay-7200)<0.001,'Spring phrase timing: '+delay)
          phrase()
          if(i===2) {
            const morning={...sunny,seasonal:seasonal(2115000).seasonal}
            mix.ambience(morning,{},'coast','sit')
            check(new Set(calls).size===2,'Missing gull or pier creak')
            check(gains.includes(morning.seasonal.birds*0.041),'Missing spring birds')
            const count=gains.length
            mix.ambience(morning,{},'coast','sit')
            check(gains.length===count,'Identical frame restarted the audio ramps')
          }
        } else if(i===3) {
          check(delay>=34540 && delay<=58540,'Missing music rest')
          const rest=phrase
          const low={season:0,hours:10,extension:0}
          gains.length=0
          mix.setMusic(low,false,{rain:1})
          check(gains.includes(.85) && gains.includes(.88),'Missing rain or low-water mix')
          gains.length=0
          mix.setMusic(low,false,{fog:1})
          mix.setMusic(low,false,{rain:1,thunderstorm:1})
          check(gains.some(v=>Math.abs(v-.82)<1e-6) && gains.includes(.48),'Missing fog or thunderstorm mix')
          mix.setMusic(low)
          check(rest===phrase,'Weather or tide restarted the music')
          mix.setLevels({environment:1})
        } else if(i===4) {
          const rumble={...night,...coastalWeather(3750000,true,false)}
          mix.ambience({...rumble,wind:.5},{},'study','sleep')
          mix.ambience(rumble,{},'coast','sit')
          check(calls.filter(buffer=>buffer.duration===6).length===1,'Missing or repeated thunder')
          check(calls.some(b=>[1.3,1.5].includes(b.duration)),'No strain on ropes or posts in a thunderstorm')
          mix.ambience(night,{},'study','sleep')
        } else if(i===5) {
          mix.setLevels({environment:0})
        } else if(i===6) {
          mix.ambience(night,{},'study','watch')
          check(calls.some(buffer=>buffer.duration===1.4),'Missing indoor timber creak')
          const gale={...night,...coastalWeather(3400000,true)}
          mix.ambience(gale,{},'coast','sit')
          const shutters=()=>calls.filter(buffer=>buffer.duration===1.1).length
          check(!shutters(),'Indoor shutter played outside')
          mix.ambience(gale,{},'study','sit')
          mix.ambience(gale,{},'coast','sit')
          mix.ambience(gale,{},'study','sit')
          check(shutters()===1,'Missing or repeated shutter')
          mix.ambience({...night,...coastalWeather(630000,true)}, {},'coast','sit')
          check(calls.some(b=>b.duration===4) && calls.some(b=>[1.3,1.5].includes(b.duration)),'Missing horn or storm sounds')
          const fire={...sunny,fire:true}
          for(const [here,level] of [['coast',.32],['bay',.045],['cliffs',.018]]) {
            gains.length=0
            mix.ambience(fire,{},here)
            check(gains.includes(level),'Wrong campfire distance in '+here)
          }
          for(const [here,stove,kettle] of [['chartroom',.065,.018],['study',.34,.11]]) {
            gains.length=0
            mix.ambience(fire,{},here)
            check(gains.includes(stove) && gains.includes(kettle),'Wrong stove or kettle in '+here)
          }
          const before=calls.length
          for(const boatPhase of [.1,.17,.18,.55,.81,.82,.9]) mix.ambience(sunny,{boatPhase},'bay')
          check(calls.length===before+2,'Expected one cast and one reel from the boat')
          const book={indoor:{action:'read',room:'bedroom',since:0}}
          const read=(elapsed,upstairs)=>mix.ambience({...night,motion:true,elapsed},book,upstairs?'bedroom':'study','sit')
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
          const step=(elapsed,jetty)=>mix.ambience({...night,elapsed,snowCover:1},{jetty},'coast')
          step(97000,true)
          step(97200,false)
          step(97300,false)
          check(calls.filter(b=>b.duration===1.66).length===1,'Missing or repeated steps in snow')
          const oscillator=context.createOscillator.bind(context)
          let reeds=0
          context.createOscillator=()=>{ reeds++; return oscillator() }
          const play=(elapsed,inside=false)=>mix.ambience({...sunny,elapsed},{action:'harmonica',since:0},inside?'study':'coast')
          play(1500)
          play(1600)
          play(2500,true)
          play(98000)
          check(reeds===2,'Replayed a harmonica note, played indoors or skipped a rest')
          play(169500)
          check(reeds===4,'Missing second harmonica phrase')
          const retreat=(elapsed,badWeather)=>mix.ambience({...sunny,elapsed},{action:'harmonica',since:0,badWeather},'coast')
          retreat(170500,170000)
          retreat(171300)
          retreat(337500,335000)
          check(reeds===4,'Started another reed on the way home or resumed a missed phrase')
          play(505500)
          check(reeds===6,'Did not resume at the next dry phrase')
          context.createOscillator=oscillator
          check(mix.effect('bell'),'Feedback disabled in music rest')
        } else if(i===7+starts.length) {
          mix.syncMusic({elapsed:3464000})
          mix.ambience(seasonal(3464000),{},'study','sleep')
          check(mix.effect('collect')===false,'Automatic reward interrupted the eaves')
        } else if(i===8+starts.length) {
          mix.setLevels({environment:1})
        } else if(i===9+starts.length) {
          mix.syncMusic({elapsed:3500000})
          mix.ambience(seasonal(3500000),{},'study','sleep')
        } else if(i===10+starts.length) {
          const clear={...sunny,elapsed:1000,date:{season:3,hours:10},seasonal:{hush:.36}}
          const count=calls.length
          mix.ambience(clear,{},'coast')
          check(calls.slice(count).some(b=>b.duration===1.8),'No gull on a bright winter day')
          const bank={...clear,fog:1,fogBell:'answer',elapsed:2000}
          check(mix.ambience(bank,{},'cliffs') && mix.bellAge(2000)===0,'Automatic bell out of sync')
          check(!mix.ambience(bank,{},'cliffs') && calls.at(-1).duration===10,'Repeated or missing fog reply')
          mix.effect('wildGeese')
          mix.effect('circlingGulls')
          check(calls.slice(-4).map(b=>b.duration).join() === '3.2,1.8,1.8,1.8','Missing horizon calls')
        } else if(i===11+starts.length) {
          mix.setLevels({musicMuted:true,environmentMuted:true})
          const now=context.currentTime
          mix.arrival({fogCutter:true,fogRaft:true},7000)
          const [[mast,a],[bell,b],[whistle,c]]=cues.slice(-3)
          check(mast===1.05 && bell===5 && whistle===1.2 && a===now && b>a+mast && c>b+1,
            'Expected knocks, one bell and the raft whistle')
          check(Math.abs(mix.bellAge(7000+(b-now)*1000))<.001,'Arrival bell out of sync')
          mix.effect('circlingGulls')
        } else {
          // Change once during the rest, then mid-phrase through the new year.
          const [season,night,ms]=changes[i-7]
          const frame=seasonal([2115000,8759000,19105000,26550000][season])
          gains.length=0
          mix.ambience(frame,{},'coast','sit')
          if(i===8) check(gains.includes(frame.seasonal.crickets*0.047),'Missing summer crickets')
          if(i===10) check(gains.includes(frame.seasonal.howl*0.13) && gains.includes(frame.seasonal.rustle*0.15),'Missing autumn wind or leaves')
          if(i===12) check(gains.includes(1-frame.seasonal.hush),'Missing winter hush')
          if(i===16) {
            const count=calls.length
            mix.ambience({...frame,...coastalWeather(3750000,true)}, {},'study')
            check(calls.slice(count).some(b=>b.duration===1.1),'Missing shutter in a strong thunderstorm')
          }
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
      check(peak(winter+5.25,winter+10)===0,'Ship or bird calls bypassed the environment mute')
    } finally {
      window.AudioContext=Audio
      window.setTimeout=timer
      window.clearTimeout=clear
    }
  })
  console.log('OK offline audio, day and night music, music rest, coast, room, separate feedback')
}

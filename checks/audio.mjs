// Render the real Web Audio graph without playing a minute of music on the
// test machine. This runs last in an isolated tab with a stopped Pixi ticker.
export async function checkAudio(page) {
  await page.evaluate(async ()=>{
    const {createAudio}=await import('/src/audio.js')
    const rate=24000
    const context=new OfflineAudioContext(1,rate*57,rate)
    const check=(ok,message)=>{ if(!ok) throw Error(message) }
    const mix=createAudio()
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
    const timer=window.setTimeout, Audio=window.AudioContext
    let chord, delay
    window.setTimeout=(callback,ms)=>{ chord=callback; delay=ms; return 1 }
    window.AudioContext=class { constructor() { return context } }
    context.resume=async ()=>{}
    try {
      await mix.enable(true,{environment:0})
      delete context.resume
      const sunny={wind:0.6,surf:0.5,rain:0,sky:{daylight:1}}
      const night={...sunny,rain:1,sky:{daylight:0}}
      const stops=[7.2,14.4,21.6,36,41,49,53].map(t=>context.suspend(t))
      const rendered=context.startRendering()
      for(const [i,stop] of stops.entries()) {
        await stop
        if(i<3) {
          check(delay===7200,'Chord timing')
          chord()
          if(i===2) {
            mix.ambience(sunny,{},false,'sit')
            check(new Set(calls).size===2,'Missing gull or pier creak')
          }
        } else if(i===3) {
          check(delay>=34360 && delay<=58360,'Missing music rest')
          mix.setLevels({environment:1})
        } else if(i===4) {
          mix.ambience(night,{},true,'sleep')
        } else if(i===5) {
          mix.setLevels({environment:0})
        } else {
          mix.ambience(night,{},true,'watch')
          check(new Set(calls).size===3,'Missing indoor timber creak')
          check(mix.effect('bell'),'Feedback disabled in music rest')
        }
        await context.resume()
      }
      const samples=(await rendered).getChannelData(0)
      function peak(a,b) {
        return samples.subarray(a*rate,b*rate).reduce((max,x)=>Math.max(max,Math.abs(x)),0)
      }
      check(peak(0,57)<1,'Clipping or invalid samples')
      check(peak(1,3)>0 && peak(32,35)===0,'Music did not decay to silence')
      check(peak(37,39)>0 && peak(43,48)>0,'Silent coast or room')
      check(peak(50,52)===0 && peak(53,54)>0,'Environment and feedback mixed together')
    } finally {
      window.AudioContext=Audio
      window.setTimeout=timer
    }
  })
  console.log('OK offline audio, music rest, coast, room, separate feedback')
}

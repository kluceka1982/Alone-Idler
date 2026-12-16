// Slow open chords with overlapping decays, plus a separate short feedback voice.
export function createAudio() {
  let context, output, loop, outside, hearth
  const buses = {}
  let bar = 0
  const voices = new Set()
  let sea, breeze, shower, noise, lastCue, muteTimer

  function noiseBand(type,frequency,bus=outside,buffer=noise) {
    const source=context.createBufferSource()
    const filter=context.createBiquadFilter()
    const level=context.createGain()
    source.buffer=buffer
    source.loop=true
    filter.type=type
    filter.frequency.value=frequency
    filter.Q.value=0.65
    level.gain.value=0
    source.connect(filter).connect(level).connect(bus)
    source.start(0,Math.random()*3)
    return {gain:level.gain,frequency:filter.frequency}
  }

  function buildMix() {
    output=context.createGain()
    output.gain.value=0
    output.connect(context.destination)
    noise=context.createBuffer(1,context.sampleRate*5,context.sampleRate)
    const samples=noise.getChannelData(0)
    for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1
    for(const name of ['music','environment','feedback']) {
      const gain=context.createGain()
      gain.connect(output)
      buses[name]=gain
    }
    outside=context.createBiquadFilter()
    outside.type='lowpass'
    outside.Q.value=-3
    outside.frequency.value=18000
    outside.connect(buses.environment)
    sea=noiseBand('lowpass',870)
    breeze=noiseBand('bandpass',250)
    shower=noiseBand('highpass',3200,buses.environment)
    // Short, irregular bursts baked into one loop. No per-spark sound nodes.
    const fire=context.createBuffer(1,context.sampleRate*11,context.sampleRate)
    const crackle=fire.getChannelData(0)
    let decay=0
    for(let i=0;i<crackle.length;i++) {
      if(Math.random()<7/context.sampleRate) decay=Math.random()**2
      decay*=0.995
      crackle[i]=(Math.random()*2-1)*(0.025+decay)
    }
    hearth=noiseBand('lowpass',2400,buses.environment,fire)
  }

  function setLevels(levels={}) {
    for(const [key,bus] of Object.entries(buses)) {
      const value=Number(levels[key])
      const position=Number.isFinite(value)?Math.min(1,Math.max(0,value)):1
      const now=context.currentTime
      const gain=bus.gain
      // Start at the saved level, then smooth dragging and reach exact silence.
      if (!loop) {
        gain.cancelScheduledValues(now)
        gain.setValueAtTime(position**2,now)
      } else {
        if (gain.cancelAndHoldAtTime) gain.cancelAndHoldAtTime(now)
        else {
          const current=gain.value
          gain.cancelScheduledValues(now)
          gain.setValueAtTime(current,now)
        }
        gain.linearRampToValueAtTime(position**2,now+0.025)
      }
    }
  }

  function splash(now) {
    const source=context.createBufferSource()
    const filter=context.createBiquadFilter()
    const level=context.createGain()
    source.buffer=noise
    filter.type='bandpass'
    filter.frequency.setValueAtTime(1900,now)
    filter.frequency.exponentialRampToValueAtTime(450,now+0.22)
    level.gain.setValueAtTime(0.23,now)
    level.gain.exponentialRampToValueAtTime(0.001,now+0.28)
    source.connect(filter).connect(level).connect(outside)
    source.start(now)
    source.stop(now+0.3)
  }

  function ambience({wind,surf,rain},pose,inside) {
    if(!loop) return
    const now=context.currentTime
    const distance=inside?0.28:1
    outside.frequency.setTargetAtTime(inside?660:18000,now,0.21)
    hearth.gain.setTargetAtTime(inside?0.34:0,now,0.26)
    sea.gain.setTargetAtTime((0.09+0.32*surf)*distance,now,0.22)
    sea.frequency.setTargetAtTime(550+1450*surf,now,0.12)
    breeze.gain.setTargetAtTime((0.04+wind*0.28)*distance,now,0.22)
    breeze.frequency.setTargetAtTime(160+wind*350,now,0.17)
    shower.gain.setTargetAtTime(rain*(inside?0.083:0.067),now,0.25)
    let cue=null
    if(pose.task==='fish' && pose.phase>=0.16 && pose.phase<0.24) cue='cast'
    if(pose.task==='fish' && pose.phase>=0.8 && pose.phase<0.88) cue='reel'
    if(pose.impact) cue='wood'
    if(cue && cue!==lastCue) {
      if(cue==='wood') note(45,now,0.21,0.085,0.006,'triangle',outside)
      else splash(now)
    }
    lastCue=cue
  }

  function note(midi, start, duration, level, attack, type = 'sine',bus=buses.music) {
    const tone = context.createOscillator()
    const envelope = context.createGain()
    tone.type = type
    tone.frequency.value = 440 * 2 ** ((midi-69)/12)
    envelope.gain.setValueAtTime(0,start)
    envelope.gain.linearRampToValueAtTime(level,start+attack)
    envelope.gain.exponentialRampToValueAtTime(0.0001,start+duration)
    tone.connect(envelope).connect(bus)
    voices.add(tone)
    tone.onended = () => voices.delete(tone)
    tone.start(start)
    tone.stop(start+duration)
  }

  function music() {
    const chords = [[50,57,64,69,76],[45,52,61,69,73],[47,54,62,66,74],[43,50,59,64,71]]
    const chord = chords[bar++ % chords.length]
    const now = context.currentTime
    chord.slice(0,3).forEach((pitch,i) => note(pitch,now+i*0.18,10,0.07,1.9))
    note(chord[3],now+1.4,5,0.042,0.09)
    note(chord[4],now+3.9,4,0.03,0.11)
  }

  async function enable(on,levels) {
    clearTimeout(muteTimer)
    if (!on) {
      clearInterval(loop)
      loop = null
      if (output) {
        output.gain.setTargetAtTime(0,context.currentTime,0.035)
        for (const tone of voices) tone.stop(context.currentTime+0.15)
        muteTimer=setTimeout(()=>context.suspend(),220)
      }
      return
    }
    context ??= new AudioContext()
    await context.resume()
    if (loop) return
    if (!output) buildMix()
    setLevels(levels)
    output.gain.setTargetAtTime(0.45,context.currentTime,0.06)
    music()
    loop = setInterval(music,7200)
  }

  function effect(kind) {
    if (!loop) return false
    if(kind==='bell') {
      for(const pitch of [74,86,93]) note(pitch,context.currentTime,4,0.038,0.012,'sine',buses.feedback)
      return true
    }
    const pitches = { select: [62], collect: [69,74], buy: [62,69,74,78] }[kind]
    pitches.forEach((pitch,i) => note(pitch,context.currentTime+i*0.12,1.1,0.065,0.025,'triangle',buses.feedback))
  }

  return { enable, effect, ambience, setLevels }
}

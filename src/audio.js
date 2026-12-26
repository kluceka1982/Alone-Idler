import { islandSounds } from './ambience.js'
import { playPhrase, songFor } from './music.js'
import { roomPose } from './art/roomKeeper.js'
import { harmonicaPeriod } from './game/leisure.js'

const harmonicaNotes=[[1.5,62,.85],[2.5,66,.72],[3.3,69,1.3],[5,66,.65],[5.8,64,1.15]]

// Fine taps on the pane give way to a denser, lower patter on the
// windward glass. Leave space for the last drops at the eaves.
export function roomSounds({rain,wind,drips=0,storm=0,thunderstorm=0}) {
  const gale=Math.max(storm,thunderstorm)
  const driving=rain*wind
  const lull=drips*Math.max(0,1-4*rain)
  return {
    glass:Math.sqrt(rain)*(0.11+0.12*wind),
    spatter:driving*(0.16+0.24*rain),
    roof:rain*(0.24+0.15*wind),
    lull, gale,
  }
}

export function createAudio() {
  let context, output, loop, outside, room, coast, background, musicLevel
  const buses = {}
  let song = songFor({season:0,night:false}), track, accompaniment, lastReed
  let record=false
  const voices = new Set()
  let sea, breeze, shower, noise, lastCue, muteTimer
  let sounds, hearth, stove, kettle, purr, glass, spatter, nextGull, nextCreak, nextShutter
  let whistle, roof, wood, water, eaves, lastThunder, nextGale, nextHorn
  let birds, crickets, rustle, howl, campfire, page
  let gears, loadingGears=false
  let lastFrame, lastRoom, lastSeat, turning
  let calm=0, sleeping=false, nightSea, mutedCoast=false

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
    // The eaves bypass the post-storm fade. Keep the three user volume
    // controls independent, including feedback from deliberate actions.
    musicLevel=context.createGain()
    musicLevel.connect(output)
    for(const name of ['music','environment','feedback']) {
      const gain=context.createGain()
      gain.connect(name==='music'?musicLevel:output)
      buses[name]=gain
    }
    accompaniment=context.createGain()
    accompaniment.connect(buses.music)
    background=context.createGain()
    background.connect(buses.environment)
    outside=context.createBiquadFilter()
    outside.type='lowpass'
    outside.Q.value=-3
    outside.frequency.value=18000
    coast=context.createGain()
    outside.connect(coast).connect(background)
    room=context.createGain()
    room.gain.value=0
    room.connect(background)
    // Keep the fire and cat running through sleep without bringing back
    // the whole room (kettle, shutters, thunder) or restarting either loop.
    hearth=context.createGain()
    hearth.connect(buses.environment)
    sea=noiseBand('lowpass',870)
    nightSea=noiseBand('lowpass',480,buses.environment)
    breeze=noiseBand('bandpass',250)
    shower=noiseBand('highpass',3200,background)
    // Short, irregular bursts baked into one loop. No per-spark sound nodes.
    const fire=context.createBuffer(1,context.sampleRate*11,context.sampleRate)
    const crackle=fire.getChannelData(0)
    let decay=0
    for(let i=0;i<crackle.length;i++) {
      if(Math.random()<7/context.sampleRate) decay=Math.random()**2
      decay*=0.995
      crackle[i]=(Math.random()*2-1)*(0.025+decay)
    }
    stove=noiseBand('lowpass',2400,hearth,fire)
    campfire=noiseBand('lowpass',2900,outside,fire)
    sounds=islandSounds(context)
    birds=noiseBand('highpass',1150,outside,sounds.birds)
    crickets=noiseBand('bandpass',4200,outside,sounds.crickets)
    rustle=noiseBand('lowpass',3900,outside,sounds.rustle)
    howl=noiseBand('lowpass',560,outside,sounds.howl)
    kettle=noiseBand('lowpass',2900,room,sounds.kettle)
    glass=noiseBand('highpass',640,room,sounds.glass)
    spatter=noiseBand('lowpass',3100,room,sounds.spatter)
    purr=noiseBand('lowpass',580,hearth,sounds.purr)
    whistle=noiseBand('bandpass',440,outside,sounds.whistle)
    roof=noiseBand('lowpass',1250,room,sounds.roof)
    wood=noiseBand('lowpass',1700,outside,sounds.wood)
    water=noiseBand('highpass',1350,outside,sounds.water)
    eaves=noiseBand('lowpass',2250,buses.environment,sounds.eaves)
  }

  function ramp(gain,value,seconds) {
    const now=context.currentTime
    if (gain.cancelAndHoldAtTime) gain.cancelAndHoldAtTime(now)
    else {
      const current=gain.value
      gain.cancelScheduledValues(now)
      gain.setValueAtTime(current,now)
    }
    gain.linearRampToValueAtTime(value,now+seconds)
  }

  function setLevels(levels={}) {
    for(const [key,bus] of Object.entries(buses)) {
      const value=Number(levels[key])
      const position=Number.isFinite(value)?Math.min(1,Math.max(0,value)):1
      const now=context.currentTime
      const gain=bus.gain
      // Start at the saved level, then smooth dragging and reach exact silence.
      const target=levels[key+'Muted']===true ? 0 : position**2
      if (!loop) {
        gain.cancelScheduledValues(now)
        gain.setValueAtTime(target,now)
      } else ramp(gain,target,0.08)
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

  function playSample(buffer,bus) {
    const source=context.createBufferSource()
    source.buffer=buffer
    source.playbackRate.value=0.88+Math.random()*0.24
    source.connect(bus)
    voices.add(source)
    source.onended=()=>voices.delete(source)
    source.start()
    return source
  }

  function localSounds({elapsed,motion,snowCover},pose,inside,bedroom) {
    const here=bedroom?'bedroom':inside?'study':'coast'
    const scene=pose.indoor
    const reading=scene?.action==='read' && scene.room===here
    const turn=reading && roomPose(scene,elapsed,motion).turn
    const seat=scene?.room ?? (pose.jetty || pose.task==='fish'?'pier':pose.task || (pose.atFire?'camp':'bench'))
    const continuous=elapsed>=lastFrame && elapsed-lastFrame<1000 && lastRoom===here
    // Sample one note on the live island clock. Pauses, missed frames and
    // a visit indoors must never queue a phrase for the return to the cliff.
    const age=pose.action==='harmonica'?(elapsed-pose.since)/1000:-1
    const phase=age%harmonicaPeriod
    const playing=phase>=0 && phase<7.5 && !inside && !sleeping
    fade(accompaniment.gain,playing?.12:1,.35)
    if(playing) {
      const reed=harmonicaNotes.find(([start])=>phase>=start && phase-start<.25)
      if(reed) {
        const [start,pitch,duration]=reed
        const at=pose.since+(Math.floor(age/harmonicaPeriod)*harmonicaPeriod+start)*1000
        if(lastReed!==at) {
          lastReed=at
          note(pitch,context.currentTime,duration,.064,.11,'triangle',buses.music)
          note(pitch+12,context.currentTime,duration*.92,.022,.09,'sine',buses.music)
        }
      }
    }
    if(!continuous || !reading || sleeping) {
      page?.stop()
      page=undefined
    } else if(turn>0 && turn<1 && turning===0) {
      page=playSample(sounds.paper,buses.environment)
    }
    if(continuous && !inside && !sleeping && snowCover && seat!==lastSeat &&
       (seat==='bench' || seat==='pier') && lastSeat!=='feed') {
      playSample(sounds.footsteps,outside)
    }
    lastSeat=seat
    lastRoom=here
    lastFrame=elapsed
    turning=turn
  }

  // The scene paints faster than the island clock. Leave existing audio
  // ramps running while their target is unchanged, including silent seasons.
  const targets=new Map()
  function fade(param,value,seconds) {
    if(targets.get(param)===value) return
    targets.set(param,value)
    param.setTargetAtTime(value,context.currentTime,seconds)
  }

  function ambience(frame,pose,inside,catAction,bedroom=false,lantern=false) {
    if(!loop || held) return
    if(lantern && !loadingGears) {
      loadingGears=true
      fetch(new URL('./art/clockwork.mp3',import.meta.url)).then(r=>r.arrayBuffer())
        .then(bytes=>context.decodeAudioData(bytes))
        .then(buffer=>{gears=noiseBand('lowpass',6200,room,buffer)})
        .catch(()=>{ /* The room can still use the local weather mix. */ })
    }
    if(gears) fade(gears.gain,lantern && !sleeping ? .64 : 0,.28)
    const listening=!lantern && inside && !bedroom && pose.indoor?.action==='record'
    if(record!==listening) {
      record=listening
      startTrack()
    }
    localSounds(frame,pose,inside,bedroom)
    const {wind,surf,rain,snow=0,fog=0,sky,storm=0,thunderstorm=0,thunder,drips=0,seasonal,stillness=0}=frame
    const levels=sleeping ? null : roomSounds(frame)
    const study=inside && !sleeping && !bedroom ? 1-0.8*levels.lull : 0
    const cat=catAction==='sleep'?0.21:catAction==='wash'?0.1:0
    const fireLevel=bedroom ? (sleeping?0.09:0.14) : 0.34*study
    const catLevel=bedroom ? (sleeping?0.04:catAction==='sleep'?.065:0) : cat*study
    fade(stove.frequency,bedroom?1350:2400,0.35)
    fade(purr.frequency,bedroom?360:580,0.35)
    fade(stove.gain,lantern?(frame.light.power ? .08 : 0):fireLevel,0.35)
    fade(kettle.gain,lantern || bedroom?0:0.11,0.2)
    fade(purr.gain,catLevel,catAction==='startle'?0.06:0.4)
    fade(nightSea.gain,sleeping ? 0.058+0.018*Math.sin(context.currentTime*0.48) : 0,0.7)
    if (sleeping) {
      if (!mutedCoast) {
        ramp(background.gain,0,1.3)
        ramp(hearth.gain,1,1.3)
        ramp(musicLevel.gain,1,1.3)
        mutedCoast=true
      }
      fade(eaves.gain,0,0.5)
      lastThunder=thunder
      return
    }
    const now=context.currentTime
    const hush=seasonal?.hush??0
    if(mutedCoast || calm!==stillness) {
      for(const bus of [background,hearth,musicLevel]) ramp(bus.gain,1-stillness,mutedCoast ? 1.3 : 0.12)
      mutedCoast=false
      calm=stillness
    }
    fade(outside.frequency,bedroom?390:inside?660:18000*(1-hush)**3,0.21)
    const quiet=Math.max(0.91*levels.lull,hush)
    fade(coast.gain,(bedroom?.18:inside?.28:1)*(1-quiet),0.22)
    fade(campfire.gain,frame.fire && !inside ? 0.32 : 0,0.16)
    fade(birds.gain,(seasonal?.birds??0)*0.041,0.8)
    fade(crickets.gain,(seasonal?.crickets??0)*0.047,1.3)
    fade(rustle.gain,(seasonal?.rustle??0)*0.15,0.3)
    fade(howl.gain,(seasonal?.howl??0)*0.13,0.65)
    fade(room.gain,inside?(bedroom?.68:1)*(1-0.8*levels.lull):0,0.26)
    fade(glass.gain,levels.glass,0.25)
    fade(glass.frequency,1400-960*rain,0.24)
    fade(spatter.gain,levels.spatter,0.18)
    fade(spatter.frequency,1900+1600*wind,0.2)
    fade(sea.gain,(0.09+0.32*surf)*(1-0.32*fog),0.22)
    fade(sea.frequency,550+1450*surf-210*fog,0.12)
    fade(breeze.gain,0.04+wind*0.28,0.22)
    fade(breeze.frequency,160+wind*350,0.17)
    fade(shower.gain,rain*(inside?0.035:0.067),0.25)
    fade(shower.frequency,4800-1600*rain,0.25)
    fade(roof.gain,levels.roof*(bedroom?1.7:1),0.28)
    fade(wood.gain,rain*0.27,0.25)
    fade(water.gain,rain*0.15,0.25)
    const melt=(frame.snowCover??0)*(1-snow)*sky.daylight*(1-(frame.frost??0))
    fade(eaves.gain,Math.max(drips*(.31-.22*rain),.13*melt)*(inside?.55:1),.45)
    fade(whistle.gain,Math.max(0,wind-0.58)*0.46+storm*0.09,0.35)
    fade(whistle.frequency,280+wind*245,0.28)
    if(thunder!=null && thunder!==lastThunder) {
      playSample(sounds.thunder,outside)
      lastThunder=thunder
    }
    if(storm>0.6 && now>=nextGale) {
      playSample(Math.random()<0.5?sounds.rope:sounds.posts,outside)
      nextGale=now+5+Math.random()*9
    }
    if(inside && storm>0.65 && wind>0.58 && levels.lull<0.1 && now>=nextShutter) {
      playSample(sounds.shutter,room)
      nextShutter=now+14+Math.random()*21
    }
    const horn=fog>=(frame.fogBell ? .65 : .9) && now>=nextHorn
    if(horn) {
      if(frame.fogBell) playSample(sounds[frame.fogBell],outside).playbackRate.value=1
      else playSample(sounds.horn,outside)
      nextHorn=now+72+Math.random()*74
    }
    // Audio time keeps running with reduced motion. Changing views doesn't
    // restart the wait or leave a queue of calls to replay after a pause.
    if(now>=nextGull) {
      if(!hush && sky.daylight>0.1 && rain<0.7 && !snow && wind<0.65 && fog<0.7 && storm+thunderstorm<0.25) playSample(sounds.gull,outside)
      nextGull=now+18+Math.random()*34
    }
    if(now>=nextCreak && levels.lull<0.25 && (wind>0.45 || surf>0.4 || now-nextCreak>5)) {
      playSample(inside?sounds.timber:sounds.pier,inside?room:outside)
      nextCreak=now+(10+Math.random()*21)/(1+(inside?levels.gale:0))
    }
    let cue=null
    if(pose.task==='fish' && pose.phase>=0.16 && pose.phase<0.24) cue='cast'
    if(pose.task==='fish' && pose.phase>=0.8 && pose.phase<0.88) cue='reel'
    if(pose.impact) cue='wood'
    if(cue && cue!==lastCue) {
      if(cue==='wood') note(45,now,0.21,0.085,0.006,'triangle',outside)
      else splash(now)
    }
    lastCue=cue
    return horn
  }

  function note(midi, start, duration, level, attack, type = 'sine',bus=track) {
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

  let held = false, nextPhrase, nextAt
  function schedulePhrase() {
    loop = setTimeout(() => music(nextPhrase), Math.max(0,nextAt-context.currentTime)*1000)
  }
  function music(index = 0) {
    const now = context.currentTime
    const {next,seconds} = playPhrase(song,index,(pitch,offset,...voice) =>
      note(pitch,now+offset,...voice))
    // Leave 24–48 seconds for the island alone after the last note fades.
    const rest = next===0 && !record ? 24+Math.random()*24 : 0
    nextPhrase = next
    nextAt = now + seconds + rest
    schedulePhrase()
  }

  function startTrack() {
    const nextTrack = context.createGain()
    if (loop) {
      clearTimeout(loop)
      // Fade even the notes already scheduled for later in the old phrase.
      const now = context.currentTime
      track.gain.setTargetAtTime(0,now,0.35)
      nextTrack.gain.setValueAtTime(0,now)
      nextTrack.gain.setTargetAtTime(1,now,0.35)
    }
    track = nextTrack
    if(record) {
      const horn=context.createBiquadFilter()
      horn.type='bandpass'
      horn.frequency.value=960
      horn.Q.value=.55
      track.connect(horn)
      horn.connect(accompaniment)
    } else track.connect(accompaniment)
    music()
  }

  function setMusic(date,asleep=false) {
    sleeping=asleep
    const current = songFor(date,sleeping)
    if (song===current) return
    song = current
    if (loop) startTrack()
  }

  // Web Audio freezes its own clock, but the phrase timer uses wall time.
  // Resume the remaining notes and the gap before the next phrase together.
  function hold(value) {
    if (held === value) return
    held = value
    if (!loop) return
    if (held) {
      clearTimeout(loop)
      context.suspend().catch(()=>{})
    } else {
      context.resume().catch(()=>{})
      schedulePhrase()
    }
  }

  async function enable(on,levels) {
    clearTimeout(muteTimer)
    if (!on) {
      clearTimeout(loop)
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
    nextGull=context.currentTime+4+Math.random()*5
    nextCreak=context.currentTime+9+Math.random()*6
    nextGale=context.currentTime+3
    nextShutter=context.currentTime+6+Math.random()*9
    nextHorn=context.currentTime+18
    startTrack()
    if (held) {
      clearTimeout(loop)
      await context.suspend()
    }
  }

  function effect(kind) {
    // Automatic task rewards can arrive in the middle of the quiet spell.
    if (!loop || held || (kind==='collect' && (calm>0 || sleeping)) || (sleeping && kind==='bell')) return false
    if(kind==='fogBell' || kind==='answer') {
      if(sleeping) return false
      playSample(sounds[kind],outside).playbackRate.value=1
      nextHorn=context.currentTime+72
      return true
    }
    if(kind==='gull') {
      playSample(sounds.gull,buses.feedback)
      nextGull=context.currentTime+18+Math.random()*34
      return true
    }
    if(kind==='bell') {
      for(const pitch of [74,86,93]) note(pitch,context.currentTime,4,0.038,0.012,'sine',buses.feedback)
      return true
    }
    const pitches = { select: [62], collect: [69,74], buy: [62,69,74,78] }[kind]
    pitches.forEach((pitch,i) => note(pitch,context.currentTime+i*0.12,1.1,0.065,0.025,'triangle',buses.feedback))
  }

  return { enable, effect, ambience, setLevels, setMusic, hold }
}

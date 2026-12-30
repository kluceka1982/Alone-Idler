import { islandSounds, tideWater } from './ambience.js'
import { breakingSurf } from './art/sea.js'
import { roofMelt } from './art/thaw.js'
import { musicBalance, playPhrase, songFor } from './music.js'
import { roomPose } from './art/roomKeeper.js'
import { calendar, tideDrop } from './game/calendar.js'
import { weatherAt } from './game/weather.js'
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

// Follow the continuous waterline behind the rounded steps of the tide gauge.
export function tideSounds(hours,surf) {
  const high=1-tideDrop(hours)/6
  return {pilings:high*(.11+.13*surf), pools:(1-high)*(.1+.06*surf)}
}

export function createAudio() {
  let context, output, loop, outside, room, coast, background, musicLevel
  const buses = {}
  let song = songFor({season:0,night:false}), track, backing, score, shade, duck
  let balance=musicBalance({}), musicQuiet=0, lastReed, blockedPhrase
  let record=false
  const voices = new Set()
  let sea, pilings, pierWater, pools, breeze, shower, noise, lastCue, muteTimer
  let sounds, hearth, stove, kettle, purr, glass, spatter, nextGull, nextCreak, nextShutter
  let whistle, roof, wood, water, eaves, lastThunder, nextGale, nextHorn
  let bellAt=-Infinity
  let birds, crickets, rustle, howl, campfire, page
  let gears, loadingGears=false
  let lastFrame, lastRoom, lastSeat, turning
  let calm=0, sleeping=false, nightSea, mutedCoast=false
  let menu=false, swell, activation=0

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
    // Both parts of a piece pass through the weather mix. The harmonica
    // uses the same user control but can still come forward over the score.
    duck=context.createGain()
    score=context.createGain()
    shade=context.createBiquadFilter()
    shade.type='highshelf'
    shade.frequency.value=650
    duck.connect(shade).connect(score).connect(buses.music)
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
    pierWater=tideWater(context,true)
    pilings=noiseBand('lowpass',1550,outside,pierWater)
  }

  // Keep the larger weather and room sample bank off the menu's first frame.
  function buildIsland() {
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
    sounds=islandSounds(context,pierWater)
    pools=noiseBand('highpass',510,outside,sounds.pools)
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

  function playSample(buffer,bus,at=context.currentTime,volume=1) {
    const source=context.createBufferSource()
    source.buffer=buffer
    source.playbackRate.value=0.88+Math.random()*0.24
    if(volume===1) source.connect(bus)
    else {
      const gain=context.createGain()
      gain.gain.value=volume
      source.connect(gain).connect(bus)
    }
    voices.add(source)
    source.onended=()=>voices.delete(source)
    source.start(at)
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
    const age=pose.action==='harmonica'?elapsed-pose.since:-1
    const offset=age%(harmonicaPeriod*1000)
    const phase=offset/1000
    const phraseStart=elapsed-offset
    // Leisure keeps the keeper outside briefly on the way home. Let a
    // sounding reed decay, but never resume partway through a missed phrase.
    if(age>=0 && pose.badWeather!=null) blockedPhrase=phraseStart
    const playing=phase>=0 && phase<7.5 && !inside && !sleeping && phraseStart!==blockedPhrase
    fade(duck.gain,playing?.12:1,.35)
    if(playing) {
      const reed=harmonicaNotes.find(([start])=>phase>=start && phase-start<.25)
      if(reed) {
        const [start,pitch,duration]=reed
        const at=phraseStart+start*1000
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
  const targets=new WeakMap()
  function fade(param,value,seconds) {
    if(targets.get(param)===value) return
    targets.set(param,value)
    param.setTargetAtTime(value,context.currentTime,seconds)
  }

  // The same strike starts the sound and the swing, including a manual
  // pull or a ship's signal. Keep the movement when audio is switched off.
  function ring(kind,elapsed,delay=0) {
    bellAt=elapsed+delay*1000
    if(loop) {
      playSample(sounds[kind],outside,context.currentTime+delay).playbackRate.value=1
      nextHorn=context.currentTime+delay+72
    }
  }

  function arrival({fogCutter,fogRaft},elapsed) {
    if(held || sleeping || (!fogCutter && !fogRaft)) return
    const delay=fogCutter?1.12:0
    if(loop && fogCutter) playSample(sounds.mast,outside).playbackRate.value=1
    ring('fogBell',elapsed,delay)
    if(loop && fogRaft) playSample(sounds.raftWhistle,outside,context.currentTime+delay+1.35)
  }

  function ambience(frame,pose,here,catAction) {
    if(held) return
    if(!loop) {
      if(!sleeping && frame.fogBell && frame.fog>=.65 && frame.elapsed>=bellAt+72000)
        ring(frame.fogBell,frame.elapsed)
      return
    }
    const bedroom=here==='bedroom',lantern=here==='lantern',charts=here==='chartroom'
    const inside=bedroom || lantern || charts || here==='study'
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
    const fireLevel=bedroom ? (sleeping?0.09:0.14) : (charts ? .065 : .34)*study
    const catLevel=bedroom ? (sleeping?0.04:catAction==='sleep'?.065:0) : cat*study
    fade(stove.frequency,charts?720:bedroom?1350:2400,0.35)
    fade(purr.frequency,bedroom?360:580,0.35)
    fade(stove.gain,lantern?(frame.light.power ? .08 : 0):fireLevel,0.35)
    fade(kettle.gain,charts ? .018 : here==='study' ? .11 : 0,0.2)
    fade(purr.gain,catLevel,catAction==='startle'?0.06:0.4)
    fade(nightSea.gain,sleeping ? 0.058+0.018*Math.sin(context.currentTime*0.48) : 0,0.7)
    if (sleeping) {
      if (!mutedCoast) {
        ramp(background.gain,0,1.3)
        ramp(hearth.gain,1,1.3)
        mutedCoast=true
      }
      fade(eaves.gain,0,0.5)
      lastThunder=thunder
      return
    }
    const now=context.currentTime
    const hush=seasonal?.hush??0
    if(mutedCoast || calm!==stillness) {
      for(const bus of [background,hearth]) ramp(bus.gain,1-stillness,mutedCoast ? 1.3 : 0.12)
      mutedCoast=false
      calm=stillness
    }
    fade(outside.frequency,bedroom?390:inside?660:18000*(1-hush)**3,0.21)
    const quiet=Math.max(0.91*levels.lull,hush)
    fade(coast.gain,(bedroom?.18:inside?.28:1)*(1-quiet),0.22)
    const crackle=here==='coast' ? .32 : here==='bay' ? .045 : here==='cliffs' ? .018 : 0
    fade(campfire.gain,frame.fire?crackle:0,0.16)
    fade(birds.gain,(seasonal?.birds??0)*0.041,0.8)
    fade(crickets.gain,(seasonal?.crickets??0)*0.047,1.3)
    fade(rustle.gain,(seasonal?.rustle??0)*0.15,0.3)
    fade(howl.gain,(seasonal?.howl??0)*0.13,0.65)
    fade(room.gain,inside?(bedroom?.68:1)*(1-0.8*levels.lull):0,0.26)
    fade(glass.gain,levels.glass,0.25)
    fade(glass.frequency,1400-960*rain,0.24)
    fade(spatter.gain,levels.spatter,0.18)
    fade(spatter.frequency,1900+1600*wind,0.2)
    const breaking=breakingSurf(frame)
    fade(sea.gain,(0.09+0.32*breaking)*(1-0.32*fog),0.22)
    fade(sea.frequency,550+1450*breaking-210*fog,0.12)
    if(frame.date) {
      const tide=tideSounds(frame.date.hours,breaking)
      const distance=(here==='cliffs' || lantern) ? .35 : 1
      fade(pilings.gain,tide.pilings*distance,.75)
      fade(pools.gain,tide.pools*distance,.75)
    }
    fade(breeze.gain,0.04+wind*0.28,0.22)
    fade(breeze.frequency,160+wind*350,0.17)
    fade(shower.gain,rain*(inside?0.035:0.067),0.25)
    fade(shower.frequency,4800-1600*rain,0.25)
    fade(roof.gain,levels.roof*(bedroom?1.7:1),0.28)
    fade(wood.gain,rain*0.27,0.25)
    fade(water.gain,rain*0.15,0.25)
    const melt=roofMelt(frame)
    fade(eaves.gain,Math.max(drips*(.31-.22*rain),.13*melt)*(inside?.55:1),.45)
    fade(whistle.gain,Math.max(0,wind-0.58)*0.46+levels.gale*0.09,0.35)
    fade(whistle.frequency,280+wind*245,0.28)
    if(thunder!=null && thunder!==lastThunder) {
      playSample(sounds.thunder,outside)
      lastThunder=thunder
    }
    if(levels.gale>0.6 && now>=nextGale) {
      playSample(Math.random()<0.5?sounds.rope:sounds.posts,outside)
      nextGale=now+5+Math.random()*9
    }
    if(inside && levels.gale>0.65 && wind>0.58 && levels.lull<0.1 && now>=nextShutter) {
      playSample(sounds.shutter,room)
      nextShutter=now+14+Math.random()*21
    }
    const horn=fog>=(frame.fogBell ? .65 : .9) && now>=nextHorn
    if(horn) {
      if(frame.fogBell) ring(frame.fogBell,frame.elapsed)
      else playSample(sounds.horn,outside)
      nextHorn=now+72+Math.random()*74
    }
    // Audio time keeps running with reduced motion. Changing views doesn't
    // restart the wait or leave a queue of calls to replay after a pause.
    if(now>=nextGull) {
      const winter=frame.date?.season===3
      if(sky.daylight>0.1 && rain<0.7 && !snow && wind<0.65 && fog<0.7 && storm+thunderstorm<0.25)
        playSample(sounds.gull,outside,now,winter ? .55 : 1)
      nextGull=now+(18+Math.random()*34)*(winter?1.8:1)
    }
    if(now>=nextCreak && levels.lull<0.25 && (wind>0.45 || surf>0.4 || now-nextCreak>5)) {
      playSample(inside?sounds.timber:sounds.pier,inside?room:outside)
      nextCreak=now+(10+Math.random()*21)/(1+(inside?levels.gale:0))
    }
    let cue=null
    const fishing=pose.task==='fish'?pose.phase:here==='bay'?pose.boatPhase:undefined
    if(fishing>=0.16 && fishing<0.24) cue='cast'
    if(fishing>=0.8 && fishing<0.88) cue='reel'
    if(pose.impact) cue='wood'
    if(cue && cue!==lastCue) {
      if(cue==='wood') note(45,now,0.21,0.085,0.006,'triangle',outside)
      else splash(now)
    }
    lastCue=cue
    return horn
  }

  function note(midi, start, duration, level, attack, type = 'sine',bus) {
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
    const voice=bus=>(pitch,offset,duration,level,attack,type)=>
      note(pitch,now+offset,duration,level,attack,type,bus)
    const {next,seconds} = playPhrase(song,index,voice(track),voice(backing))
    // Leave 24–48 seconds for the island alone after the last note fades.
    const rest = next===0 && !record ? 24+Math.random()*24 : 0
    nextPhrase = next
    nextAt = now + seconds + rest
    schedulePhrase()
  }

  function startTrack(transition=.35) {
    const nextTrack = context.createGain()
    if (loop) {
      clearTimeout(loop)
      // Fade even the notes already scheduled for later in the old phrase.
      const now = context.currentTime
      track.gain.setTargetAtTime(0,now,transition)
      nextTrack.gain.setValueAtTime(0,now)
      nextTrack.gain.setTargetAtTime(1,now,transition)
    }
    track = nextTrack
    backing=context.createGain()
    backing.gain.value=balance.backing
    backing.connect(track)
    if(record) {
      const horn=context.createBiquadFilter()
      horn.type='bandpass'
      horn.frequency.value=960
      horn.Q.value=.55
      track.connect(horn)
      horn.connect(duck)
    } else track.connect(duck)
    music()
  }

  function setMusic(date,asleep=false,weather={}) {
    const sleepChanged=sleeping!==asleep
    sleeping=asleep
    balance=musicBalance(date,weather,sleeping)
    const quiet=sleeping ? 0 : weather.stillness??0
    if(loop) {
      if(musicQuiet!==quiet) ramp(musicLevel.gain,1-quiet,sleepChanged ? 1.3 : .12)
      fade(score.gain,balance.level,.8)
      fade(shade.gain,balance.treble,.8)
      fade(backing.gain,balance.backing,1.5)
    }
    musicQuiet=quiet
    const current = songFor(date,sleeping)
    if (song===current) return
    song = current
    if (loop) startTrack(sleepChanged ? .35 : 1.4)
  }

  // The menu keeps the watch's score, but not a passing hush in the weather.
  function syncMusic({elapsed,sleepSince}) {
    setMusic(calendar(elapsed),sleepSince!=null,menu ? {} : weatherAt(elapsed))
  }

  // The preview has no simulation ticks. Use the audio clock for the waves
  // so they also roll in when the player prefers a still picture.
  function fadeInMenu() {
    if (!swell) {
      sea.gain.value=.105
      pilings.gain.value=.065
      swell=context.createOscillator()
      swell.frequency.value=.14
      const depth=context.createGain()
      depth.gain.value=.062
      swell.connect(depth).connect(sea.gain)
      swell.start()
    }
    const now=context.currentTime
    output.gain.cancelScheduledValues(now)
    output.gain.setValueAtTime(0,now)
    output.gain.linearRampToValueAtTime(.31,now+3.2)
  }

  function fadeOutMenu(seconds) {
    // A pending autoplay request must not bring the mix back up mid-fade.
    activation++
    if (loop) ramp(output.gain,0,seconds)
  }

  function setMenu(on, seconds = .8) {
    menu=on
    if (on) return
    // Discard any autoplay request still waiting for a user gesture.
    activation++
    if (swell) {
      swell.stop()
      swell.disconnect()
      swell=null
      fade(sea.gain,0,.3)
      fade(pilings.gain,0,.3)
    }
    if (loop) {
      if (!sounds) buildIsland()
      ramp(output.gain,.45,seconds)
    }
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
      if (menu) fadeInMenu()
      context.resume().catch(()=>{})
      schedulePhrase()
    }
  }

  // Resume from the start button itself. The mixer stays silent until the menu.
  async function unlock() {
    context ??= new AudioContext()
    await context.resume()
  }

  async function enable(on,levels) {
    const request=++activation
    clearTimeout(muteTimer)
    if (!on) {
      clearTimeout(loop)
      loop = null
      if (output) {
        ramp(output.gain,0,.12)
        for (const tone of voices) tone.stop(context.currentTime+0.15)
        muteTimer=setTimeout(()=>context.suspend(),220)
      }
      return
    }
    if (loop) return
    await unlock()
    if (request!==activation) return
    if (!output) buildMix()
    if (!menu && !sounds) buildIsland()
    setLevels(levels)
    for(const [param,value] of [[score.gain,balance.level],[shade.gain,balance.treble],[musicLevel.gain,1-musicQuiet]]) {
      param.cancelScheduledValues(context.currentTime)
      param.setValueAtTime(value,context.currentTime)
      targets.set(param,value)
    }
    if (menu) fadeInMenu()
    else ramp(output.gain,.45,.18)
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

  // Change the inflection of the existing calls without changing their
  // gain, their bus or the gap before the next distant gull.
  function birdCall(buffer,bus,elapsed,at,volume) {
    const {fog,rain,snow,wind,storm,thunderstorm}=weatherAt(elapsed??0)
    const muffled=Math.max(fog,rain,snow)
    const strain=Math.max(storm,thunderstorm,wind)
    const voice=playSample(buffer,bus,at,volume)
    voice.playbackRate.value*=1+.09*strain-.12*muffled-(calendar(elapsed??0).night ? .05 : 0)
  }

  function effect(kind,elapsed=lastFrame) {
    if(kind==='fogBell' || kind==='answer') {
      if(held || sleeping) return false
      ring(kind,elapsed)
      return !!loop
    }
    // Automatic task rewards can arrive in the middle of the quiet spell.
    if (!loop || held || (kind==='collect' && (calm>0 || sleeping)) || (sleeping && kind==='bell')) return false
    if(kind==='wildGeese' || kind==='circlingGulls') {
      if(sleeping) return false
      // The open lookout sits above the low-pass filter of the cottage.
      if(kind==='wildGeese') birdCall(sounds.wildGeese,background,elapsed)
      else {
        const now=context.currentTime
        birdCall(sounds.gull,background,elapsed,now,1.35)
        birdCall(sounds.gull,background,elapsed,now+1.23,.86)
        birdCall(sounds.gull,background,elapsed,now+2.72,.52)
        nextGull=now+18+Math.random()*34
      }
      return true
    }
    if(kind==='gull') {
      birdCall(sounds.gull,buses.feedback,elapsed)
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

  return { unlock, enable, effect, ambience, arrival, setLevels, setMusic, syncMusic, hold, setMenu, fadeOutMenu,
    get playing() { return !!loop },
    bellAge:elapsed=>(elapsed-bellAt)/1000 }
}

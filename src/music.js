import { daylightAt, tideDrop } from './game/calendar.js'

// Each phrase pairs the accompaniment pitches with [beat, MIDI pitch] for
// the melody. Each piece sets its own beat length in seconds.
const spring = {
  beat: 0.9, beats: 8,
  phrases: [
    [[50,57,64,66], [[1,69],[2,74],[2.5,76],[3,78],[5,76],[6,74]]],
    [[43,50,59,66], [[1,71],[2,74],[2.5,76],[3,79],[4.5,78],[5,76],[6,71]]],
    [[45,52,61,67], [[0,69],[1.5,73],[2,76],[3,81],[5,79],[5.5,78],[6,76]]],
    [[50,57,62,66], [[0,74],[1,69],[2,71],[3,78],[4,76],[5,74]]],
  ],
  // A rising call over slowly opening chords.
  accompany(play, chord) {
    chord.forEach((pitch,i) => play(i*0.2,pitch,10,0.055,1.9))
  },
  lead(play, at, pitch) {
    play(at,pitch,3.8,0.055,0.12)
    play(at,pitch+12,1.7,0.008,0.16)
  },
}

const summer = {
  beat: 0.52, beats: 12,
  phrases: [
    [[43,50,59,62], [[0,74],[2,71],[3,69],[5,71],[6,74],[9,79]]],
    [[40,47,55,62], [[0,78],[2,76],[3,74],[6,71],[8,69],[9,67]]],
    [[48,55,59,64], [[0,67],[2,71],[3,74],[5,76],[6,79],[8,76],[9,74]]],
    [[50,57,60,66], [[0,69],[2,72],[3,69],[5,66],[6,67],[8,71],[9,67]]],
  ],
  // Rocking groups of three plucked notes. Resolve to G in the last bar.
  accompany(play, chord, last) {
    for (const at of [0,6]) {
      const [bass,fifth,third,top] = last && at===6 ? [43,50,59,62] : chord
      play(at,bass,5,0.09,0.04,'triangle')
      const picking = [fifth,third,top,third,fifth]
      picking.forEach((pitch,i) => play(at+i+1,pitch,2.6,i===2?0.052:0.039,0.04,'triangle'))
    }
  },
  lead(play, at, pitch) {
    play(at,pitch,3.6,0.076,0.07,'triangle')
  },
}

const autumn = {
  beat: 0.84, beats: 9,
  phrases: [
    [[47,54,62], [[0,74],[1,73],[2,71],[3,66],[5,69],[6,71]]],
    [[43,50,59], [[0,71],[1,69],[2,67],[3,62],[5,66],[6,69],[7,67]]],
    [[40,47,55], [[0,64],[2,67],[3,71],[4,74],[5,76],[6,74],[7,71]]],
    [[42,49,58], [[0,73],[1,71],[2,70],[3,66],[5,70],[6,71]]],
  ],
  // A low waltz, with a lighter third beat.
  accompany(play, chord, last) {
    for (const at of [0,3,6]) {
      const [bass,fifth,third] = last && at===6 ? [47,54,62] : chord
      play(at,bass,5.5,0.073,0.25)
      play(at+1,fifth,3,0.044,0.16)
      play(at+1,third,3,0.037,0.18)
      if (!last || at!==6) play(at+2,third,2,0.025,0.16)
    }
  },
  lead(play, at, pitch) {
    play(at,pitch,4.6,0.063,0.29,'triangle')
  },
}

const winter = {
  beat: 1.1, beats: 8,
  phrases: [
    [[40,47,55], [[1,83],[2.5,78],[4,76]]],
    [[48,55,64], [[1,83],[2.5,79],[4,76],[6,74]]],
    [[43,50,59], [[0,71],[2,74],[3.5,79],[5,78]]],
    [[40,47,59], [[0,83],[1.5,78],[3,76],[5,64]]],
  ],
  // Widely spaced bells above a sustained open fifth.
  accompany(play, chord) {
    chord.forEach((pitch,i) => play(i*0.7,pitch,11,0.069,2.4))
  },
  lead(play, at, pitch) {
    play(at,pitch,6,0.043,0.025)
    play(at,pitch+19,1.8,0.007,0.012)
  },
}

const springNight = {
  beat: 0.68, beats: 12,
  phrases: [
    [[43,50,59,66], [[1,71],[3,74],[4,78],[6,76],[9,74]]],
    [[40,47,55,62], [[1,71],[3,76],[4,79],[6,78],[8,76],[9,71]]],
    [[48,55,59,64], [[0,67],[2,71],[3,74],[6,76],[7,74],[9,72]]],
    [[43,50,59,62], [[1,71],[3,74],[4,69],[6,67]]],
  ],
  // Two little calls in 6/8, each with a softer answer.
  accompany(play, [bass,fifth,third,top]) {
    play(0,bass,10,0.055,1.3)
    play(0.5,fifth,9,0.046,1.1)
    play(3,third,6,0.039,0.38)
    play(6,top,5,0.031,0.46)
  },
  lead(play, at, pitch) {
    play(at,pitch,3.8,0.047,0.09,'triangle')
    play(at+1.5,pitch,2.4,0.013,0.16)
  },
}

const summerNight = {
  beat: 0.97, beats: 8,
  phrases: [
    [[50,57,61,66], [[0,69],[1.5,73],[2,74],[3.5,73],[5,69],[6,66]]],
    [[47,54,62,69], [[0,66],[1.5,69],[2,71],[4,74],[5.5,73],[6,71]]],
    [[43,50,59,66], [[0,74],[1.5,76],[2,78],[3.5,74],[5,71],[6,69]]],
    [[50,57,64,66], [[0,69],[1.5,66],[2,64],[4,66],[5.5,69],[6,62]]],
  ],
  // A warm bass alternates with pairs of plucked strings off the beat.
  accompany(play, [bass,fifth,low,high]) {
    for (const at of [0,4]) {
      play(at,bass,5,0.064,0.22)
      play(at+2,fifth,4,0.046,0.22)
      play(at+0.5,low,3,0.028,0.07,'triangle')
      play(at+0.55,high,3,0.024,0.07,'triangle')
    }
  },
  lead(play, at, pitch) {
    play(at,pitch,4.2,0.051,0.26)
    play(at,pitch+12,2.8,0.007,0.35)
  },
}

const autumnNight = {
  beat: 1.04, beats: 8,
  phrases: [
    [[45,52,60], [[0,64],[2,69],[3,67],[4,64],[6,60]]],
    [[41,48,57], [[0,60],[2,65],[3,64],[4,60],[6,57]]],
    [[38,45,53], [[0,57],[1,60],[2,64],[4,65],[5,64],[6,62]]],
    [[45,52,60], [[0,64],[2,60],[3,59],[4,57]]],
  ],
  // Slow swells under a descending low string line.
  accompany(play, [bass,fifth,third]) {
    play(0,bass,11,0.056,1.8)
    play(1,fifth,9,0.044,1.6)
    play(3,third,7,0.032,1.2)
  },
  lead(play, at, pitch) {
    play(at,pitch,5.6,0.053,0.52,'triangle')
    play(at+0.1,pitch+12,4,0.012,0.75)
  },
}

const winterNight = {
  beat: 1.55, beats: 6,
  phrases: [
    [[38,45,57], [[0,69],[1,76],[3,74]]],
    [[34,41,53], [[0,69],[1,77],[3,74],[4,72]]],
    [[43,50,58], [[0,70],[2,67],[3,69],[4,70]]],
    [[38,45,57], [[0,69],[1,76],[3,74],[4,62]]],
  ],
  // A high, slowly emerging octave over the held fifths.
  accompany(play, chord) {
    chord.forEach((pitch,i) => play(i*0.5,pitch,12,0.048,2.7))
  },
  lead(play, at, pitch) {
    play(at,pitch,6.8,0.042,0.42)
    play(at+0.25,pitch+12,5.8,0.014,1.2)
  },
}

const days = [spring,summer,autumn,winter]
const nights = [springNight,summerNight,autumnNight,winterNight]

// A slow, rocking sixth with a single soft answer above each bass note.
const lullaby = {
  beat: 1.65, beats: 8,
  phrases: [
    [[43,50,59], [[1,67],[3,69],[4,71],[6,62]]],
    [[40,47,55], [[0,64],[2,67],[5,62]]],
    [[36,43,52], [[1,60],[3,64],[4,67],[6,69]]],
    [[43,50,59], [[0,62],[2,59],[5,55]]],
  ],
  accompany(play,chord) {
    chord.forEach((pitch,i)=>play(i*0.8,pitch,13,0.033,2.1))
  },
  lead(play,at,pitch) {
    play(at,pitch,7,0.032,0.68)
    play(at+0.12,pitch+12,4,0.004,0.9)
  },
}

export function songFor({season,night,hours,extension},sleeping=false) {
  if (sleeping) return lullaby
  // Follow the sun on the clock. The fixed night watch still governs sleep and sightings.
  const day=hours==null ? !night : daylightAt(hours,extension).sunAlpha>0
  return day ? days[season] : nights[season]
}

// A single weather front can bring rain and thunder together. Use the
// stronger attenuation rather than multiplying the two reductions.
export function musicBalance({hours}, {rain=0,fog=0,storm=0,thunderstorm=0}={}, sleeping=false) {
  if(sleeping) return {level:1,treble:0,backing:1}
  const gale=Math.max(storm,thunderstorm)
  return {
    level:1-Math.max(.15*rain,.18*fog,.52*gale),
    treble:0-Math.max(3*rain,5*fog,4*gale),
    backing:hours==null ? 1 : 1-.12*tideDrop(hours)/6,
  }
}

export function playPhrase(song, index, note, backing=note) {
  const [chord, melody] = song.phrases[index]
  const last = index===song.phrases.length-1
  let end = 0
  const play=send=>(beat, pitch, duration, level, attack, type)=>{
    const offset = beat*song.beat
    send(pitch,offset,duration,level,attack,type)
    end = Math.max(end,offset+duration)
  }
  song.accompany(play(backing),chord,last)
  const lead=play(note)
  for (const [beat,pitch] of melody) song.lead(lead,beat,pitch)
  return { next: last ? 0 : index+1, seconds: last ? end : song.beats*song.beat }
}

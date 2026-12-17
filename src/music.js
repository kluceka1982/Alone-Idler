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

const songs = [spring,summer,autumn,winter]

export function playPhrase(season, index, note) {
  const song = songs[season]
  const [chord, melody] = song.phrases[index]
  const last = index===song.phrases.length-1
  let end = 0
  function play(beat, pitch, duration, level, attack, type) {
    const offset = beat*song.beat
    note(pitch,offset,duration,level,attack,type)
    end = Math.max(end,offset+duration)
  }
  song.accompany(play,chord,last)
  for (const [beat,pitch] of melody) song.lead(play,beat,pitch)
  return { next: last ? 0 : index+1, seconds: last ? end : song.beats*song.beat }
}

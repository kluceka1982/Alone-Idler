// Slow open chords with overlapping decays, plus a separate short feedback voice.
export function createAudio() {
  let context, output, loop
  let bar = 0

  function note(midi, start, duration, level, attack, type = 'sine') {
    const tone = context.createOscillator()
    const envelope = context.createGain()
    tone.type = type
    tone.frequency.value = 440 * 2 ** ((midi-69)/12)
    envelope.gain.setValueAtTime(0,start)
    envelope.gain.linearRampToValueAtTime(level,start+attack)
    envelope.gain.exponentialRampToValueAtTime(0.0001,start+duration)
    tone.connect(envelope).connect(output)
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

  async function enable(on) {
    if (!on) {
      clearInterval(loop)
      loop = null
      if (output) output.gain.setTargetAtTime(0,context.currentTime,0.035)
      return
    }
    context ??= new AudioContext()
    await context.resume()
    if (loop) return
    output = context.createGain()
    output.gain.value = 0.45
    output.connect(context.destination)
    music()
    loop = setInterval(music,7200)
  }

  function effect(kind) {
    if (!loop) return
    const pitches = { select: [62], collect: [69,74], buy: [62,69,74,78] }[kind]
    pitches.forEach((pitch,i) => note(pitch,context.currentTime+i*0.12,1.1,0.065,0.025,'triangle'))
  }

  return { enable, effect }
}

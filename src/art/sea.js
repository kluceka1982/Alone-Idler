// Visual response only. Keep the weather, boat checks and the audio mix
// on the original frame. Wind is projected separately for each window.
export function seaState({wind=0,crosswind=0,storm=0,thunderstorm=0,stillness=0,
  surf=0,swell=.5,flash=0,sky:{daylight,direct=1,moonlight=0}}) {
  const energy=1-.82*stillness
  const gale=Math.max(storm,thunderstorm*(.55+.45*wind))
  // The original surf already includes storm waves. Fill only the missing
  // troughs during thunder, leaving the timing of the swell intact.
  const extra=(.25+.75*wind)*(1-swell)*(gale-storm)*.52
  const light=daylight*(.5+.5*direct)+moonlight*direct*.6
  return {
    energy, wind:wind*energy, drift:wind*crosswind*energy,
    gale:gale*energy, surf:(surf+extra)*energy,
    foam:Math.min(1,.32+.68*light+flash),
  }
}

export const windEnergy=({stillness=0})=>1-.82*stillness

// A lamp is still visible through mist, but its broken trail loses contrast.
export function waterLight(frame,sea=seaState(frame)) {
  const {sky,fog=0,flash=0}=frame
  const daylight=sky.daylight*(.42+.58*(sky.direct??1))
  const lamp=(1-.76*daylight)*(1-.55*flash)
  return {
    lamp,
    reflection:lamp*(1-.65*fog)*(1-.32*sea.surf),
    ripple:.35*sea.energy+sea.wind+.65*sea.surf,
    drift:sea.drift,
  }
}
const seaGale=({storm=0,thunderstorm=0,wind=0})=>Math.max(storm,thunderstorm*(.55+.45*wind))

// The sound buses apply their own fade during the pause after a storm.
export function breakingSurf(frame) {
  const {surf=0,wind=0,swell=.5,storm=0}=frame
  // The original surf already includes storm waves. Fill only the missing
  // troughs during thunder, leaving the timing of the swell intact.
  return surf+(.25+.75*wind)*(1-swell)*(seaGale(frame)-storm)*.52
}

export function seaState(frame) {
  const {wind=0,crosswind=0,flash=0,sky:{daylight=1,direct=1,moonlight=0}={}}=frame
  const energy=windEnergy(frame)
  const light=daylight*(.5+.5*direct)+moonlight*direct*.6
  return {
    energy, wind:wind*energy, drift:wind*crosswind*energy,
    gale:seaGale(frame)*energy, surf:breakingSurf(frame)*energy,
    foam:Math.min(1,.32+.68*light+flash),
  }
}

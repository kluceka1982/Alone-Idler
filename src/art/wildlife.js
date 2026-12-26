// Use the actual front, before the optional softer rendering of rain and fog.
// These values only affect the scenery, never invitations or discoveries.
export function wildlifeAt(date,sky,weather,time,motion) {
  const {rain,snow,storm,thunderstorm,fog,meanWind}=weather
  const gale=Math.max(storm,thunderstorm)
  const shelter=Math.max(gale,snow,rain)
  const clear=sky.daylight>.15 && fog<.65
  const insects=clear && !rain && !snow && !gale && meanWind<.55
  // Keep the short hop and both flights intact on a shorter winter visit.
  const visit=motion ? time%37 : 5
  const feeder=date.season===3 && clear && shelter<.55 && meanWind<.65
    ? visit*(1+Math.max(shelter,meanWind-.25)) : Infinity
  return {
    brace:Math.min(1,Math.max(0,(Math.max(gale,snow)-.35)*2)),
    feeder:feeder<=18 ? feeder : null,
    gulls:sky.daylight*Math.max(0,1-shelter/.7)*Math.max(0,1-fog/.8),
    pierGull:clear && !date.night && meanWind<.45 && !rain && !snow && !gale,
    butterfly:insects && !date.night && date.season<2,
    bees:insects && date.season<2 && date.hours>=7 && date.hours<19,
    fireflies:date.season===3 ? 0 : Math.max(0,1-2*shelter)*(1-fog)**2*
      Math.max(0,Math.min(1,(.6-meanWind)*4)),
  }
}

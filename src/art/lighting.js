// Only the colour of the fine surfaces changes. Use the same cloud
// transmission, lunar fraction and flash as the sky and sea.
export function surfaceLight({sky,wet,snowCover,flash,time}) {
  const sun=sky.sunAlpha*sky.direct
  const moon=sky.moonlight*sky.direct
  const daylight=sky.daylight*(.42+.58*sky.direct)
  const twilight=1-daylight
  const warmth=(.22+.78*twilight)*(1-.55*flash)
  return {
    sun,moon,twilight,flash,
    film:wet*(1-snowCover),
    lamp:warmth*(.91+.06*Math.sin(4*time)+.03*Math.sin(8*time)),
    fire:warmth*(.88+.08*Math.sin(5*time)+.04*Math.sin(11*time)),
  }
}

// An elliptical falloff on a horizontal surface, in quarter-grid units.
export function pool({ctx,glow},x,y,rx,ry,color) {
  ctx.save()
  ctx.translate(4*x,4*y)
  ctx.scale(1,ry/rx)
  glow(0,0,rx,color)
  ctx.restore()
}

export function contact(p,x,y,r) {
  pool(p,x,y,r*1.9,Math.min(5,r*.46),'#06091bf0')
  p.oval('#080817b0',x,y,r,Math.min(1.75,r*.18))
}

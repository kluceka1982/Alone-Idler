// Track the wick in real seconds. Closing the game saves only the switch,
// so loading a dark room never repeats the puff of smoke.
export function createWick() {
  let level,age=null
  return (lit,seconds,motion)=>{
    const target=lit?1:0
    if(level===undefined || !motion) {
      level=target
      age=null
    } else if(lit) {
      level=Math.min(1,level+seconds/.45)
      age=null
    } else {
      const before=level
      level=Math.max(0,level-seconds)
      if(before>.4 && level<=.4) age=seconds-(before-.4)
      else if(age!==null) age+=seconds
      if(age>=2.2) age=null
    }
    return {brightness:level*level*(3-2*level),smoke:age}
  }
}

// The wick stays fixed. The tip responds more strongly than the base.
export function wickFlame({rect},x,y,height,time) {
  const lean=Math.sin(time*4)+.48*Math.sin(time*8)
  const h=height*(1+.055*Math.sin(time*7))
  for(let i=0;i<h;i+=.25) {
    const t=i/h
    const a=x+h*.09*t*(lean*t+.5*Math.sin(time*5-t*5))
    const r=height*.24*(1-t)*Math.sqrt(.15+3*t)+.125
    rect('#ff841c',a-r,y-i,r*2,.25)
    if(r>.5) rect('#ffce3c',a-.79*r,y-i,r*1.6,.25)
    if(t<.71) rect('#fff6a4',a-r*.57,y-i,r*(1.16-t),.25)
    if(t<.52) rect('#ffffe5',a-r*.24,y-i,r*.48,.25)
    if(t<.15) rect('#c47b68',a-r*.21,y-i,r*.42,.25)
  }
  rect('#713137',x-.25,y-.5,.5,1.25)
  rect('#ffeb84',x-.25,y-.75,.5,.5)
}

// Each part of the thread drifts a little further as it rises. Once the
// wick cools, the tail lifts clear of it and follows the last curl upwards.
export function wickSmoke(p,x,y,age,seed=x) {
  if(age==null) return
  const {ctx,rect}=p
  const fine=p.density===4 || p.fine
  const step=fine?.5:1
  ctx.save()
  if(age<.7) {
    ctx.globalAlpha=1-age/.7
    rect('#ff9552',x,y,1,1)
  }
  const speed=22+2*Math.cos(seed)
  const top=Math.min(39,age*speed)
  const tail=Math.max(0,(age-.95)*speed)
  for(let h=tail;h<top;h+=step) {
    const t=h/39
    const curl=Math.sin(h*.27-age*3.1+seed)+.55*Math.sin(h*.12-age*1.6)
    const a=x+t*(4.4*curl+2.6*Math.cos(seed))
    const alpha=(1-t)*Math.min(1,(top-h)/4,(h-tail+1)/4,(2.2-age)/.7)
    ctx.globalAlpha=.21*alpha
    rect('#a9c5e1',a-1-t,y-h,3+2*t,step)
    ctx.globalAlpha=.76*alpha
    rect('#ecf3fa',a-t*.5,y-h,1+t,step)
  }
  ctx.restore()
}

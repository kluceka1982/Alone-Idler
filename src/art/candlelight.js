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

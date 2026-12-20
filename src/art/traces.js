// Marks belong to the live scene. A gap in play never invents a past activity.
export function createTraces() {
  let last, action, play, since={}
  return ({elapsed,snow,wind,sleeping},keeper,cat,pieces)=>{
    const next=keeper.indoor?.key ?? keeper.action ?? keeper.task
    const here=cat.place
    if(sleeping || !(elapsed>=last && elapsed-last<8000)) since={}
    else {
      if(next!==action) {
        if(action==='deskTea') since.ring=elapsed
        if(action==='book' || action==='lamplight') since.book=elapsed
        if(action==='wood' || action==='carve') since.chips=elapsed
        if(next==='deskTea') delete since.ring
        if(keeper.indoor?.place==='sessel') delete since.book
      }
      if(play!==here && (play==='runner' || play==='rug')) since[play]=elapsed
    }
    if(snow>.1 || wind>.72) delete since.chips
    for(const key of ['runner','rug']) if(!pieces?.[key]?.shown) delete since[key]
    last=elapsed
    action=next
    play=here
    const visible={}
    for(const [key,at] of Object.entries(since)) {
      const remaining=105000-(elapsed-at)
      if(remaining<=0) delete since[key]
      else visible[key]=Math.min(1,remaining/25000)
    }
    return visible
  }
}

export function looseThread(p,alpha) {
  p.ctx.save()
  p.ctx.globalAlpha=alpha
  for(let i=0;i<34;i++) {
    const y=2*Math.sin(i*.27)+i*.19
    p.rect('#471e28',i,y+1,2)
    p.rect('#ffce80',i,y,2)
  }
  p.ctx.restore()
}

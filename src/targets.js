// All measurements here are screen pixels, independent of the canvas resolution.
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi))
const overlaps=(a,b)=>a.left<b.right && b.left<a.right && a.top<b.bottom && b.top<a.bottom

// Share the displacement between neighbours, especially when several bottles
// and shells occupy the last two rows above the toolbar.
function separate(cores,bounds) {
  for(let pass=0;pass<8;pass++) {
    let moved=false
    for(let i=0;i<cores.length;i++) for(let j=0;j<i;j++) {
      const a=cores[i], b=cores[j]
      const dx=(a.width+b.width)/2-Math.abs(a.x-b.x)
      const dy=24-Math.abs(a.y-b.y)
      if(dx<.01 || dy<.01) continue
      moved=true
      if(dx<dy) {
        const shift=a.x<b.x?-dx/2:dx/2
        a.x=clamp(a.x+shift,2+a.width/2,bounds.right-a.width/2)
        b.x=clamp(b.x-shift,2+b.width/2,bounds.right-b.width/2)
      } else {
        const shift=a.y<b.y?-dy/2:dy/2
        a.y=clamp(a.y+shift,14,bounds.bottom-12)
        b.y=clamp(b.y-shift,14,bounds.bottom-12)
      }
    }
    if(!moved) break
  }
}

// Resolve any residual overlap exactly at the nearest free edge.
function reserve({x,y,width},bounds,placed) {
  const left=x-width/2, top=y-12
  const box=(l,t)=>({left:l,top:t,right:l+width,bottom:t+24})
  const wanted=box(left,top)
  if(!placed.some(other=>overlaps(wanted,other))) return wanted
  const xs=[left], ys=[top]
  for(const other of placed) {
    xs.push(other.left-width,other.right)
    ys.push(other.top-24,other.bottom)
  }
  let best, distance=Infinity
  for(const l of xs) for(const t of ys) {
    const d=(l-left)**2+(t-top)**2
    if(d>=distance || l<2 || t<2 || l+width>bounds.right || t+24>bounds.bottom) continue
    const next=box(l,t)
    if(!placed.some(other=>overlaps(next,other))) {
      best=next
      distance=d
    }
  }
  return best
}

export function fitTargets(targets,width,height) {
  const bounds={right:width-2,bottom:height-2}
  const cores=targets.map(target=>{
    const width=target.minWidth??24
    const x=clamp(target.x,2+width/2,bounds.right-width/2)
    const y=clamp(target.y,14,bounds.bottom-12)
    return {target,width,x,y}
  })
  separate(cores,bounds)
  // Snap edge targets first. A fractional remainder must not force a shell
  // wedged between the pier and the toolbar into the neighbouring column.
  const clearance=c=>Math.min(c.x-c.width/2,width-c.x-c.width/2,c.y-12,height-c.y-12)
  cores.sort((a,b)=>clearance(a)-clearance(b))
  const placed=[]
  for(const position of cores) {
    const core=reserve(position,bounds,placed)
    position.target.box=core
    if(!core) continue
    placed.push(core)
  }
  for(const {box,x,y,w,h} of targets) {
    if(!box) continue
    // Expand one axis at a time, stopping at the neighbouring touch areas.
    let left=Math.max(2,x-w/2), right=Math.min(bounds.right,x+w/2)
    for(const other of placed) {
      if(other.bottom<=box.top || other.top>=box.bottom) continue
      if(other.right<=box.left) left=Math.max(left,other.right)
      if(other.left>=box.right) right=Math.min(right,other.left)
    }
    box.left=Math.min(box.left,left)
    box.right=Math.max(box.right,right)
    let top=Math.max(2,y-h/2), bottom=Math.min(bounds.bottom,y+h/2)
    for(const other of placed) {
      if(other.right<=box.left || other.left>=box.right) continue
      if(other.bottom<=box.top) top=Math.max(top,other.bottom)
      if(other.top>=box.bottom) bottom=Math.min(bottom,other.top)
    }
    box.top=Math.min(box.top,top)
    box.bottom=Math.max(box.bottom,bottom)
  }
}

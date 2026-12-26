export const plan={
  stairs:[-.52,.69], seat:[.60,-.65], scope:[-.81,-.43],
  desk:[-.96,-.14],
  pad:[.72,.39], oil:[.31,-.50],
}

export const posts=[0,.2192,.4096,.5904,.7808,1]

// The narrow central pane sits behind the lens, between north and east.
export const windows=['west','north',null,'east','south'].flatMap((direction,i)=>
  direction?[{direction,left:posts[i],span:posts[i+1]-posts[i],
    skyLeft:direction==='east'?.5:posts[i],skyRight:direction==='north'?.5:posts[i+1]}]:[])

export function lanternCamera(world) {
  const k=Math.min(world.w/370,world.h/290)
  const top=world.lanternHorizon/k,w=world.w/k
  // Fixed room coordinates, with positive depth towards the viewer.
  function project(side,depth) {
    const zoom=1/(1-.27*depth)
    return {x:w*(.5+.445*side*zoom),y:82+43*depth*zoom,zoom,depth,side}
  }
  const spots={}
  for(const [key,pos] of Object.entries(plan)) spots[key]=project(...pos)
  // Model coordinates in the local canvas used by place(). At height zero
  // every foot follows the projection of the boards directly underneath it.
  function local(spot,size) {
    const unit=size/(.445*w), scale=spot.zoom*size
    return (x,height,z)=>{
      const q=project(spot.side+x*unit,spot.depth+z*unit)
      return [(q.x-spot.x)/scale,(q.y-spot.y-height*size*q.zoom)/scale]
    }
  }
  return {k,w,top,bottom:world.h/k-top,project,spots,local}
}

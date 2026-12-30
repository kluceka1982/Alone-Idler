import { landscapeBuffer } from './pixels.js'

export const ink='#191b29', tar='#39252a', rust='#89432c', amber='#db9151', flax='#ffda91'
export const iron='#333642', zinc='#8f9b9e'

// Each plane has its own origin so boats, the cat and the keeper can pass
// between them. Keep one raster per plane, including on the smaller grid.
export function layer(left,top,height,paint) {
  let sheet,last
  return (p,x,y,width,...args)=>{
    const key=[!!p.fine,width,...args].join()
    if(key!==last) {
      sheet=landscapeBuffer(sheet,width,height,p.fine)
      sheet.ctx.save()
      sheet.ctx.translate(-left,-top)
      paint(sheet,...args)
      sheet.ctx.restore()
      last=key
    }
    p.ctx.drawImage(sheet.canvas,x+left,y+top,width,height)
  }
}

export function bolt({oval,rect},x,y) {
  oval(ink,x,y,.75)
  oval('#af8760',x,y-.25,.5)
  rect('#ffe4ac',x-.25,y-.5,.5,.5)
}

// Copper-green louvres and brass hinges on the two harbour lofts.
export function shutter(p,x,y,w,h) {
  const {rect}=p
  rect(ink,x,y,w,h)
  rect('#244244',x+.5,y+.5,w-1,h-1)
  for(let i=1;i<h-1;i+=2) {
    rect('#49756a',x+1,y+i,w-2,1.5)
    rect('#99bba1',x+1,y+i,w-2,.5)
  }
  for(const a of [x+.5,x+w-1.25]) rect('#59887b',a,y+.5,.75,h-1)
  for(const b of [y+1,y+h-1.75]) {
    rect(tar,x,b,w,.75)
    rect(amber,x+.5,b,w-1,.5)
    if(w>4) bolt(p,x+w/2,b+.5)
  }
}

export function strap(p,x,y,w) {
  p.rect(ink,x,y,w,2.5)
  p.rect('#385958',x+.25,y+.25,w-.5,1.5)
  p.rect('#92afa2',x+.5,y+.25,w-1,.5)
  for(const a of [x+1,x+w-1]) bolt(p,a,y+1.25)
}

// Weathered end grain, long fibres and a bevel facing the light.
export function plank(p,r,x,y,w,h,colour,vertical=false) {
  const {rect,oval}=p
  rect(colour,x,y,w,h)
  const length=vertical?h:w,depth=vertical?w:h
  const stroke=(c,u,v,l,d)=>vertical?rect(c,x+v,y+u,d,l):rect(c,x+u,y+v,l,d)
  stroke('#ffcb8277',0,0,length,.5)
  stroke('#271b3080',0,depth-.75,length,.75)
  if(!p.fine) return
  for(let i=0;i<length*.75;i++) {
    const u=r(0,Math.floor(length-1)),v=r(1,Math.floor(depth*4-2))/4
    stroke(r()?'#35192166':'#ffd39757',u,v,Math.min(length-u,r(1,6)),.25)
  }
  if(length>12 && !r(0,2)) {
    const a=vertical?x+w/2:x+r(3,w-3),b=vertical?y+r(3,h-3):y+h/2
    oval('#3b202996',a,b,vertical?.5:1.75,vertical?1.75:.5)
    oval('#ebae708f',a,b-.25,vertical?.25:1,vertical?1:.25)
  }
}

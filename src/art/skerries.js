import { strata } from './ground.js'
import { archX } from './anchors.js'
import { random, surface, weatherSurface } from './pixels.js'
import { seaState } from './sea.js'

// On narrow horizons give the nearer shelf enough room below the
// other rock's low-water reflection, even when the two overlap in x.
const nearWidth=21
function skerries(width) {
  const far=archX(width),near=Math.round(width*.054)
  const offset=Math.min(7,Math.max(0,30-(far-near)))
  return [[far,10,16],[near,16+offset,nearWidth]]
}
const deep='#142439',shade='#243951',slate='#3c536c',face='#657c8e'

// A broken slab of the same tilted beds as the arch. The split runs
// from the back of the shelf, over its lip and down into the water.
function slab(p,x,y,w,h,lean,lit,fine) {
  const {poly,line,rect}=p
  const l=x-w/2,r=x+w/2,a=l+lean,b=r-w*.24
  const top=y-h,u=x+w*.11,v=top+h*.29,k=u-lean*.7
  const crown=lit?'#a69b88':'#697f8d',edge=lit?'#ead3a3':'#a0b7bc'
  poly(deep,l,y,a-.5,top+.75,x-1,top-.25,b,top+.25,r,y-.5,r,y)
  poly(slate,l+.5,y,a,top+1,u,v,k,y)
  poly(face,l+.75,y,a,top+1,u-1,v,k-2,y-1.25)
  poly(shade,k+.75,y,u,v,b,top+.5,r-1,y-.75)
  poly(slate,u+.5,v,b,top+.5,b+1,top+1.5,k+1,y-1)
  poly(crown,a-.5,top+1,x-1,top,b,top+.5,u,v,a+.75,v+.25)
  line(edge,a-.5,top+.75,x-1,top,.5)
  line(deep,u,v,k,y-.5,.75)
  line('#879196',u-.5,v,k-.5,y-1,.5)
  if(!fine) return
  const rand=random(721+w*91+h*76)
  strata(p,a+.25,v,u,v,-lean*.7,y-v-.5,231+x,true)
  line('#ced3bc',a+.5,v,u-1,v,.25)
  line('#24364d',x+1,top+.25,u,v,.25)
  line('#101d33',k+.5,y-1,b+1,top+1.75,.5)
  if(w>10) {
    line('#607486',k+1,y-1,b+1,top+2.25)
    line('#15263c',x+2.5,y-1.25,b+1.5,top+2.5,.5)
    rect('#78898e',x+2.5,y-1,1.5,.25)
    rect('#cdb88e',x-.75,top+.5,1.5,.25)
  }
  for(let i=0;i<w;i++) {
    const t=rand(2,9)/10,j=a+(l-a)*t+rand(1,Math.floor(w*1.35))*.25
    const m=v+(y-v)*t,s=rand(2,8)*.25
    line(i%3?'#1e2d45':'#98a3a2',j,m,j+s,m-.5,.25)
    rect(i%2?slate:'#526a7c',j+s,m-.25,.75,.25)
  }
}

// Salt grass on the broad shelf, ochre lichen in the higher cracks.
function growth(p,x,y,grass,fine) {
  const {rect,line}=p,r=random(grass?912:71+x*54)
  for(let i=0;i<9;i++) {
    const a=x+r(-7,7)/4,b=y+r(-1,3)/4
    rect('#34483e',a,b,1,r(2,5)*.25)
    rect(i%2?'#858441':'#a48442',a,b,.75,.5)
    if(fine) {
      rect('#e2bd65',a,b,.5,.25)
      rect('#a07337',a-.25,b+.5,.25,.5)
      rect('#dd9e43',a+.75,b+.25,.5,.25)
    }
    if(grass && i%3) {
      const v=b-r(3,10)/4
      line('#345449',a,b,a+.75,v,.5)
      line('#aec070',a-.25,b,a+.5,v,.25)
      if(fine && i%2) {
        line('#527849',a,b,a-.75,v+.25,.5)
        line('#baca71',a-.25,b-.5,a-1,v,.25)
        line('#ced381',a+.5,v,a+1.5,v-.75,.25)
        rect('#f1d78f',a+1.5,v-.75,.5,.5)
      }
    }
  }
}

function crown(p,w,fine) {
  const near=w===nearWidth
  p.oval('#17295788',0,.75,w*.73,1)
  if(near) {
    slab(p,3,0,14,4.25,2,false,fine)
    slab(p,-3,0,16,5.25,4,true,fine)
    slab(p,-9,0,8,2.25,2,false,fine)
    slab(p,8.5,0,9,2.75,2,true,fine)
    growth(p,-4,-5.25,true,fine)
    growth(p,5,-2,false,fine)
  } else {
    slab(p,1,0,14,6,5,true,fine)
    slab(p,-5.5,0,9,3,2,false,fine)
    slab(p,6,0,8,2.5,2,false,fine)
    growth(p,2,-5.5,false,fine)
  }
  // Flat streaks of salt at the high-water mark.
  const r=random(w*43)
  for(let i=0;i<w;i++) {
    const x=r(-2*w,2*w)/4
    p.rect(i%3?'#587984':'#acb8a7',x,-r(1,4)*.25,r(2,6)*.25,.5)
  }
}

export function offshoreRocks(width,scale) {
  const p=scale===4?weatherSurface(width,56).fine:surface(width,56)
  for(const [x,y,w] of skerries(width)) {
    p.ctx.save()
    p.ctx.translate(x,y)
    crown(p,w,scale===4)
    p.ctx.restore()
  }
  return p
}

// Paint the full intertidal band once. Cropping from the top exposes
// more of the same cracks, weed and limpets as the tide goes out.
const bands=new Map()
function wetBand(width) {
  if(bands.has(width)) return bands.get(width)
  const p=weatherSurface(32,4),{poly,rect,line,oval}=p.fine
  const half=Math.round(width*.62),r=random(237*width)
  p.ctx.translate(16,0)
  poly('#102638',-half,0,half,0,half+2,4,-half-2,4)
  const splits=width===nearWidth?[-half,-8,-1,3,half]:[-half,-5,2,half]
  for(let i=1;i<splits.length;i++) {
    const x=splits[i-1],w=splits[i]-x
    poly('#253f51',x,0,x+w,0,x+w-2,3,x-1.75,4)
    poly('#405f6b',x+.5,0,x+w*.55,0,x-1.5,3.5)
    line('#698d90',x+.5,0,x-1,2.25)
    line('#152436',x+w,0,x+w-1.5,3,.5)
    for(let i=0;i<8;i++) {
      const a=x+r(0,Math.floor(w*3))*.25,b=r(2,14)*.25
      rect(i%3?'#1a3246':'#577982',a,b,r(2,6)*.25,.25)
    }
  }
  for(const x of (width===nearWidth?[-8,2.5]:[-3,5])) {
    for(let i=0;i<6;i++) {
      const a=x+r(-6,4)*.25,b=r(3,10)*.25
      line('#172f34',a,0,a-.75,b,.75)
      line(i%2?'#3e6654':'#637841',a,0,a-.75,b-.25,.5)
      rect('#b9b45c',a,0,.5,.5)
      const u=x+r(5,15)*.25,v=r(2,10)*.25
      oval('#101c30',u,v,.5)
      rect(i%3?'#96aca6':'#d7c299',u-.25,v-.25,.5,.5)
    }
  }
  bands.set(width,p.canvas)
  return p.canvas
}

// Each little crest curls round the toe of the rock, then leaves a
// broken reflection. Only the leading edge rises in a swell.
function wash(p,x,y,half,time,sea) {
  const {rect,line}=p.fine??p
  const {drift,surf,energy}=sea
  for(let i=0;i<7;i++) {
    const phase=time+i*2.35
    const lift=(.5+.5*Math.sin(phase))*energy
    const a=x-half+i*half/3+lift*drift+Math.sin(phase*.5)*.6
    const b=y+Math.sin(i*.55)*.75-lift*(.5+surf)
    const w=half*(.11+.18*lift+.04*(i%2))
    rect('#448b99c4',a-w*.75,b,w*1.6,1)
    rect('#deffff',a-w*.5,b,w,.5)
    if(!p.fine) continue
    const d=i<3?-1:1,tip=a+d*w*.5
    line('#9ed9d5',tip,b,tip+d*lift,b-lift*.75,.5)
    rect('#b4e8df',tip+d*(lift+.75),b-.5,.75,.25)
    rect('#387283aa',a-w*.75,b+1,w+1,.5)
    rect('#183c52a8',a-w*.5,b+1.5,w*.9,.5)
    rect('#86cfd2',a-w*.5+lift,b+2+lift,w*.75,.25)
    rect('#69bbbe',a-w*.5,b+lift+.25,w*.6,.25)
    rect('#b3edf4',tip+d*lift,b+1.25,.5,.25)
    rect('#86b9c9ae',a-w*.75,b+2.75+lift,w*.4,.25)
    if(lift>.52) {
      rect('#f1fff0',a-.5,b-.75,1,.25)
      rect('#dfede1',tip+d*1.25,b-1.25,.25,.25)
      rect('#c2f0e2',a+1,b-1-2*surf*lift,.5,.5)
    }
  }
}

export function windowTide(p,{w},rocks,frame) {
  const {ctx}=p,sea=seaState(frame)
  const depth=frame.date.drop*.6
  ctx.save()
  for(const [centre,row,width] of skerries(w)) {
    const x=rocks.x+centre,y=rocks.y+row
    const edge=y+depth,half=Math.round(width*.62)+depth*.5
    if(depth) {
      ctx.globalAlpha=rocks.alpha
      if(p.fine) {
        const band=wetBand(width),rows=Math.round(depth*4)
        ctx.drawImage(band,0,0,band.width,rows,x-16,y,32,rows/4)
      } else {
        p.poly('#192c40',x-width*.62,y,x+width*.62,y,x+half,edge,x-half,edge)
        p.poly('#345063',x-width*.55,y,x-2,y,x-4,edge,x-half+2,edge)
        p.line('#86a5af',x-width*.48,y,x-3,y)
        if(depth>2) p.rect('#577582',x+2,edge-2,3,1)
      }
    }
    const phase=frame.time*2.7+row
    ctx.globalAlpha=rocks.alpha*sea.foam*Math.min(1,.51+.17*Math.sin(phase)+.46*sea.surf)
    wash(p,x,edge,half,phase,sea)
  }
  ctx.restore()
}

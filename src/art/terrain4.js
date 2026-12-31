import { lightOn } from '../game/lights.js'
import { chip, flagstone, grit, strata } from './ground.js'
import { herbs, leafBlade, needles, shrub, snowCap } from './foliage.js'
import { clearBehind, detailSurface, quarterGrid, random, surface } from './pixels.js'
import { drift4, paintOverSnow, winterDepth, winterPlane } from './winter.js'
import { seasonalVerge } from './seasons.js'
import { jetty4, moorings4 } from './jetty4.js'
import { pathLamp4 } from './pathLanterns.js'
import { pierLamp, pierLedge, stairLamp, stairway } from './anchors.js'

const ink='#0b1522'
const granite=['#202d3f','#273546','#2d3b4d','#39495a']
const facets=['#445362','#526070','#65717c','#374859']
const ochre=['#b5a16b','#837949','#696a3f','#545c35']

// The two windward faces carry lighter edges. The joints follow the same
// fault down through the lower ledges, breaking into smaller plates.
export function bluff(p,start,end,edge,bottom,seed) {
  const {rect,poly,line}=p
  const rand=random(seed)
  const chips=random(seed+47)
  for(let x=start;x<end;x++) {
    const y=edge(x)+1
    rect(ink,x,y,1,bottom-y)
  }
  for(let x=end;x>start;) {
    const left=Math.max(start,x-rand(11,26)),w=x-left
    const a=edge(left)+rand(-2,1),b=edge(x)+rand(-2,1)
    const drop=Math.max(2,bottom-a)
    const tilt=rand(14,47)/100
    const foot=left-drop*tilt
    const d=Math.min(drop,rand(9,24))
    const knee=left-d*tilt
    const face=facets[rand(0,3)]
    const flank=granite[rand(0,3)]
    poly('#0c1726',left-1,a,x+2,b,foot+w+1,bottom,foot-4,bottom,knee-3,a+d)
    poly(flank,left,a,x,b,foot+w-2,bottom,foot,bottom,knee-2,a+d)
    poly(face,left,a,left+w*.55,a+.5,knee+3,a+d,knee-2,a+d)
    poly('#172233',x-3,b+1,x,b,foot+w,bottom,foot+w*.34,bottom,x-tilt*d-1,a+d)
    poly('#111d2c',knee-2,a+d,knee+4,a+d-3,foot+w*.2,bottom,foot,bottom)
    line('#879097',left,a+1,knee-1,a+d-2,.5)
    line('#3f5065',knee-1,a+d,foot,bottom,.75)
    for(let i=4;i<drop-4;i+=chips(5,14)) {
      const u=left-i*tilt+chips(-2,1),v=a+i
      const h=chips(3,8),r=chips(2,7)
      poly('#172030',u-1,v+2,u+r,v-1,u+r-1,v+h-2,u-h*tilt,v+h)
      poly(chips()?'#4c5967':'#343e53',u,v,u+r,v-1,u+1,v+h-3,u-2,v+h)
      line('#78848b',u,v,u+r-2,v-1,.5)
      for(let j=0;j<7;j++) rect(chips()?'#899199a1':'#0a1424ad',u+chips(0,5),v+chips(-3,6),chips(1,8)/4,.5)
    }
    for(let i=3;i<drop-2;i+=rand(4,10)) {
      const row=a+i,offset=left-i*tilt
      const u=offset+rand(0,Math.floor(w*.4))
      const reach=rand(3,Math.max(4,Math.floor(w*.65)))
      const h=Math.min(drop-i,rand(2,7))
      const cut=rand(1,3)
      poly(rand()?'#0c182b99':'#4557699c',u,row,u+reach,row-cut,u+reach-h*tilt-1,row+h-2,u-h*tilt,row+h)
      line('#101a2b',u,row,u+reach,row-cut,.5)
      line('#82909a99',u,row+.5,u+reach*.7,row+.5-cut*.7)
      for(let j=0;j<4;j++) {
        const xx=u+rand(0,reach),yy=row+rand(0,3)
        rect(j%2?'#9ca5a861':'#0a1424a1',xx,yy,rand(2,10)/4,rand(1,4)/4)
      }
    }
    if(p.season!=null) {
      // The coast, cape and far ridge share the same dip. Keep the
      // seams fixed when winter paint is removed or the wind turns.
      const depth=bottom-Math.max(a,b)-2
      strata(p,left+.5,a+1,x-1,b+1,-tilt*depth,depth,seed+left)
      // Narrow splinters on the sheltered side of each buttress.
      for(let j=7;j<depth-4;j+=9) {
        const u=x-j*tilt-1,v=b+j
        const span=w*(.24+.09*Math.sin(j+left)),h=4+2*Math.cos(j+seed)
        const k=u-span-h*tilt
        poly('#0c17278c',u-span,v,u,v-1.25,u-h*tilt,v+h,k,v+h+1)
        poly('#63758942',u-span,v,u,v-1.25,k+span*.45,v+h,k,v+h+1)
        line('#8297a667',u-span,v,u-.75,v-1.25,.25)
        line('#6c859c50',u-span,v,k,v+h,.25)
      }
      const grain=random(seed+left*73)
      for(let j=5;j<depth;j+=grain(6,12)) {
        const u=left+1-j*tilt,v=a+j,span=w*grain(2,7)/10
        line('#101c2db3',u,v,u+span,v-span*.25,.5)
        line('#9bb1b770',u+.5,v-.25,u+span*.65,v-span*.16-.25,.25)
        if(p.frost) p.frost.line('#bddce8ab',u,v-.25,u+span*.55,v-span*.14-.25,.25)
        if(span>5 && grain()) drift4(p.snow,u+1,v-.25,span*.7,.75,-.25)
      }
    }
    poly('#17232d',left-1,a-1,x+1,b-1,x-1,b+3,left+w*.36,a+4,left-2,a+6)
    poly('#6f7054',left-2,a,x,b,x-3,b+1,left,a+2)
    turf(p,left,a,w,(b-a)/w,rand)
    if(chips()) turf(p,left+1,a+2,Math.min(w,chips(3,8)),.15,chips)
    x=left
  }
  // Soften the submerged, undercut foot without tinting open water.
  p.ctx.save()
  p.ctx.globalCompositeOperation='source-atop'
  rect(p.gradient(bottom-13,bottom,[[0,'#07142600'],[1,'#08142287']]),start-12,bottom-13,end-start+12,13)
  p.ctx.restore()
}

function turf(p,x,y,width,slope,rand) {
  const {rect,line,poly}=p
  const tones=herbs[p.season]
  if(tones && width>=6 && Math.sin(x*31+y)>.67)
    shrub(p,x+3,y+slope*3,p.season)
  for(let i=0;i<width;i+=.75) {
    const u=x+i,v=y+i*slope
    const h=rand(3,13)/4
    rect('#1a2a27',u,v-1,1.5,rand(3,6))
    rect(rand()?'#425035':'#303e31',u,v-1,1.25,rand(1,3))
    poly(rand()?'#283c2d':'#3e5032',u-1,v-h,u+1,v+2,u+1.5,v-h*.7,u+.5,v+2.5)
    line(ochre[rand(0,3)],u,v+.25,u+rand(-5,5)/4,v-h,.5)
    if(rand()) rect(rand()?'#baa15b':'#849048',u,v-h,rand(2,5)/4,.5)
    if(tones) {
      const a=u+Math.sin(u*3)*1.5
      line(tones[0],u,v+.5,a,v-h,.5)
      line(tones[1],(a+u)/2,v-h*.5,a+.25,v-h-.5,.25)
    }
    if(!rand(0,10)) {
      const drop=rand(4,13)
      for(let j=1;j<drop;j+=.75) {
        const a=u-j*.24+rand(-3,3)/4
        rect('#152527',a-.5,v+j,2.25,1.5)
        rect(rand()?'#4c613b':'#2c402f',a,v+j,1.5,.75)
        if(rand()) rect('#899147',a,v+j,.75,.25)
        if(tones && j%1.5<.75) {
          const d=Math.sin(j*2.1)>0?1:-1
          leafBlade(p,a+.5,v+j,a+.5+d*2,v+j+1.25,.875,...tones)
        }
      }
    }
    if(p.frost) {
      p.frost.line('#a0bbcb',u,v,u+.5,v-h,.5)
      p.frost.rect('#e7fbff',u,v-h,.75,.5)
    }
  }
  drift4(p.snow,x,y,width,2.75,slope)
}

function retainingWall(p,x,y,length) {
  const rand=random(1228+x)
  for(let i=0;i<length;i+=8) {
    const u=x+i,v=y-(x>0?Math.round(i/4):0)
    for(let row=0;row<3;row++) {
      const a=u+4*(row%2),b=v+row*4
      p.rect(ink,a,b,8.5,4.5)
      p.rect(row?facets[rand(0,3)]:'#78756c',a+.25,b+.5,7.5,3.5)
      p.poly('#2028349c',a+.25,b+3.75,a+5,b+rand(2,3),a+7.75,b+1,a+7.75,b+4)
      p.rect(row?'#888884':'#dbc894',a+.25,b+.25,7.25,.75)
      p.rect('#bcada08f',a+.25,b+1,.5,2)
      for(let j=0;j<5;j++) {
        const u=a+rand(2,25)/4,v=b+rand(4,13)/4
        p.rect('#1b2331a1',u,v,rand(1,6)/4,.5)
        p.rect('#afb4a2a3',u,v+.5,.5)
      }
      if(!row) p.rect('#ffdf9a',a+1,b+.25,rand(1,5))
      flagstone(p,a+.25,b+.25,7.5,3.75,a*41+b)
    }
    drift4(p.snow,u,v,8)
    if(!rand(0,2)) turf(p,u,v,5,0,rand)
  }
}

// Walk the same switchbacks as the keeper. The handrail follows the
// outside stringer, leaving the full tread visible at every landing.
function flight(points,width) {
  const treads=[]
  for(let i=1;i<points.length;i++) {
    const [x,y]=points[i-1],[xx,yy]=points[i]
    const n=Math.round((yy-y)/3)
    const dx=(xx-x)/n,dy=(yy-y)/n
    for(let j=0;j<n;j++) {
      const a=x+j*dx-width/2,b=y+j*dy
      const left=Math.min(a,a+dx),right=Math.max(a,a+dx)+width
      treads.push({a,b,dx,dy,left,right,postX:j%3===0?a+width+1:null})
    }
  }
  return treads
}

export const lowerSteps=flight(stairway,24)
export const walls4=[[-98,43,94],[-67,65,68],[48,30,94]]

function pathMask(x,y,w,h,scale,winter) {
  function sheet() {
    const p=detailSurface(x,y,w,h,scale)
    p.ctx.translate(-p.x*scale,-p.y*scale)
    return scale===4?quarterGrid(p):p
  }
  const mask=sheet()
  if(winter) mask.snow=sheet()
  return mask
}

// Only the near flight crosses the walker. Keep its silhouette separate
// from the return flight on the slope behind his head.
export function railMask(terrain,posts,scale,paint,turn) {
  const near=posts.filter(([,y])=>y>=turn[1])
  const [right,top]=near[0], [left,bottom]=near.at(-1)
  // Leave room for the post caps, snow and the feet of the posts.
  const x=Math.floor(left)-1,y=Math.floor(top)-12
  const rail=pathMask(x,y,Math.ceil(right)+4-x,Math.ceil(bottom)+2-y,scale,!!terrain.snow)
  paint(rail,near)
  if(terrain.snow) {
    // The treads and frosted verge are behind the rail, including at the bend.
    clearBehind(terrain.snow,rail,scale)
    clearBehind(terrain.frost,rail,scale)
    terrain.snow.ctx.drawImage(rail.snow.canvas,x*scale,y*scale)
  }
  return rail
}

// The near edge runs continuously in front of the gear and the walkers.
export function mooringMask(layout,scale,winter,posts) {
  const mask=pathMask(layout.end-4,58,-layout.end-24,43,scale,winter)
  posts(mask,layout)
  mask.paint=(p,lantern)=>{
    const {ctx,snow}=p
    const x=mask.x*scale,y=mask.y*scale
    ctx.drawImage(mask.canvas,x,y)
    if(lantern) {
      // The end lamp and its post hide the same passing wings. Leave the
      // halo on the pier texture, outside the solid foreground silhouette.
      lantern(p,layout.end+3,68)
      lantern({...mask,glow:()=>{}},layout.end+3,68)
    }
    if(!snow) return
    // Snow along the back of the planks stops behind the traps and barrels.
    snow.ctx.clearRect(-94*scale,79*scale,59*scale,5*scale)
    clearBehind(snow,mask,scale)
    snow.ctx.drawImage(mask.snow.canvas,x,y)
  }
  return mask
}

// The lantern hides passing figures, but its halo only tints them.
function lampMask(scale,winter,paint) {
  const [x,y]=stairLamp
  const lamp=pathMask(x-24,y-47,48,48,scale,winter)
  lamp.light=pathMask(lamp.x,lamp.y,48,48,scale,false)
  paint({...lamp,glow:lamp.light.glow},x,y)
  return lamp
}

export function paintPathLamps(front,lights,paint) {
  paint(front,61,13,lightOn(lights,'path'))
  paint(front,...stairLamp,lightOn(lights,'stairs'))
  paint(front,...pierLamp,lightOn(lights,'foot'))
}

export function stairMasks(front,posts,scale,paintRail,paintLamp,lights) {
  const winter=!!front.snow
  const turn=stairway[2]
  front.rail=railMask(front,posts,scale,paintRail,turn)
  front.lamp=lampMask(scale,winter,(p,x,y)=>paintLamp(p,x,y,lightOn(lights,'stairs')))

  // Keep wall snow and frosted grass behind the lamps before adding their own caps.
  // Keep the halo transparent so it still lights the snow around the posts.
  const upper=posts.filter(([,y])=>y<=turn[1])
  const x=pierLamp[0]-7,y=upper[0][1]-13
  const mask=pathMask(x,y,Math.ceil(upper.at(-1)[0])+4-x,pierLamp[1]+1-y,scale,false)
  const unlit={...mask,glow:()=>{}}
  paintLamp(unlit,...stairLamp)
  paintLamp(unlit,...pierLamp)
  if(winter) {
    clearBehind(front.snow,mask,scale)
    clearBehind(front.frost,mask,scale)
  }

  // Both flights stand in front of the verge. Only the near rail hides walkers.
  paintRail(winter?{...mask,snow:mask}:mask,posts)
  front.stairs=mask
}

function steps(p,treads,width) {
  const {rect,line,poly}=p
  const rand=random(92)
  const rail=[]
  for(const {a,b,dx,dy,left,right,postX} of treads) {
    poly(ink,a-3,b,a+width+4,b,a+dx+width+4,b+dy+5,a+dx-4,b+dy+5)
    rect('#3f3940',left,b,right-left,dy+2)
    rect(rand()?'#8f7662':'#756461',left,b,right-left,dy+.5)
    rect(width===24?'#c9ab82':'#938679',left,b,right-left,1.5)
    rect('#514350',left,b+dy-.5,right-left,.5)
    rect(width===24?'#f8d59b':'#ccb594',left+.25,b+1,right-left-1)
    for(let k=0;k<6;k++) rect(k%2?'#51445295':'#fbe1b681',left+rand(1,width-3),b+rand(0,8)/4,rand(1,4),.5)
    const split=left+rand(5,width-3)
    line('#513d38',split,b,split+Math.sign(dx),b+1.25,.5)
    rect('#594539',split+Math.sign(dx),b+1.5,.5,1.5)
    const join=split+Math.sign(dx)
    flagstone(p,left,b,split-left,dy,13*left+b)
    flagstone(p,split,b,right-split,dy,17*right+b)
    line('#f6d29ca8',split+.5,b,join+.5,b+1.25,.25)
    line('#42323b96',left,b+dy-.25,right-.25,b+dy-.25,.25)
    for(const d of [-1,1]) {
      const a=d<0?left:right-3
      grit(p,a+.25,b+1,.75,'#edd19f','#46343e','#957566')
      grit(p,a+1.5,b+.5,.5,'#c7af87','#46343e','#715f55')
      if(p.frost) p.frost.line('#d1e8f5b0',a,b,a+2.5,b,.25)
    }
    for(const end of [left-3,right]) {
      rect('#303040',end,b,3,dy+3)
      rect('#716965',end,b,2.75,dy+1)
      rect('#c2a983',end,b,2.75,1)
      flagstone(p,end,b,2.75,dy+1,end*31+b)
    }
    drift4(p.snow,left-3,b,3,1)
    if(postX!==null) rail.push([postX,b])
  }
  handrail(p,rail)
  return rail
}

function handrail(p,rail) {
  const {rect,line}=p
  for(const [i,[x,y]] of rail.entries()) {
    if(i) {
      const [a,b]=rail[i-1]
      for(const h of [3.5,8]) {
        line(ink,a,b-h,x,y-h,2)
        line('#845635',a,b-h,x,y-h,1.25)
        line('#e1ac6d',a,b-h,x,y-h,.5)
        if(p.snow && h===8) {
          line('#96aec3',a,b-h-1,x,y-h-1,1.25)
          line('#edfaff',a,b-h-1,x,y-h-1,.75)
        }
      }
    }
    rect(ink,x-.75,y-10,3.25,12)
    rect('#72422d',x-.25,y-9.5,2.25,10.75)
    rect('#c28145',x-.25,y-9.5,.75,10.5)
    rect('#ffcf89',x-.5,y-10,2.5,.75)
    rect('#423039',x-.5,y-8,2.75,1)
    rect('#ffc778',x+.5,y-8,.5,.5)
    drift4(p.snow,x-1,y-10,4)
  }
}

function woodlot(p,{x,y}) {
  const {rect,line,oval}=p
  const rand=random(203)
  oval('#372e30',x+2,y,17,2)
  oval('#866848',x+3,y,15,1)
  const chips=random(257)
  for(let i=0;i<42;i++) {
    const a=x+chips(-60,57)/4,b=y+chips(-3,6)/4
    grit(p,a,b,chips(1,6)/4,i%3?'#d29c5c':'#f4cb82','#342730','#9c6236')
  }
  for(const [u,v] of [[-13,-2],[-7,-2],[-10,-6]]) {
    const a=x+u,b=y+v
    rect(ink,a-2,b-2.75,11,5)
    rect('#7c472c',a,b-2,8,3.5)
    rect('#d59954',a,b-2,8,.75)
    line('#421f20',a,b,a+7,b-1)
    oval(ink,a,b,2.75)
    oval('#e3a65c',a,b,2)
    oval('#925137',a,b,1.25)
    oval('#eec07c',a,b,.75)
    drift4(p.snow,a,b-2.75,8,1)
  }
  // The moving axe strikes at x + 14, five units above the clearing.
  const a=x+14
  oval('#111324aa',a,y+.5,7.5,1.75)
  p.poly(ink,a-6.75,y+.75,a-5.75,y-2,a-5.5,y-5,a+5.5,y-5,a+6,y-1,a+7,y+.75,a+.75,y+1.5)
  for(let i=-5;i<=5;i++) {
    const h=y+rand(-2,3)*.25,u=a+i
    const toe=u+i*.25
    const bark=['#673227','#874128','#9e572a','#ab6934','#633022','#552a24']
    line(bark[Math.floor((i+5)/2)],u-.5,y-5,u-.5,h,1)
    line('#301c25',u-.5,y-4,u-.25,h-1,.25)
    line(i<2?'#e79c50':'#a86031',u,y-3.5,u-.25,h-1.25,.25)
    line('#623123',u-.5,h-2,toe-.5,h,.75)
    line('#ad6b33',u,h-2,toe,h,.25)
  }
  oval(ink,a,y-5,6,2.5)
  oval('#693423',a,y-5,5.5,2.25)
  oval('#ffc672',a,y-5,5,1.75)
  for(const [r,colour] of [[4.25,'#b36432'],[3.75,'#efa651'],[3,'#b66234'],[2.5,'#ffca73'],[1.5,'#cc7536'],[1,'#ffdf95']]) {
    oval(colour,a-.25,y-5,r,r*.35)
  }
  for(const [dx,dy] of [[-4.5,-.75],[3.75,1.25],[4,-1]]) {
    line('#683222',a+dx,y-5+dy,a+dx*.44,y-5+dy*.5,.5)
  }
  line('#ffe59a',a-2.5,y-5.5,a+.5,y-4.75,.5)
  line('#5c3025',a-2,y-5.75,a+.75,y-5,.5)
  for(let i=0;i<16;i++) {
    const u=a+rand(-8,7),v=y+rand(0,8)/4
    line('#6c3726',u,v,u+1,v+.5,.5)
    line(i%2?'#ffc766':'#e49942',u,v-.25,u+rand(2,5)*.25,v,.5)
  }
}

export function pine(height,seed,distant,winter,season) {
  const rand=random(seed)
  const w=distant?48:92
  const p=quarterGrid(surface(w*4,(height+10)*4))
  const snow=winter?quarterGrid(surface(p.canvas.width,p.canvas.height)):null
  const {rect,poly,line}=p
  const lean=rand(-7,10)
  const bend=rand(-3,3)
  const trunk=t=>w/2+lean*(1-t)+bend*Math.sin(5*t)*(1-t)
  const shades=distant?['#172938','#203545','#304958','#45606b']:['#0b1923','#142c2d','#274034','#47583d']
  for(let y=0;y<height;y+=.25) {
    const t=y/height,x=trunk(t),r=.3+t*(distant?1.25:2.5)
    rect(ink,x-r,y+4,2*r+.5)
    rect(distant?'#24303b':'#533a32',x-r+.5,y+4,r)
    if(!distant && y>14) rect(rand(0,5)?'#936245':'#342733',x-r+.5,y+4,.5)
  }
  const tipColour=distant?'#506b73':['#94ad58','#718749','#b78e48','#78999e'][season]
  if(!distant && season!=null) {
    for(let i=12;i<height;i+=3) {
      const x=trunk(i/height)+Math.sin(i)*i/height
      line('#362732',x,i,x+.5,i+4,.5)
      line('#af7751',x-.5,i,x-.25,i+1.5,.25)
    }
  }
  for(let row=0;row<height*.78;row+=rand(4,8)) {
    const t=row/height
    for(const s of [-1,1]) {
      if(row>13 && !rand(0,6)) continue
      const x=trunk(t),y=row+4+rand(0,2)
      const reach=Math.min(w*.4,2+row*rand(22,51)/100)
      const sag=rand(2,5)+reach*.34
      const tip=y+sag-rand(0,2)
      line(ink,x,y+1,x+s*reach,tip,distant?.5:1.25)
      if(!distant) line('#623e32',x,y+1,x+s*reach*.73,y+sag*.65,.5)
      const start=row>17?rand(0,Math.floor(reach*.27)):0
      for(let j=start;j<reach;j+=rand(6,14)/4) {
        const f=j/reach,u=x+s*j,v=y+(tip-y)*f+rand(-5,5)/4
        const a=u+s*rand(-2,4)/4,b=v-rand(2,11)/4
        const tail=rand(2,6)
        poly(shades[0],a-2,b+1,a,b,a+s*3,b+1.5,u+s*4,v+tail,u,v+2,u-s*2,v+3)
        poly(shades[1],a-s*2,b+2,a,b-.5,a+s*5,b+3,u+s*2,v+3)
        for(let i=0;i<8;i++) {
          const left=a+rand(-9,9)/4,top=b+rand(-4,8)/4
          const n=rand(3,12)/4
          const face=shades[rand(1,3)],length=rand(2,9)/4,back=shades[rand(0,2)]
          if(season==null) {
            rect(face,left,top,length,.75)
            rect(back,left+s*n*.4,top+.75,.75,n)
          } else {
            line(back,left,top,left+s*length,top+n,.5)
            line(face,left,top,left+s*length,top+n*.4,.5)
          }
          if(!distant && s<0 && !rand(0,7)) rect('#7a7845',left,top,1,.5)
        }
        if(season!=null) {
          needles(p,a,b,s,tail*.44,shades[1],shades[2],f>.6?tipColour:shades[3])
          if(!distant) {
            needles(p,u+s,v+1,s,tail*.76,shades[0],shades[1],shades[2])
            if(f>.66 && Math.sin(j*7+row)>.96) {
              p.oval('#412a29',u,v+3,.75,1.5)
              for(let k=0;k<4;k++) rect('#bc8151',u-.5+k%2*.5,v+2+k*.5,.5,.25)
            }
          }
        }
        if(!rand(0,3) || !snow) continue
        if(season!=null) {
          snowCap(snow,a,b-.75-tail*.15,s,distant?'#46617a':'#7893b1',
            distant?'#7498af':'#c3d9e7',distant?'#96b4c6':'#f3faff')
        } else {
          snow.rect(distant?'#46617a':'#7893b1',a-1.25,b-.5,3.5,2)
          snow.rect(distant?'#8aabc2':'#c3d9e7',a-1.5,b-.75,3,1.25)
          if(!distant) snow.rect('#f3faff',a-1,b-1,2,.75)
        }
      }
    }
  }
  return {p,snow,w}
}

function woodland(layout,pines,season) {
  const right=layout.width-layout.originX
  const trees=[]
  const pixels=surface((right+48)*4,(layout.originY+20)*4)
  const rand=random(759)
  function plant(x,y,h,distant) {
    const {p,snow,w}=pine(h,381+x*71,distant,season===3,season)
    trees.push({x:x+48-w/2,y:layout.originY+y-h-4,h,p,snow})
  }
  for(let x=45;x<right+20;x+=10) plant(x,-8,rand(28,66),true)
  for(const [x,y,h] of pines) plant(x,y,h,false)
  let lastBend,lastCover
  function sway(wind,cover) {
    const bend=Math.round(32*wind)/4
    if(bend===lastBend && cover===lastCover) return false
    lastBend=bend
    lastCover=cover
    const {ctx,canvas}=pixels
    ctx.clearRect(0,0,canvas.width,canvas.height)
    for(const {x,y,h,p,snow} of trees) {
      // Draw adjacent scanlines with the same displacement in one pass.
      const offset=row=>Math.round(4*bend*(h/110)*Math.max(0,1-row/(h*3.2))**2)
      const width=p.canvas.width,height=p.canvas.height
      for(let row=0;row<height;) {
        const shift=offset(row)
        let end=row+1
        while(end<height && offset(end)===shift) end++
        const dx=x*4+shift,dy=y*4+row
        ctx.drawImage(p.canvas,0,row,width,end-row,dx,dy,width,end-row)
        if(cover) {
          ctx.globalAlpha=cover
          ctx.drawImage(snow.canvas,0,row,width,end-row,dx,dy,width,end-row)
          ctx.globalAlpha=1
        }
        row=end
      }
    }
    return true
  }
  return {pixels,sway}
}

// The inlet itself is opaque blue. Keep just the nearer bank as a cutout
// for the breakers, including the turf and the overhanging winter cap.
export function inletBank(front,inlet,right,bottom,scale,paint) {
  const x=inlet-56,y=40
  const bank=detailSurface(x,y,right-x,bottom-y,scale)
  bank.ctx.translate(-x*scale,-y*scale)
  const {width,height}=bank.canvas
  const settle=front.snow && winterPlane(bank,{width,height,originX:-x*scale,originY:-y*scale},true)
  const grid=p=>scale===4 && p?quarterGrid(p):p
  paint({...grid(bank),season:front.season,snow:grid(bank.snow),frost:grid(bank.frost)},inlet+15,right,
    u=>Math.max(60,102-(u-inlet)*.55),bottom)
  for(const key of ['snow','frost']) {
    if(settle) front[key].ctx.drawImage(bank[key].canvas,x*scale,y*scale)
  }
  front.ctx.drawImage(bank.canvas,x*scale,y*scale)
  front.bank=bank
  return settle
}

function foreground(p,layout,right,bottom,coats) {
  const {inlet}=layout
  const rand=random(7723)
  bluff(p,-109,right,pierLedge,bottom,965)
  if(inlet!==null) {
    p.poly('#142739',inlet-58,132,inlet+13,81,inlet+22,108,inlet+19,135)
    strata(p,inlet-4,96,inlet+12,84,-10,32,813,true)
    for(let i=0;i<68;i++) {
      const x=inlet+rand(-43,14),y=rand(93,131)
      if((135-y)*1.3>61+x-inlet) continue
      p.rect('#385267',x,y,rand(2,11),.5)
    }
    const settle=inletBank(p,inlet,right,bottom,4,(...args)=>bluff(...args,755))
    if(settle) coats.push(settle)
  }
  for(let y=149;y<bottom;y+=rand(29,48)) {
    const start=-100+Math.floor((y-128)*.58)
    bluff(p,start,right,x=>y-Math.floor((x-start)*.23+10*Math.sin(x/17+y)),bottom,743+y)
  }
  for(let y=121;y<bottom;y++) {
    const left=-128+Math.floor((y-121)*.58+6*Math.cos(y/8))
    for(const plane of [p,p.snow,p.frost]) plane?.ctx.clearRect(p.x*4,y*4,(left-p.x)*4,4)
  }
  for(let y=128;y<bottom+14;y+=rand(6,13)) {
    const x=-126+Math.floor((y-128)*.58)+rand(-15,8)
    const r=rand(7,19)
    const a=x-r,b=y-r*rand(4,9)/10,peak=x-r*.25
    p.poly(ink,a,y,a+2,b+3,peak,b,x+r*.6,b+1,x+r,y-3,x+r+3,y)
    p.poly('#29394b',a,y,a+2,b+3,peak,b,x+r*.55,b+1,x+1,y-2)
    p.poly('#495665',a,y-1,a+2,b+3,peak,b,peak-3,b+5,a+3,y-1)
    p.line('#84909b',a+2,b+3,peak,b,.5)
    p.line('#78888e',peak,b,x+2,b+1,.5)
    strata(p,a+2,b+3,x+r*.55,b+2,-1,y-b-3,171+y,true)
    chip(p,x+r*.45,y-1,r*.28,1.25,'#435365','#829199','#172636')
    drift4(p.snow,peak,b,r*.7,1,.05)
    for(let i=0;i<r;i++) {
      const u=a+rand(2,r),v=b+rand(2,Math.max(3,Math.floor(y-b)))
      p.line(i%3?'#131d2b':'#71808c',u,v,u+rand(1,4),v-1,.5)
    }
    for(let j=0;j<14;j++) p.rect('#95b8cca3',x-r+rand(-4,r),y+rand(-9,8)/4,rand(1,4),.5)
  }
}

// A cache entry contains only the terrain for one layout and season.
// Snow and the seasonal verge can change independently of the masonry.
export function terrain4(layout,pier,season,pines) {
  const right=layout.width-layout.originX,bottom=layout.height-layout.originY
  const winter=season===3
  const coats=[]
  function crop(x,y,endY) {
    const p=detailSurface(x,y,right-x,endY-y,4)
    p.season=season
    p.ctx.translate(-4*x,-4*y)
    if(winter) {
      coats.push(winterPlane(p,{width:p.canvas.width,height:p.canvas.height,originX:-4*x,originY:-4*y},true))
      p.snow=quarterGrid(p.snow)
      p.frost=quarterGrid(p.frost)
    }
    return quarterGrid(p)
  }
  const land=crop(-190,-72,104)
  const front=crop(Math.min(-174,layout.end-24),-37,bottom)
  const forest=woodland(layout,pines,season)
  const {x:cut,y:level}=layout.clearing
  const ridge=x=>Math.min(10-Math.min(60,x*.34),level+Math.max(0,Math.abs(x-cut)-21)*.8)
  bluff(land,28,right,ridge,104,337)
  const bend=[138,-6]
  const uphill=flight([[right+12,-39],[cut+22,level],bend],13)
  const downhill=flight([bend,[28,22]],13)
  paintOverSnow(land,4,cut,-52,right-cut,53,p=>steps(p,uphill,13))
  paintOverSnow(land,4,cut-17,level-10,40,14,p=>woodlot(p,layout.clearing))
  const posts=paintOverSnow(land,4,16,-19,135,48,p=>steps(p,downhill,13))
  bluff(land,layout.compact?-114:-164,right,x=>21+Math.max(0,(-x-148)*.1),95,551)
  if(layout.compact) {
    for(let y=11;y<103;y++) {
      const left=-123-Math.max(0,Math.round((y-21)*.25))
      for(const p of [land,land.snow,land.frost]) p?.ctx.clearRect(land.x*4,y*4,(left-land.x)*4,4)
    }
  }
  bluff(land,-92,right,x=>43-.09*x,98,773)
  bluff(land,-62,right,x=>64-.17*x,102,113)
  land.rail=railMask(land,posts,4,handrail,bend)
  for(const wall of walls4) retainingWall(front,...wall)
  const stairPosts=steps(front,lowerSteps,24)
  stairMasks(front,stairPosts,4,handrail,pathLamp4,layout.fixtureLights)
  front.moorings=mooringMask(layout,4,winter,moorings4)
  paintPathLamps(front,layout.fixtureLights,pathLamp4)
  jetty4(front,layout,pier)
  foreground(front,layout,right,bottom,coats)
  const flowers=seasonalVerge(front,season,4,layout)
  let cover=0,rime=0
  function settle(frame) {
    if(!winter) return flowers?.(frame)??false
    const depth=winterDepth(frame)
    if(depth.cover===cover && depth.rime===rime) return false
    cover=depth.cover
    rime=depth.rime
    for(const paint of coats) paint(cover,rime)
    return true
  }
  const bounds={originX:-land.x,originY:-land.y,cropLeft:layout.originX+land.x,compact:layout.compact,
    width:land.canvas.width/4,height:land.canvas.height/4}
  return {land,front,bounds,settle,trees:{pixels:forest.pixels,sway:wind=>forest.sway(wind,cover)}}
}

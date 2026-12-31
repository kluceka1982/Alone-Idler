import { lightOn, towerKeys, lightPattern } from '../game/lights.js'
import { garden, garden4 } from './garden.js'
import { seasonalVerge } from './seasons.js'
import { detailSurface, quarterGrid, random, surface, weatherGrid } from './pixels.js'
import { paintPierGear, winch4 } from './jetty4.js'
import { tower, gallery, galleryRail, cottage, lantern, houseShade } from './buildings.js'
import { tower4, gallery4, galleryRail4, cottage4 } from './buildings4.js'
import { hasPierRope, LAMP_Y, pierLedge, stairway } from './anchors.js'
import { wrap } from './wind.js'
import { shadowAt } from './lighting.js'
import { paintOverSnow, winterDepth, winterPlane, snowCap, snowyRoof, snowyGallery, snowyJetty } from './winter.js'
import { inletBank, mooringMask, paintPathLamps, railMask, stairMasks, terrain4 } from './terrain4.js'

const ink = '#0c1624'
const pines = [[41,9,64],[68,-4,108],[91,-9,82],[115,-22,106],[149,-33,94],[166,-35,105]]

function pine(p,x,y,h,rand,distant) {
  const {rect,poly,line}=p
  const bark=distant?'#162535':'#4a3733'
  const needles=distant?['#172733','#1f333c','#2b4046']:['#0b1922','#1b3030','#39493b']
  const lean=rand(-6,9)
  const trunk=i=>x+Math.round(lean*(1-i/h)+2*Math.sin(i/15))
  for(let i=0;i<=h;i++) {
    const w=1+Math.floor(i/26)
    const left=trunk(i)-Math.floor(w/2)
    rect(ink,left,y-h+i,w+1)
    if(i>22) rect(bark,left,y-h+i,w-1)
    if(!distant && i>30 && rand(0,4)) rect(rand()?'#9b6946':'#73503a',left,y-h+i)
  }
  // Old shore pines carry most of their foliage on wind-swept lateral limbs.
  for(let i=0;i<h*0.68;i+=rand(5,10)) {
    for(const sign of [-1,1]) {
      if(i>10 && !rand(0,4)) continue
      const root=trunk(i), top=y-h+i+rand(0,4)
      const reach=rand(5,9)+Math.round(i*rand(14,32)/100)
      const end=root+sign*reach
      const drop=rand(2,7)+Math.floor(i/9)
      line(ink,root,top+3,end,top+drop,2)
      if(!distant && i>30) line(bark,root,top+4,end-sign*4,top+drop)
      poly(needles[0],root,top+1,end,top+drop-2,end-sign*4,top+drop+2,root,top+4)
      for(let j=rand(0,Math.floor(i/6));j<reach;j+=2) {
        const a=root+sign*j, b=top+Math.round(drop*j/reach)+rand(-3,1)
        rect(needles[0],a-2,b,5,rand(3,6))
        rect(needles[1],a-2,b,4,rand(1,3))
        if(rand()) rect(needles[2],a-2,b,rand(1,3))
        if(!distant && sign<0 && !rand(0,6)) rect('#778353',a-2,b-1,2)
        if(p.snow && (j+top)%5) {
          p.snow.rect(distant?'#50677e':'#7994b0',a-2,b,4,2)
          p.snow.rect(distant?'#849fb8':'#c7dfed',a-2,b-1,4,2)
          if(!distant && j%3) p.snow.rect('#edf8fc',a-2,b-1,3)
        }
      }
    }
  }
}

// Paint each tree once. The trunk stays rooted while the upper boughs bend.
function forest(layout,rand,winter) {
  const trees=[]
  const right=layout.width-layout.originX
  function plant(x,y,h,distant=false) {
    const tree=surface(96,h+12)
    if(winter) tree.snow=surface(96,h+12)
    pine(tree,48,h+5,h,rand,distant)
    trees.push({x,y,h,tree})
  }
  for(let x=45;x<right+20;x+=10) plant(x,-8,rand(28,66),true)
  for(const [x,y,h] of pines) plant(x,y,h)
  const pixels=surface(right+48,layout.originY+20)
  let last,lastCover
  function sway(wind,cover=0) {
    const bend=Math.round(8*wind)
    if(last===bend && lastCover===cover) return false
    last=bend
    lastCover=cover
    const ctx=pixels.ctx
    ctx.clearRect(0,0,pixels.canvas.width,pixels.canvas.height)
    for(const {tree,x,y,h} of trees) {
      const top=layout.originY+y-h-5
      for(let row=0;row<h+12;row+=4) {
        const shift=Math.round(bend*(h/110)*Math.max(0,1-row/(h*0.8))**2)
        ctx.drawImage(tree.canvas,0,row,96,4,x+shift,top+row,96,4)
        if(cover) {
          ctx.globalAlpha=cover
          ctx.drawImage(tree.snow.canvas,0,row,96,4,x+shift,top+row,96,4)
          ctx.globalAlpha=1
        }
      }
    }
    return true
  }
  return {pixels,sway}
}

function grass(p,x,y,w,rand) {
  for(let i=0;i<w;i++) {
    const tuft=Math.round(1.6*Math.sin((x+i)*0.46)+Math.sin(i))
    const top=y+rand(-2,1)+tuft
    if(p.frost) {
      p.frost.rect('#94b3c9',x+i,top-1,1,3)
      p.frost.rect('#def4fa',x+i,top-2,2)
      p.snow.rect('#88a4c1',x+i,top-2,1,6)
      p.snow.rect('#cfdfeb',x+i,top-3,1,5)
      p.snow.rect('#f3faff',x+i,top-3,2)
    }
    p.rect('#162629',x+i,top,1,rand(3,8))
    p.rect(rand()?'#434b30':'#333f32',x+i,top,1,rand(2,5))
    if(rand(0,3)) p.rect(rand()?'#727747':'#576037',x+i,top-1,2,rand(1,2))
    if(!rand(0,5)) p.rect('#c1a961',x+i,top-2,rand(1,2))
    if(!rand(0,8)) {
      for(let j=2;j<rand(6,14);j+=2) {
        p.rect('#283730',x+i-j/4,top+j,3,3)
        p.rect('#687042',x+i-j/4,top+j,2)
      }
    }
  }
}

function cliff(p,start,end,edge,bottom,rand) {
  const {rect,poly,line}=p
  for(let x=start;x<end;x++) {
    const y=Math.round(edge(x))+2
    rect('#0c1724',x,y,1,bottom-y)
  }
  for(let x=end;x>start;) {
    const w=rand(9,21), y=Math.round(edge(x))+rand(-2,2)
    const lean=rand(7,18), knee=Math.min(bottom,y+rand(12,30))
    const left=x-w, foot=left-lean
    const light=rand()?'#465264':'#394656'
    const facet=rand()?'#263444':'#202c3b'
    const toe=foot-Math.round((bottom-knee)*0.32)
    poly('#08121e',left,y,x+3,y,toe+w+4,bottom,toe-6,bottom,foot,knee)
    poly(facet,left,y,x-1,y,x-5,knee,toe+w,bottom,toe,bottom,foot,knee)
    poly(light,left,y,x-4,y,left-2,y+9,foot+5,knee,foot,knee)
    poly('#101c29',x-3,y+3,x,y,toe+w+3,bottom,toe+4,bottom,x-9,knee)
    line('#78808a',left,y+1,left-4,y+7)
    line('#535f69',left-4,y+7,foot,knee)
    // Broken seams, pale chips on the exposed facet and a cool undercut.
    for(let i=0;i<w*2;i++) {
      const row=rand(y+3,bottom)
      const dx=Math.round(lean*Math.min(1,(row-y)/(knee-y))+Math.max(0,row-knee)*0.32)
      const u=rand(0,w-2)
      const a=left+u-dx
      rect(u<5?'#b9c9cd60':'#08121c80',a,row,rand(1,3),rand(1,5))
      if(i%11===0) {
        line('#0a1525a8',a-2,row,a+5,row-2)
        rect('#83898877',a+1,row-2,3)
      }
    }
    line('#667386',left+2,y+2,foot+3,knee)
    if(knee+10<bottom) {
      poly('#364459',foot,knee,foot+7,knee-3,toe+3,bottom,toe,bottom)
      line('#202d3f',foot,knee,toe,bottom,2)
    }
    grass(p,left,y,w+1,rand)
    x-=w-2
  }
}

function path(p,points,width) {
  const rand=random(92)
  const rail=[]
  for(let i=1;i<points.length;i++) {
    const [x,y]=points[i-1], [xx,yy]=points[i]
    for(let j=0;j<=yy-y;j++) {
      const left=Math.round(x+(xx-x)*j/(yy-y)-width/2)
      const row=y+j
      p.rect('#171e29',left-4,row,width+7,5)
      p.rect(j%3===0?'#d1b18b':j%3===1?'#8f7868':'#514950',left,row,width,2)
      p.rect('#463f42',left+rand(1,width-4),row,rand(1,4))
      p.rect('#424455',left-4,row,4,3)
      p.rect('#948579',left-4,row,4)
      if(j%3===0) p.rect('#f7d8a1',left+rand(0,5),row,rand(4,8))
      if(j%8===0) rail.push([left+width,row])
    }
  }
  handrail(p,rail)
  return rail
}

function handrail(p,rail) {
  for(const [i,[x,y]] of rail.entries()) {
    if(i>0) for(const dy of [-7,-3]) {
      const [a,b]=rail[i-1]
      p.line(ink,a,b+dy,x,y+dy,2)
      p.line('#ae8052',a,b+dy,x,y+dy)
      if(p.snow && dy===-7) p.snow.line('#e6f4fb',a,b+dy-1,x,y+dy-1)
    }
    p.rect(ink,x,y-9,3,11)
    p.rect('#926843',x,y-8,1,9)
    p.rect('#e7c28c',x,y-9,2)
    if(p.snow) snowCap(p.snow,x-1,y-9,5)
  }
}

function pathLamp(p,x,y,lit) {
  p.rect(ink,x-1,y-22,3,23)
  p.rect('#a17043',x,y-22,1,20)
  for(const h of [-14,-5,-2]) {
    p.rect(ink,x-2,y+h,5,2)
    p.rect('#9ab0a0',x-1,y+h,3)
    p.rect('#fac670',x,y+h+1)
  }
  lantern(p,x,y-23,false,lit)
}

function barrel(p,x,y) {
  p.rect(ink,x-6,y-14,13,15)
  for(let i=-5;i<6;i+=2) p.rect(i<0?'#97603c':'#613f31',x+i,y-13,2,13)
  for(let i=-5;i<5;i+=3) p.rect('#352932',x+i,y-12,1,13)
  for(const i of [-11,-4]) {
    p.rect('#1b1b25',x-6,y+i,13,2)
    p.rect('#ad9581',x-5,y+i,5)
  }
  p.oval('#38292a',x,y-14,6,2)
  p.rect('#d19559',x-5,y-15,9)
}

function winch(p) {
  const {rect,line,oval}=p
  for(const x of [-161,-147]) {
    rect(ink,x,0,4,22)
    rect('#744733',x+1,1,2,20)
    rect('#dc8847',x+1,3,1,15)
    for(const y of [1,18,20]) {
      rect(ink,x-1,y,6,2)
      rect('#537e73',x,y,4)
      rect('#ffc675',x+1,y)
    }
  }
  for(const [x,y] of [[-145,4],[-159,12]]) {
    line(ink,-174,-3,x-1,y-1,4)
    line('#974b2b',-173,-2,x,y,2)
    line('#ed9e52',-173,-2,x,y)
  }
  line(ink,-173,-5,-159,-3,2)
  line('#ffe19b',-173,-5,-159,-3)
  line(ink,-159,-3,-155,7,2)
  line('#d68849',-159,-3,-155,7)
  line(ink,-177,-2,-177,17,2)
  line('#eda452',-176,-1,-176,14)
  oval(ink,-176,14,2)
  rect('#ffe5a7',-177,13,2)
  line(ink,-177,17,-175,19,2)
  line(ink,-174,19,-172,17,2)
  rect('#9daca0',-175,19,3)
  rect('#9daca0',-171,16,1,2)
  for(const [x,y,r] of [[-173,-2,4],[-159,-2,2]]) {
    oval(ink,x,y,r)
    oval('#dc8a40',x,y,r-1)
    if(r>2) oval('#284847',x,y,2)
    rect('#ffe5a7',x,y)
  }
  for(let x=-147;x>=-157;x-=2) {
    oval(ink,x,11,3,6)
    oval('#b97441',x,11,2,5)
    rect('#ffc074',x,7,2,2)
  }
  oval(ink,-158,11,4,6)
  oval('#42716b',-158,11,3,5)
  line(ink,-159,11,-163,14,2)
  rect('#ffe195',-159,10,2,2)
  rect('#eeaa59',-164,14,3)
  p.snow?.line('#dcebf6',-172,-6,-160,-4)
}

function jetty(p,layout,pier) {
  const {rect,line,poly}=p
  const {end,waterline}=layout
  const rand=random(176)
  for(let x=end;x<-18;x+=18) {
    rect(ink,x,86,6,waterline-85)
    rect('#774c39',x+1,88,2,11)
    line(ink,x,99,x+12,88,2)
  }
  rect(ink,end,86,-end-14,7)
  rect('#714638',end,88,-end-15,2)
  for(let x=end;x<-17;x+=5) {
    poly(rand()?'#b27950':'#986247',x,88,x+4,81,x+9,81,x+5,88)
    rect('#e7ad6f',x,87,4)
    rect('#673e32',x+2,rand(82,86),3)
    p.frost?.line('#acd7e2',x+2,86,x+5,82)
  }
  if(p.snow) snowyJetty(p.snow,layout,p.moorings.snow)
  paintPierGear(p,layout,1,pierGear)
  p.moorings.paint(p,pier && ((q,x,y)=>lantern(q,x,y,false,lightOn(layout.fixtureLights,'end'))))
}

function moorings({rect},layout) {
  for(let x=layout.end;x<-34;x+=28) {
    rect(ink,x,73,5,28)
    rect('#865138',x+1,74,2,22)
    rect('#dea465',x,73,5,2)
    for(const y of [76,78]) rect('#302430',x,y,5)
    if(hasPierRope(layout,x)) for(let j=0;j<28;j++) {
      const top=77+Math.round(4*Math.sin(j*Math.PI/28))
      rect('#352a29',x+j,top,1,2)
      rect('#d19455',x+j,top)
    }
  }
}

function pierGear(p,{lampPost:lamp,coilX,fixtureLights}) {
  const {rect,line,poly,oval}=p
  rect(ink,lamp,40,4,45)
  rect('#9c683f',lamp+1,40,1,43)
  line('#734832',lamp-10,41,lamp,51,2)
  rect(ink,lamp-15,39,20,4)
  rect('#aa6137',lamp-14,40,18,2)
  rect('#e8ac63',lamp-14,40,18)
  rect(ink,lamp-14,39,3,4)
  rect('#efb85c',lamp-13,40)
  lantern(p,lamp-13,54,true,lightOn(fixtureLights,'dock'))
  for(const x of [-55,-42]) barrel(p,x,82)
  for(const [x,y] of [[-86,78],[-93,83],[-80,84]]) {
    poly(ink,x-1,y,x-1,y-6,x+2,y-11,x+12,y-11,x+16,y-6,x+16,y)
    for(let j=0;j<15;j+=3) {
      line('#c08754',x+j,y-1,x+j,y-6)
      line('#e1ad72',x+j,y-6,x+2+j*0.72,y-10)
    }
    for(const dy of [-1,-4,-7,-10]) rect('#97623c',x+1,y+dy,13)
  }
  for(const y of [84,82]) {
    oval(ink,coilX,y,6,1)
    rect('#d19455',coilX-5,y,11)
  }
  if(p.snow) {
    snowCap(p.snow,lamp-15,39,20)
    for(const x of [-55,-42]) snowCap(p.snow,x-5,67,11)
    snowCap(p.snow,-84,67,11)
  }
}

function woodlot(p,{x,y}) {
  const {rect,poly,oval}=p
  const rand=random(1898)
  p.ctx.save()
  p.ctx.translate(x,y)
  // Extend the natural slope above the switchback, clear of the lantern.
  const drop=Math.max(12,13-Math.round(x*0.34)-y)
  poly('#172233',-14,0,23,0,23,drop-3,-14,drop+7,-21,drop+6)
  for(let i=-13;i<22;i+=4) {
    const h=drop-Math.round(i*0.31)
    poly('#344052',i,0,i+4,0,i+1,h,i-5,h)
    p.line('#525361',i,2,i-4,h-1)
  }
  // The clearing uses local coordinates. Only the surrounding slope frosts over.
  grass({...p,frost:null},-14,0,38,rand)
  oval('#544537',4,0,17,2)
  for(const [a,b] of [[-11,-2],[-6,-2],[-9,-6]]) {
    rect(ink,a-3,b-3,10,6)
    rect('#764631',a,b-2,6,4)
    rect('#ad7240',a,b-2,6)
    oval('#c88a50',a,b,2)
    rect('#6b402c',a,b)
  }
  // Stump with a cut face and a dark bark edge.
  rect(ink,9,-5,11,7)
  for(const a of [10,13,16]) rect('#804529',a,-4,2,5)
  oval(ink,14,-5,6,2)
  oval('#cc8847',14,-5,5,1)
  rect('#ffe1a0',10,-6,7)
  p.ctx.restore()
}

// Reuse the garden's silhouette for the window lights. During construction
// the open spaces between the ribs still let the bedroom light through.
function plantGarden(house,{compact,fixtureLights},plot,building,scale) {
  const lit=lightOn(fixtureLights,'greenhouse')
  if(!plot && !building) return
  const width=compact?.78:1
  const left=-154*width
  const bed=detailSurface(Math.floor(left),-19,54,46,scale)
  bed.ctx.translate((left-bed.x)*scale,(-16-bed.y)*scale)
  bed.ctx.scale(width,1)
  if(scale===4) garden4(bed,plot,building,lit)
  else garden(bed,plot,building,null,lit)
  house.ctx.drawImage(bed.canvas,bed.x*scale,bed.y*scale)
  house.garden=bed
}

// Each cached plane shares the same local origin, including the reflection source.
export function island(layout,lit,pier,plot,building,season,roomLights) {
  const {width,height,originX,originY,waterline}=layout
  const right=width-originX, bottom=height-originY
  const rand=random(759)
  function plane() {
    const p=surface(width,height)
    p.ctx.translate(originX,originY)
    return p
  }
  const land=plane(), house=plane(), glass=plane(), front=plane()
  const winter=season===3
  const coats=winter ? [land,house,glass,front].map(p=>winterPlane(p,layout,p===land || p===front)) : []
  const trees=forest(layout,rand,winter)
  cliff(land,28,right,x=>10-Math.min(60,x*0.34),bottom,rand)
  const bend=[138,-6]
  const posts=paintOverSnow(land,1,16,-52,right-16,80,p=>{
    woodlot(p,layout.clearing)
    return path(p,[[right+12,-39],[93,-23],bend,[28,22]],13)
  })
  cliff(land,layout.compact?-114:-164,right,x=>21+Math.max(0,(-x-148)*0.1),waterline-7,rand)
  if(layout.compact) {
    for(let row=21;row<waterline;row++) {
      land.ctx.clearRect(-originX,row,originX-123-Math.round((row-21)*0.25),1)
    }
    if(winter) for(const p of [land.snow,land.frost]) p.ctx.clearRect(-originX,11,originX-123,waterline)
  }
  cliff(land,-92,right,x=>43-0.09*x,waterline-4,rand)
  cliff(land,-62,right,x=>64-0.17*x,waterline,rand)
  land.rail=railMask(land,posts,1,handrail,bend)
  house.ctx.save()
  if(layout.compact) house.ctx.scale(0.78,1)
  cottage(house,roomLights)
  if(!layout.compact) winch(house)
  house.ctx.restore()
  plantGarden(house,layout,plot,building,1)
  tower(house,lightPattern(layout.fixtureLights,towerKeys))
  drawGallery(glass,lit,1)
  if(winter) {
    snowyRoof(house.snow,layout.compact,plot===2 || (plot===1 && building))
    snowyGallery(glass.snow)
  }
  for(const [x,y,length] of [[-98,43,94],[-67,65,68],[48,30,94]]) {
    for(let i=0;i<length;i+=8) {
      const row=y-(x>0?Math.round(i/4):0)
      if(winter) snowCap(front.snow,x+i,row,8)
      for(let j=0;j<3;j++) {
        const left=x+i+(j%2)*4
        front.rect(ink,left,row+j*4,8,4)
        const top=row+j*4
        front.rect(['#474953','#575759','#373d49'][rand(0,2)],left,top,7,3)
        front.rect(j?'#777477':'#c3ab84',left,top,rand(4,7))
        front.rect('#99918a',left,top+1,1,rand(1,2))
        front.rect('#151b25a1',left+rand(2,5),top+2,2)
      }
      if(!rand(0,2)) grass(front,x+i,row,7,rand)
    }
  }
  const stairPosts=path(front,stairway,24)
  stairMasks(front,stairPosts,1,handrail,pathLamp,layout.fixtureLights)
  front.moorings=mooringMask(layout,1,winter,moorings)
  paintPathLamps(front,layout.fixtureLights,pathLamp)
  jetty(front,layout,pier)
  cliff(front,-109,right,pierLedge,bottom,rand)
  // An inlet between two outcrops below the path.
  const {inlet}=layout
  if(inlet!==null) {
    front.poly('#142739',inlet-58,132,inlet+13,81,inlet+22,108,inlet+19,135)
    for(let i=0;i<32;i++) {
      const x=inlet+rand(-43,14)
      const y=rand(93,131)
      if((135-y)*1.3>61+x-inlet) continue
      front.rect('#385267',x,y,rand(3,14))
    }
    const settleBank=inletBank(front,inlet,right,bottom,1,(...args)=>cliff(...args,rand))
    if(settleBank) coats.push(settleBank)
  }
  // Sloping foreground ledges continue past the lower edge in portrait views.
  for(let y=149;y<bottom;y+=rand(29,48)) {
    const start=-100+Math.floor((y-128)*0.58)
    cliff(front,start,right,x=>y-Math.floor((x-start)*0.23+10*Math.sin(x/17+y)),bottom,rand)
  }
  const ledges=winter ? [front,front.snow,front.frost] : [front]
  for(let y=121;y<bottom;y++) {
    const left=-128+Math.floor((y-121)*0.58+6*Math.cos(y/8))
    for(const plane of ledges) plane.ctx.clearRect(-originX,y,originX+left,1)
  }
  for(let y=128;y<bottom+14;y+=7) {
    const x=-126+Math.floor((y-128)*0.58)+rand(-15,8)
    const size=rand(7,19)
    front.poly(ink,x-size,y,x-5,y-size+4,x+4,y-size+1,x+size,y)
    front.poly('#273548',x-size,y,x-5,y-size+4,x+4,y-size+1,x,y-3)
    front.line('#586878',x-size,y,x-5,y-size+4)
    for(let i=0;i<8;i++) front.rect('#a3b8c5',x-size+rand(-6,size),y+rand(0,3),rand(2,7))
  }
  const flowers=seasonalVerge(front,season,1,layout)
  const settle=winter ? winterCoats(coats) : flowers
  return { land, house, glass, front, settle,
    trees:{pixels:trees.pixels, sway:wind=>trees.sway(wind,settle?.cover)} }
}

function winterCoats(coats) {
  let lastFrost
  function settle(frame) {
    const {cover,rime}=winterDepth(frame)
    if(cover===settle.cover && rime===lastFrost) return false
    settle.cover=cover
    lastFrost=rime
    for(const paint of coats) paint(cover,rime)
    return true
  }
  return settle
}

export const fineTerrain=(layout,pier,season)=>terrain4(layout,pier,season,pines)

// Keep the exact silhouette of the railing for the animated keeper.
function drawGallery(glass,lit,scale) {
  const rail=detailSurface(-30,LAMP_Y,60,25,scale)
  rail.ctx.translate(-rail.x*scale,0)
  if(scale===4) {
    gallery4(glass,lit)
    galleryRail4(rail,lit)
  } else {
    gallery(glass,lit)
    galleryRail(rail)
  }
  glass.ctx.drawImage(rail.canvas,rail.x*scale,rail.y*scale)
  glass.rail=rail
}

export function fineBuildings(layout,lit,plot,building,season,roomLights) {
  const winter=season===3, coats=[]
  function crop(x,y,w,h) {
    const p=detailSurface(x,y,w,h,4)
    p.ctx.translate(-4*x,-4*y)
    if(winter) {
      const paint=winterPlane(p,{width:w*4,height:h*4,originX:-4*x,originY:-4*y},false)
      weatherGrid(p.snow)
      coats.push(paint)
    }
    return p
  }
  const walls=crop(-180,-96,222,124)
  const chamber=crop(-30,-152,60,66)
  walls.ctx.save()
  if(layout.compact) walls.ctx.scale(0.78,1)
  cottage4(walls,roomLights)
  if(!layout.compact) winch4(quarterGrid(walls))
  walls.ctx.restore()
  plantGarden(walls,layout,plot,building,4)
  tower4(walls,lightPattern(layout.fixtureLights,towerKeys))
  drawGallery(chamber,lit,4)
  const shade=houseShade(walls,{originX:-walls.x,originY:-walls.y,compact:layout.compact,fixtureLights:layout.fixtureLights},plot,4,roomLights)
  if(winter) {
    snowyRoof(walls.snow,layout.compact,plot===2 || (plot===1 && building))
    snowyGallery(chamber.snow)
  }
  return {house:walls,glass:chamber,shade,scale:4,settle:winter ? winterCoats(coats) : null}
}

export function islandShadows(base,shore,layout,scale=1) {
  const mask=surface(layout.width*scale,layout.height*scale)
  const shadow=scale===4?quarterGrid(mask):mask
  let lastMinute
  return ({date,hour,sky,clouds,fog,driftTime},force=false) => {
    const minute=date.day*1440+Math.floor(hour*60)
    if(!force && minute===lastMinute) return false
    lastMinute=minute
    const ctx=shore.ctx
    ctx.clearRect(0,0,base.width,base.height)
    ctx.drawImage(base,0,0)
    ctx.save()
    ctx.scale(scale,scale)
    ctx.globalCompositeOperation='source-atop'
    ctx.globalAlpha=(1-sky.direct)*0.23
    shore.rect('#263950',0,0,layout.width,layout.height)
    // Narrow pools of sunlight travel with the middle cloud bank.
    const gaps=Math.max(0,1-Math.abs(clouds-0.46)*3)
    if(gaps && sky.sunAlpha) {
      ctx.globalAlpha=gaps*sky.sunAlpha*(1-fog)*0.18
      for(let x=wrap(driftTime*1.65,177)-177-(layout.cropLeft??0);x<layout.width+80;x+=177) {
        shore.glow(x,layout.originY+19,74,'#ffecacff')
        shore.glow(x+42,layout.originY+37,29,'#ffe5a0cc')
      }
    }
    ctx.restore()
    if(!sky.shadowAlpha) return true
    mask.ctx.clearRect(0,0,mask.canvas.width,mask.canvas.height)
    function cast(x,y,w,h) {
      const dx=Math.round(h*shadowAt(sky,x)*scale)/scale, dy=Math.round(h*sky.shadowY*scale)/scale
      x+=layout.originX
      y+=layout.originY
      shadow.poly('#121d36',x-w,y,x+w,y,x+dx+w*0.6,y+dy,x+dx-w*0.6,y+dy)
    }
    for(const [x,y,h] of pines) cast(x,y,7,h)
    cast(0,17,28,150)
    const width=layout.compact?.78:1
    cast(-84*width,18,53*width,64)
    ctx.save()
    ctx.globalCompositeOperation='source-atop'
    ctx.globalAlpha=sky.shadowAlpha
    ctx.drawImage(mask.canvas,0,0)
    ctx.restore()
    return true
  }
}

import { random, weatherSurface } from './pixels.js'
import { drift4 } from './winter.js'
import { profile } from './keeper4.js'
import { sideWind } from './wind.js'

const ink='#101523', iron='#2b2c39', steel='#657080', dark='#42252a'
const gold='#e59b49', pale='#ffe6a1', teal='#44736d'
export const shutterTravel=21

// Paint in world units on the same quarter-pixel grid as the coast.
// Each moving part keeps just its current frame, independent of its position.
function sprite(width,height,x,y,paint) {
  let sheet,last
  return (stage=0,snow=0)=>{
    const key=stage+','+snow
    if(last!==key) {
      sheet??=weatherSurface(width,height)
      const {ctx}=sheet
      ctx.clearRect(0,0,width,height)
      ctx.save()
      ctx.translate(x,y)
      paint(sheet.fine,stage,snow)
      ctx.restore()
      last=key
    }
    return sheet.canvas
  }
}

function rivet({oval,rect},x,y) {
  oval(ink,x,y,.75)
  oval('#ba8048',x,y,.5)
  rect(pale,x-.25,y-.5,.5,.5)
}

function timber(p,x,y,a,b,w) {
  const {ctx,rect,oval}=p
  const length=Math.hypot(a-x,b-y),rand=random(414+x*17+y*39)
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(Math.atan2(b-y,a-x))
  rect(ink,-.75,-w/2-.75,length+1.5,w+1.5)
  rect('#62312a',0,-w/2,length,w)
  rect('#985032',0,-w/2,length,w*.62)
  rect('#cf7b40',0,-w/2,length,w*.25)
  rect('#fcbe69',0,-w/2,length,.5)
  for(let i=0;i<length*.8;i++) {
    const u=rand(0,Math.floor(length-2)),v=rand(1,Math.floor(w*4-1))/4-w/2
    rect(rand()?'#401c26aa':'#eea7608c',u,v,Math.min(length-u,rand(1,7)),.25)
  }
  if(w>3) {
    oval('#60302a',length*.44,0,1.75,.65)
    oval('#c77a46',length*.44,-.25,1,.25)
  }
  ctx.restore()
}

function snowOn(p,snow,paint) {
  if(!snow) return
  p.ctx.save()
  p.ctx.globalAlpha=snow
  paint()
  p.ctx.restore()
}

function bellRoof(p,snow,copperRoof=false) {
  const {rect,poly,line,oval}=p,rand=random(971)
  const tiles=copperRoof?['#a14b30','#c16032','#a9532e','#b5582d']:['#384457','#3f4b60','#313c4f','#495569']
  poly(ink,-32,-43,-29,-48,0,-65,29,-48,32,-43)
  // Stagger the blue slate courses under the two copper verge boards.
  for(let j=0;j<5;j++) {
    const y=-61+j*3.4,w=5+j*5.7
    for(let i=-w;i<w;) {
      const span=Math.min(i===-w && j%2?2.75:5.5,w-i)
      rect(ink,i,y,span,4)
      rect(tiles[rand(0,3)],i+.25,y,span-.5,3)
      rect(copperRoof?'#ef984f':'#77808a',i+.5,y+2.75,span-.75,.5)
      rect('#9ba8a880',i+.5,y+2.5,rand(2,8)/4,.25)
      rect('#17233188',i+.25,y,span-.25,.75)
      for(let k=0;k<4;k++) rect('#a4babc55',i+rand(1,Math.floor(span*4))/4,y+rand(2,10)/4,.5,.25)
      i+=span
    }
  }
  for(const d of [-1,1]) {
    const a=d<0?-30:0,b=d<0?0:30
    timber(p,a,d<0?-46:-63,b,d<0?-63:-46,2.5)
    line(d<0?pale:gold,a,d<0?-47:-64,b,d<0?-64:-47,.5)
    for(let i=5;i<30;i+=7) rivet(p,d*i,-63+i*17/30)
  }
  timber(p,-31,-44,31,-44,3.25)
  rect(ink,-32,-44,64,1.5)
  rect(teal,-31.5,-45,63,1)
  rect('#99b59a',-31.5,-45,44,.25)
  for(let i=-29;i<=29;i+=5.75) rivet(p,i,-44)
  snowOn(p,snow,()=>{
    drift4(p,-30,-47,30,2,-17/30)
    drift4(p,0,-64,30,2,17/30)
    drift4(p,-31,-45,62,1)
  })
  oval(ink,0,-63,3.25,2.25)
  oval('#a65c31',0,-63.5,2.5,1.25)
  rect(gold,-1.75,-64,2.25,.5)
}

const frame=sprite(72,88,36,80,(p,n,snow)=>{
  const {rect,oval,poly,line}=p,rand=random(58)
  oval('#13172877',1,0,32,4)
  for(const x of [-18,18]) {
    timber(p,x,-5,x,-48,5.25)
    for(const y of [-40,-14]) {
      rect(ink,x-3.75,y,7.5,4.25)
      rect(iron,x-3.25,y+.5,6.5,3)
      rect(steel,x-3.25,y+.5,6.5,.75)
      for(const d of [-1,1]) rivet(p,x+d*1.75,y+2)
    }
    rect(ink,x-6,-6,12,7)
    rect('#766666',x-5.5,-5.5,11,5.5)
    rect('#ab9380',x-5.5,-5.5,7,4.75)
    rect('#dac39f',x-5.5,-5.5,11,.75)
    for(let i=0;i<32;i++) rect(rand()?'#54354175':'#e9ca9e9c',x+rand(-20,17)/4,rand(-18,-3)/4,rand(1,5)/4,.5)
    line('#514349',x-2,-3,x-3,0,.5)
    rect('#463947',x-5.5,-.5,11,.75)
  }
  timber(p,-24,-48,24,-48,4)
  if(n<3) return
  for(const d of [-1,1]) {
    timber(p,d*17,-31,d*5,-47,3)
    rivet(p,d*16,-32)
    timber(p,d*27,-46,0,-62,3)
  }
  timber(p,-27,-7,27,-7,4.5)
  for(const x of [-25,-18,18,25]) rivet(p,x,-7)
  if(n>=4) bellRoof(p,snow)
  if(n<5) return
  // The headstock and iron gudgeons stay above the moving bell.
  rect(ink,-13,-43,26,4)
  rect('#976039',-12,-42,24,2.25)
  rect(gold,-12,-42,24,.5)
  for(const x of [-10,-5,5,10]) {
    rect(iron,x-1.25,-42.5,2.5,3.5)
    rivet(p,x,-41)
  }
  rect(ink,-.75,-74,1.5,11)
  rect(gold,-.5,-74,.5,10)
  oval(ink,0,-74,1.25)
  oval(gold,-.25,-74.25,.75)
  rect(pale,-.75,-74.75,.75,.5)
  // Wrought bracket for the storm lantern.
  line(ink,-18,-32,-24,-28,1.25)
  rect(ink,-25,-29,7,1.25)
  oval(ink,-21,-26.5,1.75,2)
  oval('#815133',-21,-26.5,.75,1)
})

const bronze=sprite(26,26,13,1,p=>{
  const {rect,oval,poly}=p,rand=random(451)
  rect(ink,-1.25,0,2.5,22)
  oval(ink,0,20.5,2.65)
  oval('#8e4625',0,20.25,2)
  oval(gold,-.5,20,1.25)
  rect(pale,-1.5,19.5,1,.5)
  oval(ink,0,2,3.25,2)
  oval('#aa6530',0,1.75,2.5,1.5)
  // A thin highlight widens with the flare of the skirt.
  const metal=['#552a27','#ac5724','#eb9531','#ffda68','#fbad3c','#e58522','#b05c27','#78382a','#47212a','#ab602d']
  for(let y=2;y<18;y+=.25) {
    const r=y<6?2+4*Math.sqrt(1-((6-y)/4)**2):6+.07*(y-6)+4*Math.max(0,(y-10)/7)**2
    const width=Math.min(11,r)
    rect(ink,-width-.75,y,width*2+1.5,.5)
    for(let j=0;j<metal.length;j++) {
      const x=width*(j/5-1)
      rect(metal[j],x,y,width/5+.25,.25)
      if(!rand(0,9)) rect('#fae89977',x+.25,y,.75,.25)
    }
    if(y<4 || y>16) rect('#4e202267',-width,y,2*width,.25)
  }
  for(const [y,r] of [[5,5.75],[6.5,6],[12.25,7],[14,8],[16.5,11]]) {
    rect('#5c3025',-r,y,2*r,.75)
    rect(gold,-r,y-.5,2*r,.5)
    rect(pale,-r+.75,y-.5,r*.85,.5)
  }
  oval(ink,0,18,11.75,1.65)
  oval('#83412a',0,17.75,11,.9)
  oval('#35212a',0,18,9,.5)
  poly('#703327',0,7,-.75,9,-2.5,9.5,-.75,10,0,12,.75,10,2.5,9.5,.75,9)
  rect(pale,-.25,8,.5,3)
  rect(pale,-1.5,9.25,3,.5)
})

export function bell(p,x,y,angle=0) {
  p.ctx.save()
  p.ctx.translate(x,y)
  p.ctx.rotate(angle)
  p.ctx.drawImage(bronze(),-13,-1,26,26)
  p.ctx.restore()
}

// The mast belongs to the roof sprite. The cloth follows the wind
// projected onto this view, shortening when it points towards the viewer.
export function pennant(c) {
  const wind=sideWind(c),speed=Math.abs(wind)
  const tension=Math.min(1,1.35*speed)
  const flutter=c.motion?Math.sin(c.time*6)*speed:0
  const reach=wind*(23-5*tension)
  const fall=(1-tension)*(6+2*c.rain)
  return {reach,fall,flutter}
}

function flag(p,x,y,c) {
  const {reach,fall,flutter}=pennant(c)
  const {poly,line}=p.fine??p
  const mid=x+reach*.46,fold=y+fall*.42-flutter
  const tip=x+reach,end=y+fall+2.6+flutter*1.6
  poly('#692638',x-1,y,mid,fold+1,tip,end,mid,fold+5,x+1,y+7)
  poly('#cb4830',x,y,mid,fold+1,tip,end,mid,fold+4,x,y+6)
  line('#ffb050',x,y,mid,fold+1,.75)
}

export function bellStand(p,x,y,n,angle,snow,grip,c) {
  p.ctx.drawImage(frame(n,snow),x-36,y-80,72,88)
  if(n!==5) return
  flag(p,x,y-73,c)
  bell(p,x,y-40,angle)
  const {line,oval}=p.fine??p
  const end=x+grip.x,bottom=y+grip.y
  line(ink,x+9,y-40,end,bottom,1.75)
  line('#ad713f',x+9.25,y-40,end+.25,bottom,1)
  for(let v=-39;v<grip.y;v+=1.75) {
    const u=x+9.25+(grip.x-9)*(v+40)/(grip.y+40)
    line('#ffdb91',u,y+v,u+.75,y+v+.5,.5)
  }
  oval(ink,end+.5,bottom,2.25,2.5)
  oval('#b96931',end+.5,bottom,1.75,2)
  oval('#ffd482',end,bottom-.5,.75,1)
}

export function lantern(p,x,y,strength) {
  const {rect,poly,line,oval}=p.fine??p
  p.ctx.save()
  p.ctx.globalAlpha=strength
  p.glow(x,y,16,'#ff9b397f')
  p.ctx.globalAlpha=1
  poly(ink,x-4.25,y-3,x-2,y-5,x+2,y-5,x+4.25,y-3,x+3.25,y+4,x-3.25,y+4)
  rect('#84452b',x-3,y-3,6,6.75)
  p.ctx.globalAlpha=.22+.78*strength
  rect('#ff9c31',x-3,y-3,6,6.75)
  rect(pale,x-2.25,y-2.75,4.5,6)
  oval('#ffffde',x,y+.5,1.5,2.5)
  p.ctx.globalAlpha=1
  for(const d of [-1,1]) line('#754027',x+d*2,y-3,x+d*1.5,y+3,.5)
  rect(ink,x-4,y+3.25,8,1.75)
  rect(gold,x-3.5,y+3.5,6,.5)
  rect('#bd6a35',x-3,y-4,6,.5)
  p.ctx.globalAlpha=strength
  p.glow(x,y,7,'#ffc5545e')
  p.ctx.restore()
}

const copper=sprite(72,40,36,40,(p,n,snow)=>{
  const {rect,oval,line,poly}=p,rand=random(248)
  const panels=['#5f3530','#924229','#c4612d','#df813a','#ca642c','#b35329',
    '#a1462b','#91392a','#77302a','#612d30','#472832','#352433']
  // Sample the hemisphere in narrow rows. The ribs converge at the crown,
  // while the joints around the drum bow slightly towards the observer.
  for(let y=-34;y<0;y+=.25) {
    const radius=35*Math.sqrt(1-(y/34)**2)
    rect(ink,-radius,y,2*radius,.5)
    const r=radius-1
    if(r<2) continue
    for(let i=0;i<12;i++) {
      const a=r*Math.sin((i-6)*Math.PI/12),b=r*Math.sin((i-5)*Math.PI/12),w=b-a
      rect(panels[i],a,y,w+.25,.25)
      rect('#4a2129',a,y,.75,.25)
      rect(i<6?'#ffb459':'#b46637',a+.75,y,Math.min(w,.5),.25)
      if(i===3 || i===4) rect('#ffbf6094',a+1.25,y,rand(1,6)/4,.25)
      if(rand(0,4)===0) rect(rand()?'#ffd18a5c':'#471c2580',a+w*.5,y,rand(1,5)/4,.25)
      if(y>-6) {
        rect('#211e318c',a,y,w,.25)
        if(rand(0,6)<y+5) rect(teal,a+.5,y,Math.max(.5,w-.5),.5)
      }
    }
  }
  for(const [level,r] of [[-25,24],[-15,30.5],[-5,33.5]]) {
    for(let x=-r;x<=r;x+=.5) {
      const y=level+1.5*(1-(x/r)**2)
      rect('#51242a',x,y,.5,.75)
      rect(x<0?'#fab567':'#b75835',x,y-.5,.5,.5)
      if(x%4===0) {
        rect('#53252a',x,y+.75,.75,.75)
        rect('#f1a355',x,y+.5,.5,.5)
      }
    }
  }
  rect(ink,-1.5,-33,3,33)
  for(const d of [-1,1]) {
    rect('#b6693f',d<0?-1.5:.5,-33,1,32)
    rect('#f9b769',d<0?-1.5:.5,-32,.25,31)
    for(let y=-30;y<-2;y+=4) rect(ink,d-.25,y,.5,.5)
  }
  rect(ink,-35,-2,70,2)
  rect('#b57443',-34,-2,68,.5)
  // Split vent and flashing are carried by the two shutters.
  rect(ink,-5,-37,10,5.25)
  rect('#9c5330',-4,-36.5,8,3.75)
  for(let x=-3.5;x<4;x+=1.5) rect(iron,x,-36,.75,2.25)
  oval(ink,0,-36.75,6,1.5)
  oval('#925038',0,-37,5.25,.75)
  line('#ffe19b',-4,-37.25,1,-37.25,.5)
  rect(gold,-5.5,-33.5,11,.5)
  rect(ink,-.5,-38,1,6)
  snowOn(p,snow,()=>{
    poly('#9dbacf',-27,-21,-19,-29,-10,-33,0,-34,11,-33,20,-28,26,-21,17,-24,8,-25,0,-28,-8,-25,-14,-26)
    poly('#f4fbff',-25,-23,-17,-30,-8,-33.5,0,-34,10,-33,19,-28,25,-22,14,-26,7,-26,0,-29,-8,-26,-15,-27)
    drift4(p,-5,-37,10,1.5)
    drift4(p,-33,-2,66,1)
  })
})

export function dome(p,open,snow,optics) {
  const panel=copper(0,snow)
  const step=p.fine?4:1
  const gap=Math.round(step*open*shutterTravel)/step
  p.ctx.drawImage(panel,0,0,144,160,-36-gap,-40,36,40)
  p.ctx.drawImage(panel,144,0,144,160,gap,-40,36,40)
  if(!optics) return
  const {light:{sun,moon,flash,film},slant,rime}=optics
  const {ctx,rect,line}=p.fine??p
  ctx.save()
  // Follow the curved copper ribs on each sliding half, never the gap.
  for(const d of [-1,1]) {
    const side=d*gap
    const specular=moon>sun?'#c2e6ff':'#ffe19b'
    const strength=moon>sun?moon*(d<0?.85:.22):sun*(.52-.5*d*slant)
    const rib=moon>sun?.52:.32+.42*Math.abs(slant)
    for(let i=5;i<30;i++) {
      const radius=34*Math.sqrt(1-(i/34)**2)
      const x=side+d*radius*rib
      ctx.globalAlpha=Math.min(.85,(strength*(.55+film*.38)+flash*.78)*(1-snow*.8))
      rect(flash>.2?'#e4faff':specular,x,-i,1+(i%4===0),1)
      if(i%5===0) rect('#fffde4',x+d*3,-i,2,.5)
    }
    ctx.globalAlpha=.76*rime
    line('#d9f6ff',side+d*2,-2.5,side+d*32,-2.5)
    ctx.globalAlpha=film*.8
    for(let i=3;i<30;i+=6) rect('#b9deed',side+d*i,-2,1,1+i%4)
  }
  ctx.restore()
}

function arch(p,x,y,r,width,bottom) {
  const {rect,oval,poly,line}=p
  const outer=r+width
  oval(ink,x,y,outer+.5)
  rect(ink,x-outer-.5,y,2*outer+1,bottom-y)
  for(const d of [-1,1]) {
    const u=d<0?x-outer:x+r
    for(let v=y;v<bottom;v+=3.5) {
      rect(d<0?'#b08970':'#896b5c',u,v,width,Math.min(3,bottom-v))
      rect('#dfbd8c',u,v,width,.5)
      rect('#795b54',u+width-.5,v,.5,Math.min(3,bottom-v))
    }
  }
  for(let i=0;i<11;i++) {
    const a=Math.PI*i/11+.026,b=Math.PI*(i+1)/11-.026
    const u=outer+(i===5?.75:0)
    const point=(angle,R)=>[x-R*Math.cos(angle),y-R*Math.sin(angle)]
    poly(i===5?'#e1ba80':i<6?'#bc9778':'#937566',...point(a,r),...point(a,u),...point(b,u),...point(b,r))
    line('#f1d29a',...point(a,u),...point(b,u),.5)
  }
}

function windowArch(p,x,snow) {
  const {rect,oval,line}=p
  oval('#bf5822',x,-23,4)
  rect('#df7020',x-4,-23,8,9)
  oval('#ffb537',x,-23,3.5)
  rect('#ffbd4e',x-3.5,-23,7,8)
  rect('#ffec9d',x-3,-23,5.5,6)
  for(const d of [-1,1]) line(dark,x,-23,x+d*2.75,-25.5,.5)
  rect(dark,x-.5,-27,1,13)
  for(const v of [-23.25,-19,-15]) {
    rect(dark,x-4,v,8,.75)
    rect('#ffd57b',x-3,v+.75,6,.25)
  }
  rect(ink,x-7,-14,14,2.5)
  rect('#a16b4b',x-6.5,-13.75,13,1.5)
  rect('#e2bc84',x-6.5,-13.75,13,.5)
  snowOn(p,snow,()=>drift4(p,x-6.5,-14,13,1))
}

function door(p,key='observatory') {
  const {rect,oval,poly,line}=p,rand=random(325)
  const painted=key==='chartroom'
  oval('#6f3329',0,-17,8)
  rect('#6f3329',-8,-17,16,16)
  for(let i=-8;i<8;i+=2) {
    const top=-17-Math.sqrt(64-(i+1)**2)
    const plank=painted?(i<-1?'#366468':'#284551'):(i<-1?'#984431':'#79392a')
    rect(plank,i,top,1.75,-top-1)
    rect(painted?'#92b69d':'#d37641',i,top,.25,-top-1)
    for(let j=0;j<10;j++) rect(rand()?'#331a2d8c':'#f999484a',i+rand(1,6)/4,rand(-16,-5),.25,rand(1,4))
  }
  for(const y of [-15,-5]) {
    poly(ink,-8,y-1,2,y-.5,4,y,2,y+1,-8,y+1.5)
    rect(steel,-8,y-1,8,.5)
    for(const x of [-7,-2,1]) rivet(p,x,y)
  }
  if(key==='observatory') {
    oval(ink,0,-20,3.75)
    oval(gold,0,-20,3)
    oval('#234055',0,-20,2.25)
    poly(pale,0,-22.25,.5,-20.5,2,-20,.5,-19.5,0,-17.75,-.5,-19.5,-2,-20,-.5,-20.5)
    for(const d of [-1,1]) rect(gold,d*1.25,-21.5,.5,.5)
  } else if(painted) {
    oval(ink,0,-20,3.75)
    oval(gold,0,-20,3)
    oval(pale,0,-20,2.25)
    rect(dark,-.5,-22.5,1,5)
    rect(dark,-2.5,-20.5,5,1)
  } else {
    timber(p,-6,-6.5,5,-14,1.5)
    if(key==='smokehouse') for(const x of [-3,0,3]) rect(ink,x-1,-21,2,4)
  }
  oval(ink,5,-10,1.75,2.5)
  oval(gold,5,-10,1,1.25)
  oval(pale,4.75,-10.25,.5)
  for(const [y,r] of [[-1.5,12],[.75,14]]) {
    rect(ink,-r,y,2*r,3)
    rect('#80655a',-r+.5,y,2*r-1,2.25)
    rect('#c7a582',-r+.5,y,2*r-1,1)
    rect('#ffe1a0',-r+.5,y,r,.5)
    for(let j=0;j<11;j++) rect('#523d396e',rand(2-r,r-2),y+rand(0,7)/4,rand(1,2),.5)
  }
}

function stoneCourses(p,left,top,width,rows,brick=false) {
  const {rect}=p,rand=random(238+width)
  const shades=brick?['#a85b42','#884334','#793930']:['#a48a74','#8d7267','#716068']
  rect(ink,left-.5,top-.5,width+1,rows*2+.75)
  for(let j=0;j<rows;j++) {
    const y=top+j*2
    for(let x=left;x<left+width;) {
      const span=Math.min(left+width-x,x===left && j%2?2:rand(12,21)*.25)
      rect(shades[rand(0,2)],x,y,span-.25,1.75)
      rect(brick?'#d58b61':'#d7b688',x,y,span-.25,.25)
      rect('#3f303c88',x,y+1.25,span-.25,.5)
      for(let i=0;i<span;i++) rect(rand()?'#2015265c':'#f8deb052',x+rand(0,span*4-1)/4,y+rand(1,5)/4,.5,.25)
      x+=span
    }
  }
}

function compassRose(p) {
  const {rect,oval,poly}=p
  oval(ink,0,0,4.5)
  oval('#915036',0,0,4)
  oval(gold,-.25,-.25,3.75)
  oval('#193449',0,0,3.25)
  for(let i=0;i<4;i++) {
    poly(pale,0,-3.5,-1,0,0,0)
    poly(gold,0,-3.5,1,0,0,0)
    rect('#cce2ca',1.5,-2,.5,.5)
    p.ctx.rotate(Math.PI/2)
  }
  oval(ink,0,0,.75)
  oval(pale,0,0,.5)
}

// Each gable uses the bell tower's slate courses and pegged verge boards.
// The chart room has copper tiles to match the neighbouring dome.
function cottage(p,key,stage,snow) {
  const {rect,line,ctx}=p
  const charts=key==='chartroom',smoke=key==='smokehouse'
  const roof=smoke?-16:charts?-17:-19
  const radius=charts?14:12
  const rand=random(736)
  rect(ink,-radius,roof,2*radius,-roof+1)
  for(let y=-2.5;y>=roof;y-=2) {
    rect(rand()?'#83432c':'#713529',-radius,y,2*radius,1.75)
    rect('#c37640',-radius,y,2*radius,.5)
    for(let i=0;i<18;i++) rect(rand()?'#f7b76b55':'#281e2d88',rand(-radius,radius-2),y+rand(1,6)*.25,rand(1,8)*.25,.25)
  }
  for(const d of [-1,1]) {
    const x=d*(radius-.5)
    timber(p,x,roof,x,0,2)
    rivet(p,x,-2)
    timber(p,x,roof+4,x-d*3,roof+1,1)
  }
  stoneCourses(p,-radius-1,0,2*radius+2,smoke?1:charts?2:4)
  if(smoke) {
    stoneCourses(p,-9.5,-29,5,6,true)
    timber(p,-10.25,-29.5,-3.75,-29.5,1.25)
    rect(iron,-11,-30.75,8,1)
    rect(steel,-10.75,-30.75,7.5,.25)
    snowOn(p,snow,()=>drift4(p,-11,-31,8,.75))
  }
  rect('#1c152782',-radius,roof,2*radius,3)
  ctx.save()
  const sy=charts?.65:.47
  ctx.translate(0,roof+44*sy)
  ctx.scale(charts?.56:.48,sy)
  bellRoof(p,snow,charts)
  ctx.restore()
  const eaves=charts?17:14
  rect(ink,-eaves,roof-.75,2*eaves,2)
  rect(teal,-eaves+.25,roof-.5,2*eaves-.5,1)
  rect('#99b59a',-eaves+.25,roof-.5,eaves*1.6,.25)
  for(let i=-3;i<=3;i++) rivet(p,i*(charts?5:4),roof)
  if(stage<5) {
    timber(p,-radius,-7,radius,-7,1.5)
    return
  }
  if(charts) {
    ctx.save()
    ctx.translate(0,-23)
    compassRose(p)
    ctx.restore()
  } else {
    rect(ink,-2.5,roof-5.75,5,4.25)
    for(let i=0;i<3;i++) rect('#ab704d',-2,roof-5.25+1.25*i,4,.5)
  }
  // A smaller version of the observatory's iron-strapped oak door.
  ctx.save()
  ctx.translate(charts?-6:-5,0)
  ctx.scale(.5,smoke?.44:.51)
  arch(p,0,-17,8.75,2.75,0)
  door(p,key)
  ctx.restore()
  if(!smoke) {
    for(let i=0;i<(charts?1:3);i++) {
      const y=2+i*2,r=6+i
      rect(ink,-5-r,y,2*r,2.5)
      rect('#776059',-4.5-r,y,2*r-1,1.75)
      rect('#c2a083',-4.5-r,y,2*r-1,.75)
      rect('#eed5a6',-4.5-r,y,r,.25)
      snowOn(p,snow,()=>drift4(p,-5-r,y,2*r,.5))
    }
  }
  if(smoke) {
    stoneCourses(p,1,-10,12,5)
    arch(p,7,-4.75,3.75,1.5,0)
    p.oval('#211422',7,-4.75,3.5)
    rect('#211422',3.5,-5,7,5)
    for(const y of [-12.5,-11.5]) line(ink,2,y,9,y,.75)
  } else {
    ctx.save()
    ctx.translate(5.5,charts?5:4)
    ctx.scale(charts?.95:.64,.62)
    arch(p,0,-23,4.75,1.75,-13)
    windowArch(p,0,snow)
    ctx.restore()
  }
}

// Keep the smoke, embers and light independent of the cached facade.
const cottages=Object.fromEntries(['hut','smokehouse','chartroom'].map(key=>
  [key,sprite(40,46,20,36,(p,stage,snow)=>cottage(p,key,stage,snow))]))

export function cliffCottage(p,key,stage,snow,burning,c) {
  p.ctx.drawImage(cottages[key](stage,snow),-20,-36,40,46)
  if(key!=='smokehouse' || stage!==5) return
  const {rect,poly}=p.fine??p
  if(burning) {
    rect('#9e331e',4,-4.5,6,3.5)
    for(let i=0;i<3;i++) {
      const x=4+2*i, h=1.25+Math.sin(c.time*5+i*4)+(i===1?.75:0)
      poly('#ff8125',x,-2,x+.75,-4-h,x+2,-2)
      poly('#ffdc6b',x,-2,x+1,-3-h,x+2,-2)
    }
    rect('#ffb344',4,-2,6,.75)
  }
  rect(ink,3,-1,8,1)
  for(let x=4;x<=10;x+=2) rect(ink,x,-3,.5,2)
}

// The fish and their cords move independently behind the crossbeam.
const rackFrame=sprite(32,32,16,29,(p,stage,snow)=>{
  for(const d of [-1,1]) {
    const x=11*d
    timber(p,x,-23,x,-1,2.25)
    timber(p,x,-18,7*d,-24,1.25)
    rivet(p,x,-18)
    stoneCourses(p,x-2,-2,4,1)
  }
  timber(p,-13,-23.5,13,-23.5,2.25)
  for(const x of [-11,11]) {
    for(let i=-1;i<=1;i++) {
      p.line(dark,x+i-.25,-25,x+i-.75,-22.75,1)
      p.line('#dcb677',x+i,-25,x+i-.5,-22.75,.5)
    }
  }
  if(stage>=4) for(let x=-8;x<=8;x+=4) rivet(p,x,-23.5)
  snowOn(p,snow,()=>drift4(p,-13,-25,26,1.25))
})

export function rackTimber(p,stage,snow) {
  p.ctx.drawImage(rackFrame(stage,snow),-16,-29,32,32)
}

const masonry=sprite(88,84,44,76,(p,n,snow)=>{
  const {rect,oval}=p,rand=random(981)
  oval('#11132472',2,1,42,5)
  if(n===2) {
    for(const x of [-29,0,29]) timber(p,x,-38,x,-3,4)
    timber(p,-31,-37,31,-37,4)
    timber(p,-27,-3,1,-37,3)
  }
  const rows=n===2?3:10
  rect(ink,-34,-rows*3.5,68,rows*3.5+1.5)
  for(let j=0;j<rows;j++) {
    for(let x=-33.25;x<33;) {
      const v=-2.75-j*3.5-.75*(x/33)**2
      const w=Math.min(33.25-x,rand(16,36)/4)
      const shade=x<-28?1:x<6?0:x<19?1:x<26?2:3
      rect(['#af927b','#91796c','#786465','#504954'][shade],x,v,w-.25,3)
      rect(['#e4c69f','#cfaa80','#af8d79','#84706a'][shade],x,v,w-.25,.5)
      rect('#39293489',x,v+2.5,w-.25,.5)
      rect('#fff3bc55',x,v,.5,2)
      for(let i=0;i<w*2;i++) {
        const a=x+rand(0,Math.floor(w*4-2))/4
        rect(rand()?'#281d316b':'#fce5b15e',a,v+rand(1,10)/4,rand(1,5)/4,.25)
      }
      x+=w
    }
  }
  rect(ink,-34,-2,68,3.25)
  rect('#52474a',-33,-1.5,66,2)
  rect('#ad907e',-33,-1.5,66,.5)
  if(n<3) return
  rect('#17132d75',-34,-35,68,4)
  for(const x of [-20,20]) {
    arch(p,x,-23,4.75,1.75,-13)
    if(n===5) windowArch(p,x,snow)
  }
  arch(p,0,-17,8.75,2.75,0)
  if(n===5) door(p)
  // Copper skirt over the iron track, with small stone brackets below.
  for(let i=-5;i<=5;i++) {
    const x=i*6.2
    rect(ink,x-1.25,-35,2.5,4.25)
    rect('#866654',x-1,-35,1.75,3.5)
    rect('#bf9271',x-1,-35,.5,2.5)
  }
  rect(ink,-37,-41,74,7)
  rect('#253942',-36,-40,72,4.5)
  rect(teal,-36,-40,68,2.5)
  rect('#9fc89c',-36,-40,51,.5)
  rect('#90573c',-36,-36.5,72,.5)
  for(let x=-34;x<=34;x+=4) {
    rect('#24464b',x,-40,.5,2.5)
    rivet(p,x+1,-38.5)
  }
  if(n===3) for(const d of [-1,1]) {
    timber(p,0,-73,d*24,-62,2)
    timber(p,d*24,-62,d*33,-42,2)
  }
  if(n<5) timber(p,-39,-18,39,-18,2)
  snowOn(p,snow,()=>{
    for(const x of [-36,31]) drift4(p,x,-40,5)
    for(const x of [-33,14]) drift4(p,x,-2,19,1)
  })
})

const observer=sprite(60,62,30,62,p=>{
  const {oval,rect,line,poly}=p
  oval('#211f31',0,-8,22,20)
  p.glow(11,-12,19,'#ffb34eb0')
  rect(ink,-3,-26,7,26)
  line(gold,-2,-23,-2,-1,.75)
  poly(ink,6,0,9,-9,14,-13,19,-9,21,0)
  poly('#a85827',9,-1,11,-9,16,-10,19,-1)
  line(gold,17,-10,19,-2,.75)
  profile(p,14,-16,.93,.12)
  line(ink,13,-7,4,-10,3.5)
  line('#c57a30',13,-7,5,-10,2.25)
  line(gold,13,-7,5,-10,.75)
  oval('#ffdda3',5,-9,1.5)
})

const barrel=sprite(48,14,47,7,({rect},length)=>{
  rect(ink,-length,-5,length,10)
  for(const [y,h,c] of [[-4,8,'#743627'],[-3.5,5,'#ce7632'],[-3,1.5,'#ffcc6d'],[-2.5,.5,pale],[2,1.25,'#4c2832']])
    rect(c,-length,y,length,h)
  for(const a of [-length,7-length,-18,-6]) {
    if(a< -length || a> -5) continue
    rect(ink,a,-6,3.5,12)
    rect('#a46a37',a+.5,-5.5,2.25,11)
    rect(pale,a+.5,-4,2.25,1.25)
    rect('#e5903c',a+.5,-2,2.25,4)
    rect(steel,a+2.75,-5,.5,10)
  }
  rect(ink,-length-1.5,-5,2,10)
  rect('#76bfc2',-length-1,-4,1,8)
  rect('#ddfffa',-length-1,-3,.5,2.5)
})

const mount=sprite(46,24,23,24,p=>{
  const {rect,line,oval}=p
  line(ink,0,-17,8,-16,2.5)
  oval(ink,0,-14,5.75)
  oval('#af622d',0,-14,5)
  oval('#f6b960',-.25,-14.5,4.25)
  oval(iron,0,-14,3.5)
  for(let i=0;i<8;i++) {
    const a=i*Math.PI/4
    line('#bd793f',0,-14,3.5*Math.cos(a),-14+3.5*Math.sin(a),.75)
  }
  rivet(p,0,-14)
  rect(ink,5,-16.5,4,2.5)
  rect(gold,5,-16.5,4,.5)
  rect(ink,8,-17.5,1.25,4)
  rect('#c08248',8,-17,.5,3)
  rect(ink,-22,-2,44,2)
  rect(teal,-21,-1.5,42,.75)
  rect('#ffc478',-8,-1.5,19,.5)
})

function telescope(p,open,optics) {
  const {ctx,line,oval,rect}=p.fine??p
  const {lift=0,angle=1.18,light}=optics??{}
  const length=12+Math.round(32*Math.max(0,open-.7)/.3)
  ctx.drawImage(observer(),-30,-62,60,62)
  if(lift) {
    line(ink,0,-15,0,-14-lift,7)
    line('#a86132',0,-15,0,-14-lift,5)
    line(pale,-1,-15,-1,-14-lift)
    for(let i=7;i<lift;i+=7) rect(steel,-3,-14-i,7,1.5)
    oval(ink,0,-14-lift,5)
    oval('#c77a38',0,-14-lift,4)
  }
  ctx.save()
  ctx.translate(0,-14-lift)
  ctx.rotate(angle)
  ctx.drawImage(barrel(length),-47,-7,48,14)
  if(light) {
    ctx.globalAlpha=Math.min(1,light.moon*.85+light.sun*.65+light.flash)
    rect('#e2faff',-length,-3.5,length-4,.75)
    oval('#e3ffff',-length-1,-2,1,1.5)
  }
  ctx.restore()
  if(lift>6) rivet(p.fine??p,0,-14-lift)
  ctx.drawImage(mount(),-23,-24,46,24)
}

export function observatoryBody(p,x,y,n,open,snow,optics) {
  p.ctx.drawImage(masonry(n,snow),x-44,y-76,88,84)
  if(n<4) return
  p.ctx.save()
  if(n===5 && optics) {
    const {rect,oval}=p.fine??p
    const {twilight,flash,film}=optics.light
    p.ctx.globalAlpha=Math.min(1,.92*(1-twilight)+flash)
    for(const a of [x-20,x+20]) {
      oval('#617a8b',a,y-23,3.75)
      rect('#466079',a-4,y-23,8,9)
      for(const d of [-1,1]) {
        rect(flash?'#ecffff':'#aecbd4',a+d*2-1,y-22,2.25,2.5)
        rect(film?'#87afbd':'#7699ac',a+d*2-1,y-18,2.25,2)
      }
      rect(dark,a-.5,y-27,1,13)
    }
    p.ctx.globalAlpha=1
  }
  p.ctx.translate(x,y-41)
  if(open) telescope(p,open,optics)
  dome(p,open,snow,optics)
  p.ctx.restore()
}

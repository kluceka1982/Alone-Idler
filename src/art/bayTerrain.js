import { towerKeys, lightPattern } from '../game/lights.js'
import { strata } from './ground.js'
import { needles, snowCap } from './foliage.js'
import { landscapeBuffer, random } from './pixels.js'
import { coastalPine, cliffStone } from './cliffTerrain.js'
import { bluff } from './terrain4.js'
import { distantLighthouse } from './buildings.js'
import { layer } from './harbour.js'
import { plantWind } from './wind.js'
import { snowTint } from './winter.js'

// Coordinates are relative to the lighthouse. The ground falls away
// beyond the keeper's cottage, then rises again under the trees.
const crest=x=>-30+Math.max(0,-x-78)*.8+Math.max(0,x-18)*.075+Math.sin(x*.13)

// Drooping boughs overlap from the foot of the tree upwards. Only the
// spine moves in the wind, so each spray keeps its own shape and snow.
function fir(p,x,height,bend,snow) {
  const {rect,poly,line}=p,r=random(984+x*29)
  const base=crest(x)+3,lean=(bend+r(-2,2))*height/62
  const spine=t=>x+lean*(1-t)**2
  const leaf=snowTint('#335447','#849fae',snow)
  const edge=snowTint('#517054','#c5dbe3',snow)
  const sun=snowTint('#87915a','#f7fbf9',snow)
  const shadow=snowTint('#1d3d38','#425e73',snow)
  const top=base-height
  for(let i=0;i<height;i++) {
    const u=spine(i/height)
    rect('#111f29',u-.5,top+i,1+i/height,1)
    if(i>height*.25) rect('#87543c',u-.25,top+i,.5,1)
  }
  for(let i=height*.8;i>0;i-=height*.105) {
    const t=i/height,u=spine(t),v=top+i
    for(const d of [-1,1]) {
      const span=(1.5+i*.32)*r(78,116)/100
      const sag=span*.43+r(2,4)
      poly('#112831',u-d,v-2,u+d*span,v+sag,u+d*span*.55,v+sag-.25,u,v+sag+1)
      line('#172b2c',u,v,u+span*d,v+sag,.75)
      for(let j=span;j>=0;j-=1.25) {
        const a=u+d*j,b=v+j/span*sag+r(-4,4)/4
        const drop=r(5,15)/4
        poly('#102630',a-d*2,b-1,a+d,b,a+d*1.75,b+drop,a,b+drop-1,a-d,b+drop)
        poly(shadow,a-d*2,b-1,a+d,b-.5,a+d*1.75,b+drop-1,a-d,b+1)
        const light=d<0 || r(0,4)===0
        rect(light?leaf:shadow,a-1,b-1,2.25,1.5)
        line(light?edge:leaf,a-d,b-1,a+d,b,.5)
        if(!r(0,3)) rect(light?sun:edge,a,b-1.25,1,.5)
        const cap=r(0,3)
        if(p.fine) {
          if(cap%2) needles(p.fine,a,b,d,drop*.66,shadow,leaf,light?edge:leaf)
          if(snow && cap) snowCap(p.fine,a,b-1.6,d,leaf,edge,sun)
        } else if(snow && cap) {
          rect(light?edge:leaf,a-1,b-1.5,2.25,1+snow*.5)
          rect(light?sun:edge,a-.75,b-1.5,1.5,.75)
        }
      }
    }
    // Short branches pointing towards the water cover the trunk between tiers.
    const front=height*.07+t*3
    for(let j=0;j<5;j++) {
      const a=u+(j-2)*front*.24,b=v+front*(1-Math.abs(j-2)*.24)
      line('#112831',u,v,a,b+1,1.25)
      line(j<2?leaf:shadow,u,v,a,b,1)
      rect(j<2?edge:leaf,a-.25,b-.75,1,.75)
    }
  }
  for(let i=1;i<height*.12;i++) {
    const u=spine(i/height),v=top+i,d=i%2?1:-1
    line(shadow,u,v,u+d*i*.48,v+i*.43,1)
    line(d<0?edge:leaf,u,v,u+d*i*.48,v+i*.43,.5)
  }
  rect(sun,x+lean,top-1,.5,1)
}

function forest(p,end,bend,snow) {
  const r=random(701)
  // Leave the gallery against open sky. The blue row shows through gaps
  // in the darker, more widely spaced trees nearest the edge.
  for(let x=14;x<end+16;x+=r(5,9))
    coastalPine(p,x,Math.round(crest(x))+5,r(27,48),snow,bend,true)
  for(let x=28;x<end+16;x+=r(17,26))
    fir(p,x,r(40,54)+(x>36 && x<64?13:0),bend,snow)
  for(let x=20;x<end+9;x+=r(11,18))
    fir(p,x,r(14,32),bend,snow)
  // A few shorter trees on the exposed shoulder below the cottage.
  coastalPine(p,-89,-13,28,snow,bend,true)
  fir(p,-86,29,bend,snow)
  fir(p,-93,14,bend,snow)
}

function seams(p,end) {
  const {line,rect}=p,r=random(312)
  for(let x=-86;x<end;x+=r(8,15)) {
    const top=crest(x)
    for(let i=0;i<4;i++) {
      const y=top+r(8,28),a=x-(y-top)*.25,b=a+r(3,10)
      const rise=r(1,9)/4
      line('#111c308c',a,y,b,y-rise,.5)
      line('#afafb038',a+.25,y+.75,b-1,y-rise+.75,.5)
      for(let j=0;j<7;j++) {
        const t=r(0,8)/8,u=a+t*(b-a),v=y-t*rise+r(-6,10)/4
        rect(r()?'#14233a73':'#c3b9a944',u,v,r(1,6)/4,.5)
      }
    }
  }
}

const turf=['#728642','#8c8a47','#9c643b','#66694e']
const tips=['#ccd568','#e4c274','#ecac58','#b9ac87']

function verge(p,end,season,snow) {
  const {rect,line}=p,r=random(180)
  const shade=snowTint('#3e4c34','#91aec3',snow)
  const grass=snowTint(turf[season],'#cedfe8',snow)
  const light=snowTint(tips[season],'#f6fcff',snow)
  for(let x=-93;x<end;x+=.75) {
    const y=crest(x)+r(-4,3)/4
    const length=r(1,10)/4+snow
    rect(shade,x,y,1,length+1)
    rect(grass,x,y-1,1,length)
    rect(light,x,y-1,.75,.5)
    if(x<-81 || x>18) {
      const h=r(2,14)/4
      line(grass,x,y,x-.75,y-h,.5)
      rect(light,x-.75,y-h,.5,.5)
    }
  }
}

// Low shelves overlap the vertical joints. Their upper planes catch warm
// light while the broken edges at the waterline stay in cold shadow.
function shelf(p,x,y,w,h,r,snow,wet,fine) {
  const {poly,line,rect}=p
  const a=x+w*r(16,39)/100,b=x+w*r(63,87)/100,top=y-h
  const lip=top+h*r(21,46)/100,split=x+w*r(35,75)/100
  const toe=split-r(1,6),left=x+r(1,5),rise=top+h*r(-9,20)/100
  poly('#101e2d',x,y,left,lip+2,a,top,b,rise,x+w,lip,x+w-2,y+1,x+w*.4,y+2)
  poly('#374052',x+.5,y-1,left,lip+2,split,lip,x+w,lip,x+w-3,y-1)
  poly(r()?'#565b6b':'#696775',x+1,y-2,left,lip+2,split,lip,toe,y-3)
  poly('#212f43',split,lip,x+w,lip,x+w-6,lip+2,toe,y-1)
  poly('#434557',split+2,lip+1,x+w-5,lip+2,toe+4,y-3)
  const face=['#827572','#6b6975','#888486','#756b69'][r(0,3)]
  poly(snowTint(face,'#c7dce9',snow),left,lip+2,a,top,b,rise,x+w,lip,split,lip)
  line(snowTint('#bfab92','#f1f8ff',snow),a,top,b,rise,.75)
  line('#ae9b8b',left,lip+2,split,lip,.5)
  line('#182338',split,lip,toe,y-1,.75)
  line('#938f89',split-1,lip,toe-1,y-2,.5)
  if(fine) {
    strata(p,left+.5,lip+2,split,lip+1,toe-split,y-lip-3,53*x,wet)
    strata(p,split,lip+.5,x+w-2,lip+.5,-2,y-lip-2,53*x+1,wet)
    strata(p,a,top+.5,b,rise+.5,-1,lip-Math.max(top,rise)-.5,x+73,wet)
  }
  const moss=snowTint('#69713d','#e9f4f8',snow)
  const lichen=snowTint('#b7ab60','#ffffff',snow)
  const patch=r(0,8)/10
  for(let i=0;i<w;i++) {
    const u=x+r(5,Math.floor(w-5)),v=lip+(y-lip)*r(22,86)/100
    line(i%3?'#131a2e77':'#d7c4a85c',u,v,u+r(2,13)/4,v-r(0,4)/4,.5)
    const f=r(0,40)/40,j=a+f*(b-a),k=top+f*(rise-top)+r(1,10)/4
    if(Math.abs(f-patch)<.17 && (!wet || patch>.5)) {
      rect(moss,j,k,1.75,.75)
      rect(lichen,j,k,.5,.5)
    } else rect(i%2?'#ded2ba66':'#36303e66',j,k,r(2,11)/4,.5)
  }
  if(!wet) {
    poly('#132133a1',x,y-1,x+w*.63,y-3,x+w-2,y+1,x+w*.4,y+2)
    return
  }
  poly('#112c3bd9',x,y-2,x+w*.55,y-3,x+w-3,y-2,x+w-2,y+1,x,y)
  for(let i=0;i<w;i+=r(3,6)) {
    const v=y+r(1,6)/4
    rect('#38616c',x+i,v,r(3,8),1)
    rect(i%2?'#8eb9b6':'#bcd3c5',x+i,v,r(1,4),.5)
  }
}

// Keep the rock, turf and tower independent of the moving crowns.
const promontory=layer(-134,-144,180,(q,end,season,snow,lit,pattern)=>{
  const p=q.fine??q,r=random(951),fine=!!q.fine
  p.poly('#222f41',-119,16,-108,-2,-102,-12,-95,-15,-84,-21,-77,16)
  bluff(q.fine?{...p,season}:p,-94,Math.max(140,end+20),crest,16,513)
  seams(p,end)
  verge(p,end,season,snow)
  q.ctx.save()
  q.ctx.translate(0,-44)
  q.ctx.scale(.62,.62)
  distantLighthouse(q,lit,snow,pattern)
  q.ctx.restore()
  const rim=random(951)
  for(let x=23;x<end+8;x+=rim(8,16))
    cliffStone(p,x,crest(x)+rim(1,5),rim(4,9),snow,null,fine)
  for(const [x,y,size] of [[-93,-11,11],[-84,-19,10],[-76,-22,7],[-13,-22,7],[14,-18,9]])
    cliffStone(p,x,y,size,snow,null,fine)
  cliffStone(p,-101,-4,8,snow,null,fine)
  cliffStone(p,-108,3,7,snow,null,fine)
  for(let x=-111;x<end;x+=r(15,26))
    shelf(p,x,r(1,9),r(23,35),r(8,17),r,snow,false,fine)
  const shore=random(740)
  for(let x=-123;x<end;x+=shore(13,21))
    shelf(p,x,17+shore(0,3)+Math.max(0,x*.045),shore(24,33),shore(8,18),shore,snow,true,fine)
})

// The same silhouette masks the rotating beam in fog.
let headland,stamp
export function cape(p,{w,h},x,y,c,lit,snow) {
  const bend=Math.round(3*plantWind(c))
  const pattern=lightPattern(c.fixtureLights,towerKeys)
  const key=[w,h,x,y,!!p.fine,snow,c.date.season,lit,bend,pattern].join()
  if(stamp!==key) {
    headland=landscapeBuffer(headland,w,h,p.fine)
    headland.ctx.save()
    headland.ctx.translate(x,y)
    forest(headland,w-x,bend,snow)
    promontory(headland,0,0,w-x+134,w-x,c.date.season,snow,lit,pattern)
    headland.ctx.restore()
    stamp=key
  }
  return headland.canvas
}

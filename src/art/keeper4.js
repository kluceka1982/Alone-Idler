import { drawHammer } from './outings.js'

const ink='#0e1420', wool='#252738', leather='#572c25'
const amber='#d47b1f', gold='#ffbd47', sun='#ffe697'

// The same cap, folded brim and silver beard seen from either side.
// Transforms on this surface are in world units, including at the clearing.
export function profile({ctx,poly,rect,line,oval},x,y,size=1,tilt=0,asleep=false) {
  ctx.save()
  ctx.translate(x,y)
  if(tilt) ctx.rotate(tilt)
  ctx.scale(size<0?-1:1,1)
  ctx.scale(Math.abs(size),Math.abs(size))
  oval(ink,0,0,5.75,5.25)
  poly('#88503a',-5,-2,3,-2,2,3,-3,6,-5,4)
  poly('#e19b60',-5,0,-2,.25,-2,2.25,-5,3,-6.75,2.5)
  rect('#ffd697',-6.75,2,1.5,.75)
  line('#7b402f',-5,2.75,-3,2.5,.5)
  line('#ffe4a8',-5.5,-.25,-2.5,-.5,.75)
  rect(ink,-5,.75,2,.75)
  if(asleep) rect(ink,-3.25,.5,.75,.5)
  else rect('#fff4ca',-4.75,.75,.5,.5)
  oval('#ba7651',.5,1.25,1.25,1.5)
  line('#ffc179',0,.25,1,.5,.5)
  poly('#666471',1,-2,5,-2,4.75,2.75,2.5,4,2,1)
  for(let i=0;i<4;i++) line(i%2?'#393849':'#b8a790',2+i*.75,-1,2.75+i*.5,2+i*.25,.5)
  poly(ink,-6.5,3,-3,3,0,1.5,1,4,-2,7,-5,8,-6.5,6.5)
  poly('#77727a',-6,3,-3,3,-.25,2,-1,5.25,-4,7.25,-6,6)
  poly('#dfc69e',-7,4.5,-5.5,3,-3,2.75,-1,4.5,-4,3.75)
  line('#463140',-6,4.75,-4,4.5,.75)
  for(let i=0;i<6;i++) {
    const u=-5.75+i*.85
    line(i%2?'#b8a48a':'#efe1ba',u,5.25-i*.25,u-.5,6.5-i*.25+(i%2)*.75,.5)
  }
  poly(ink,-6,-1,-5,-5.25,-1,-7,4,-6,6,-4,5.5,-1)
  poly(amber,-5.5,-1.5,-4.5,-5,-1,-6.25,3.75,-5.5,5.25,-3.75,5,-2)
  poly('#8e4220',-.5,-2,2,-5.5,4.5,-5,5,-2)
  line(sun,-5,-4.5,-1,-6.25,.75)
  line(gold,-1,-6.25,3.75,-5.5,.5)
  line('#7e391d',-3,-3,-1,-5,.5)
  line(wool,-6,-1.75,4.5,-3,1.5)
  line(ink,-9,-.5,-1,-2,1.25)
  line(gold,-9,-.5,-4,-1.5,.5)
  line('#ae531e',-1,-6,-2.5,-3.25,.5)
  line('#ffc44b',-.5,-6,-2,-3.25,.25)
  line('#f4a935',1,-5.75,3,-3.75,.25)
  for(let i=0;i<9;i++) rect('#cb9055',-5+i,-1.5-i*.125,.5,.25)
  oval(leather,2,-2,1)
  oval('#d78532',2,-2,.75)
  oval(sun,1.75,-2.25,.5)
  rect('#fff6da',1.5,-2.5,.25,.25)
  line('#753d30',.25,1,1,1.5,.5)
  line('#ffd195',-.25,1.75,.25,2,.25)
  line('#ffefc0',-5.5,.25,-3,-.25,.25)
  if(!asleep) rect('#342639',-4.5,1.25,1,.5)
  for(let i=0;i<4;i++) {
    const u=-4.5+i*.75
    line('#fff0c0',u,3,u+.75,3.5+i*.25,.25)
    line('#605766',u,5.25-i*.25,u-.5,6.75-i*.5,.25)
  }
  ctx.restore()
}

function sleeve(p,sx,sy,ex,ey,hx,hy,pose) {
  const {line,oval}=p
  for(const [color,r] of [[ink,2.5],[leather,2],[amber,1.5]]) {
    line(color,sx-r,sy-r,ex-r,ey-r,2*r)
    line(color,ex-r,ey-r,hx-r,hy-r,2*r)
    oval(color,ex,ey,r)
  }
  line(gold,sx,sy-2,ex,ey-1,.75)
  line('#ffdd77',ex,ey-1.5,hx,hy-1.5,.5)
  line('#873f23',ex+1,ey-1,ex-.5,ey+1,.75)
  // Keep the ribbed cuff perpendicular to the forearm, even at full reach.
  const length=Math.hypot(ex-hx,ey-hy)||1
  const u=(ex-hx)/length,v=(ey-hy)/length
  for(const [d,c] of [[2.5,leather],[2,gold],[1.5,wool]]) {
    const x=hx+d*u,y=hy+d*v
    line(c,x-v*1.5,y+u*1.5,x+v*1.5,y-u*1.5,.5)
  }
  line('#ac4d1f',sx,sy,ex,ey,.5)
  for(let i=1;i<5;i++) {
    const f=i/5
    p.rect(sun,sx+(ex-sx)*f,sy+(ey-sy)*f-.5,.5,.25)
  }
  if(pose.action==='inspect') drawHammer(p,pose)
  oval('#783e2d',hx,hy,1.5,1.75)
  oval('#e3a167',hx-.25,hy-.5,1.25,1)
  line('#ffe3a0',hx-1,hy-1.25,hx+.25,hy-1.5,.5)
  line('#a85938',hx-1,hy,hx,hy-.25,.25)
  line('#904229',hx-.75,hy+.5,hx+.5,hy+.25,.25)
  oval('#ffc383',hx+.5,hy-.75,.5,.75)
  if(pose.openPalm) {
    line('#7e4129',-14.5,-13.5,-17.75,-14.75,.75)
    line('#da8e56',-14.25,-14.25,-17.75,-15.25,.75)
    line('#ffcb83',-14.75,-14.5,-18,-15.5,.5)
    p.rect('#fff0bd',-18,-15.5,.75,.25)
  }
}

function boot({poly,line,rect},x,y) {
  poly(ink,x,y-6,x+4.5,y-6,x+4,y+.75,x-3.5,y+.75,x-3.25,y-1.25,x,y-2.5)
  poly('#353040',x+.5,y-5,x+3.75,y-5,x+3,y-.5,x-2.5,y-.5,x+1,y-2)
  line('#886052',x-3,y-1.25,x,y-2,.5)
  rect('#b88655',x,y-5.75,4,.5)
  rect('#edbb78',x+.5,y-5.5,.75,1)
  rect('#58403a',x-3,y,6,.5)
  line('#735046',x+3,y-4.5,x+2.5,y-1,.5)
  for(let i=0;i<3;i++) {
    rect('#cc9566',x+.5,y-4+i,1,.25)
    rect(ink,x-2+i*1.5,y+.25,.5,.5)
  }
  line('#c18555',x-2.75,y-.75,x+2,y-.75,.25)
}

// The hip stays in the deepest part of the sling. The head tips back
// against the canvas and comes level again before the keeper stands.
export function recliningKeeper(p,y,sit,t) {
  const {ctx,line,poly,rect,oval}=p
  const breath=.35*Math.sin(t*1.65)*(1-sit)
  ctx.save()
  // Slide forward onto the near rim as the legs come over the side.
  ctx.translate(4+4*sit,y+4+6*sit)
  ctx.scale(1-.16*sit,1-.19*sit)
  ctx.rotate(1.02*sit)
  ctx.translate(-4,-4)
  poly(ink,-14,-2,-9,-5+breath,-2,-4+breath,6,0,6,7,-4,7,-11,4)
  poly('#96451e',-13,-2,-9,-4,-1,-3+breath,5,.5,5,6,-5,6,-11,3)
  poly(amber,-9,-3,-3,-3+breath,4,0,2,4,-7,4)
  line(gold,-6,-3+breath,-2,-3+breath,1)
  line(sun,-2,-3+breath,3,-.5,.75)
  for(let i=0;i<3;i++) line('#873f23',-4+i*2,4,-2+i*2,2,.5)
  line(ink,4,-.5,2,6,1.25)
  rect('#ffb946',3.75,1,1.25,1.25)
  poly('#721f29',-11,-2,-6,-4,-5,-2,-9,3)
  line('#df5328',-9,1,-6,-3,.75)
  profile(p,-11,-4+breath,-.95,-.53-.48*sit,sit<.15)
  sleeve(p,-8,1,-4,3,1,-1+breath,{})
  oval('#ffe1a3',1,-1.75+breath,.75,.5)
  ctx.restore()
  const knee=10-6*sit,foot=15-10*sit,heel=y+3+9*sit
  const hip=y+6*sit
  poly(ink,3,hip,knee,hip-2,foot+2,heel-3,foot,heel+2,knee,hip+4,3,hip+7)
  poly('#474959',4,hip+.75,knee,hip-1,foot,heel-2.5,foot,heel,knee,hip+3,4,hip+5)
  line('#a08a72',4,hip+1,knee,hip-.75,.5)
  ctx.save()
  ctx.translate(foot,heel)
  ctx.rotate(-1.22*(1-sit))
  ctx.scale(-.83,.83)
  boot(p,-2,1)
  ctx.restore()
}

export function danglingBoot(p,x,y,swing) {
  const {ctx,poly,line}=p
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(-.08*swing)
  poly(ink,-2,-1,2,-1.5,5,7,4,10,0,10,-2,3)
  poly('#414253',-1.5,0,1.5,-.5,4,7,1,7)
  line('#8d7a70',-1,0,1,5,.75)
  line(wool,0,2,2,1,.75)
  ctx.translate(5,12)
  ctx.scale(-.95,.95)
  boot(p,0,0)
  ctx.restore()
}

export function keeper4(p,pose) {
  const {rect,poly,oval,line,glow}=p
  const {task,breath,atFire,sweep}=pose
  const standing=task==='light'
  const reach=task==='fish'?pose.reach:0
  const rise=pose.rise??0
  const neck=standing?-1.5+sweep:-4.5-1.25*reach+3*rise
  const head=(standing?-24:-20)+breath+(standing?sweep:reach)-(pose.look??0)-Math.round(4*rise)
  if(task==='fish') {
    line('#804626',-3,head+5,-10,-14+breath,2.5)
    oval('#eead6b',-10,-13.75+breath,1.25,1.5)
    line(sun,-11,-14.5+breath,-10,-15+breath,.5)
    rect(ink,-3,-8,12,9)
    for(let i=0;i<3;i++) {
      rect(i===1?'#683b2d':'#97512e',-2,-7+i*2.5,10,2)
      rect('#d29252',-2,-7+i*2.5,9,.5)
    }
    for(const x of [-1,6]) {
      rect(wool,x,-7,1.25,7)
      rect(sun,x,-5,.75,.75)
    }
  }
  if(standing) {
    for(const side of [-1,1]) {
      line(ink,side*2-2,-11,side*4-2,-4,4.5)
      line('#484256',side*2-1,-11,side*4-1,-4,2)
      boot(p,side*4-2,0)
    }
    // A braced hand stays by the mullion while the cloth follows the wipe.
    line(leather,-5,-19,-12,-23,3)
    line(gold,-5,-19,-12,-23,.75)
    oval('#eaa466',-12,-22,1.25)
  } else if(rise) {
    for(const {knee,foot,y} of pose.legs) {
      line(ink,-2,-11,knee,-8,4.5)
      line(ink,knee,-8,foot,y-4,4.5)
      line('#484256',knee+1,-8,foot+1,y-4,2)
      boot(p,foot,y)
    }
  } else if(pose.jetty) {
    poly(ink,-11,-10,2,-12,4,-6,-6,-5,-11,-5)
    poly('#414253',-10,-9,0,-10,0,-7,-10,-6)
    line('#998273',-10,-9,-3,-10,.75)
    for(const x of [-4,-10]) {
      const foot=x+(x===-4?-pose.swing:pose.swing)
      const y=4-(pose.tuck??0)
      line(ink,x,-7,foot,y-5,4)
      line('#43475a',x+1,-7,foot+1,y-5,1.5)
      boot(p,foot,y)
    }
  } else {
    boot(p,-4,0)
    poly(ink,-11,-10,2,-12,4,-6,-6,-5,-6,-3,-10,-3)
    poly('#414253',-10,-9,0,-10,0,-7,-7,-6,-8,-4,-10,-5)
    line('#998273',-10,-9,-4,-10,.75)
    line('#64575a',-9,-7,-6,-6,.5)
    const shift=2*(pose.stretch??0)
    boot(p,-10-shift,-shift)
  }
  // Oilskin folds hang from the shoulder to the belt and over the hips.
  const hem=standing?-7:-6-rise
  poly(ink,neck-2,head+3,0,head-1,6,head+2,9,hem,-6,hem)
  poly('#9f4f20',neck-1.5,head+4,0,head,5,head+2,8,hem-1,-5,hem-1)
  poly(amber,1,head+.5,5,head+3,7,hem-2,3,hem-4,2,hem-2,-1,hem-2)
  line(gold,1,head,5,head+2,1.25)
  line(sun,5,head+2,8,hem-2,.75)
  line('#ffb033',3,head+5,6,hem-2,.75)
  line('#793720',4,hem-3,6,hem-5,.75)
  line('#ae5317',1,head+6,3,hem-4,.75)
  line('#f5a831',2,head+5,4,hem-5,.5)
  line('#9a411c',4,head+4,6,head+6,.5)
  line(ink,-3,hem-2,6,hem-2,1.25)
  rect('#eab15a',4,hem-2,1.5,1)
  rect(leather,4.5,hem-1.75,.75,.5)
  for(let i=0;i<6;i++) rect('#c18252',-2+i,hem-1.5,.5,.25)
  poly('#853e20',3,hem-7,6,hem-7.5,6.5,hem-4,4,hem-3)
  poly('#db7421',3.5,hem-6.75,5.75,hem-7,6.25,hem-4.5,4,hem-3.75)
  line(gold,3.25,hem-6.5,5.75,hem-7,.5)
  oval(leather,4.75,hem-5.75,.5)
  rect(sun,4.5,hem-6,.5,.25)
  poly('#6a2227',neck-1,head+4,2,head+1,5,head+3,neck,head+7)
  line('#dc5d32',neck,head+5,3,head+2,.75)
  line('#ff9c4a',neck+2,head+5,4,head+2.75,.25)
  profile(p,neck,head,1,pose.tilt)
  const hx=pose.handX??(standing?-14:task?-9:-10)
  const hy=pose.handY??(task?-12+breath:-8)
  if(standing) {
    glow(hx,hy,12,'#ffb73a80')
    poly('#9e7563',hx-2,hy-3,hx+2,hy-2,hx+1,hy+4,hx-3,hy+2)
    poly('#fff1bc',hx-2.5,hy-3,hx+1.5,hy-3,hx-1,hy+2,hx-3,hy+1)
    line('#ffd880',hx-2,hy+1,hx-2,hy+3,.75)
  }
  const elbow=pose.action==='shower'?-9:pose.gallery?-6:-2.75-reach
  sleeve(p,1,head+5,standing?-5:elbow,standing?(head+hy)/2+6:pose.gallery?-14:-9.75,hx,hy,pose)
  if(atFire) {
    const shift=2*(pose.stretch??0)
    line('#ffaf47',-13-shift,-2-shift,-10-shift,-2-shift,.75)
    line('#ff9833',-10,-9,-10,-4,.75)
  }
}

export function tackle4({rect,oval,line},{tipX,tipY,midX,midY,floatX:x,floatY:y,bow,sag,grip}) {
  line(ink,-6,grip+3,midX,midY,1.5)
  line('#c58b4b',-6,grip+3,midX,midY,.75)
  line(ink,midX,midY,tipX,tipY,1)
  line('#ffe3a3',midX,midY,tipX,tipY,.5)
  oval(ink,-10,grip+2,1.75)
  oval(gold,-10,grip+2,1.25)
  oval(leather,-10,grip+2,.75)
  for(const [a,b] of [[midX,midY],[tipX,tipY]]) oval(sun,a,b,.5)
  line('#fff0bcc4',tipX,tipY,bow,sag,.5)
  line('#fff0bcc4',bow,sag,x,y,.5)
  oval(ink,x,y-2,2.25,2.75)
  oval('#ee4225',x,y-2,1.5,2)
  rect('#ffebb3',x-1.5,y-3.5,3,1.5)
  rect('#fffde4',x-.75,y-4.25,1.5,1.5)
}

export function chop4(p,{lean:x,shoulder:y,top,hx,hy,dx,dy,ax,ay,elbow}) {
  const {poly,line,rect,oval}=p
  for(const s of [-1,1]) {
    const foot=s*4
    line(ink,s-1,-7,foot-1,-2,3.5)
    line('#575461',s,-7,foot,-2,1.5)
    line('#9f8268',s-1,-6,foot-1,-2,.5)
    rect(ink,foot-1.25,-2,3.5,2)
    rect(ink,foot-1,-1.25,5,1.75)
    rect('#995438',foot,-1.75,2,.75)
    rect('#d9a055',foot+2,-1,1.5,.5)
  }
  poly(ink,x-4,y,x+2,y-2,5,-5,-5,-5)
  poly('#49576a',x-3,y,x+1,y-1,4,-6,-4,-6)
  line('#ffe59a',x-4,y,-5,-6,.75)
  line('#718598',x-2,y+2,-3,-6,1)
  for(let i=-2;i<=2;i++) line('#293446',x+i,y+1,i*1.5,-6,.25)
  line('#ab9c81',x-1,y+1,-1.25,-6,.25)
  line('#1f2233',-4,-6,4,-6,1)
  rect(gold,2,-6,1,.75)
  line('#9c3324',x-3,y,x+2,y-1,2)
  line('#ef7842',x-3,y,x+2,y-1,.5)
  profile(p,x+1,top,-.67)
  // Two hands grip the same shaft as the blade swings into the log.
  const a=hx+2*dx,b=hy+2*dy
  line(ink,x+2,y+1,a,b,2)
  line('#947959',x+2,y+1,a,b,1)
  line(ink,x-2,y,3,elbow,3)
  line(ink,3,elbow,hx-1,hy-1,3)
  line('#70777a',x-2,y,3,elbow,2)
  line('#70777a',3,elbow,hx-1,hy-1,2)
  line('#ffcf7c',x-2,y,3,elbow,.5)
  line('#b4b8ac',3,elbow,hx-1,hy-1,.5)
  line('#3f485b',3,elbow+1,hx-1,hy,.5)
  line('#825036',hx-3*dx,hy-3*dy,ax,ay,1.5)
  line('#ecc180',hx-3*dx,hy-3*dy,ax,ay,.5)
  for(const [u,v] of [[hx,hy],[a,b]]) {
    oval('#74392b',u+.5,v+.5,1.25)
    oval('#efae6e',u+.5,v,1)
    rect(sun,u,v-.75,1,.5)
    line('#a64a29',u,v+.25,u+1,v,.25)
  }
  const point=(u,v)=>[ax+u*dx-v*dy,ay+u*dy+v*dx]
  poly('#222d43',...point(-1.5,-1.5),...point(1.5,-1.5),...point(3,3),...point(-2,3))
  poly('#8596ac',...point(-1,-1),...point(1,-1),...point(2.5,3),...point(-1.5,3))
  line('#c2dbe4',...point(-1,1.75),...point(2,1.75),.75)
  line('#44516a',...point(-.75,-.5),...point(1,.25),.5)
  line('#ffe9a8',...point(.5,.75),...point(1.75,2.25),.25)
  line('#fff2c9',...point(-2,3),...point(3,3),.5)
}

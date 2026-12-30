import { strata } from './ground.js'
import { needles } from './foliage.js'
import { archX } from './anchors.js'
import { random, surface, weatherSurface } from './pixels.js'

// The tops of the far ridges disappear in the same haze as their
// foothills. Only the nearer trees resolve into individual sprays.
function pine(p,x,y,h,shade,light) {
  p.rect(shade,x,y-h,.5,h)
  for(let i=1;i<=4;i++) {
    const v=y-h+i*h*.23,r=h*i*.065
    p.poly(shade,x-r,v,x,v-h*.43,x+r,v,x,v-.5)
    if(light) p.line(light,x-r,v-.25,x,v-h*.32)
    if(p.density===4) for(const d of [-1,1]) {
      p.line(shade,x,v-h*.23,x+d*(r+.5),v-.5,.5)
      p.line(light??shade,x+d*r*.5,v-h*.15,x+d*(r+.25),v+.25,.25)
    }
  }
}

function ridge(p,rand,points,base,[shadow,stone,rim,wood],trees) {
  const [start]=points[0],end=points.at(-1)[0]
  p.poly(shadow,start,base,...points.flat(),end,base)
  for(let i=1;i<points.length;i++) {
    const [a,u]=points[i-1],[b,v]=points[i]
    const slope=x=>u+(v-u)*(x-a)/(b-a)
    const mid=Math.round(a+(b-a)*rand(3,7)*.1)
    const foot=Math.min(base,slope(mid)+rand(6,16))
    if(v<=u || rand()) {
      p.poly(stone,a,u,b,v,mid+1,foot-2,mid,foot,a,Math.min(base,u+7))
      p.poly(rim,a,u,b,v,mid,Math.min(base,slope(mid)+1.5),a,Math.min(base,u+1))
    }
    for(let x=a;x<b;x+=rand(3,7)*.25) {
      const y=slope(x)
      if(base-y<2) continue
      const depth=Math.min(base-y-1,rand(2,7))
      const edge=Math.max(a,x-depth*rand(2,8)*.1)
      p.poly(rand()?stone:shadow,x,y,x+1,y+1,edge+1,y+depth*.7,edge,y+depth)
      for(let j=0;j<3;j++) {
        const z=rand(2,9)*.1,d=y+z*(base-y-1),k=rand(2,8)*.25
        p.line(j===1 && v<=u && z<.5?rim:rand()?stone:shadow,x,d,x+k,d-.25*rand(0,3),.5)
      }
      p.rect(v<=u?rim:stone,x,y-.25,.75,.5)
      const height=Math.min(trees,base-y-1)*rand(4,11)*.1
      if(height>1 && rand(0,4)) pine(p,x,y+1,height,wood,trees>4?stone:null)
      if(trees>=4 && rand()) pine(p,x,Math.min(base-1,y+height+1),height*.9,wood,null)
    }
  }
  // Broken bands of surf leave small gaps of open water between islands.
  for(let x=start;x<end;x+=rand(4,9)) {
    p.rect(shadow,x,base-.5,Math.min(end-x,rand(3,7)),.75)
    p.rect('#aeccce99',x+1,base+.25,rand(2,6),.5)
  }
}

function islands(p,width,mapped) {
  const rand=random(824),coast=random(473)
  const far=['#787990','#958b97','#c1a6a0','#736f87']
  const middle=['#4b6078','#64768a','#a49a9c','#395366']
  const near=['#2d4258','#495e71','#8d9190','#314c5b']
  // Fit the chain to the horizon, keeping the tallest distant summit
  // visible through the opening even on the narrow phone layout.
  const cx=archX(width),end=Math.round(width*.42)
  const chain=points=>points.map(([x,y])=>[Math.round(cx+(x-66)*(end-cx)/136),y])
  if(mapped) {
    ridge(p,rand,chain([[28,50],[44,39],[51,36],[57,29],[62,28],[65,24],[69,26],[77,37],
      [83,33],[96,39],[105,32],[114,29],[120,31],[132,43],[138,46],[141,50]]),50,far,2)
    ridge(p,rand,chain([[145,50],[149,41],[152,39],[154,32],[157,26],[162,25],[164,28],
      [168,32],[174,30],[180,36],[185,44],[194,47],[201,50]]),50,far,2)
    ridge(p,rand,chain([[144,51],[151,46],[162,41],[166,42],[170,39],[177,36],[181,38],
      [184,44],[191,46],[196,51]]),51,middle,4)
  }
  ridge(p,coast,chain([[31,51],[41,42],[47,39],[53,44],[61,40],[70,43],[81,49],[86,51]]),51,middle,3)
  ridge(p,coast,chain([[69,51],[83,43],[98,45],[109,38],[115,39],[119,36],[125,37],
    [130,44],[134,43],[137,48],[140,51]]),51,middle,5)
  ridge(p,coast,chain([[78,52],[89,42],[102,43],[110,46],[115,45],[119,49],[128,52]]),52,near,3)
  const cape=points=>points.map(([x,y])=>[Math.round(x*Math.min(1,cx/54)),y])
  ridge(p,coast,cape([[0,21],[7,23],[14,27],[21,26],[29,34],[34,41],[46,46],[53,52]]),52,middle,4)
  ridge(p,coast,cape([[0,26],[7,29],[11,35],[16,34],[23,40],[33,43],[44,53]]),53,near,6)
  for(const [x,y,w] of [[-5,46,16],[5,49,12],[12,51,10]]) {
    p.poly(near[0],x,53,x,y,x+w*.7,y-1,x+w,53)
    p.poly(near[1],x,y,x+w*.7,y-1,x+w*.4,y+1,x+w*.3,52)
    p.line(near[2],x,y,x+w*.5,y-.75,.5)
  }

  // The cliffs and the wide west panorama also show the opposite cape.
  // Keep the low points below the setting sun and the channel open.
  const right=points=>points.map(([x,y])=>[width-Math.round(x*width/480),y])
  ridge(p,coast,right([[161,50],[151,47],[143,44],[136,46],[127,43],[119,46],[106,50]]),50,far,2)
  ridge(p,coast,right([[115,51],[99,45],[93,41],[84,42],[76,38],[69,40],[55,36],
    [46,37],[34,29],[27,27],[21,21],[14,23],[0,17]]),51,middle,4)
  ridge(p,coast,right([[56,53],[42,46],[38,41],[28,38],[21,32],[17,33],[8,27],[0,28]]),53,near,5)
}

const deep='#17283d',dark='#22354c',slate='#354a61',face='#51657a',sun='#898b90'

// The pale, chipped edge of each bed turns away from the light at
// the split. Fine seams follow that face down to the next shelf.
function slab(p,rand,x,y,w,h,lean,lit,fine) {
  const {poly,line,rect}=p
  const rim=lit?'#dcc29b':'#81939a',top=lit?'#9c9488':'#5c7285'
  const side=lit?'#617487':'#3e536c',shade=lit?'#40546a':'#2b415a'
  const u=x+lean,v=y+h,k=x+w*.54,l=x+w*.38
  const split=u+w*.29,heel=u+w*.74
  poly('#142539',x-.5,y+1,k,y-1,x+w,y,u+w*.86,v-2,u,v+.5)
  poly(side,x,y+1,l,y+1.5,split,v-1,u,v,u+1,v-h*.4)
  poly(shade,l,y+1.5,x+w*.82,y+.5,heel,v-2,split,v-1)
  poly(dark,x+w*.84,y+.25,x+w,y,heel,v-2,split,v-1)
  poly(top,x,y+1,k,y-1,x+w,y,l,y+1.5,x+1,y+1.75)
  line(rim,x,y+1,k,y-1,.5)
  line(top,k,y-1,x+w,y,.5)
  line(deep,x+w*.83,y+1,split,v-1,.5)
  if(!fine) {
    line(shade,x+1,y+2,u,v-1,1)
    line(side,l,y+2,split,v-2,1)
    return
  }
  const knee=(l+split)/2+rand(-4,3)*.25
  strata(p,x+.75,y+2,x+w*.69,y+1.5,lean,h-3,89*x+y,true)
  const mid=y+h*.54
  poly('#1a2a3e85',l,y+1.75,knee,mid,split,v,l-1,y+h*.32)
  line(top,l-.5,y+1.75,knee-.5,mid)
  line('#182b42',knee,mid,split,v-1,.5)
  line(side,knee+.5,mid,split+.5,v-2)
  line('#d6d5bd85',x+.75,y+1.75,l,y+1.5)
  // Interrupt the long fractures with short, stepped cross cuts.
  for(let i=0;i<h*.48;i++) {
    const t=rand(22,86)/100,a=x+t*lean+w*rand(6,43)/100,b=y+h*t
    const size=rand(4,Math.round(w*2))*.25
    line(deep,a,b,a+size,b-size*.38,.5)
    line(i%3?side:top,a+.25,b+.5,a+size,b-size*.38+.5)
    rect(shade,a+.25,b-.5,size*.55,.5)
    if(i%3===0) line(rim,a,b-.25,a+size*.6,b-.25-size*.22)
  }
  for(let i=0;i<w*2;i++) {
    const t=rand(1,8)*.1,a=x+t*lean+w*rand(0,6)*.1,b=y+h*t
    rect(rand()?side:dark,a,b,rand(1,5)*.25,.25)
  }
}

function ledge(p,rand,x,y,w,h) {
  const {poly,line,rect}=p
  poly(deep,x,y,x+w*.27,y-h,x+w*.73,y-h*.85,x+w,y)
  poly(slate,x,y,x+w*.27,y-h,x+w*.59,y-h*.85,x+w*.38,y-.5)
  poly(face,x,y-.5,x+w*.27,y-h,x+w*.4,y-h,x+w*.17,y-h*.2)
  poly(dark,x+w*.46,y-.5,x+w*.67,y-h*.77,x+w*.89,y-.5)
  line(sun,x+w*.23,y-h+.5,x+w*.46,y-h)
  if(p.density===4) strata(p,x+w*.27,y-h+1,x+w*.68,y-h+1.5,-.5,h-2,3*w+h,true)
  for(let i=0;i<w;i++) {
    const a=rand(2,8)*.1,b=rand(3,8)*.1
    const u=x+w*(a*b+.45*(1-b)),v=y-h*(1-b)
    line(a<.45?face:dark,u,v,u+1.25,v-.5,.5)
    rect(i%3?'#4b7588':'#a0c2c7',x+rand(-2,w),y+rand(0,5)*.25,rand(3,13)*.25,.5)
  }
}

// Salt grass clings to pockets of soil along the tilted shelves. Keep
// a few hanging roots and patches of lichen on the sheltered side.
function turf(p,rand,x,y,w,fine) {
  const {poly,line,rect}=p
  poly('#213940',x-1,y+1,x+w*.25,y-1,x+w*.7,y-1,x+w,y+.75,x+w*.4,y+2)
  for(let i=0;i<w*2;i++) {
    const u=rand(0,4*w)*.25,a=x+u,b=y-1.25*Math.sin(Math.PI*u/w)+rand(-2,2)*.25
    const fall=rand(3,10)*.25
    rect('#304e4b',a,b,1,fall)
    rect(rand()?'#667758':'#4a6960',a,b-.5,1,1.25)
    rect(rand()?'#9b995c':'#b0a46c',a,b-.5,.75,.5)
    if(rand()) line('#e1c68e',a,b,a+.75,b-rand(2,6)*.25)
    if(!fine) continue
    if(i%3===0) {
      line('#213541',a,b+fall,a-.75,b+fall+1.25,.5)
      rect('#829056',a,b+fall-.5,.5,.75)
    }
    if(i%2===0) {
      const v=b+fall+rand(3,10)*.25
      rect('#837c52',a,v,.75,.5)
      rect('#caa75d',a-.25,v-.25,.5,.5)
    }
  }
}

// A single, wind-pruned pine rooted in the cleft on the east shoulder.
function windsweptPine(p,fine) {
  const {line,poly,rect}=p,rand=random(843)
  const bark='#253040'
  for(const [x,y,u,v,size] of [[24,18,27,15,1.5],[27,15,26,12,1.25],[26,12,30,8,1],
    [27,14,32,13,.75],[32,13,35,11,.75],[26,12,24,10,.75],[28,10,34,8,.75],[26,15,29,18,.75]]) {
    line(bark,x,y,u,v,size)
    if(fine) line('#a48265',x,y-.25,u,v-.25)
  }
  for(const [x,y,w] of [[31,12,7],[21,10,6],[25,9,6],[30,9,9],[27,7,9],[31,6,6]]) {
    poly('#172f3b',x-1,y,x+w*.32,y-2,x+w,y-.25,x+w*.35,y+1)
    poly('#37564d',x-1,y-.5,x+w*.32,y-2.25,x+w,y-.75,x+w*.4,y-.25)
    for(let i=0;i<w*2;i++) {
      const d=rand(0,w*4)*.25,a=x+d,b=y-2+Math.abs(d-w*.4)*.28+rand(-2,1)*.25
      rect(i%3?'#3e634f':'#65815a',a,b,1,.75)
      if(fine) {
        line(i%4?'#294847':'#172f3b',a,b+.75,a+.75,b+1.5,.5)
        rect(i%3?'#809153':'#c3ae66',a,b-.25,.75,.25)
        if(i%4===0) needles(p,a,b,1,.75,'#203d40','#426950','#849757')
      }
    }
  }
}

function restingGull(p,x,y,fine,tucked=false) {
  const {rect,line}=p
  line(deep,x,y,x+2.75,y-.5,.75)
  rect('#bdd0cb',x,y-.75,2,1)
  const head=x+(tucked?.5:0),top=y-(tucked?1.25:1.75)
  rect('#ffedc8',head-.5,top,1,1.25)
  if(fine) {
    line('#718795',x+.5,y-.75,x+2.5,y-.5,.5)
    rect('#ffefd3',x+.25,y-.25,1.25,.5)
    rect('#d6a168',head-1.25,top+.5,.75,.25)
    rect(deep,head-.25,top+.25)
    line('#fff0d3',x+.5,y-1,x+1.5,y-.75,.25)
    line('#35465b',x+1.5,y-.5,x+2.75,y-.75,.25)
    rect('#eaf3e9',x+2.25,y-.75,.25,.25)
  }
}

// Inside the opening only the broken lower edges pick up light from
// the water. Keep the centre clear for the three lights and far peak.
function innerRim(p,fine) {
  const {poly,line,rect}=p,r=random(813)
  poly('#101f34',-22,33,-21,25,-14,18,-6,14,1,13,9,16,15,23,9,19,3,15,-5,15,-10,17,-16,23)
  poly('#1a344b',-22,43,-21,33,-18,27,-19,35,-18,36,-20,42,-17,50)
  poly('#182b42',12,20,17,25,22,32,21,41,17,29)
  for(const [x,y,a,b] of [
    [-21,41,-19.5,35],[-21,34,-18,27],[-19,27,-15,21],[-15,21,-10,17],
    [-10,17,-5,15],[-5,15,1,14],[1,14,6,16],[7,16,11,20],[12,21,16,25],
    [16,25,18,31],[18,31,20,36],[19,37,21,43],[20,44,19,48]
  ]) {
    const d=x<0?-1:1
    const notch=r(2,9)*.25
    poly(r()?'#233951':'#293e54',x,y,a,b,a+d,b-notch,x+d*notch,y-2)
    line(y<22?'#425569':'#4a7483',x,y,(x+a)/2,(y+b)/2,.5)
    if(fine) {
      line('#15263b',x,y-.5,x+d*notch,y-1,.5)
      line('#162a41',x+d*notch,y-1,x+d*(notch-.5),y-2)
      line('#435d70',x+d*.5,y-1,x+d*notch,y-1.5)
      rect('#6c979c',x,y,.75,.25)
      for(let i=0;i<5;i++) {
        const t=r(1,8)/10,u=x+t*(a-x)+d*r(1,6)*.25,v=y+t*(b-y)-r(1,7)*.25
        line(i%3?'#1a2e47':'#415970',u,v,u+1,v-.5,.25)
      }
    }
  }
}

// Cross-bedding and a few exposed seams of pale stone on the broad faces.
function outcrop(p,x,y,w,h,lean) {
  const {line,poly,rect}=p
  const a=x+lean,b=y+h
  const fine=p.density===4
  poly('#1a2c42',x,y+1,x+w*.55,y-1,x+w,y,a+w*.5,b-1,a,b)
  poly('#425a71',x,y+1,x+w,y,a+w*.27,b-2,a,b)
  poly('#75838b',x,y+1,x+w*.55,y-1,x+w,y,x+w*.35,y+1.5)
  line(x>0 || h<7?'#90a0a4':'#c4b598',x,y+1,x+w*.55,y-1,.5)
  line('#5c7587',x,y+1,a,b-1,.75)
  if(fine) strata(p,x+.5,y+1,x+w*.55,y+1,lean,h-2,x*17+h,true)
  const r=random(173*h+x)
  for(let i=0;i<h*.65;i++) {
    const t=r(0,15)*.05,u=x+lean*t+r(0,4)*.25,v=y+2+t*(h-2),length=w*r(3,6)/10
    line(deep,u,v,u+length,v-1,.5)
    line(i===1?'#a4a69e':'#64798b',u,v+.5,u+length,v-.5,.25)
    rect('#223549',u+length,v-1,1,.75)
  }
}

function surf(p,x,y,w,h) {
  const {poly,line,rect}=p,r=random(189+w*19+x)
  poly('#172d43',x,y,x+w*.52,y-1.75,x+w*.85,y-1,x+w,y)
  line('#89989a',x+w*.25,y-h+.5,x+w*.49,y-h,.5)
  for(let i=0;i<w;i++) {
    const u=x+i,b=y-.75-r(0,3)*.25
    if(i>2 && i<w-3 && r(0,2)) {
      const v=y-r(5,Math.round(h*3))*.25
      line('#243f53',u,v,u+1,v-.5,.5)
      rect('#6d8793',u,v+.5,1,.25)
    }
    if(!r(0,3)) continue
    rect('#477585',u,b,1.5,.5)
    rect('#6ea8ac',u,y-.5,1.5,.5)
    if(r()) {
      rect('#d3e6d9',u,y-.75,r(2,7)*.25,.25)
      rect('#92c7c7',u+.5,y+.5,1,.25)
    }
  }
}

function arch(p,cx,fine) {
  const {ctx,poly,line}=p,rand=random(322)
  ctx.save()
  ctx.translate(cx,0)
  // The farther lip is visible underneath the span and along the
  // right buttress. The springing points sit well above the waterline.
  poly(deep,-47,52,-40,35,-28,16,-14,5,0,4,26,17,36,26,45,52,
    17,52,19,44,17,38,18,35,16,30,16,27,13,22,10,21,8,17,3,15,
    1,15,-1,16,-4,15,-5,16,-9,17,-10,19,-14,22,-16,27,-19,32,-18,36,-20,42,-17,52)
  poly('#293e53',4,15,10,16,19,25,24,46,19,47,19,38,17,34,17,29,12,21)
  poly(slate,13,21,19,27,21,39,19,35,17,28)
  poly('#466076',18,34,22,41,20,48,18,49,19,43)
  poly('#30445a',-19,32,-17,27,-16,30,-18,36)
  poly('#2a4057',-18,24,-13,19,-9,17,-12,20,-14,21)
  poly('#344960',-20,42,-19,38,-18,44,-18,47)
  line('#47586a',-13,20,-10,18,.5)
  line('#445b6e',16,28,17,31,.5)
  poly(dark,-48,51,-42,39,-40,39,-36,27,-32,23,-30,18,-23,14,-18,7,
    -14,6,-13,4,-6,3,-4,4,1,4,9,7,14,12,22,15,25,18,32,20,36,27,
    36,31,40,36,42,45,48,52,23,52,24,43,21,40,22,34,20,31,19,25,
    14,19,10,18,8,14,1,12,-4,13,-8,13,-15,18,-15,20,-21,28,-21,34,-23,42,-21,52)
  // Long diagonals on the two legs carry the same strata across the gap.
  poly(slate,-45,49,-35,26,-32,25,-25,16,-16,7,-7,7,-16,15,-20,18,-27,38)
  poly(slate,1,8,12,10,20,16,34,24,40,42,36,47,30,35,28,25,20,23,11,14)
  poly('#30445a',-12,16,-7,11,2,10,6,13,-1,12)
  poly('#32465a',-22,27,-26,40,-23,41,-21,34)
  for(const [x,y] of [[-12,15],[-7,13],[-5,12],[3,12],[10,16],[-20,25],[-24,37],[22,40]]) {
    line(slate,x-2,y,x+1,y-1,.5)
    line(face,x-1,y-.75,x+.25,y-1)
  }
  for(const rock of [
    [-39,36,9,13,-5,1],[-32,24,9,20,-7,1],[-25,27,5,17,-5,0],[-22,16,7,10,-4,0],
    [-28,16,9,14,-6,1],[-16,9,7,8,-4,0],[-20,8,8,11,-6,1],[-13,5,8,8,-4,1],
    [-7,6,6,6,-2,0],[-3,5,7,6,-2,1],[4,7,7,6,-1,0],[11,12,6,6,-1,0],
    [16,15,8,7,-1,1],[24,18,8,14,-1,0],[30,22,6,17,-3,1],[34,30,5,16,-1,0],
    [21,25,7,13,2,1],[26,33,7,14,-3,0],[36,38,5,10,0,1],[-28,38,6,10,-3,0],
  ]) slab(p,rand,...rock,fine)
  innerRim(p,fine)
  if(fine) {
    for(const spur of [[-36,28,5,11,-4],[-39,38,7,10,-4],[-24,32,4,12,-3],
      [-18,14,5,6,-5],[-5,10,5,4,-3],[17,19,5,7,2],[31,29,5,12,-2],[21,37,5,10,2]]) {
      outcrop(p,...spur)
    }
  }
  windsweptPine(p,fine)
  const grass=random(392)
  for(const patch of [[-37,33,5],[-28,18,7],[-19,8,4],[-14,5,8],[-6,5,5],[1,6,4],
    [13,13,4],[22,17,7],[31,26,3],[22,31,4],[-32,42,3]]) turf(p,grass,...patch,fine)
  poly(slate,-27,15,-21,14.5,-18,12,-14,12,-22,17,-27,16)
  line('#9a998b',-26,15,-21,14.75,.5)
  line('#818d92',-20,13,-15,12,.5)
  restingGull(p,-24,14.75,fine)
  restingGull(p,-18,12.5,fine,true)
  for(const [x,y,w,h] of [[-51,52,13,5],[-44,51,17,9],[-31,52,14,7],[-42,53,14,4],
    [16,51,12,4],[23,52,15,9],[33,51,12,6],[39,52,11,4],[29,53,10,4]]) {
    ledge(p,rand,x,y,w,h)
    if(fine) surf(p,x,y,w,h)
  }
  ctx.restore()
}

export function headlands(width,mapped,scale) {
  const p=scale===4?weatherSurface(width,56).fine:surface(width,56)
  p.density=scale
  islands(p,width,mapped)
  arch(p,archX(width),scale===4)
  return p
}

export { offshoreRocks, windowTide } from './skerries.js'

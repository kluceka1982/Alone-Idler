import { archX } from './anchors.js'
import { seaState } from './sea.js'
import { random, surface, weatherSurface } from './pixels.js'

// The tops of the far ridges disappear in the same haze as their
// foothills. Only the nearer trees resolve into individual sprays.
function pine(p,x,y,h,shade,light) {
  p.rect(shade,x,y-h,.5,h)
  for(let i=1;i<=4;i++) {
    const v=y-h+i*h*.23,r=h*i*.065
    p.poly(shade,x-r,v,x,v-h*.43,x+r,v,x,v-.5)
    if(light) p.line(light,x-r,v-.25,x,v-h*.32)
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

// A tilted slab has a narrow sunlit shelf, a split down one side and
// short seams following the bedding rather than the outline of the arch.
function slab(p,rand,x,y,w,h,lean,lit) {
  const {poly,line,rect}=p
  const top=lit?sun:face,side=lit?face:slate
  const u=x+lean,v=y+h
  poly(dark,x,y+1,x+w*.68,y,x+w,y+1,u+w*.7,v-1,u,v)
  poly(side,x,y+1,x+w*.69,y,x+w*.55,y+h*.38,u,v,u+1,v-h*.36)
  poly(slate,x+w*.56,y+1,x+w*.82,y+.75,u+w*.36,v-2,u,v)
  poly(top,x,y+1,x+w*.54,y-1,x+w,y,x+w*.45,y+.6,x+1,y+2)
  line(lit?'#b3a091':'#69788a',x+.5,y+.75,x+w*.54,y-1)
  line(deep,x+w*.84,y+2,u+w*.5,v-1,.5)
  for(let i=0;i<w*1.6;i++) {
    const t=rand(2,8)*.1,a=x+t*lean+w*rand(0,6)*.1,b=y+h*t
    const size=rand(2,8)*.25
    line(rand()?side:dark,a,b,a+size,b-size*.36,.5)
    if(!rand(0,3)) rect(top,a,b-.5,size*.55,.5)
  }
}

function ledge(p,rand,x,y,w,h) {
  const {poly,line,rect}=p
  poly(deep,x,y,x+w*.27,y-h,x+w*.73,y-h*.85,x+w,y)
  poly(slate,x,y,x+w*.27,y-h,x+w*.59,y-h*.85,x+w*.38,y-.5)
  poly(face,x,y-.5,x+w*.27,y-h,x+w*.4,y-h,x+w*.17,y-h*.2)
  poly(dark,x+w*.46,y-.5,x+w*.67,y-h*.77,x+w*.89,y-.5)
  line(sun,x+w*.23,y-h+.5,x+w*.46,y-h)
  for(let i=0;i<w;i++) {
    const a=rand(2,8)*.1,b=rand(3,8)*.1
    const u=x+w*(a*b+.45*(1-b)),v=y-h*(1-b)
    line(a<.45?face:dark,u,v,u+1.25,v-.5,.5)
    rect(i%3?'#4b7588':'#a0c2c7',x+rand(-2,w),y+rand(0,5)*.25,rand(3,13)*.25,.5)
  }
}

function arch(p,cx) {
  const {ctx,poly,rect,line}=p,rand=random(322)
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
  ]) slab(p,rand,...rock)
  for(const [x,y,w] of [[-36,31,5],[-28,18,7],[-19,8,5],[-14,5,9],[-6,5,6],[-1,5,6],
    [10,11,4],[19,16,6],[26,20,6],[31,26,3],[22,31,4]]) {
    for(let i=0;i<w*3;i++) {
      const u=rand(0,4*w)*.25,v=y-1.6*Math.sin(Math.PI*u/w)+rand(-2,2)*.25
      rect('#4a6060',x+u,v,.75,rand(3,8)*.25)
      rect(rand()?'#768072':'#687776',x+u,v-.5,.75,.75)
      if(rand()) line('#aba487',x+u,v-.25,x+u+.5,v-rand(2,6)*.25)
    }
  }
  for(const [x,y,w,h] of [[-51,52,13,5],[-44,51,17,9],[-31,52,14,7],[-42,53,14,4],
    [16,51,12,4],[23,52,15,9],[33,51,12,6],[39,52,11,4],[29,53,10,4]]) {
    ledge(p,rand,x,y,w,h)
  }
  ctx.restore()
}

export function headlands(width,mapped,scale) {
  const p=scale===4?weatherSurface(width,56).fine:surface(width,56)
  islands(p,width,mapped)
  arch(p,archX(width))
  return p
}

const skerries=width=>[[archX(width),10,16],[Math.round(width*.054),16,21]]

// Expose the wet foot of each rock, leaving the skyline and the horizon fixed.
export function windowTide(p,{w},rocks,frame) {
  const {ctx}=p, {foam,surf,drift}=seaState(frame)
  const depth=frame.date.drop*.6
  const brush=p.fine??p
  ctx.save()
  for(const [centre,row,width] of skerries(w)) {
    const x=rocks.x+centre,y=rocks.y+row
    const edge=y+depth,half=width*.56+depth*.7
    if(depth) {
      ctx.globalAlpha=rocks.alpha
      brush.poly('#192c40',x-width*.62,y,x+width*.51,y,x+half,edge,x-half,edge)
      brush.poly('#345063',x-width*.55,y,x-2,y,x-4,edge,x-half+2,edge)
      ctx.globalAlpha=rocks.alpha*foam
      brush.line('#86a5af',x-width*.48,y,x-3,y)
      if(depth>2) brush.rect('#577582',x+2,edge-2,4,1)
    }
    const pulse=.5+.5*Math.sin(frame.time*2.7+row)
    ctx.globalAlpha=rocks.alpha*foam*Math.min(1,.34+.34*pulse+.46*surf)
    for(let i=0;i<5;i++) {
      const a=x-half+i*half*.43+drift*pulse
      brush.rect('#deffff',a,edge+(i%2)*pulse,half*(.21+.18*pulse),1)
      if(i%2) brush.rect('#99c7dc',a-2,edge+2,3,.75)
    }
  }
  ctx.restore()
}

export function offshoreRocks(width,scale) {
  const p=scale===4?weatherSurface(width,56).fine:surface(width,56)
  const rand=random(914)
  for(const [x,y,w] of skerries(width)) {
    p.oval('#17295788',x,y+1,w*.77,1)
    ledge(p,rand,x-w*.5,y,w,5)
    ledge(p,rand,x-w*.66,y+.5,7,2)
    ledge(p,rand,x+w*.13,y+1,9,3)
  }
  return p
}

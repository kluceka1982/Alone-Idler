import { chimney, door, LAMP_Y } from './anchors.js'
import { ashlar } from './shoreStone.js'
import { lantern4 } from './pathLanterns.js'
import { towerWall4 } from './detail.js'
import { cottageWindows } from './buildings.js'
import { quarterGrid, random, surface, weatherGrid } from './pixels.js'
import { arch, fascia, gable, rivet } from './architecture.js'

// Dimensions in quarter pixels, measured from the foot of the tower.
const ink='#0b101e', iron='#222533', rim='#65717c', amber='#ffbe62', cream='#fff1bc'

function cupola({rect,line,oval,poly}) {
  const rand=random(892)
  rect(ink,-3,-152,7,60)
  rect('#c18155',-2,-150,2,43)
  for(const [y,r] of [[-139,8],[-115,16],[-100,12]]) {
    oval(ink,0,y,r,Math.ceil(r*.55))
    oval('#713b31',0,y-1,r-3,Math.floor(r*.34))
    rect('#e59055',-r+3,y-2,r-2,3)
    rect(cream,-r+4,y-2,3,2)
    rect(ink,-r+1,y+2,r*2-2,3)
  }
  // Standing seams follow the curve of the hammered copper sheets.
  const copper=['#61343a','#a75034','#ca7140','#9b4830','#72362e','#512d30','#372634','#202333']
  for(let y=-99;y<=-49;y++) {
    const t=(y+99)/50
    const radius=Math.round(12+69*Math.sqrt(1-(1-t)**1.4))
    rect(ink,-radius-3,y,radius*2+7)
    for(let i=0;i<8;i++) {
      const left=Math.round(radius*Math.sin((i-4)*Math.PI/8))
      const right=Math.round(radius*Math.sin((i-3)*Math.PI/8))
      rect(copper[i],left+1,y,right-left-2)
      if(y<-93 || y>-57) rect('#23192d66',left,y,right-left)
      rect(i<4?'#f7ad65':'#995c46',left+2,y,2)
      if(i===2 && y<-65 && y>-87) rect('#ffb86a',left+4,y,rand(1,6))
      if(!rand(0,4)) rect(rand()?'#201c2a81':'#ffb57380',left+rand(2,Math.max(2,right-left-4)),y,3)
      if(y>-64 && i>3 && rand(0,7)===0) rect('#577166',left+2,y,4,2)
    }
  }
  poly(ink,-87,-53,0,-58,88,-53,86,-41,0,-45,-86,-41)
  for(let x=-83;x<=83;x++) {
    const y=-55+Math.round(4*(x/83)**2)
    rect(x<0?'#c88051':'#65413d',x,y,1,3)
    if(x<-12) rect(amber,x,y)
    if(x%11===0) rect('#976847',x,y+5,3,3)
  }
}

function lens({rect,oval,line,glow},lit) {
  rect(ink,-73,-46,147,110)
  rect(lit?'#8f4323':'#29384b',-69,-42,139,79)
  if(lit) {
    glow(0,0,66,'#ffb537ff')
    oval('#ffc752',0,1,36,35)
    oval('#ffec87',0,0,21,30)
    oval('#fffde4',0,0,13,22)
    for(let y=-30;y<=30;y+=5) {
      const span=45-Math.round(y*y/64)
      rect('#fffdb971',-span,y,span*2,2)
      rect('#fffcea',-span+5,y,6)
    }
  } else {
    oval('#141d2e',0,1,35,33)
    oval('#35485b',0,1,30,30)
    for(let y=-23;y<30;y+=6) rect('#5b7182',-23,y,40)
  }
  for(const x of [-70,-55,-31,-12,12,31,55,70]) {
    const y=-46+Math.round(5*(x/70)**2)
    rect(ink,x-2,y,5,85)
    rect(lit?'#f19841':'#697080',x-2,y+5,1,70)
    if(x===70 || x===-12) continue
    for(const dy of [-34,-15,11]) {
      rect(lit?'#fff9c39c':'#badcee58',x+4,dy,2,13)
      if(x<55 && (dy!==-15 || x===-55)) line(lit?'#fff4b581':'#c3e8fa66',x+6,dy+10,x+12,dy+1,2)
    }
  }
  for(const h of [-24,10,31]) for(let x=-71;x<=71;x++) {
    const y=h+Math.round(4*(x/71)**2)
    rect(ink,x,y,1,3)
    rect(lit?'#eb8d40':'#617584',x,y+3)
  }
  for(let x=-67;x<68;x+=23) {
    rect(iron,x,39,20,20)
    rect(lit?'#986343':rim,x,39,18,2)
    rect('#3d4451',x+2,43,16,11)
  }
}

// The whole chamber, including the open spaces between the iron balusters,
// stays between the far and near passes of the rotating beam.
export function gallery4(p,lit) {
  const {ctx,line,rect,poly}=p
  ctx.save()
  ctx.translate(0,LAMP_Y*4)
  lens(p,lit)
  cupola(p)
  for(const x of [-91,-68,-37,0,37,68,91]) {
    const foot=x*.86
    poly(ink,x-10,68,x+10,68,foot+4,96,foot-4,96)
    line('#444052',x-4,74,foot-2,91,2)
    rect('#ad8060',x-4,76,6,2)
  }
  ctx.restore()
}

export function galleryRail4({rect,oval},lit) {
  for(let x=-112;x<=112;x++) {
    const fall=Math.round(9*(x/112)**4)
    for(const [h,depth] of [[21,4],[42,3],[59,15]]) {
      const y=h+fall
      rect(ink,x,y,1,depth)
      rect(x<0?'#9c7d68':rim,x,y)
      if(h===59) {
        rect('#343749',x,y+4,1,4)
        if(x%12===0) rect('#b99273',x,y+5,2,2)
      }
      if(lit && x>-93 && x< -23) rect(amber,x,y)
    }
  }
  for(let i=-8;i<=8;i++) {
    const x=Math.round(109*Math.sin(i*.18))
    const y=21+Math.round(9*(x/112)**4)
    rect(ink,x-2,y-2,5,42)
    rect(x<0 && lit?'#a56e43':'#4c5260',x-2,y+4,1,34)
    oval(ink,x,y,3)
    rect(lit && x<0?amber:rim,x-2,y-2,3)
    rect(ink,x-4,y+34,9,6)
  }
}

function creeper({rect,line,poly},x,y,dx,height,seed) {
  const rand=random(seed)
  let a=x,b=y
  for(let i=1;i<height;i+=4) {
    const u=x+dx*i/height+Math.sin(i*.088)*5,v=y-i
    line('#162328',a,b,u,v,3)
    line('#635330',a,b,u,v)
    a=u
    b=v
    const reach=rand(7,28)*(1-i/height*.72)
    const s=rand()?1:-1
    line('#19252a',a,b,a+s*reach,b-8,2)
    for(let j=0;j<=reach;j+=5) {
      const left=a+s*j+rand(-4,4),top=b-j*.45+rand(-6,4)
      poly('#10212a',left-6,top,left-3,top-5,left+5,top-3,left+5,top+3,left+s,top+9)
      poly(rand()?'#405438':'#254435',left-5,top,left-3,top-4,left,top-2,
        left+4,top-3,left+3,top+2,left+s,top+7,left-3,top+2)
      line('#677941',left-3,top-3,left,top,2)
      line('#8d9c4d',left,top-1,left+s,top+5)
      line('#5c773b',left+s,top+2,left+3,top)
      line('#536939',left+s,top+3,left-3,top+1)
      rect('#a5a556',left+2,top-3,2)
      if(!rand(0,3)) rect(rand()?'#be9a4e':'#919245',left-3,top-4,3,2)
    }
  }
}

function entrance(p) {
  const {ctx,rect,line,oval,glow}=p
  const rand=random(221)
  ctx.save()
  ctx.translate(door.x*4,door.y*4)
  rect('#4e3934',-39,-47,80,92)
  for(const side of [-1,1]) for(let y=-46;y<43;y+=15) {
    const x=side*34-5
    rect('#ad865e',x,y,11,14)
    rect('#ebc892',x,y,7,13)
    rect(cream,x,y,10)
  }
  rect(ink,-30,-46,61,92)
  rect('#512323',-25,-41,51,84)
  for(let x=-24;x<22;x+=24) for(const y of [-37,5]) {
    rect('#281722',x,y,22,34)
    rect('#ae5131',x+2,y+2,18,30)
    rect('#763025',x+3,y+3,17,28)
    rect('#371b25',x+3,y+3,17,4)
    for(let i=0;i<9;i++) {
      const a=x+rand(3,19),b=y+rand(7,24)
      rect(rand()?'#c4683970':'#28162482',a,b,1,rand(2,8))
    }
    rect('#d4864a',x+2,y+32,15)
  }
  for(const y of [-32,29]) {
    rect(ink,-27,y,19,4)
    rect('#986742',-26,y,15)
    oval(ink,-10,y+2,3)
    rect(amber,-11,y+1,2)
  }
  rect(ink,12,-7,9,12)
  oval('#ba752f',16,-2,4)
  rect(cream,14,-5,4,2)
  for(let j=0;j<20;j++) rect('#f1b668',rand(-22,24),rand(35,42),rand(1,4))
  for(const s of [-1,1]) {
    line(ink,s*48,-46,s*33,-22,5)
    line('#e8a65d',s*48,-46,s*33,-22,2)
  }
  // The tower uses raw texels. The shared roof works in island units.
  ctx.save()
  ctx.scale(1,1.14)
  gable(weatherGrid({...p}).fine,-10.75,0)
  ctx.restore()
  oval(ink,0,-67,13)
  oval('#ce8a41',0,-67,11)
  oval('#243743',0,-67,9)
  oval(cream,0,-72,2)
  line(amber,-1,-71,-1,-61,2)
  rect(cream,-5,-69,10,2)
  for(const d of [-1,1]) {
    line(cream,0,-62,d*5,-65,2)
    rect(amber,d*6-1,-67,2,4)
  }
  for(let i=0;i<3;i++) {
    const x=-40-4*i,y=44+i*8
    rect(ink,x,y,-2*x,8)
    rect('#8c7564',x,y,-2*x-3,6)
    rect('#d8b487',x,y,-2*x-5,3)
    rect(cream,x,y,rand(30,55))
    rect('#392934',x+rand(17,70),y+3,2,4)
  }
  ctx.restore()
  // The door lantern has its own flame, independent of the beacon.
  glow(36,-8,95,'#ff972c87')
  // A forged wall bracket reaches out from the edge of the porch.
  rect(ink,12,-60,9,23)
  rect('#3b4954',14,-59,5,20)
  line(ink,17,-43,30,-56,4)
  line(amber,18,-43,31,-56,1)
  rect(ink,14,-59,29,5)
  rect('#789390',16,-58,25,1)
  rect(amber,32,-55,9,1)
  const fine=quarterGrid(p)
  for(const y of [-14,-10.5]) rivet(fine,4,y)
  rivet(fine,10.5,-14)
  lantern4(fine,9,-2,true)
}

// The masonry is independent of lens, season, garden and viewport. Keep a
// single dry copy so a change of state never repaints each stone.
let dryTower
export function tower4(p) {
  if(!dryTower) {
    const wall=surface(288,480)
    wall.ctx.translate(148,380)
    towerWall4(wall)
    wall.rect(ink,-121,68,246,15)
    wall.rect('#605357',-118,68,241,7)
    wall.rect('#bb966d',-115,68,181,2)
    for(let i=0;i<4;i++) creeper(wall,-106+i*7,77,13+i*5,104+i*32,55+i)
    creeper(wall,-77,-38,51,63,234)
    creeper(wall,-75,-64,-16,48,31)
    entrance(wall)
    dryTower=wall.canvas
  }
  p.ctx.drawImage(dryTower,-148,-380)
}

function slateRoof(p) {
  const {rect,line,poly}=p
  const rand=random(847)
  const slate=['#243346','#334253','#3d5060','#2b3c4c','#455461']
  poly(ink,-580,-84,-493,-191,-75,-201,-67,-84)
  // Stagger the joints, following the rake at the exposed end of the roof.
  for(let row=6;row>=0;row--) {
    const left=-491-row*12
    for(let x=left;x< -95;) {
      const w=x===left && row%2?17:rand(29,40)
      const y=-185+row*14-Math.round((x-left)*.019*(1-row/7))
      const h=rand(13,15)
      poly(ink,x,y,x+w,y,x+w-12,y+h+3,x-12,y+h+3)
      poly(slate[rand(0,4)],x+2,y,x+w-1,y,x+w-12,y+h,x-10,y+h)
      line('#58697b',x+2,y+2,x-7,y+h-1)
      rect('#7e8991',x-8,y+h-1,w-5)
      rect('#14223280',x-1,y+1,w-3,4)
      for(let j=0;j<4;j++) {
        const a=x+rand(2,w-15),b=y+rand(5,11)
        rect(rand()?'#9ea2a366':'#17233482',a,b,rand(1,7))
      }
      if(!rand(0,4)) rect('#eab575',x-6,y+h-1,rand(2,7))
      x+=w
    }
  }
  for(let x=-491;x< -91;x+=30) {
    const y=-191-Math.round((x+491)*.02)
    rect(ink,x,y,31,9)
    rect('#7f4630',x+1,y+2,28,5)
    rect('#d39157',x+2,y+2,26)
    rect('#4e3130',x+23,y+4,5,3)
  }
  line(ink,-580,-88,-493,-191,5)
  line('#9a4f30',-579,-89,-493,-191,6)
  line('#ffc878',-578,-90,-492,-192,2)
  const q=quarterGrid(p)
  for(let i=0;i<5;i++) rivet(q,-143+i*4.75,-23.75-i*5.625)
  rect(ink,-580,-89,495,8)
  rect('#536472',-576,-88,484,2)
  for(let x=-542;x< -90;x+=31) {
    rect(ink,x,-87,6,13)
    rect('#715341',x,-83,3,7)
  }
  fascia(q,-83,-21.5,61,6.5)
}

function chimneyPot({rect,oval,line},x,y) {
  // Glazed clay, with an unglazed lip darkened by soot.
  rect(ink,x-8,y-18,17,20)
  rect('#78322a',x-6,y-16,13,16)
  rect('#ba502e',x-5,y-16,8,15)
  rect('#e7843c',x-5,y-15,3,14)
  rect('#ffc875',x-4,y-14,1,7)
  rect('#4e2730',x+5,y-16,2,15)
  for(const b of [y-13,y-5]) {
    rect('#4c272b',x-7,b,15,3)
    rect('#bf6135',x-6,b,11,2)
    rect('#ffb45c',x-5,b,6)
  }
  rect(ink,x-10,y-20,21,6)
  rect('#a1482e',x-8,y-19,17,4)
  line('#ee9150',x-8,y-17,x+1,y-17)
  oval(ink,x,y-20,10,3)
  oval('#e79853',x,y-20,8,2)
  oval('#251d27',x,y-20,6,1)
  rect('#f6cb86',x-6,y-19,3)
}

function flue(p,x,y) {
  const {rect,poly}=p,q=quarterGrid(p)
  poly('#101829b8',x-25,y+69,x+34,y+69,x+59,y+43,x+9,y+43)
  rect(ink,x-22,y,45,71)
  // Stagger the joints across the sunlit front and the narrow return.
  for(let row=0;row<4;row++) {
    const b=y+10+row*14,split=row%2?18:12
    const seed=x+row*29
    ashlar(q,(x-20)/4,b/4,split/4,3.5,seed)
    ashlar(q,(x-20+split)/4,b/4,(29-split)/4,3.5,seed+7)
    ashlar(q,(x+9)/4,b/4,3,3.5,seed+11)
    rect('#ffbe7655',x-19,b+1,27,11)
    rect('#ffe1ac',x-19,b+1,8+row*3)
  }
  rect('#2720377a',x+9,y+10,12,56)
  rect('#20182988',x-20,y+10,41,5)
  // Folded flashing at the slate joint.
  poly(ink,x-22,y+62,x+23,y+62,x+28,y+73,x-28,y+73)
  poly('#435668',x-20,y+64,x+21,y+64,x+25,y+70,x-25,y+70)
  rect('#809392',x-21,y+65,31,2)
  rect('#c18249',x-25,y+70,50)
  for(const dx of [-16,15]) rivet(q,(x+dx)/4,(y+67)/4)
  for(const dx of [-11,13]) chimneyPot(p,x+dx,y)
  rect(ink,x-26,y,53,11)
  rect('#783e2d',x-24,y+2,49,6)
  rect('#d37a40',x-24,y+2,35,3)
  rect('#ffcd80',x-23,y+2,29)
  rect('#4a292a',x+11,y+5,14,3)
  for(const dx of [-20,-5,9,20]) {
    rect(ink,x+dx-3,y+4,7,9)
    rect('#48736f',x+dx-2,y+5,5,6)
    rect('#b6bd93',x+dx-2,y+5,3)
    rect(amber,x+dx,y+7,2,2)
  }
}

function shutterWindow(p,x,lit=true) {
  const {rect,line,glow}=p
  const q=quarterGrid(p)
  rect('#38222a99',x-34,-39,117,78)
  for(const a of [x-32,x+53]) {
    rect(ink,a,-38,24,72)
    rect('#843f32',a+2,-36,20,68)
    rect('#bc6444',a+3,-35,2,65)
    for(const y of [-32,1]) {
      rect('#41232d',a+6,y,13,28)
      rect('#682d2a',a+8,y+3,10,24)
      for(let j=4;j<=23;j+=5) rect('#974834',a+8,y+j,10)
      rect('#ca7046',a+5,y+28,14)
    }
    for(const y of [-26,21]) {
      rect(ink,a-1,y,26,5)
      rect(rim,a,y,22)
      for(const pin of [4,18]) rivet(q,(a+pin)/4,(y+2)/4)
    }
  }
  arch(q,(x+22)/4,-12,5.25,1.5,-11.75)
  rect(ink,x-7,-43,58,77)
  rect(ink,x-8,-49,61,6)
  rect('#e5b872',x-7,-48,59,2)
  glazing4({rect,line,glow},x,lit)
  rect(ink,x-12,31,69,8)
  rect('#bc9065',x-11,31,65,4)
  rect(cream,x-10,31,54)
}

export function glazing4({rect,line,glow},x,lit=true) {
  // The fanlight shares the animated pane layer with the four lower rows.
  const middle=x+22
  for(let i=1;i<=19;i++) {
    const r=Math.round(Math.sqrt(19*19-i*i))
    rect(lit?'#d67931':'#2b415b',middle-r,-49-i,2*r+1)
    if(r>3) rect(lit?'#ffe39a':'#49687b',middle-r+3,-49-i,2*r-5)
  }
  for(const d of [-1,0,1]) {
    line('#542c29',middle-1,-52,middle+14*d-1,d?-62:-68,3)
    line('#d89046',middle,-51,middle+14*d,d?-62:-68)
  }
  rect(lit?'#733520':'#1b1b2b',x-1,-37,46,66)
  for(let i=0;i<4;i++) for(let j=0;j<4;j++) {
    const a=x+i*11+1,b=-35+j*16
    if(!lit) {
      rect('#15253a',a,b,9,13)
      rect(j<2?'#405b77':'#2b415b',a+1,b+2,7,10)
      if((i+j)%3===0) line('#85abc4',a+3,b+6,a+6,b+3)
      continue
    }
    rect('#ffac38',a,b,9,13)
    rect(i===1 || j===2?'#fff5b4':'#ffda79',a+1,b+2,7,10)
    if((i+j)%3===0) line('#fffde5',a+3,b+6,a+6,b+3)
    rect('#bd601f',a,b+13,9)
  }
  if(lit) glow(x+22,0,74,'#ff912a3b')
}

// Leave the seat at y=14 for both the keeper and the cat.
function cottageBench(p) {
  const {rect,oval,line,poly}=p
  const rand=random(442),teal='#416967',brass='#d99348'
  oval('#0a101bb0',-71.5,19.75,18.25,1.5)
  rect(ink,-84,17.5,25,1.25)
  rect('#84442e',-84,17.75,25,.5)
  for(const x of [-84,-59]) {
    const d=x<-70?1:-1
    line(ink,x-.75,15,x+2.25*d-.75,19,1.5)
    line('#925136',x-.25,15,x+2.25*d-.25,19,.5)
    rect(ink,x-1.25,8,2.5,12)
    rect('#91472e',x-.75,8.5,1.5,11)
    rect('#da8346',x-.75,8.5,.5,10.5)
    rect(ink,x-1.75,18.75,3.5,1.5)
    rect(teal,x-1.25,19,2.5,.75)
    rect('#92ada0',x-1.25,19,1.5,.25)
    rect(ink,x-1.5,7.75,3,1.25)
    rect(brass,x-1,8,2,.5)
  }

  // Worn edges, grain and knots on the two back rails and deeper seat.
  for(const [x,y,w,h] of [[-86.75,8.75,30.5,2.75],[-86.25,11.5,29.5,2.25],[-87.5,13.75,32,3]]) {
    rect(ink,x,y,w,h)
    rect('#76382b',x+.5,y+.25,w-1,h-.75)
    rect('#b55b32',x+.5,y+.5,w-1,h-1.5)
    rect('#e5914a',x+.5,y+.25,w-1,y>13?1:.5)
    rect('#ffcb77',x+.75,y+.25,w-2)
    for(let i=0;i<12;i++) {
      const a=x+rand(4,90)/4,b=y+rand(3,h*4-4)/4
      rect(rand()?'#54282a9e':'#ffb765aa',a,b,rand(3,19)/4)
    }
    const a=rand(-79,-75)+(y>10?10:0)
    oval('#6a3528',a,y+1.25,1.25,.25)
    rect('#d07c44',a-.5,y+1.25,1)
    if(y<13) for(const a of [-84,-59]) rivet(p,a,y+1.25)
  }
  // Inlaid brass star between the iron straps on the backrest.
  const x=-71.5,y=11
  for(const [color,r] of [[ink,3],[brass,2.5],['#264347',2]])
    poly(color,x-r,y,x,y-r,x+r,y,x,y+r)
  for(const d of [-1,1]) {
    poly(amber,x,y-1.5,x+d*.5,y-.5,x+d*1.5,y,x+d*.5,y+.5,x,y+1.5)
    const a=x+13.5*d
    rect(ink,a-.75,11.5,1.75,4.5)
    rect(teal,a-.5,12,1,3)
    rect(ink,a-2,11.75,4,1.5)
    rect('#79a091',a-1.75,12,3.5,.5)
    rivet(p,a,13)
    rivet(p,a,15.25)
  }
  rect(cream,x-.25,y-1,.5,1.5)
}

export function cottage4(p,roomLights) {
  const {rect}=p
  const rand=random(367)
  rect(ink,-544,-104,478,192)
  rect('#615759',-540,-92,464,172)
  for(let y=-88;y<80;y+=16) {
    for(let x=-538;x< -90;) {
      const w=Math.min(rand(23,48),-73-x)
      rect(['#c6af96','#bda890','#ae9987','#d1b598'][rand(0,3)],x,y,w-2,15)
      rect('#f1d6ac',x+1,y,w-5)
      rect('#594e5080',x,y+11,w-2,4)
      rect('#726761',x,y,1,14)
      for(let i=0;i<5;i++) {
        const a=x+rand(1,w-6),b=y+rand(3,12)
        rect('#56495388',a,b,rand(1,4))
        rect('#f2d5a998',a,b+1,2)
      }
      x+=w
    }
  }
  rect(p.gradient(-84,-48,[[0,'#1c1625d9'],[1,'#30223400']]),-540,-84,461,36)
  rect(p.gradient(40,84,[[0,'#191a2800'],[1,'#181725cf']]),-541,40,461,44)
  slateRoof(p)
  flue(p,-111*4,-53*4)
  flue(p,chimney.x*4,chimney.y*4)
  for(const [x,room] of cottageWindows) shutterWindow(p,x*4,roomLights?.[room])
  for(const [x,dx,h] of [[-528,12,164],[-512,-20,127],[-179,26,165],[-147,-23,154],[-126,-3,180]]) {
    creeper(p,x,80,dx,h,-x)
  }
  creeper(p,-171,-53,-54,34,724)
  cottageBench(quarterGrid(p))
}

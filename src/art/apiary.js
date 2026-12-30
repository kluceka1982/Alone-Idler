import { boards } from './construction.js'
import { snowTint } from './winter.js'
import { fascia } from './architecture.js'

const {round,sin}=Math
const mix=(a,b,t)=>a+(b-a)*t
const ink='#191b28',brown='#482529',grain='#9d502a',sun='#ffe8a0'

// Local coordinates are texels on the detailed (4x) island.
function brush({fine}) {
  const box=(c,x,y,w=1,h=1)=>fine.rect(c,x/4,y/4,w/4,h/4)
  const line=(c,x,y,a,b,w=1)=>fine.line(c,x/4,y/4,a/4,b/4,w/4)
  return {box,line}
}

function detailedHive(p,stage,snow) {
  const {box,line}=brush(p)
  for(const x of [-23,17]) {
    box(ink,x,-18,9,20);box('#713722',x+2,-16,5,16);box('#da8540',x+2,-10,2,9)
  }
  const first=Math.max(0,4-stage)
  box(ink,-31,-71+19*first,64,62-19*first)
  for(let i=first;i<3;i++) {
    const y=-69+i*19
    box(brown,-29,y,60,19);box(i===1?'#e79b3f':'#edb75c',-28,y+1,47,16)
    box('#ac5528',19,y+1,12,16);box('#773629',28,y+1,3,16)
    box('#ffda81',-28,y+1,47,3);box('#ffd889',-28,y+2,2,14)
    box('#9e4825',-28,y+16,47,1);box('#f09338',19,y+1,10,2)
    for(const x of [-26,16,24]) {box(brown,x,y+6,2,2);box(sun,x,y+5,1,1)}
    for(let j=0;j<4;j++) {
      const x=-24+(i*7+j*19)%31,b=y+5+(i*5+3*j)%10
      box('#ae552555',x,b,4+j*2);box('#ffeb9077',x+2,b+1,4+j)
    }
    if(i<2) {
      box(sun,-13,y+8,18,4);box(grain,-14,y+7,20,4);box(brown,-12,y+7,16,2)
      box('#793828',21,y+9,6,2)
    }
  }
  if(stage===5) {
    box('#8b492a',-23,-32,37,11);box(ink,-21,-31,33,10)
    box(ink,-35,-23,68,9);box('#9b4e27',-33,-21,63,5);box(sun,-33,-22,56,3);box('#f9b548',23,-22,7,3)
    for(const x of [-28,-12,-6,16])box('#be6a35',x,-21,3,1)
  }
  if(stage<4) return
  const tile=snowTint('#507982','#edfaff',snow)
  const shade=snowTint('#344d60','#b5cbe1',snow)
  box(brown,-31,-72,64,8);box('#703929',-28,-67,57,4)
  for(let i=0;i<33;i++) {
    const r=round(i*1.35)
    box(ink,-r,-100+i,r*2+3)
    if(i>3&&i<30) {
      const j=round((i-4)*1.33)
      box(tile,-j,-100+i,j*2+2)
      box(shade,round(j*.48),-100+i,round(j*.52)+2)
    }
  }
  for(let i=0;i<3;i++) {
    const y=-88+8*i,r=9+11*i
    box('#243545',-r,y,2*r+2,2);box('#96b7ab',-r,y-1,r+5)
    for(let x=-r+6;x<r-3;x+=12) {line('#253b4d',x,y-5,x-2,y-1);line('#799594',x+1,y-5,x-1,y-1)}
  }
  line('#c4ddcb',-38,-69,0,-97,2);line('#709499',2,-97,40,-69,2)
  fascia(p.fine,0,-17,10.75,4.5)
  box(ink,-4,-100,11,5);box('#aacac1',-3,-99,9,2)
}

const colors={D:'#31202a',B:'#6a3523',C:'#a05b23',A:'#e39129',Y:'#ffbd2f',L:'#ffe18a',H:'#fff6ce',E:'#201b29'}
const body=[
  '     DDDDDDDDD      ',
  '   DDLLLBDLLLDDDDD  ',
  '  DCLLLYBDYLLDBBBDD ',
  ' DAAYYYBDDYYADBEEBDD',
  ' DBAYYYBDDYYADBEHHED',
  'DDDAYYYBDDYYADBEHEED',
  ' DBAYYYBDDYYADBEEEED',
  '  DCAYYBDDYYCDBBEEBD',
  '   DCAABDBAACDBBBBD ',
  '    DCCBDCCCDDDDDD  ',
  '      DDDDDD        '
]
// Split runs at the neck so that even a continuous outline moves with the head.
const stripes=body.flatMap((row,y)=>[row.slice(0,14),row.slice(14)].flatMap((part,head)=>
  Array.from(part.matchAll(/([A-Z])\1*/g),m=>({
    colour:colors[m[1]],x:m.index+14*head-10,y:y-5,width:m[0].length,head,
  }))))

function detailedBee(p,{fold,pollen,index,walk},time,spring) {
  const {ctx}=p,{box,line}=brush(p)
  const beat=(sin(time*38+index*2)+1)/2
  function wing(far) {
    const up=(1-fold)*(.28+.72*beat),w=far?7:10
    const ox=far?1:0,dx=far?round(4*up-5*fold):round(-12+6*up),dy=-round((far?9:10)*up)-1
    ctx.save();ctx.globalAlpha*=far?.78:.93
    const shade=far?'#88b4cc':'#99c9dc'
    for(let pass=0;pass<2;pass++) for(let i=0;i<w;i++) {
      const q=i/(w-1),a=mix(ox,dx,q),b=mix(-4,-4+dy,q)
      const r=round(Math.sqrt(1-(2*q-1)**2)*(far?2:2.5))
      if(!pass) box('#344258',a-1,b-r-1,4,2*r+3)
      else {
        box(shade,a,b-r,2,2*r+1)
        box('#edffff',a,b-r,2,Math.max(1,r))
      }
    }
    line('#5687a3',ox,-4,dx,-4+dy)
    line('#d9ffff',mix(ox,dx,.4),-4+dy*.4,dx,-5+dy)
    line('#6898ae',mix(ox,dx,.6),-4+dy*.6,mix(ox,dx,.8),-2+dy*.8)
    ctx.restore()
  }
  wing(true)
  const step=walk?round(Math.sin(time*22)):0
  line(colors.D,0,3,-1-step,6)
  box(colors.A,-2-step,6,2)
  line(colors.D,-3,3,-5+step,6);line(colors.D,3,3,5-step,6)
  line(colors.D,6,-3,7,-7);line(colors.D,8,-3,11,-6);box(colors.D,11,-7,2,2)
  const nod=fold>.8&&!walk?round(sin(time*6+index)*.7):0
  for(const stripe of stripes) box(stripe.colour,stripe.x,stripe.y+stripe.head*nod,stripe.width)
  box(colors.H,-5,-3,2)
  box(colors.L,1,-2)
  box(colors.A,5,2+nod,2)
  box(colors.L,9,1+nod)
  wing(false)
  if(pollen>0) {
    ctx.globalAlpha*=pollen
    box('#652f36',-6,3,6,4);box('#652f36',-5,2,4,6)
    box(spring?'#ffe445':'#fa877e',-5,3,4,4);box(spring?'#fff39b':'#ffb8ad',-5,3,3,2);box('#ffe4be',-4,3)
    box('#ffefad',-3,5)
    box('#d57941',-5,6,2)
  }
}

// Keep the same silhouette and landing height on the original pixel grid.
function smallHive({rect,line,poly},stage,snow) {
  for(const x of [-6,4]) {
    rect(ink,x,-5,3,6)
    rect(grain,x+1,-4,1,4)
  }
  for(let i=0;i<Math.min(3,stage-1);i++) {
    const y=-8-i*5
    rect(ink,-8,y,16,6)
    rect(i===1?'#e79b3f':'#edb75c',-7,y+1,14,4)
    rect('#ac5528',5,y+1,2,4)
    rect(sun,-7,y+1,12)
    if(i) rect(grain,-4,y+2,5)
  }
  if(stage<4) return
  poly(ink,-11,-16,0,-25,12,-16)
  poly(snowTint('#507982','#edfaff',snow),-9,-17,0,-24,10,-17)
  line('#c4ddcb',-9,-17,0,-24)
  rect('#344d60',-4,-20,9)
  rect('#344d60',-7,-18,15)
  if(stage===5) {
    rect(ink,-5,-8,8,3)
    rect(brown,-9,-5,18,2)
    rect(sun,-8,-5,15)
  }
}

export function hive(p,x,y,stage,snow) {
  if(stage===1) return boards(p,x-6,y,10)
  p.ctx.save()
  p.ctx.translate(x,y)
  if(p.fine) detailedHive(p,stage,snow)
  else smallHive(p,stage,snow)
  p.ctx.restore()
}

function smallBee({rect,ctx},{fold,pollen,index},time,spring) {
  rect(colors.D,-2,-1,5,2)
  rect(colors.D,-1,1,3)
  rect('#ffb526',-2,-1,1,2)
  rect(colors.Y,0,-1,1,2)
  rect(colors.H,2,-1)
  if(fold>.65) rect('#cce8ec',-2,-2,3)
  else {
    const high=sin(time*38+index*2)>0
    rect('#99c9dc',1,high?-3:-2,1,high?2:1)
    rect('#edffff',-1,high?-3:-2,2,high?2:1)
  }
  if(pollen>0) {
    ctx.globalAlpha*=pollen
    rect(spring?'#ffe445':'#f39eaa',-2,1,2)
  }
}

export function drawBee(p,bee,frame) {
  const {ctx}=p,scale=p.fine?4:1
  ctx.save()
  ctx.translate(round(bee.x*scale)/scale,round(bee.y*scale)/scale)
  ctx.scale(bee.dir,1)
  ctx.globalAlpha=bee.opacity
  if(p.fine) detailedBee(p,bee,frame.time,frame.date.season===0)
  else smallBee(p,bee,frame.time,frame.date.season===0)
  ctx.restore()
}

import { surface } from './pixels.js'

const {sin,cos,PI,round,max,min,abs,floor,ceil,sqrt}=Math
const clamp=x=>min(1,max(0,x)),mix=(a,b,u)=>a+(b-a)*u

function dot(c,col,x,y,w=1,h=1) {
  c.fillStyle=col
  c.fillRect(round(x),round(y),w,h)
}
function stroke(c,col,x,y,X,Y,r=1) {
  const n=max(1,ceil(max(abs(X-x),abs(Y-y))))
  c.fillStyle=col
  for(let i=0;i<=n;i++)c.fillRect(round(mix(x,X,i/n)),round(mix(y,Y,i/n)),r,r)
}
function oval(c,col,x,y,w,h) {
  for(let i=-h;i<=h;i++) {
    const r=floor(w*sqrt(1-(i/(h+.35))**2))
    dot(c,col,x-r,y+i,2*r+1)
  }
}

// Reuse the falloff at all sizes, including the reflection on a perch.
const lights=new Map()
function radiance(c,x,y,r,tint,alpha,flat=1) {
  if(alpha<.005 || r<.1) return
  if(!lights.has(tint)) {
    const {ctx,canvas}=surface(96,96)
    const wash=ctx.createRadialGradient(48,48,0,48,48,48)
    wash.addColorStop(0,tint)
    wash.addColorStop(.24,tint+'ae')
    wash.addColorStop(.55,tint+'44')
    wash.addColorStop(1,tint+'00')
    ctx.fillStyle=wash
    ctx.fillRect(0,0,96,96)
    lights.set(tint,canvas)
  }
  c.save()
  c.globalCompositeOperation='screen'
  c.globalAlpha*=min(1,alpha)
  c.drawImage(lights.get(tint),x-r,y-r*flat,2*r,2*r*flat)
  c.restore()
}

const ink='#100f21',bronze='#a64c27',rind='#512f29'
const tones=[
  ['#b1ce45','#cce752','#ecff87','#ffffcd'],
  ['#f69a29','#ffb737','#ffe05b','#fff7a4'],
  ['#dfbe34','#eed342','#ffec76','#ffffc4'],
]

function wing(c,lift,back) {
  c.save()
  c.translate(2,-1)
  c.rotate(lift*(back?1.25:.82))
  c.globalAlpha*=back?.52:.87
  oval(c,'#59919c',-6,-1,6,2)
  oval(c,'#a6ccc0',-6,-1,5,1)
  stroke(c,'#f1ffd8',-10,-2,-4,-3)
  stroke(c,'#628b8b',-9,0,-1,-1)
  stroke(c,'#749988',-9,-2,-6,0)
  stroke(c,'#d7fada',-6,-1,-3,-2)
  dot(c,'#eaffde',-11,-1,2)
  c.restore()
}
function beetle(c,t,id,land,lit,hue) {
  const z=1-land,beat=sin(t*39+id*3.1)
  const reach=z*(.72+.43*beat)
  if(z>.08)wing(c,reach,true)
  for(let n=0;n<3;n++) {
    const x=3-n*3,tip=x+2-n*2+z*sin(beat+n)
    stroke(c,ink,x,1,tip,3+land)
    dot(c,'#bf873e',tip,3+land)
  }
  oval(c,ink,-2,0,6,3)
  oval(c,'#423036',-3,0,4,2)
  stroke(c,'#a5572e',-5,1,0,1)
  for(const x of [-4,-2]) {
    stroke(c,'#83523a',x,0,x+1,2)
    dot(c,'#cf954a',x+1,2)
  }
  // The lantern remains visible beneath the dark wing cases.
  oval(c,'#725327',-6,1,3,2)
  oval(c,hue[0],-6,1,2,2)
  oval(c,hue[2],-6,1,2,1)
  c.save()
  c.globalAlpha*=1-clamp(lit*1.6)
  oval(c,'#60462a',-6,1,3,2)
  stroke(c,'#b09a4c',-8,1,-6,2)
  c.restore()
  if(z>.08)wing(c,reach,false)
  c.save()
  c.translate(2,-1)
  c.rotate(z*(.26+.2*beat))
  oval(c,ink,-4,-1,5,2)
  oval(c,'#302c37',-4,-1,4,1)
  stroke(c,'#65534a',-7,-2,-4,-2)
  dot(c,'#b99261',-7,-2,2)
  stroke(c,'#997653',-5,-2,-2,-1)
  dot(c,'#e1b06b',-6,-2)
  c.restore()
  const feel=round(sin(t*3+id))
  stroke(c,ink,5,-1,8,-5+feel)
  stroke(c,ink,6,-1,10,-3+feel)
  dot(c,'#c99655',10,-3+feel)
  dot(c,'#ecba6f',8,-5+feel)
  oval(c,ink,5,0,2,2)
  dot(c,'#51404a',5,0,2)
  dot(c,'#fff2b0',6,-1)
  oval(c,rind,2,-1,3,3)
  oval(c,bronze,2,-1,2,2)
  stroke(c,'#ed8845',1,-3,3,-2)
  dot(c,'#ffc177',1,-3,2)
  dot(c,'#50212a',2,-1,2,2)
  if(lit>.02) {
    c.save()
    c.globalAlpha*=clamp(lit*1.5)
    oval(c,hue[2],-6,1,2,2)
    oval(c,hue[3],-6,1,1,1)
    dot(c,'#ffffef',-7,0,2)
    c.restore()
  }
}

// The classic grid has room for a copper collar, a wing and a lantern.
function smallBeetle(g,x,y,dir,land,lit,hue,t,id) {
  g.save()
  g.translate(round(x/4)*4,round(y/4)*4)
  g.scale(dir<0?-4:4,4)
  dot(g,ink,-2,0,4)
  dot(g,bronze,0,0)
  dot(g,lit>.12?hue[2]:rind,-2,0)
  if(land<.6) dot(g,'#b7d4be',-1,-1-round(.5+.5*sin(t*39+id)),2)
  else dot(g,'#6f513d',-1,-1)
  g.restore()
}

function firefly(g,fine,fly) {
  const {t,id,x,y,depth=1,dir=1,land=0,tilt=0,signal,opacity=1,trail=0,reflection}=fly
  if(opacity<.003)return
  const hue=tones[id%3]
  const k=depth
  const lit=signal
  const a=tilt*(1-land)+.065*sin(t*3+id)*(1-land)
  const cx=round(x*4),cy=round(y*4-land*4*k)
  const bearing=(dir<0?-1:1)*(.36+.64*abs(dir))
  const lx=cx+dir*k*(-6*cos(a)-sin(a)),ly=cy+k*(cos(a)-6*sin(a))
  const r=(17+20*sqrt(lit))*depth
  g.save()
  g.globalAlpha=opacity
  if(reflection) {
    const {x,y,r,color,alpha}=reflection
    radiance(g,4*x,4*y,4*r,color,alpha)
  }
  radiance(g,lx,ly,r*1.42,hue[0],lit*.3)
  radiance(g,lx,ly,r*.71,hue[1],lit*.44)
  if(land>.05)radiance(g,cx-dir*k*4,4*y+1,19*k,hue[1],.52*lit*land,.34)
  if(trail && lit>.4) {
    for(let i=1;i<=3;i++)radiance(g,lx-dir*i*4*k,ly+i*k,5*k,hue[1],trail*lit*(4-i)*.055)
  }
  if(!fine && depth>.51) {
    smallBeetle(g,cx,cy,dir,land,lit,hue,t,id)
  } else if(depth>.51) {
    g.save()
    g.translate(cx,cy)
    g.scale(bearing*k,k)
    g.rotate(a)
    beetle(g,t,id,land,lit,hue)
    g.restore()
  }
  radiance(g,lx,ly,10*k+2,hue[2],lit*.61)
  radiance(g,lx,ly,4.7*k,hue[3],lit)
  if(lit>.1) {
    g.globalAlpha=opacity*clamp(lit*1.45)
    const radius=max(1,round(1.55*k))
    oval(g,hue[3],lx,ly,radius,radius)
    dot(g,'#ffffee',lx,ly)
  }
  g.restore()
}

function leaves(g,t,rain,fine) {
  for(const [u,v,side] of [[61,44,1],[87,40,-1],[78,51,1]]) {
    const base=4*u+round(2*sin(t*2+u)*rain),y=4*v
    const foot=u===78?y+18:219
    stroke(g,'#15272c',base-7*side,foot,base,y-2,4)
    stroke(g,'#698340',base-6*side,foot,base+1,y-2,2)
    const leaf=(x0,y0,w,d,lean,arch,bright)=>{
      for(let i=0;i<w;i++) {
        const f=i/w,x=x0+i*d
        const Y=y0-round(arch*sin(PI*f))+round(lean*f*f)
        const h=round((w*.19)*sin(PI*f)**.68)
        dot(g,'#132b29',x,Y-h-1,1,2*h+3)
        if(h) {
          dot(g,'#203c31',x,Y,1,h+1)
          dot(g,bright?'#496638':'#38523a',x,Y-h,1,h)
          dot(g,bright?'#7d9d4f':'#61834a',x,Y-h)
          dot(g,'#5e8138',x,Y-h+1)
          if(fine) {
            const vein=i%7
            if(vein<h) {
              dot(g,'#8baa51',x,Y-vein)
              dot(g,'#44613a',x,Y+vein)
            }
            if(i%6===3) dot(g,'#c4ca71',x,Y-h)
            if(rain>.14 && i%13===7 && h>=4) {
              dot(g,'#65a5b4',x,Y-3,2,2)
              dot(g,'#f4fedc',x,Y-3)
            }
          } else if(i%8<4)dot(g,'#779749',x,Y-2-i%8)
          dot(g,'#a5ae54',x,Y)
        }
      }
    }
    leaf(base-3*side,y+12,21,-side,-8,3,false)
    if(u!==78)leaf(base-4*side,u===61?192:183,34,side,-2,0,false)
    leaf(base,y,39,side,5,8,true)
    dot(g,'#b3d3b9',base+side*22,y-14,2)
    dot(g,'#edfbd7',base+side*24,y-15)
    if(rain>.14) {
      const drop=(t*1.8+u)%1
      const b=y+6+round(drop**3*30)
      dot(g,'#a0cad4',base+38*side,b,2,3)
      dot(g,'#e9f4d8',base+38*side,b)
    }
  }
}

function grass(g,t,rain,fine) {
  for(let i=0;i<18;i++) {
    const x=282+i*4,y=197-round(6*sin(i*.36)),tip=x-5+round(3*sin(t*2+i))
    stroke(g,'#223331',x,y,tip,y-12-i%5*2,3)
    stroke(g,'#758648',x,y,tip,y-13-i%5*2)
    stroke(g,'#58673b',x,y-3,x+7,y-10-i%4*2,2)
    if(fine) {
      const top=y-13-i%5*2
      stroke(g,'#afad52',x+3,y-7,x+7,y-11-i%4*2)
      if(i%5===1) for(let j=0;j<4;j++) {
        const a=tip-j,b=top-j*2
        stroke(g,'#90743c',a,b,a+(j%2?2:-2),b-3,2)
        dot(g,'#d7c374',a+(j%2?2:-2),b-3)
      }
    }
  }
}

export function drawFireflies(p,world,scene) {
  if(!scene) return
  const {ctx}=p
  ctx.save()
  ctx.translate(world.x,world.y)
  ctx.scale(.25,.25)
  function patch({x,y,t,opacity,rain,width=1},paint) {
    ctx.save()
    ctx.translate((x+87*(1-width))*4,y*4)
    ctx.scale(width,1)
    ctx.globalAlpha=opacity
    paint(ctx,t,rain,!!p.fine)
    ctx.restore()
  }
  if(scene.leaves) patch(scene.leaves,leaves)
  for(const fly of scene.flies) firefly(ctx,!!p.fine,fly)
  if(scene.grass) patch(scene.grass,grass)
  ctx.restore()
}

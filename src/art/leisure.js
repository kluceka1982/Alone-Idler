import { gestureAge } from '../game/diorama.js'

// Object positions share the keeper's local pixel grid in both resolutions.
// Several unequal intervals keep the hand gestures apart from the breathing.
export function leisurePose(state,layout,scene,breath) {
  const { action, place, since } = scene
  const t = state.motion ? (state.elapsed-since)/1000 : 0
  if(action==='hammock') return {task:null,action,t,...layout.hammock}
  const age = gestureAge(t,scene.tempo,false)
  const lift = age < 6 ? Math.sin(age*Math.PI/6)**2 : 0
  const jetty = place==='steg'
  const pose = {
    task:null, action, age, lift, jetty, breath,
    x:jetty ? layout.end+19 : layout.benchX, y:jetty ? 93 : 20,
    swing:jetty ? Math.round(2*Math.sin(t*1.6)*(.5+.5*Math.cos(t*.32))) : 0,
    handX:-9, handY:-9, look:Math.round(lift),
  }
  if (action==='pipe') {
    pose.handX=-10-Math.round(6*lift)
    pose.handY=-9-Math.round(4*lift)+breath
  } else if (action==='tea') {
    pose.handX=-11+Math.round(lift)
    pose.handY=-9-Math.round(5*lift)+breath
    pose.look=0
  } else if (action==='read') {
    pose.handX=-11+Math.round(4*lift)
    pose.handY=-9-Math.round(3*lift)
    pose.look=-1
  } else {
    pose.handY-=Math.round(2*lift)
  }
  // Glance up from the book or cup between hand movements.
  if(scene.tempo==='lively' && age>13 && age<17) pose.look=Math.min(1,pose.look+1)
  return pose
}

function smoke(p,x,y,age,wind) {
  if (age>10) return
  for (let i=0;i<14;i++) {
    const u=(age-i*.18)/7
    if (u<=0 || u>=1) continue
    const r=.5+u*2
    const alpha=Math.round(85*(1-u)).toString(16).padStart(2,'0')
    p.oval('#e2e4ea'+alpha,x+wind*22*u+1.6*Math.sin(u*11+age),y-17*u,r,r*.75)
  }
}

export function drawPastime(p,pose,frame) {
  const { action, breath, look, handX, handY, age, lift }=pose
  const { rect, oval, poly, line, glow }=p
  const ink='#111322', paper='#ffe0a2'
  if (action==='pipe') {
    const y=-15+breath-look
    line(ink,-10,y,-17,y+2,1.5)
    line('#854d32',-11,y,-17,y+2,.75)
    oval(ink,-19,y+2,2,2)
    rect(ink,-21,y-1,5,4)
    rect('#a04b26',-20,y,3,3)
    rect('#f6a142',-20,y,1,2)
    glow(-19,y-1,2+lift*2,'#ff934649')
    rect('#ff6929',-20,y-1,3,1)
    if (p.fine) p.fine.line('#ffdfa0',-20,y-1,-18,y-1,.5)
    if (frame.motion) smoke(p.fine??p,-19,y-2,age,frame.wind)
  } else if (action==='tea') {
    const x=handX-4,y=handY-2
    rect(ink,x,y,5,5)
    rect('#567995',x+1,y+1,3,3)
    rect('#b9dae1',x+1,y+1,1,3)
    rect(paper,x,y,5,1)
    if (p.fine) {
      p.fine.rect('#78301a',x+.5,y,4,.5)
      p.fine.rect('#fff8d5',x+4.5,y+1,1.25,2)
    }
    if (frame.motion && lift<.2) smoke(p.fine??p,x+2,y,age%12,frame.wind*.55)
  } else if (action==='read') {
    poly(ink,-18,-14,-12,-12,-6,-13,-7,-8,-12,-7,-17,-9)
    poly(paper,-17,-13,-12,-11,-7,-12,-8,-9,-12,-8,-16,-10)
    line('#863828',-17,-10,-12,-8)
    line('#933e27',-12,-8,-7,-9)
    if (lift>.1) poly('#fff3cf',-12,-9,-12,-11,-8-8*lift,-12-3*lift)
    if (p.fine) {
      p.fine.line('#975c35',-12,-11,-12,-8,.5)
      for (const y of [-12,-11]) p.fine.line('#ba8e64',-16,y,-13,y+1)
    }
    oval('#eab06b',handX,handY,1,1)
  }
}

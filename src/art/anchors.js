export const LAMP_X = 0
export const LAMP_Y = -112
export const door = { x: -8, y: 7 }
// The bedroom faces the garden. The two study windows overlook the bench.
export const cottageWindows=[[-120,'bedroom'],[-91,'study'],[-62,'study']]
export const stairway = [[door.x,door.y+14],[14,38],[42,50],[-19,84]]
export const stairLamp = [15,45]
export const pierLamp = [-19,83]
// The traps and the lamp post reach row 84. The front plank ends at 87.
export const pierWalkY = 86
// The outer span is for boarding. The second opening leads down the
// landing steps, centred 69 pixels from the end of the pier.
export function hasPierRope({end,landingSteps},x) {
  return x!==end && x+28<-34 && !(landingSteps && x===end+56)
}
// The near cliff hides the inner ends of the supports below the pier.
export const pierLedge = x=>Math.max(33,93-x*.32+4*Math.sin(x/22))
// Cross the planks in front of the foot lamp before turning up the steps.
export const stairRoute = [...stairway.slice(0,-1),[pierLamp[0]+4,pierWalkY]]
// The path to the arbor runs along the foot of the herb terrace.
export const arborRoute = [stairRoute[0],[-26,21],[-42,47]]
export const chimney = { x: -57, y: -59 }
export const slingDrop = 12
export const towerDepth = 42
export const moonFraction = 0.215
export const moonTravel = .03

// Keep a strip of grass between the fork in the path and the hut steps.
export function cliffMeadow({w,h,horizon}) {
  const extra=h-horizon-125
  const rise=Math.max(0,Math.min(10,Math.round((370-w)/9)))
  const drop=Math.max(0,Math.min(11,Math.round((w-550)/40)))
  const base=horizon+100+rise+drop+Math.round(extra*.67)
  // Only a deep meadow can fit the hut below the chart room.
  const space=Math.min(158,Math.max(101+Math.min(14,extra*.24),w*.28))
  const hut=Math.round(Math.min(w*.4+space,extra<46?w-72:w))
  const width=2*Math.round(Math.min(29,20+(w-276)/20))
  const x=Math.round((w*.4+hut)/2)-7
  return {hut,base,hammock:{x,y:base-18,width}}
}

// Leave the dome and the walking route clear. On narrow screens the
// chart room sits on the next ledge down from the observatory.
export function cliffChartroom({w,horizon}) {
  const dome=Math.round(w*.78)
  const narrow=w-dome<90
  const scale=narrow?1.125:1.375
  const x=narrow?w-30:dome+Math.min(78,Math.round((w-dome+36)/2))
  const y=horizon+(narrow?76:43)
  return {x,y,scale,base:y+4,path:dome,join:horizon+38}
}

// Keep the western arc continuous through midnight, even on a change of season.
export function discPositions({w,horizon},hour,elevation,scale=1) {
  const angle=hour*Math.PI/12
  const snap=n=>Math.round(n*scale)/scale
  const noonY=snap(horizon*.29)
  return {
    moonX:snap(w*(moonFraction+moonTravel*Math.sin(angle))),
    moonY:snap(horizon*(.50-.08*Math.cos(angle))),
    sunY:snap(horizon-16-(horizon-16-noonY)*elevation),
  }
}

export function nearMoon(sky,x,y) {
  return sky?.moonlight>0 && ((x-sky.moonX)/(sky.moonWidth??1))**2+(y-sky.moonY)**2<15**2
}

// Coordinates relative to the foot of the tower at the horizon.
export function coastLayout(w,h,horizon,pier,centre = Math.round(w*0.67+Math.max(0,320-w)*0.32)) {
  // Keep the entire chopping block on the wooded slope, even in portrait.
  const clearingX = Math.min(110,w-centre-27)
  const clearing = { x: clearingX, y: Math.min(-27, 6-Math.round(clearingX*0.34)) }
  // Leave the roof and the axe clear. In portrait there is only room above
  // the roof, with the left rope fastened directly to the tower.
  const hammock=clearingX<76 ? {x:37,y:-67,width:30}
    : clearingX<103 ? {x:Math.min(54,clearingX-40),y:-49,width:28}
    : {x:clearingX-51,y:-37,width:50}
  const campX = Math.min(132,w-centre-44)
  const camp = { x:campX, y:Math.round(99-campX*0.32+4*Math.sin(campX/22)) }
  const originX = Math.min(centre+12,264)
  const originY = 164
  const end = -Math.min(203,Math.round(w*0.46)) - (pier ? 14 : 0)
  const lampPost=end+Math.round((-end-30)*0.4)
  // Keep the spare coil beside the traps, clear of the nearest front post.
  const post=end+3+28*Math.round((-63-end-3)/28)
  const coilX=post<=-63?Math.max(-63,post+9):Math.min(-63,post-9)
  // Leave the post behind the cat's tail without crowding the angler.
  const pierCatX=Math.max(end+33,Math.min(end+39,lampPost-10))
  const compact=w<360
  const gardenScale=compact?.78:1
  // Fit both structures between the lamp post and the crates on a short pier.
  const rack=compact ? {x:lampPost+13,scale:.67} : {x:lampPost+18,scale:1}
  // Keep the snow on the taller gable clear of the lowest crate.
  const nets=compact ? {x:Math.min(-64,Math.max(-76,lampPost+33)),y:79,scale:.64}
    : {x:Math.max(-76,lampPost+46),y:78,scale:1}
  return {
    centre, clearing, camp, compact, originX, originY, width: originX+w-centre+16, height: originY+h-horizon+10,
    sign:{x:Math.max(clearingX,65),y:clearing.y-46},
    hammock,
    garden:{x:Math.round(-127*gardenScale),width:Math.round(52*gardenScale)},
    chartroom:{x:compact?-70:-91,y:19,scale:compact?.62:.78},
    // On the short terrace the pier lamp leaves less room below the bench.
    arbor:compact ? {x:-99,y:48} : {x:-108,y:53},
    rack,nets,
    benchX:Math.round(-71*gardenScale),
    // The cottage narrows in portrait, but the cat still needs nine pixels for her tail.
    benchCatX:Math.floor(-56*gardenScale)-9,
    end, endLamp:pier ? end+3 : null, lampPost, pierCatX, coilX, waterline: 102,
    inlet:h-horizon<136?Math.min(88,w-centre-22):null,
  }
}


export const archX = width => Math.round(width*(width<360?0.115:0.138))
export const sealRockX = (width,shift=0) => Math.round(width*.065+shift*.6)

// Leave space for the rock, camera movement and the buoy's bobbing hull.
// The channel stays in the same place when the seal dives or the season turns.
export function buoyPositions(width) {
  const arch=archX(width)
  const left=Math.max(arch-17,sealRockX(width,2)+16+6+1)
  return [left,Math.max(arch+17,left+16)]
}


export function windowScale(view,pane) {
  return pane.cameraScale ?? Math.max(Math.min(pane.width/(view.w*0.26),pane.height*0.71/49),pane.height*0.72/view.horizon)
}

// Keep all three bearings in the opening, clear of the wooden mullions.
export function signalLayout(view,pane) {
  const x=archX(view.w)
  const rows=[25,16,7]
  if(!pane) return {x,rows}
  const scale=windowScale(view,pane)
  const horizon=Math.round(pane.height*0.72-view.horizon*scale)+view.horizon*scale
  function move(value,size,divisions,offset,direction) {
    const pixel=offset+value*scale*direction
    const bar=Math.round(Math.round(pixel*divisions/size)*size/divisions)
    const clearance=3+scale*1.6
    const delta=pixel-bar
    if(Math.abs(delta)>=clearance) return value
    return value+Math.round(((delta<0?-1:1)*clearance-delta)/(scale*direction))
  }
  return {
    x:move(x,pane.width,pane.cols,0,1),
    rows:rows.map(row=>move(row,pane.height,pane.rows,horizon,-1)),
  }
}

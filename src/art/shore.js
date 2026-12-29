import { drawFixtures, drawSites, pierBands } from './construction.js'
import { drawArbor, drawHiveFlight, drawTerrace } from './terrace.js'
import { drawLanding } from './bay.js'
import { maskPierWater, shoreline, shoreLights } from './motion.js'
import { seasonalShore } from './seasons.js'
import { winterShore } from './snowfall.js'
import { clearBehind, landscapeBuffer } from './pixels.js'
import { drawGarden } from './garden.js'
import { buildingPlot } from '../game/construction.js'

// Draw on a transparent surface above the cached island. The wall, its
// plants and the arbor are behind the stair rails and the gear on the pier.
export function drawShore(front,world,state,frame,picture,terrain,tracks,garden,drawPath) {
  const {layout,x,y}=world
  const {ctx}=front,scale=front.fine?4:1
  shoreline(front,world,frame,terrain)
  if(state.plot) drawGarden(front,world,frame,state.plot,buildingPlot(state))
  seasonalShore(front,world,frame,garden,state.plot===1)
  winterShore(front,world,frame,tracks)
  drawSites(front,state,layout,picture)
  const bees=drawHiveFlight(front,state,layout,picture)
  drawArbor(front,state,layout,picture)
  shoreLights(front,world,frame,true)
  ctx.save()
  ctx.translate(x,y)
  clearBehind(front,terrain.stairs,scale)
  clearBehind(front,terrain.gear,scale)
  ctx.restore()
  shoreLights(front,world,frame)
  drawFixtures(front,state,layout,picture)
  drawPath?.()
  drawTerrace(front,state,layout,picture,bees)
}

// Reveal the original wood under the moving foreground and retain any
// snow projecting beyond it, including on an unoccupied path or pier.
export function revealEdge(p,world,mask,cover) {
  const {ctx}=p,scale=p.fine?4:1
  ctx.save()
  ctx.translate(world.x,world.y)
  clearBehind(p,mask,scale)
  if(cover && mask.snow) {
    ctx.globalAlpha=cover
    const {canvas,x,y}=mask.snow
    ctx.drawImage(canvas,x,y,canvas.width/scale,canvas.height/scale)
  }
  ctx.restore()
}

// The landing meets the water below the old pier. Use the same small
// image for the reflection and the foreground, including the moving hull.
export function landingView(sea,state,layout,frame,front,scene) {
  if(state.built.landing===undefined && !state.jobs.landing) return
  const x=layout.end+37,y=64,width=64,height=64
  const view=sea.landing=landscapeBuffer(sea.landing,width,height,sea.fine)
  view.ctx.save()
  view.ctx.translate(-frame.x-x,-frame.y-y)
  drawLanding(view,state,layout,frame,scene)
  view.ctx.translate(frame.x,frame.y)
  maskPierWater(view,layout,front)
  view.ctx.restore()
  return {canvas:view.canvas,x,y,width,height,waterline:111+frame.date.drop}
}

// The near posts hide the nets and anyone on the pier. The steps down
// to the water and the boathouse are closer still, even on an empty pier.
export function drawPierFront(p,world,state,moorings,cover,landing) {
  revealEdge(p,world,moorings,cover)
  pierBands(p,world.x+world.layout.end,world.y,state.levels.pier)
  if(landing) p.ctx.drawImage(landing.canvas,world.x+landing.x,world.y+landing.y,landing.width,landing.height)
}

import { buildingPlot } from '../game/construction.js'
import { tasks } from '../game/rules.js'
import { coastLayout } from './anchors.js'
import { drawLanding } from './bay.js'
import { drawCamp } from './campfire.js'
import { disc, headlands, headlands4, landscape, star } from './coast.js'
import { drawSites } from './construction.js'
import { fineBuildings, fineTerrain, island } from './island.js'
import { drawKeeper, drawWoodcutter, keeperPose } from './keeper.js'
import { animate, beam, createWaves, shoreline } from './motion.js'
import { createRain, createSnow, drawRain, drawSnow } from './particles.js'
import { random, surface, weatherGrid, weatherSurface } from './pixels.js'
import { seasonalShore } from './seasons.js'
import { drawTerrace } from './terrace.js'
import { bayFog, clouds, pierFog } from './weather.js'

// Frame the sky between the lettering and the tower. Keep the corresponding
// path of sunlight or moonlight on the same bearing in the water.
function paintSky(world, frame, fine) {
  const { w, h, horizon, moonPath } = world
  const { sky, date, tintAlpha } = frame
  const p = landscape(w,h,horizon,false,fine)
  const { ctx } = p
  const rand = random(176)
  const twilight = Math.max(0,1-Math.abs(Math.abs(date.hours-12)-7-date.extension)/2.8)
  p.rect(p.gradient(0,horizon,[
    [0,'#090d2d88'],[.46,'#29437e69'],[.78,'#6d559250'],[1,'#e6987750'],
  ]),0,0,w,horizon)
  ctx.globalAlpha = twilight
  p.rect(p.gradient(0,horizon,[
    [0,'#34205b00'],[.45,'#50468d11'],[.74,'#b7659166'],[.91,'#ff8b6bd9'],[1,'#ffcf88'],
  ]),0,0,w,horizon)
  for (let i=0; i<w*horizon/370; i++) {
    ctx.globalAlpha = rand(3,10)/10
    star(p,rand(1,w),rand(1,Math.floor(horizon*.72)),'#fff5ce',!rand(0,14))
  }
  if (sky.daylight) {
    ctx.globalAlpha = sky.daylight
    ctx.drawImage(landscape(w,h,horizon,true,fine).canvas,0,0,w,h)
  }
  ctx.globalAlpha = tintAlpha
  p.rect('#0c1a32',0,0,w,h)
  const sun = sky.sunAlpha > 0
  const altitude = sun ? .23+.29*sky.elevation : w <= h ? .43 : .76
  ctx.globalAlpha = (sun ? sky.sunAlpha : sky.moonAlpha)*(.35+.65*sky.direct)
  const orb = disc(!sun,date.phase,fine ? weatherSurface(68,68) : undefined)
  ctx.drawImage(orb.canvas,moonPath-38,Math.round(horizon*(1-altitude))-38,76,76)
  ctx.globalAlpha = 1
  return p
}

// Cache the expensive terrain, winter coats and buildings at native resolution.
// The same image supplies the moving reflection underneath the pier.
function paintIsland(layout, frame, state, fine) {
  const { season } = frame.date
  const { pier } = state.levels
  const lit = state.light > 0, building = buildingPlot(state)
  const terrain = fine ? fineTerrain(layout,pier,season) : island(layout,lit,pier,state.plot,building,season)
  const walls = fine ? fineBuildings(layout,lit,state.plot,building,season) : terrain
  terrain.settle?.(frame)
  if (fine) walls.settle?.(frame)
  terrain.trees.sway(frame.wind)
  const shore = (fine ? weatherSurface : surface)(layout.width,layout.height)
  const scale = fine ? 4 : 1
  function layer({canvas,x=-layout.originX,y=-layout.originY},left=x) {
    shore.ctx.drawImage(canvas,layout.originX+left,layout.originY+y,canvas.width/scale,canvas.height/scale)
  }
  layer(terrain.trees.pixels,-48)
  layer(terrain.land)
  layer(walls.house)
  layer(walls.glass)
  layer(terrain.front)
  const local = { ...frame, x:layout.originX, y:layout.originY }
  drawSites(shore,state,layout,local)
  drawTerrace(shore,state,layout,local)
  return shore.canvas
}

function drawBeam(p, ray, { light, lampX, lampY }) {
  const { ctx } = p
  const power = light.power*light.exposure
  ctx.save()
  ctx.translate(lampX+light.startX,lampY+light.startY)
  ctx.rotate(light.rotation)
  ctx.globalAlpha = power*(.94-.48*light.facing)
  ctx.drawImage(ray,0,-light.diameter/2,light.length,light.diameter)
  ctx.restore()
}

function drawGlow(p, { light, lampX, lampY, sky }) {
  const { ctx } = p
  ctx.globalAlpha = Math.min(1,light.power*(1.12-.52*sky.daylight+.28*light.facing))
  p.glow(lampX,lampY,54+24*light.facing,'#ffae4177')
  p.glow(lampX,lampY,23,'#ffe693e6')
  p.glow(lampX,lampY,10,'#fffcd6')
  ctx.globalAlpha = 1
}

export function startCoast(canvas, resolution, state, scene) {
  const { clientWidth:width, clientHeight:height } = canvas
  if (!width || !height) return
  const portrait = width <= height
  // Keep the keeper on the extended pier clear of the menu in landscape.
  const scale = portrait ? Math.min(width/310,height/570) : Math.min(width/536,height/324)
  const w = Math.ceil(width/scale), h = Math.ceil(height/scale)
  const x = Math.round(portrait ? w*.66 : Math.max(w*.75,w*.402+215))
  const y = Math.round(h*(portrait ? .44 : .56))
  const layout = coastLayout(w,h,y,state.levels.pier,x)
  const moonPath = Math.round(w*(portrait ? .19 : .48))
  const world = { w,h,x,y,horizon:y,layout,moonPath,waves:createWaves(w,h-y,x) }
  // Only the animation clock moves. No ticking, offline gains or discoveries.
  const watch = { ...state, motion:true, lightning:false, autoLeisure:false }
  const first = scene.step(0,world,watch)
  if (first.rain) world.rain = createRain(world)
  if (first.snow) world.flakes = createSnow(world)
  const fine = resolution === 4
  const p = surface(w*resolution,h*resolution,canvas)
  if (fine) weatherGrid(p)
  const { ctx } = p
  const sky = paintSky(world,first,fine)
  const bank = clouds(w,Math.round(y*.45),{
    seed:640, day:['#fff3d4','#e6e5e9','#c9d7ed','#97adcd'],
    dusk:['#f4af92','#a7778b','#62597d','#414466'],
  })
  const coast = (fine ? headlands4 : headlands)(w,state.journal?.coast!==undefined)
  const shore = paintIsland(layout,first,state,fine)
  const sea = (fine ? weatherSurface : surface)(w,h)
  const ray = state.light ? beam(resolution).canvas : null
  return delta => {
    const frame = scene.step(delta,world,watch)
    frame.sky.sunX = moonPath/w
    frame.particleStep = 2
    const { time, driftTime, sky:{ daylight } } = frame
    ctx.drawImage(sky.canvas,0,0,w,h)
    const left = Math.floor(driftTime*1.6*resolution)%(w*resolution)/resolution-w
    for (const [layer,alpha] of [[bank.dusk,1-daylight],[bank.day,daylight]]) {
      ctx.globalAlpha = alpha*frame.clouds*(1-frame.fog)
      if (ctx.globalAlpha) ctx.drawImage(layer.canvas,left,Math.round(y*.56))
    }
    ctx.globalAlpha = 1
    ctx.drawImage(coast.canvas,0,y-50,w,56)
    animate(sea,world,shore,frame)
    bayFog(sea,world,frame)
    drawRain(sea,world,frame,0)
    drawSnow(sea,world,frame,0)
    ctx.drawImage(sea.canvas,0,0,w,h)
    if (ray && frame.light.dz < 0) drawBeam(p,ray,frame)
    ctx.drawImage(shore,frame.landX,frame.landY,layout.width,layout.height)
    shoreline(p,world,frame)
    seasonalShore(p,world,frame,state.plot===1)
    drawLanding(p,state,layout,frame)
    if (state.campfire) drawCamp(p,world,frame)
    if (watch.task) watch.progress = (watch.progress+delta) % (tasks[watch.task].seconds*1000)
    const pose = keeperPose(watch,layout,time,null,frame.fire)
    if (pose.task==='wood') {
      ctx.save()
      ctx.translate(x+pose.x,y+pose.y)
      drawWoodcutter(p,pose)
      ctx.restore()
    } else drawKeeper(p,world,frame,pose)
    pierFog(p,world,frame)
    if (ray) {
      if (frame.light.dz >= 0) drawBeam(p,ray,frame)
      drawGlow(p,frame)
    }
    drawRain(p,world,frame,2)
    drawSnow(p,world,frame,2)
  }
}

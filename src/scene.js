import { signalLayout } from './art/anchors.js'
import { signals } from './game/watch.js'
import { calendar } from './game/calendar.js'
import { strand, west } from './art/discoveries.js'
import { shipping } from './art/shipping.js'
import { roomLayout } from './art/study.js'
import { createInterior } from './art/interior.js'
import { createBedroom } from './art/bedroom.js'
import { createCat, drawCoastCat } from './art/cat.js'
import { Application } from 'pixi.js'
import { surface } from './art/pixels.js'
import { towerDetail } from './art/detail.js'
import { landscape, disc } from './art/coast.js'
import { island, islandShadows } from './art/island.js'
import { houseShade, facadeLight } from './art/buildings.js'
import { surfaceLight } from './art/lighting.js'
import { atmosphere } from './art/weather.js'
import { weatherBuffer } from './art/weatherLayer.js'
import { drawWonder } from './art/wonders.js'
import { driftLeaves, driftwood, seasonalLight } from './art/seasons.js'
import { createFireflies, createParticleStep, createRain, createSnow, drawRain, drawSnow } from './art/particles.js'
import { drawKeeper, drawWoodcutter, keeperPose } from './art/keeper.js'
import { drawCamp } from './art/campfire.js'
import { beam, createWaves, animate, drawSignals, shoreline, landingLight } from './art/motion.js'
import { createSceneFrame, viewport } from './sceneFrame.js'
import { createLayers } from './layers.js'

export async function createScene(canvas, state, controls, ambience, observe) {
  const app = new Application()
  await app.init({ canvas, preference: 'canvas', antialias: false, background: '#121a39' })
  app.ticker.maxFPS = 24
  let world, ray, glow, water, tint, daylight, lastAppearance
  let sunDisc, moonDisc, updateWeather, updateGround
  let cutting
  let particles, showIsland, mirror, terrainCache
  const weatherCache={}
  const fireflies = createFireflies()
  const frame = createSceneFrame()
  const particleStep = createParticleStep()
  document.addEventListener('visibilitychange',()=>particleStep(0))
  const stepCat = createCat(calendar(state.elapsed).day)
  let room, inside, bearings, bedroom, upstairs
  const { camera } = frame
  const { layer, detail, lightLayer, placeBeam, clear, showRoom, inSight } = createLayers(app.stage)
  const game = canvas.parentElement
  game.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !state.motion || event.buttons || event.target !== canvas) return
    const bounds = canvas.getBoundingClientRect()
    camera.point((event.clientX-bounds.left)/bounds.width,(event.clientY-bounds.top)/bounds.height)
  })
  game.addEventListener('pointerleave',camera.center)
  window.addEventListener('blur',camera.center)

  function rebuild() {
    const width = canvas.clientWidth, height = canvas.clientHeight
    const view = viewport(width,height,state.levels.pier)
    if (!view) return
    const { w,h,horizon: y } = view
    const date=calendar(state.elapsed)
    world = { ...view, roomLayout: roomLayout(w,h), waves: createWaves(w,h-y,view.layout.centre) }
    if(date.season===3) world.flakes=createSnow({w,h,y})
    else world.rain=createRain({w,h,y})
    app.renderer.resize(w,h)
    clear()
    layer('sky',landscape(w,h,y))
    daylight = layer('sky',landscape(w,h,y,true))
    moonDisc=weatherBuffer(layer,'sky',68,68,view.moonX,view.moonY)
    sunDisc=weatherBuffer(layer,'sky',68,68)
    updateWeather = atmosphere((...args) => layer('weather',...args),view,state.journal?.coast!==undefined,date.season,weatherCache)
    const wash = surface(w,h)
    wash.rect(wash.gradient(0,y,[[0,'#07152288'],[0.6,'#162a4299'],[0.92,'#30445bde'],[1,'#162941aa']]),0,0,w,h)
    tint = layer('weather',wash)
    water=weatherBuffer(layer,'water',w,h)
    ray = layer('farBeam',beam())
    ray.anchor.set(0,0.5)
    const { layout } = view
    const base = island(layout,state.light>0,state.levels.pier,state.plot,state.readyAt !== null,date.season)
    mirror = surface(layout.width,layout.height)
    const terrainKey=[w,h,layout.end,date.season].join()
    if(terrainCache?.key!==terrainKey) terrainCache=null
    cutting=weatherBuffer(layer,'woodcutter',40,36)
    function mount({house,glass,shade,scale},terrain) {
      const {land,front,trees}=terrain
      const forest=layer('forest',trees.pixels)
      const shore=surface(land.canvas.width,land.canvas.height)
      const shadows=islandShadows(land.canvas,shore,terrain.bounds??layout,scale)
      const ground=layer('island',shore)
      const landing=layer('landing',front)
      const walls=layer('house',house)
      const shadow=layer('house',shade)
      const chamber=layer('gallery',glass)
      const sprites=[forest,ground,landing,walls,shadow,chamber]
      for(const sprite of sprites) sprite.scale.set(1/scale)
      function place(sprite,pixels,{x,y}) {
        sprite.position.set(x+(pixels.x??-layout.originX),y+(pixels.y??-layout.originY))
      }
      function position(current) {
        forest.position.set(current.x-48,current.landY)
        place(ground,land,current)
        place(landing,front,current)
        place(walls,house,current)
        place(shadow,house,current)
        place(chamber,glass,current)
        const {sky,rain,storm,thunderstorm,flash}=current
        shadow.alpha=(0.36*(1-sky.daylight)+0.16*(1-sky.direct)+0.08*rain+
          0.1*storm+0.15*thunderstorm)*(1-flash*0.6)
      }
      function update(current,changed) {
        if(trees.sway(current.wind*(1+current.storm))) forest.texture.source.update()
        if(shadows(current,changed)) ground.texture.source.update()
        if(changed) for(const sprite of [walls,chamber,landing]) sprite.texture.source.update()
      }
      function reflect(ctx) {
        // The wave sampler uses the unshaded island on its original grid.
        for(const {canvas,x=-layout.originX,y=-layout.originY} of [land,house,glass,front]) {
          ctx.drawImage(canvas,layout.originX+x,layout.originY+y,canvas.width/scale,canvas.height/scale)
        }
      }
      return {walls,sprites,position,update,reflect}
    }
    const original=mount({...base,shade:houseShade(base.house,layout,state.plot),scale:1},base)
    const facade=lightLayer('gallery',-138,-116,178,144)
    const landing=lightLayer('landing',layout.end-8,-10,154-layout.end,106)
    const sample=detail(original.walls,towerDetail)
    let fine,active,switched
    function reflectIsland() {
      const {ctx}=mirror
      ctx.clearRect(0,0,layout.width,layout.height)
      active.reflect(ctx)
    }
    showIsland=(scale,current)=>{
      if(scale===4 && !fine) {
        terrainCache??={key:terrainKey,pixels:base.fineTerrain()}
        fine=mount(base.fineBuildings(),terrainCache.pixels)
      }
      const next=scale===4?fine:original
      next.position(current)
      sample(scale===4?1:scale,current.x,current.y)
      if(next===active) return
      for(const sprite of original.sprites) sprite.visible=next===original
      if(fine) for(const sprite of fine.sprites) sprite.visible=next===fine
      active=next
      switched=true
      reflectIsland()
    }
    updateGround=current=>{
      const fineChanged=active===fine && terrainCache.pixels.settle(current)
      const changed=base.settle?.(current) || fineChanged
      active.update(current,changed || switched)
      const detailed=active===fine
      const levels=detailed && surfaceLight(current)
      facade(detailed,p=>facadeLight(p,layout,current,levels),current.x,current.y)
      landing(detailed,p=>landingLight(p,layout,current,levels,state.levels.pier),current.x,current.y)
      switched=false
      if(changed) reflectIsland()
    }
    const halo = surface(75,75)
    halo.glow(37,37,37,'#ffbb3c70')
    halo.glow(37,37,12,'#fff78bb0')
    glow = layer('halo',halo)
    glow.anchor.set(0.5)
    particles=weatherBuffer(layer,'foreground',w,h)
    room = null
    bedroom = null
    inside = undefined
    lastAppearance = appearance()
  }

  const appearance = () => [state.light>0,state.levels.pier>0,state.plot,state.readyAt!==null,
    calendar(state.elapsed).season,state.journal?.coast].join()
  const resize = new ResizeObserver(()=>{
    const next=viewport(canvas.clientWidth,canvas.clientHeight,state.levels.pier)
    if(next && (next.w!==world?.w || next.h!==world?.h)) rebuild()
  })
  resize.observe(canvas)

  rebuild()
  let lastProbe=-Infinity
  app.ticker.add(ticker => {
    if (!world) return
    if (appearance() !== lastAppearance) rebuild()
    const current = frame.step(ticker.deltaMS,world,state)
    current.particleStep = current.sleeping ? 4 : particleStep(state.motion && ticker.started && !document.hidden ? ticker.elapsedMS : 0)
    const { time, light, rain, sky } = current
    world.x = current.x
    world.y = current.y
    if (inside !== controls.inside || upstairs !== controls.bedroom) {
      inside = controls.inside
      upstairs = controls.bedroom
      if (upstairs) bedroom ??= createBedroom(world,layer,detail,lightLayer)
      else if (inside) {
        room ??= createInterior(world.roomLayout,layer,detail,lightLayer)
      }
      const pane=upstairs ? bedroom.pane : inside ? room.layout.pane : null
      bearings=signalLayout(world,pane)
      if(inside && !upstairs) controls.arrange(room.layout,world,bearings)
      showRoom(world,pane,upstairs)
    }
    // Both resolutions share the same simulation, trajectories and camera.
    const resolution = controls.detailScale
    if(app.renderer.resolution!==resolution) app.renderer.resize(world.w,world.h,resolution)
    const {sprite:moon,pixels:moonPixels}=moonDisc(resolution===4)
    const {sprite:sun,pixels:sunPixels}=sunDisc(resolution===4)
    // At midnight repaint only the moon, including after a resolution switch.
    if(current.date.phase!==moonPixels.phase) {
      moonPixels.phase=current.date.phase
      disc(true,moonPixels.phase,moonPixels)
      moon.anchor.set(.5)
      moon.texture.source.update()
    }
    if(!sunPixels.drawn) {
      disc(false,0,sunPixels)
      sunPixels.drawn=true
      sun.anchor.set(.5)
      sun.texture.source.update()
    }
    showIsland(resolution,current)
    if(upstairs) bedroom.showDetail(resolution,0,0,current.sleeping)
    else if(inside) room.showDetail(resolution)
    if (!inside) controls.positionDoor(current,world)
    glow.position.set(current.lampX,current.lampY)
    placeBeam(ray,light)
    ray.rotation = light.rotation
    ray.position.set(glow.x + light.startX, glow.y + light.startY)
    ray.width = light.length
    ray.height = light.diameter
    ray.alpha = light.power * light.exposure * (0.91 + 0.09*light.dz - 0.48*light.facing)
    glow.scale.set(0.7 + 0.45*light.power + 0.85*light.facing)
    glow.alpha = light.power * (0.86 + 0.14*light.dz)
    tint.alpha = current.tintAlpha
    daylight.alpha = sky.daylight
    moon.alpha = sky.moonAlpha*sky.direct
    sun.alpha = sky.sunAlpha*sky.direct
    sun.position.set(Math.round(world.w*sky.sunX),
      Math.round(world.horizon-16-(world.horizon-16-world.noonY)*sky.elevation))
    const sight=updateWeather(current,resolution)
    if (!inside) updateGround(current)
    const {pixels:sea,sprite:waterSprite}=water(resolution===4)
    animate(sea,world,mirror.canvas,current)
    seasonalLight(sea,world,current)
    drawWonder(sea,world,current)
    driftLeaves(sea,world,current,false)
    const journal=state.journal??{}
    west(sea,world,current,journal)
    if (state.buoys || state.provisions) shipping(sea,world,current,state)
    const lights=signals(state,inside)
    if(lights) drawSignals(sea,world,bearings,lights,time)
    drawRain(sea,world,current,0)
    drawRain(sea,world,current,1)
    drawSnow(sea,world,current,0)
    drawSnow(sea,world,current,1)
    waterSprite.texture.source.update()
    const pose = keeperPose(state,world.layout,time,controls.feeding,current.fire)
    const clue = inside && lights===2 && journal.cat===undefined
    const cat = stepCat(current,world.roomLayout,state.workshop?.pieces.rug?.shown,{
      camp:world.layout.camp,join:pose.atFire && !clue,inside,bedroom:upstairs,
    })
    const roomCat=cat?.place==='camp'?null:cat
    if (upstairs) {
      bedroom.draw(current,state.workshop?.pieces)
    } else if (inside) {
      const {pane}=room.layout
      if(clue && roomCat) {
        const lookingRight=state.journal.shore!==undefined
        // Keep the clue on the sill even while the cat reacts to thunder.
        Object.assign(roomCat,{x:pane.x+Math.round(pane.width*0.72),y:pane.bottom,dir:lookingRight?1:-1})
        if(!roomCat.reacting) roomCat.action=lookingRight?'sit':'watch'
      }
      room.draw(current,roomCat,journal.return!==undefined && !journal.cleared,journal,state.workshop)
    } else {
      const {pixels:front,sprite:foreground}=particles(resolution===4)
      const brightness = current.date.season===3 ? 0 : moon.alpha*Math.max(0,1-rain*2)
      front.ctx.clearRect(0,0,world.w,world.h)
      shoreline(front,world,current)
      driftwood(front,world,current)
      driftLeaves(front,world,current,true)
      strand(front,world,current,journal)
      if (state.campfire) drawCamp(front,world,current)
      const {pixels:block,sprite:cutter}=cutting(resolution===4)
      cutter.visible = pose.task==='wood'
      if (cutter.visible) {
        cutter.position.set(world.x+pose.x-12,world.y+pose.y-32)
        block.ctx.clearRect(0,0,40,36)
        block.ctx.save()
        block.ctx.translate(12,32)
        drawWoodcutter(block,pose)
        block.ctx.restore()
        cutter.texture.source.update()
      } else {
        drawKeeper(front,world,current,pose)
      }
      if(cat?.place==='camp') drawCoastCat(front,world,cat,time)
      fireflies(front,world,time,brightness,cutter.visible ? pose : null)
      drawRain(front,world,current,2)
      drawSnow(front,world,current,2)
      foreground.texture.source.update()
    }
    ambience(current,pose,inside,roomCat?.action,upstairs)
    const {wonder}=current
    if(!upstairs && wonder?.alpha>=0.5 && journal[wonder.key]===undefined &&
       Math.abs(state.elapsed-lastProbe)>=200 && !document.hidden && !document.querySelector('dialog[open]')) {
      lastProbe=state.elapsed
      if(inSight(world,current,sight,controls)) observe(wonder.key)
    }
  })
}

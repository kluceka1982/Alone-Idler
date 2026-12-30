import { windowScale } from './art/anchors.js'
import { headlandScale } from './art/lanternCamera.js'
import { detailSurface, landscapeBuffer, quarterGrid, surface } from './art/pixels.js'
import { drawWonder, halo } from './art/wonders.js'
import { Container, Sprite, Texture } from 'pixi.js'

// A beam changes planes without moving the island or its neighbours.
export function createLayers(stage) {
  const planes = {}
  for (const name of ['sky','weather','water','forest','island','woodcutter','house','farBeam','gallery','nearBeam','halo','landing','foreground','room','bedroom']) {
    planes[name] = stage.addChild(new Container({ label: name }))
  }

  function makeSprite(pixels) {
    const texture = Texture.from(pixels.canvas)
    texture.source.scaleMode = 'nearest'
    return new Sprite(texture)
  }

  function layer(plane, pixels, x=0, y=0) {
    const sprite = makeSprite(pixels)
    sprite.position.set(x,y)
    return planes[plane].addChild(sprite)
  }

  // Reflections change colour without covering discoveries in the visibility mask.
  const reflections = new WeakSet()
  function lightLayer(plane,x,y,w,h,sx=1,sy=1) {
    let p,sprite
    return (enabled,draw,dx=0,dy=0)=>{
      if(!enabled) {
        if(sprite) sprite.visible=false
        return
      }
      if(!sprite) {
        p=quarterGrid(detailSurface(x,y,w,h,4))
        p.ctx.translate(-4*x,-4*y)
        sprite=layer(plane,p)
        sprite.label='reflections'
        sprite.scale.set(sx/4,sy/4)
        reflections.add(sprite)
      }
      sprite.visible=true
      sprite.position.set(dx+x*sx,dy+y*sy)
      p.ctx.clearRect(4*x,4*y,4*w,4*h)
      p.ctx.save()
      draw(p)
      p.ctx.restore()
      sprite.texture.source.update()
      return p
    }
  }

  function placeBeam(ray, light) {
    const plane = light.dz > 0 ? planes.nearBeam : planes.farBeam
    if (ray.parent !== plane) plane.addChild(ray)
  }

  function clear() {
    // Paired panorama strips share one texture. Dispose its source once.
    const released=new Set()
    for (const plane of Object.values(planes)) {
      for (const child of plane.removeChildren()) {
        const first=!released.has(child.texture)
        released.add(child.texture)
        child.destroy({texture:first,textureSource:first})
      }
    }
  }
  // Reframe the existing sea and sky through the transparent opening in the wall.
  function showRoom(view,pane,bedroom=false,outlook=false,lantern=false) {
    planes.room.visible=!!pane && !bedroom && !outlook
    planes.bedroom.visible=bedroom
    // In the chartroom the wall is on the foreground plane. Only the
    // sky and water behind its opening use the small side-window camera.
    const side=outlook && pane
    // Leave room beneath the runner for the two rows of controls in portrait.
    const lift=lantern?Math.round(Math.max(.06*view.h,.1*view.h-.24*Math.max(0,view.h-view.w))):0
    view.lanternHorizon=view.horizon-lift
    const scale=pane ? windowScale(view,pane) : 1
    const dx=pane ? pane.x : 0
    const dy=pane ? Math.round(pane.y+pane.height*0.72-view.horizon*scale) : 0
    for(const [name,plane] of Object.entries(planes)) {
      if(name==='room' || name==='bedroom') continue
      plane.visible=lantern ? name==='sky' || name==='foreground'
        : outlook ? ['sky','weather','water','foreground'].includes(name)
        : !pane || ['sky','weather','water','nearBeam','farBeam'].includes(name)
      const fixed=side && name==='foreground'
      plane.scale.set(fixed?1:scale)
      plane.position.set(fixed?0:dx,lantern && name!=='foreground'?-lift:fixed?0:dy)
    }
    // Both walls are opaque outside their pane. Allow for the rounded
    // translation and nearest-neighbour sampling at the edges of the glass.
    view.windowBounds=pane ? {
      right:Math.ceil(pane.width/scale)+1,
      top:Math.floor((pane.y-dy)/scale)-1,
      bottom:Math.ceil((pane.y+pane.height-dy)/scale)+1,
    } : null
  }

  // Project the same weather sprites as the open panorama. The clouds
  // extend beyond the posts, while the land fits inside the window.
  function windowWeather(ctx,world,{direction,left,span,skyLeft,skyRight},scale,sight,wonder,sky) {
    const {w,horizon}=world
    ctx.save()
    for(const sprite of planes.weather.children) {
      if(!sprite.visible || !sprite.alpha) continue
      let sx=skyRight-skyLeft,sy=world.lanternHorizon/horizon,offset=skyLeft-left
      if(sprite.label==='cloud') {
        sx=.46
        sy=.65
        offset=(span-sx)*(direction==='west'?.75:.5)
      } else if(sprite.label==='headland') {
        sx=scale*headlandScale
        sy=scale
        offset=0
      } else if(sprite===sight && wonder==='halo') {
        // Use the moon's centre and scale instead of stretching the ring
        // to fit the pane like a horizon-wide weather effect.
        ctx.globalAlpha=sprite.alpha
        ctx.drawImage(sprite.texture.source.resource,
          sky.moonX*(span-scale),(sky.moonY-horizon)*.65-sky.moonY*scale,
          sprite.width*scale,sprite.height*scale)
        continue
      } else if(sprite===sight) {
        sx=span*1.35
        sy=.42
        offset=0
      }
      ctx.globalAlpha=sprite.alpha
      ctx.drawImage(sprite.texture.source.resource,
        sprite.x*sx+offset*w,(sprite.y-horizon)*sy,sprite.width*sx,sprite.height*sy)
    }
    ctx.restore()
  }

  // Only probe a new, unfaded sighting. Work on a separate alpha mask at
  // island resolution, never read back the running game's canvas.
  let mask,haloMask
  function inSight(world,frame,sky,controls) {
    const {w,h}=world
    if(mask?.canvas.width!==w || mask.canvas.height!==h) mask=surface(w,h)
    const {ctx}=mask
    ctx.clearRect(0,0,w,h)
    if(sky && frame.wonder.key==='halo') {
      // Keep the original discovery area independent of the moving disc.
      haloMask=landscapeBuffer(haloMask,w,world.horizon,sky.scale.x!==1)
      haloMask.ctx.save()
      halo(haloMask,world.moonX,world.moonY,Math.round((world.horizon-world.moonY)*.63))
      haloMask.ctx.restore()
      ctx.drawImage(haloMask.canvas,0,0,w,world.horizon)
    } else if(sky) ctx.drawImage(sky.texture.source.resource,0,0,sky.width,sky.height)
    else drawWonder(mask,world,frame,true)
    ctx.save()
    ctx.globalCompositeOperation='destination-out'
    function cover(sprite) {
      // Overlays have a base silhouette. Replacement buildings supply their
      // own alpha, sampled back onto the logical grid at the camera offset.
      if(!sprite.visible || !sprite.alpha || reflections.has(sprite)) return
      ctx.globalAlpha=sprite.alpha
      const source=sprite.texture.source.resource
      if(sprite.scale.x===1) ctx.drawImage(source,sprite.x,sprite.y)
      else ctx.drawImage(source,sprite.x,sprite.y,sprite.width,sprite.height)
    }
    if(sky) {
      const layers=planes.weather.children
      for(let i=layers.indexOf(sky)+1;i<layers.length;i++) cover(layers[i])
    }
    let area
    if(planes.room.visible) {
      const {x,y,scale}=planes.water
      ctx.setTransform(1/scale.x,0,0,1/scale.y,-x/scale.x,-y/scale.y)
      for(const sprite of planes.room.children) cover(sprite)
      const {width,height}=world.roomLayout.pane
      area=[0,Math.round((world.roomLayout.pane.y-y)/scale.y),Math.round(width/scale.x),Math.round(height/scale.y)]
    } else {
      for(const name of ['forest','island','house','landing','foreground']) {
        for(const sprite of planes[name].children) cover(sprite)
      }
      area=controls.visibleArea(world)
    }
    ctx.restore()
    const pixels=ctx.getImageData(...area).data
    let marks=0
    for(let i=3;i<pixels.length;i+=4) {
      if(pixels[i]>=48 && ++marks>=6) return true
    }
    return false
  }

  return { layer, lightLayer, placeBeam, clear, showRoom, windowWeather, inSight }
}

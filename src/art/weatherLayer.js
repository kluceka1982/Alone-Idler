import { surface, weatherSurface } from './pixels.js'

// Insert a replacement at exactly the same depth, even when the first
// switch happens after the room walls and other planes have been painted.
export function weatherLayer(layer,base,createFine,x=0,y=0) {
  const original={pixels:base,sprite:layer(base,x,y)}
  let detail
  return fine=>{
    if(fine && !detail) {
      const pixels=createFine()
      const sprite=layer(pixels,x,y)
      sprite.scale.set(.25)
      sprite.parent.setChildIndex(sprite,sprite.parent.getChildIndex(original.sprite)+1)
      detail={pixels,sprite}
    }
    original.sprite.visible=!fine
    if(detail) detail.sprite.visible=fine
    return fine?detail:original
  }
}

export function weatherBuffer(layer,plane,w,h,x=0,y=0) {
  return weatherLayer((...args)=>layer(plane,...args),surface(w,h),()=>weatherSurface(w,h),x,y)
}

// A vertical wash has identical columns. Store its full vertical detail
// once and stretch only along the uniform axis.
export function skyWash(layer,w,h,paint) {
  function make(p,width) {
    paint(p,width)
    return p
  }
  const select=weatherLayer(layer,make(surface(w,h),w),()=>make(weatherSurface(1,h),1))
  return fine=>{
    const {sprite}=select(fine)
    if(fine) sprite.width=w
    return sprite
  }
}

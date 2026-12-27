// The tooltip lives beside the transformed world, in the same CSS pixels as
// the header and toolbars. Only the active target needs to be tracked.
export function setupSceneTooltip(view) {
  const tip=view.querySelector('#scene-tip')
  const header=document.querySelector('header')
  const cards=document.getElementById('cards')
  const world=view.querySelector('#world')
  const rails=document.querySelectorAll('#bed-tools,#tower-tools,#bay-controls,#cliff-controls,#toast')
  const trial=document.getElementById('trial')

  // Static titles have already been translated. Avoid a second browser tooltip.
  for(const button of view.querySelectorAll('.spot[title]:not([data-window]),#door[title]')) {
    button.dataset.tooltip=button.title
    button.removeAttribute('title')
  }

  let active, hovered, frame
  function show(button) {
    if(active===button) return
    cancelAnimationFrame(frame)
    active?.removeAttribute('aria-describedby')
    active=button
    tip.hidden=!active
    if(!active) return
    active.setAttribute('aria-describedby',tip.id)
    position()
  }

  function position() {
    if(!active.isConnected || active.closest('[inert]') || !cards.hidden ||
        view.closest('.watching') || getComputedStyle(active).pointerEvents==='none') return show(null)
    const target=active.getBoundingClientRect()
    if(!target.width || !target.height) return show(null)
    if(tip.textContent!==active.dataset.tooltip) tip.textContent=active.dataset.tooltip
    const bounds=view.getBoundingClientRect()
    const gap=6
    const top=Math.max(bounds.top,header.getBoundingClientRect().bottom,trial.getBoundingClientRect().bottom)+gap
    let bottom=Math.min(bounds.bottom,world.getBoundingClientRect().bottom)
    for(const rail of rails) {
      const rect=rail.getBoundingClientRect()
      if(rect.height) bottom=Math.min(bottom,rect.top)
    }
    bottom-=gap
    const {width,height}=tip.getBoundingClientRect()
    // A scrollable report can temporarily fill the whole scene.
    tip.style.visibility=bottom-top<height?'hidden':''
    const centre=(target.left+target.right-width)/2
    const left=Math.max(bounds.left+gap,Math.min(centre,bounds.right-gap-width))
    const above=target.top-gap-height
    const below=target.bottom+gap
    const y=above>=top?above:below
    tip.style.left=(left-bounds.left)+'px'
    tip.style.top=(Math.max(top,Math.min(y,bottom-height))-bounds.top)+'px'
    // The camera, bottles and cat can move under a stationary pointer.
    frame=requestAnimationFrame(position)
  }

  const target=node=>node?.closest('[data-tooltip]')
  view.addEventListener('pointerover',event=>{
    hovered=target(event.target)
    if(hovered) show(hovered)
  })
  view.addEventListener('pointerout',event=>{
    if(!hovered || hovered===target(event.relatedTarget)) return
    hovered=null
    show(view.querySelector('[data-tooltip]:focus-visible'))
  })
  view.addEventListener('focusin',event=>{
    if(event.target.matches(':focus-visible')) show(target(event.target))
  })
  view.addEventListener('focusout',event=>{
    if(event.target===active) show(hovered)
  })
  view.addEventListener('pointercancel',()=>{hovered=null;show(null)})
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape') show(null)
  })
}

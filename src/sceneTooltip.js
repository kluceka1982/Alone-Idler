// One tooltip in the top layer keeps the label clear of canvas transforms,
// scrolling lists and dialog edges. Only track the currently visible target.
export function setupTooltips() {
  const tip=document.getElementById('scene-tip')
  const view=document.getElementById('view')
  const cards=document.getElementById('cards')
  const world=document.getElementById('world')
  const header=document.querySelector('header')
  const clock=document.getElementById('clock')
  const toast=document.getElementById('toast')
  const trial=document.getElementById('trial')
  const rails=document.querySelectorAll('#bed-tools,#tower-tools,#bay-controls,#cliff-controls,#toast')
  const gap=8
  let active, hovered, frame, timer, description

  function hide() {
    clearTimeout(timer)
    if(!active) return
    cancelAnimationFrame(frame)
    if(description) active.setAttribute('aria-describedby',description)
    else active.removeAttribute('aria-describedby')
    active=null
    tip.hidePopover()
  }

  function show(node) {
    clearTimeout(timer)
    if(node===active) return
    hide()
    if(!node?.isConnected) return
    active=node
    description=node.getAttribute('aria-describedby')
    node.setAttribute('aria-describedby',description ? description+' '+tip.id : tip.id)
    // Keep counters and instructions in the same readable face as their values in the UI.
    tip.toggleAttribute('data-detail',node.matches('.wallet > span, .status, #current, #sleep, #calendar td, .card, #settings.marked'))
    tip.showPopover()
    position()
  }

  function position() {
    if(!active.isConnected || active.closest('[inert],.watching') ||
        !active.dataset.tooltip || getComputedStyle(active).pointerEvents==='none') return hide()
    const target=active.getBoundingClientRect()
    if(!target.width || !target.height || target.bottom<=0 || target.top>=innerHeight) return hide()
    if(tip.textContent!==active.dataset.tooltip) tip.textContent=active.dataset.tooltip

    let top=0, bottom=innerHeight
    if(view.contains(active)) {
      if(!cards.hidden || document.querySelector('dialog[open], #light-switches:popover-open')) return hide()
      top=Math.max(view.getBoundingClientRect().top,header.getBoundingClientRect().bottom,trial.getBoundingClientRect().bottom)
      bottom=Math.min(view.getBoundingClientRect().bottom,world.getBoundingClientRect().bottom)
      for(const rail of rails) {
        const rect=rail.getBoundingClientRect()
        if(rect.height) bottom=Math.min(bottom,rect.top)
      }
    }
    const {width,height}=tip.getBoundingClientRect()
    const centre=(target.left+target.right-width)/2
    const x=Math.max(gap,Math.min(centre,innerWidth-gap-width))
    // On narrow screens the stock label can extend across the second header row.
    if(header.contains(active)) {
      const row=clock.getBoundingClientRect()
      if(x<row.right && x+width>row.left) top=row.bottom
    }
    const above=target.top-gap-height
    const y=above>=top+gap ? above : target.bottom+gap
    // Keep an incoming notice readable while the pointer rests on the toolbar.
    if(!toast.hidden && (header.contains(active) || active.closest('.toolbar'))) {
      const note=toast.getBoundingClientRect()
      if(x+width>note.left && x<note.right) bottom=Math.min(bottom,note.top)
    }
    tip.style.visibility=bottom-top<height+2*gap?'hidden':''
    tip.style.left=x+'px'
    tip.style.top=Math.max(top+gap,Math.min(y,bottom-gap-height))+'px'
    // The camera, bottles and cat can move under a stationary pointer.
    frame=requestAnimationFrame(position)
  }

  const target=node=>node?.closest?.('[data-tooltip]')
  document.addEventListener('pointerover',event=>{
    const node=target(event.target)
    if(!node || node===hovered || event.pointerType==='touch') return
    hovered=node
    if(node.matches('.spot:not([data-window]),#door')) show(node)
    else timer=setTimeout(()=>show(node),350)
  })
  document.addEventListener('pointerout',event=>{
    if(!hovered || hovered===target(event.relatedTarget)) return
    hovered=null
    show(document.querySelector('[data-tooltip]:focus-visible'))
  })
  document.addEventListener('focusin',event=>{
    if(!event.target.matches(':focus-visible')) return
    const node=target(event.target)
    // Escape restores focus to the opener while the browser is still closing
    // its popover. Wait until that operation finishes before opening the tip.
    if(node?.hasAttribute('popovertarget')) {
      hide()
      timer=setTimeout(()=>{ if(document.activeElement===node) show(node) },0)
    } else show(node)
  })
  document.addEventListener('focusout',event=>{
    if(event.target===active) show(hovered)
  })
  function dismiss() {
    hovered=null
    hide()
  }
  document.addEventListener('pointerdown',dismiss,true)
  document.addEventListener('pointercancel',dismiss)
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape') dismiss()
  })
  document.addEventListener('scroll',dismiss,true)
  window.addEventListener('blur',dismiss)
}

// The outer window stays put. Only the newly selected contents fade in.
export function fadeTab(content) {
  if (!content || document.documentElement.classList.contains('still') ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return
  content.animate([{opacity:.55},{opacity:1}],{duration:120,easing:'ease-out'})
}

// Existing gameplay checks set up their watch before navigation. Choose it on
// each visit, including reloads. The start screen has its own interaction test.
export function enterGameOnLoad() {
  window.addEventListener('load', () => {
    let entered = false
    const observer = new MutationObserver(advance)
    function advance() {
      if (!document.querySelector('main.starting')) return observer.disconnect()
      const start = document.querySelector('#loading-start:enabled')
      if (start) {
        start.click()
        for (const fade of document.querySelector('#loading-screen').getAnimations()) fade.finish()
        return
      }
      const skip = document.querySelector('#prologue[open] #prologue-skip')
      if (skip) return skip.click()
      const leaving = document.querySelector('#start-screen[inert]')
      if (leaving) {
        for (const fade of leaving.getAnimations()) if (!fade.animationName) fade.finish()
        return
      }
      const answer = document.querySelector('#storage-question[open] [value=unsure]')
      if (answer) return answer.click()
      if (entered || !document.querySelector('#new-game:enabled')) return
      entered = true
      document.querySelector('#continue-game:enabled, #new-game').click()
    }
    observer.observe(document, { subtree:true, attributes:true, attributeFilter:['open','class','disabled','inert'] })
    advance()
  })
}

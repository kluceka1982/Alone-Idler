// Existing gameplay checks set up their watch before navigation. Choose it on
// each visit, including reloads. The start screen has its own interaction test.
export function enterGameOnLoad() {
  window.addEventListener('load', () => {
    const resume = document.querySelector('#continue-game')
    if (resume) (resume.disabled ? document.querySelector('#new-game') : resume).click()
    document.querySelector('#storage-question[open] [value=unsure]')?.click()
  })
}

// Show the whole text, including passages below the fold on a phone.
export async function readEntry(page,key) {
  const entry=page.locator('[data-entry="'+key+'"]')
  await entry.evaluate(async el=>{
    const book=el.closest('dialog')
    const tabs=book.querySelector('.book-tabs')
    const paragraphs=el.querySelectorAll('p')
    const tools=book.querySelector('#reading-tools')
    const extra=book.querySelector('.archive-search') || (el.closest('#specimen') && book.querySelector('.season-tabs'))
    const header=book.querySelector('.book-bar')
    const inset=header.offsetHeight+parseFloat(getComputedStyle(header).marginBottom)+tabs.offsetHeight+
      (tools.hidden ? 0 : tools.offsetHeight+4)+(extra && getComputedStyle(extra).position==='sticky' ? extra.offsetHeight+6 : 0)
    const bounds=book.getBoundingClientRect()
    book.scrollTop+=paragraphs[0].getBoundingClientRect().top-bounds.top-inset-20
    while(paragraphs[paragraphs.length-1].getBoundingClientRect().bottom>bounds.bottom-5) {
      await new Promise(resolve=>setTimeout(resolve,1150))
      const before=book.scrollTop
      book.scrollTop+=Math.floor((book.clientHeight-inset-24)*.7)
      if(book.scrollTop===before) break
    }
  })
  await page.waitForFunction(k=>{
    const entry=document.querySelector('[data-entry="'+k+'"]')
    return entry && !entry.querySelector(':scope > .unread')
  },key)
}

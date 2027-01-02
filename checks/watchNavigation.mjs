// Follow the same visible controls with a mouse or a touchscreen.
export async function navigate(page, selector, press = target => page.click(target)) {
  if (['#plus','#minus','#zoom'].includes(selector)) {
    await press('#settings')
    await press(selector)
    await page.keyboard.press('Escape')
    return
  }
  await press(selector)
}

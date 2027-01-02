import { glyph, icon } from './art/icons.js'
import { english } from './language.js'
import { calendar, clock, DAY, DAYS_PER_SEASON, moons, nextWindow, seasons, yearEnd, yearOf } from './game/calendar.js'

const seasonIcons = ['sprout', 'sun', 'leaf', 'snowflake']
const moon = phase => glyph(['waning','new','waxing','full'][phase])

function yearRows(year, today) {
  const start = yearEnd(year - 1)
  return seasons.map((name, season) => {
    const days = Array.from({ length: DAYS_PER_SEASON }, (_, index) => {
      const { day, phase } = calendar(start + (season * DAYS_PER_SEASON + index) * DAY)
      const label = `Tag ${day} · ${moons[phase]}`
      return `<td ${day === today ? 'aria-current="date"' : ''} data-tooltip="${label}" aria-label="${label}">
        <span>${day}${moon(phase)}</span></td>`
    })
    return `<tr><th scope="row"><span>${glyph(seasonIcons[season])}${name}</span></th>${days.join('')}</tr>`
  }).join('')
}

export function setupCalendar(state) {
  const $ = id => document.getElementById(id)
  const button = $('clock'), dialog = $('calendar')
  const previous = $('previous-year'), today = $('calendar-today')
  let lastTime, viewedYear

  previous.innerHTML = glyph('next')
  $('next-year').innerHTML = glyph('next')
  $('moon-key').innerHTML = moons.map((name, phase) => `<span>${moon(phase)}${name}</span>`).join('')

  function render(year = yearOf(state.elapsed)) {
    // Follow the turn of the year unless the player is browsing another page.
    viewedYear = year === yearOf(state.elapsed) ? undefined : year
    const { day, season } = calendar(state.elapsed)
    $('calendar-year').textContent = 'Inseljahr ' + year
    previous.disabled = year === 1
    $('calendar-days').innerHTML = yearRows(year, day)
    today.disabled = !viewedYear
    today.textContent = viewedYear ? 'Zurück zu heute' : 'Heute · Tag ' + day
    const next = calendar(nextWindow(state.elapsed, date => date.season !== season))
    $('calendar-note').textContent = viewedYear ? `Heute · Tag ${day}` : `${seasons[next.season]} ab Tag ${next.day}`
  }

  button.onclick = () => {
    render()
    dialog.show()
    dialog.scrollTop = 0
  }
  previous.onclick = () => render((viewedYear ?? yearOf(state.elapsed)) - 1)
  $('next-year').onclick = () => render((viewedYear ?? yearOf(state.elapsed)) + 1)
  today.onclick = () => render()

  return function refreshClock() {
    const time = clock(state)
    const dayChanged = time.day !== lastTime?.day
    if (!dayChanged && time.time === lastTime.time && time.sun === lastTime.sun) return
    const season = seasons[time.season]
    if (dayChanged || time.sun !== lastTime.sun) {
      const sky = icon(time.sun ? 'menu-sun' : 'menu-moon')
      const date = icon($('calendar-title').dataset.symbol)
      button.innerHTML = `<span>${sky}Tag ${time.day} <i></i> <time></time></span> <span>${date}${season}</span>`
    }
    lastTime = time
    button.querySelector('time').textContent = time.time
    button.setAttribute('aria-label', `Tag ${time.day}, ${time.time}${english ? ',' : ' Uhr,'} ${season} – Inselkalender öffnen`)
    if (dayChanged && dialog.open) render(viewedYear)
  }
}

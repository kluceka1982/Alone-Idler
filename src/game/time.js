// A hidden tab, a restored page and a suspended computer can all leave a
// gap in the 100 ms clock. Focus and player input do not measure absence.
export const absenceThreshold = 15000

export function timeOptions(data = {}) {
  return {
    sharedTime: data.sharedTime === true,
    waitOnReturn: data.waitOnReturn === true,
    paused: data.paused === true,
  }
}

// Rebase before advance() so excluded time never reaches work, sleep,
// weather or the return summary. Manual pause survives every kind of return.
export function prepareTime(state, now, returning = false) {
  const gap = now - state.savedAt
  if (state.sharedTime && (returning || gap > absenceThreshold || gap < 0)) {
    state.savedAt = now
    if (state.waitOnReturn) state.paused = true
  }
  if (state.paused) state.savedAt = now
}

export function continueWatch(state, now) {
  state.savedAt = now
  state.paused = false
}

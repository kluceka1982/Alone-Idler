// Keep the most recent recommendation across intervening patches.
export function releaseInfo(entries) {
  return {
    version: entries[0].version,
    resetSince: entries.find(entry => entry.recommendReset === true)?.version ?? null,
  }
}

function isVersion(value) {
  return typeof value === 'string' && /^\d+\.\d+\.\d+$/.test(value)
}

export function newer(version, current) {
  return isVersion(version) && isVersion(current) &&
    version.localeCompare(current, 'de', { numeric: true }) > 0
}

export function recommendReset({ version, resetSince }, previous) {
  return isVersion(version) && newer(resetSince, previous) && !newer(resetSince, version)
}

export function watchUpdates(current, notify) {
  let latest = current
  let checking = false
  async function check() {
    if (checking || document.hidden) return
    checking = true
    let info
    try {
      const response = await fetch('./version.json?t=' + Date.now(), {
        cache: 'no-store', signal: AbortSignal.timeout(10000),
      })
      if (response.ok) info = await response.json()
    } catch {
      // Offline or in the middle of a deployment. Retry on the next check.
    } finally {
      checking = false
    }
    if (!newer(info?.version, latest)) return
    latest = info.version
    notify(info)
  }
  check()
  setInterval(check, 5 * 60 * 1000)
  document.addEventListener('visibilitychange', check)
  window.addEventListener('online', check)
  window.addEventListener('pageshow', event => { if (event.persisted) check() })
}

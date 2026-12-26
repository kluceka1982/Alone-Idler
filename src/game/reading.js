import { plates } from './surveys.js'

// Reading preferences are optional, including in backups from earlier watches.
export const books = ['diary','archive','log','book','album','horizon','wonders','surveys','volumes']

export function readingState(saved) {
  const index = (n,limit=Infinity) => Number.isSafeInteger(n) && n>=0 && n<limit ? n : undefined
  const keys = values => Array.isArray(values) ? values.filter(k=>typeof k==='string' && k.length<=64) : []
  const positions = {}
  for (const page of [...books,'history','bookmarks','timeline']) {
    const mark = saved?.positions?.[page]
    if (!Number.isFinite(mark?.top)) continue
    positions[page] = {
      top: Math.max(0,mark.top),
      open: keys(mark.open),
      anchor: typeof mark.anchor==='string' ? mark.anchor : '',
      offset: Number.isFinite(mark.offset) ? mark.offset : 0,
    }
  }
  return {
    page: books.includes(saved?.page) ? saved.page : 'diary',
    positions, read: keys(saved?.read), bookmarks: [...new Set(keys(saved?.bookmarks))],
    season: index(saved?.season,4), slot: index(saved?.slot,9),
    year: index(saved?.year), sheet: typeof saved?.sheet==='string' && Object.hasOwn(plates,saved.sheet)?saved.sheet:index(saved?.sheet), archiveSheet: index(saved?.archiveSheet),
    filters: {
      query: typeof saved?.filters?.query==='string' ? saved.filters.query.slice(0,120) : '',
      unreadOnly: saved?.filters?.unreadOnly===true,
      bookmarkedOnly: saved?.filters?.bookmarkedOnly===true,
      ...Object.fromEntries(['category','place','condition'].map(key=>{
        const value=saved?.filters?.[key]
        return [key,typeof value==='string' ? value : '']
      })),
      includeBooks: saved?.filters?.includeBooks===true,
    },
  }
}

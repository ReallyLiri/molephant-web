import { useCallback, useSyncExternalStore } from 'react'

const prefix = '/image/'
const locationChangeEvent = 'molephant:locationchange'

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange)
  window.addEventListener(locationChangeEvent, onChange)
  return () => {
    window.removeEventListener('popstate', onChange)
    window.removeEventListener(locationChangeEvent, onChange)
  }
}

function getOpenEntryId() {
  const { pathname } = window.location
  return pathname.startsWith(prefix) ? decodeURIComponent(pathname.slice(prefix.length)) || null : null
}

function navigate(path: string, state: unknown, replace: boolean) {
  if (replace) window.history.replaceState(state, '', path)
  else window.history.pushState(state, '', path)
  window.dispatchEvent(new Event(locationChangeEvent))
}

export function useOpenEntryId() {
  const openEntryId = useSyncExternalStore(subscribe, getOpenEntryId)

  const open = useCallback((id: string) => {
    navigate(`${prefix}${encodeURIComponent(id)}`, { openedFromGallery: true }, false)
  }, [])

  const replace = useCallback((id: string) => {
    navigate(`${prefix}${encodeURIComponent(id)}`, window.history.state, true)
  }, [])

  const close = useCallback(() => {
    if (window.history.state?.openedFromGallery) window.history.back()
    else navigate('/', null, true)
  }, [])

  return { openEntryId, open, replace, close }
}

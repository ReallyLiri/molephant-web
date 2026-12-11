const storageKey = 'molephant.lastUsed'

interface LastUsed {
  location: string
  creator: string
}

export function loadLastUsed(): Partial<LastUsed> {
  try {
    return JSON.parse(localStorage.getItem(storageKey) ?? '{}') as Partial<LastUsed>
  } catch {
    return {}
  }
}

export function saveLastUsed(lastUsed: LastUsed) {
  localStorage.setItem(storageKey, JSON.stringify(lastUsed))
}

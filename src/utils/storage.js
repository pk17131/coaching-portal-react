import { seedDB } from '../data/seedData.js'

const KEY = 'coaching_portal_db_v1'

export function getDB() {
  const raw = localStorage.getItem(KEY)
  if (!raw) {
    localStorage.setItem(KEY, JSON.stringify(seedDB))
    return structuredClone(seedDB)
  }
  try {
    // Fill in any top-level collections added by newer versions of the app,
    // so data saved by an older version doesn't crash the new screens.
    const saved = JSON.parse(raw)
    const merged = { ...structuredClone(seedDB), ...saved }
    return merged
  } catch {
    localStorage.setItem(KEY, JSON.stringify(seedDB))
    return structuredClone(seedDB)
  }
}

export function saveDB(db) {
  localStorage.setItem(KEY, JSON.stringify(db))
}

export function resetDB() {
  localStorage.setItem(KEY, JSON.stringify(seedDB))
  return structuredClone(seedDB)
}

export function uid(prefix) {
  return `${prefix}${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`
}

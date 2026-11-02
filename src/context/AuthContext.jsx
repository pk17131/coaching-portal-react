import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { getDB, saveDB } from '../utils/storage.js'

const AuthContext = createContext(null)

const SESSION_KEY = 'coaching_portal_session_v1'

export function AuthProvider({ children }) {
  const [db, setDB] = useState(() => getDB())
  const [session, setSession] = useState(() => {
    const raw = sessionStorage.getItem(SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  })

  useEffect(() => {
    saveDB(db)
  }, [db])

  const login = useCallback((role, username, password) => {
    const collection = role === 'student' ? db.students : role === 'teacher' ? db.teachers : db.admins
    const found = collection.find(
      (u) => u.username.toLowerCase() === username.trim().toLowerCase() && u.password === password
    )
    if (!found) return { ok: false, message: 'Incorrect username or password.' }
    const sess = { role, id: found.id }
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(sess))
    setSession(sess)
    return { ok: true }
  }, [db])

  const logout = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY)
    setSession(null)
  }, [])

  // Generic updater: pass a function that receives the draft db and mutates it.
  const updateDB = useCallback((mutator) => {
    setDB((prev) => {
      const next = structuredClone(prev)
      mutator(next)
      return next
    })
  }, [])

  const currentUser = (() => {
    if (!session) return null
    const collection = session.role === 'student' ? db.students : session.role === 'teacher' ? db.teachers : db.admins
    return collection.find((u) => u.id === session.id) || null
  })()

  const value = { db, session, currentUser, login, logout, updateDB }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

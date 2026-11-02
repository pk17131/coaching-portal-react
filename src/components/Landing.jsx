import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'

const ROLE_META = {
  student: { label: 'Student', creds: 'student1 / stu123' },
  teacher: { label: 'Teacher', creds: 'teacher1 / teach123' },
  admin: { label: 'Admin', creds: 'admin / admin123' },
}

export default function Landing({ onBack }) {
  const { login, db } = useAuth()
  const [role, setRole] = useState('student')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    const result = login(role, username, password)
    if (!result.ok) {
      setError(result.message)
    }
  }

  function switchRole(r) {
    setRole(r)
    setError('')
    setUsername('')
    setPassword('')
  }

  return (
    <div className="landing">
      <div className="landing-intro">
        <div className="landing-mark">
          <span className="dot" />
          Vidyalaya Desk
        </div>

        <div className="landing-headline">
          <h1>One desk for every batch, fee and test result.</h1>
          <p>
            Students track fees and upcoming tests, teachers manage notes and results,
            and admins run the whole centre — all from a single, shared record.
          </p>
        </div>

        <div className="landing-stats">
          <div>
            <strong>{db.batches.length}</strong>
            <span>Active batches</span>
          </div>
          <div>
            <strong>{db.teachers.length}</strong>
            <span>Teachers</span>
          </div>
          <div>
            <strong>{db.students.length}</strong>
            <span>Enrolled students</span>
          </div>
        </div>
      </div>

      <div className="landing-panel">
        <div className="login-card">
          {onBack && (
            <button className="back-link" onClick={onBack} type="button">
              ← Back to website
            </button>
          )}
          <div className="role-switch">
            {Object.entries(ROLE_META).map(([key, meta]) => (
              <button
                key={key}
                className={role === key ? 'active' : ''}
                onClick={() => switchRole(key)}
                type="button"
              >
                {meta.label}
              </button>
            ))}
          </div>

          <h2>{ROLE_META[role].label} sign in</h2>
          <p className="login-sub">Enter your portal credentials to continue.</p>

          {error && <div className="error-msg">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>
            <button className="btn-primary" type="submit">
              Sign in as {ROLE_META[role].label}
            </button>
          </form>

          <div className="demo-creds">
            Demo login for this role: <code>{ROLE_META[role].creds}</code>
          </div>
        </div>
      </div>
    </div>
  )
}

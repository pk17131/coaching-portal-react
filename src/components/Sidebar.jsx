import React from 'react'
import { useAuth } from '../context/AuthContext.jsx'

export default function Sidebar({ roleLabel, userName, userSub, items, active, onSelect }) {
  const { logout } = useAuth()

  return (
    <aside className="sidebar">
      <div>
        <div className="sidebar-mark">
          <span className="dot" />
          Vidyalaya Desk
        </div>
        <div className="sidebar-role">{roleLabel} portal</div>

        <div className="sidebar-user">
          <strong>{userName}</strong>
          <span>{userSub}</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {items.map((item) => (
          <button
            key={item.key}
            className={active === item.key ? 'active' : ''}
            onClick={() => onSelect(item.key)}
            type="button"
          >
            {item.label}
          </button>
        ))}
      </nav>

      <button className="sidebar-logout" onClick={logout} type="button">
        Sign out
      </button>
    </aside>
  )
}

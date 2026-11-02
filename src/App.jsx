import React, { useState } from 'react'
import { useAuth } from './context/AuthContext.jsx'
import Home from './components/Home.jsx'
import Landing from './components/Landing.jsx'
import StudentDashboard from './components/student/StudentDashboard.jsx'
import TeacherDashboard from './components/teacher/TeacherDashboard.jsx'
import AdminDashboard from './components/admin/AdminDashboard.jsx'

export default function App() {
  const { session } = useAuth()
  const [view, setView] = useState('home')

  if (session) {
    if (session.role === 'student') return <StudentDashboard />
    if (session.role === 'teacher') return <TeacherDashboard />
    if (session.role === 'admin') return <AdminDashboard />
  }

  if (view === 'login') {
    return <Landing onBack={() => setView('home')} />
  }

  return <Home onLoginClick={() => setView('login')} />
}

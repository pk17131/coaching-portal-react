import React, { useMemo, useState } from 'react'
import { useAuth } from '../../context/AuthContext.jsx'
import Sidebar from '../Sidebar.jsx'
import GallerySlider from '../GallerySlider.jsx'
import NoticeCard from '../NoticeCard.jsx'
import { fileExtLabel, formatFileSize } from '../../utils/file.js'
import { upcomingForStudent } from '../../utils/tests.js'

const NAV = [
  { key: 'overview', label: 'Overview' },
  { key: 'fees', label: 'Fees' },
  { key: 'tests', label: 'Tests' },
  { key: 'attendance', label: 'Attendance' },
  { key: 'notes', label: 'Notes' },
  { key: 'notices', label: 'Notices & events' },
  { key: 'gallery', label: 'Gallery' },
]

function FeeBadge({ status }) {
  const cls = status === 'Paid' ? 'good' : status === 'Due' ? 'bad' : 'wait'
  return <span className={`badge ${cls}`}>{status}</span>
}

export default function StudentDashboard() {
  const { db, currentUser } = useAuth()
  const [tab, setTab] = useState('overview')

  const batch = db.batches.find((b) => b.id === currentUser.batchId)
  const teacher = db.teachers.find((t) => t.id === batch?.teacherId)
  const notes = db.notes.filter((n) => n.batchId === currentUser.batchId)
  const notices = db.notices
    .filter((n) => n.batchId === null || n.batchId === currentUser.batchId)
    .sort((a, b) => new Date(b.postedOn) - new Date(a.postedOn))
  const myAttendance = db.attendance
    .filter((a) => a.batchId === currentUser.batchId)
    .map((a) => ({
      date: a.date,
      status: a.students.find((s) => s.studentId === currentUser.id)?.status || null,
    }))
    .filter((a) => a.status)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
  const daysPresent = myAttendance.filter((a) => a.status === 'Present').length

  const dueFees = currentUser.fees.filter((f) => f.status === 'Due')
  const totalDue = dueFees.reduce((sum, f) => sum + f.amount, 0)
  const upcomingTests = upcomingForStudent(db, currentUser)
  const nextTest = upcomingTests[0]
  const lastScore = [...currentUser.testScores].sort((a, b) => new Date(b.date) - new Date(a.date))[0]

  return (
    <div className="shell">
      <Sidebar
        roleLabel="Student"
        userName={currentUser.name}
        userSub={batch?.name || 'Unassigned batch'}
        items={NAV}
        active={tab}
        onSelect={setTab}
      />

      <main className="main">
        {tab === 'overview' && (
          <>
            <div className="page-head">
              <h1>Welcome back, {currentUser.name.split(' ')[0]}</h1>
              <p>Here's where things stand in {batch?.name || 'your batch'}.</p>
            </div>

            <div className="stat-row">
              <div className="stat-card">
                <div className="label">Fees due</div>
                <div className="value">₹{totalDue.toLocaleString('en-IN')}</div>
              </div>
              <div className="stat-card">
                <div className="label">Next test</div>
                <div className="value" style={{ fontSize: 16 }}>
                  {nextTest ? nextTest.date : '—'}
                </div>
              </div>
              <div className="stat-card">
                <div className="label">Latest score</div>
                <div className="value" style={{ fontSize: 16 }}>
                  {lastScore ? `${lastScore.score}/${lastScore.maxScore}` : '—'}
                </div>
              </div>
              <div className="stat-card">
                <div className="label">Batch teacher</div>
                <div className="value" style={{ fontSize: 16 }}>
                  {teacher?.name || '—'}
                </div>
              </div>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Upcoming tuition</h2>
              </div>
              {batch ? (
                <div className="list-item">
                  <div>
                    <div className="title">{batch.name}</div>
                    <div className="meta">Taught by {teacher?.name}</div>
                  </div>
                  <span className="chip">{batch.tuitionTime}</span>
                </div>
              ) : (
                <div className="empty-state">You haven't been assigned to a batch yet.</div>
              )}
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Upcoming tests</h2>
              </div>
              {upcomingTests.length === 0 ? (
                <div className="empty-state">No tests scheduled right now.</div>
              ) : (
                upcomingTests.map((t) => (
                  <div className="list-item" key={t.id}>
                    <div>
                      <div className="title">{t.name}</div>
                      <div className="meta">Syllabus: {t.syllabus}</div>
                    </div>
                    <span className="chip">{t.date}</span>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {tab === 'fees' && (
          <>
            <div className="page-head">
              <h1>Fees</h1>
              <p>Your monthly fee record for {batch?.name}. The office updates the status once a payment is received — this is read-only here.</p>
            </div>

            <div className="panel">
              <table>
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Paid on</th>
                  </tr>
                </thead>
                <tbody>
                  {currentUser.fees.map((f) => (
                    <tr key={f.id}>
                      <td>{f.month}</td>
                      <td>₹{f.amount.toLocaleString('en-IN')}</td>
                      <td><FeeBadge status={f.status} /></td>
                      <td>{f.paidOn || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'tests' && (
          <>
            <div className="page-head">
              <h1>Tests</h1>
              <p>Upcoming tests and your past results.</p>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Upcoming</h2>
              </div>
              {upcomingTests.length === 0 ? (
                <div className="empty-state">No tests scheduled right now.</div>
              ) : (
                upcomingTests.map((t) => (
                  <div className="list-item" key={t.id}>
                    <div>
                      <div className="title">{t.name}</div>
                      <div className="meta">Syllabus: {t.syllabus}</div>
                    </div>
                    <span className="chip">{t.date}</span>
                  </div>
                ))
              )}
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Scores</h2>
              </div>
              {currentUser.testScores.length === 0 ? (
                <div className="empty-state">No results published yet.</div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Test</th>
                      <th>Date</th>
                      <th>Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentUser.testScores.map((t) => (
                      <tr key={t.id}>
                        <td>{t.name}</td>
                        <td>{t.date}</td>
                        <td>{t.score} / {t.maxScore}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}

        {tab === 'attendance' && (
          <>
            <div className="page-head">
              <h1>Attendance</h1>
              <p>Marked by {teacher?.name || 'your teacher'} after each class.</p>
            </div>

            <div className="stat-row">
              <div className="stat-card">
                <div className="label">Days present</div>
                <div className="value">{daysPresent} / {myAttendance.length}</div>
              </div>
              <div className="stat-card">
                <div className="label">Attendance rate</div>
                <div className="value">
                  {myAttendance.length ? Math.round((daysPresent / myAttendance.length) * 100) : 0}%
                </div>
              </div>
            </div>

            <div className="panel">
              {myAttendance.length === 0 ? (
                <div className="empty-state">No attendance marked yet.</div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myAttendance.map((a) => (
                      <tr key={a.date}>
                        <td>{a.date}</td>
                        <td><span className={`badge ${a.status === 'Present' ? 'good' : 'bad'}`}>{a.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}

        {tab === 'notes' && (
          <>
            <div className="page-head">
              <h1>Notes</h1>
              <p>Study material shared by your teacher.</p>
            </div>

            <div className="panel">
              {notes.length === 0 ? (
                <div className="empty-state">No notes uploaded yet.</div>
              ) : (
                notes.map((n) => (
                  <div className="note-card" key={n.id}>
                    <h4>{n.title}</h4>
                    {n.body && <p>{n.body}</p>}
                    {n.attachment && (
                      <a className="file-chip" href={n.attachment.dataUrl} download={n.attachment.fileName}>
                        <span className="file-chip-ext">{fileExtLabel(n.attachment.fileName)}</span>
                        <span className="file-chip-name">{n.attachment.fileName}</span>
                        <span className="file-chip-size">{formatFileSize(n.attachment.fileSize)}</span>
                      </a>
                    )}
                    <div className="meta">Uploaded {n.uploadedOn}</div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {tab === 'notices' && (
          <>
            <div className="page-head">
              <h1>Notices & events</h1>
              <p>From admin and from {teacher?.name || 'your teacher'}.</p>
            </div>
            <div className="panel">
              {notices.length === 0 ? (
                <div className="empty-state">Nothing posted yet.</div>
              ) : (
                notices.map((n) => (
                  <NoticeCard
                    key={n.id}
                    notice={n}
                    scopeLabel={n.batchId === null ? 'All batches' : null}
                  />
                ))
              )}
            </div>
          </>
        )}

        {tab === 'gallery' && (
          <>
            <div className="page-head">
              <h1>Gallery</h1>
              <p>Photos from around the centre.</p>
            </div>
            <div className="panel">
              <GallerySlider photos={db.gallery} />
            </div>
          </>
        )}
      </main>
    </div>
  )
}

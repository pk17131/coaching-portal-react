import React, { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext.jsx'
import Sidebar from '../Sidebar.jsx'
import GallerySlider from '../GallerySlider.jsx'
import NoticeCard from '../NoticeCard.jsx'
import { uid } from '../../utils/storage.js'
import { upcomingForStudent, upcomingForBatch, previousTestsForBatch, allTestNamesForBatch } from '../../utils/tests.js'
import ResultAnalysis from '../ResultAnalysis.jsx'
import { fileToDataURL, fileExtLabel, formatFileSize, isPdf } from '../../utils/file.js'

const NAV = [
  { key: 'overview', label: 'Overview' },
  { key: 'students', label: 'My students' },
  { key: 'attendance', label: 'Attendance' },
  { key: 'notes', label: 'Notes' },
  { key: 'notices', label: 'Notices & events' },
  { key: 'tests', label: 'Tests' },
  { key: 'results', label: 'Test results' },
  { key: 'analysis', label: 'Result analysis' },
  { key: 'schedule', label: 'Tuition timing' },
  { key: 'salary', label: 'My salary' },
  { key: 'gallery', label: 'Gallery' },
]

function SalaryBadge({ status }) {
  const cls = status === 'Paid' ? 'good' : 'wait'
  return <span className={`badge ${cls}`}>{status}</span>
}

export default function TeacherDashboard() {
  const { db, currentUser, updateDB } = useAuth()
  const [tab, setTab] = useState('overview')
  const [toast, setToast] = useState('')

  const batch = db.batches.find((b) => b.id === currentUser.batchId)
  const myStudents = db.students.filter((s) => s.batchId === currentUser.batchId)
  const myNotes = db.notes.filter((n) => n.batchId === currentUser.batchId)
  const myNotices = db.notices
    .filter((n) => n.batchId === null || n.batchId === currentUser.batchId)
    .sort((a, b) => new Date(b.postedOn) - new Date(a.postedOn))
  const myAttendance = db.attendance
    .filter((a) => a.batchId === currentUser.batchId)
    .sort((a, b) => new Date(b.date) - new Date(a.date))

  const todayISO = new Date().toISOString().slice(0, 10)
  const [attDate, setAttDate] = useState(todayISO)
  const [attTeacherStatus, setAttTeacherStatus] = useState('Present')
  const [attStudentStatus, setAttStudentStatus] = useState({})

  useEffect(() => {
    const existing = db.attendance.find((a) => a.batchId === currentUser.batchId && a.date === attDate)
    if (existing) {
      setAttTeacherStatus(existing.teacherStatus)
      const map = {}
      existing.students.forEach((s) => { map[s.studentId] = s.status })
      setAttStudentStatus(map)
    } else {
      setAttTeacherStatus('Present')
      const map = {}
      myStudents.forEach((s) => { map[s.id] = 'Present' })
      setAttStudentStatus(map)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attDate])

  function setStudentAttendance(studentId, status) {
    setAttStudentStatus((prev) => ({ ...prev, [studentId]: status }))
  }

  function handleSaveAttendance(e) {
    e.preventDefault()
    updateDB((draft) => {
      const idx = draft.attendance.findIndex((a) => a.batchId === currentUser.batchId && a.date === attDate)
      const record = {
        id: idx >= 0 ? draft.attendance[idx].id : uid('ATT'),
        batchId: currentUser.batchId,
        date: attDate,
        teacherId: currentUser.id,
        teacherStatus: attTeacherStatus,
        students: myStudents.map((s) => ({ studentId: s.id, status: attStudentStatus[s.id] || 'Present' })),
        markedOn: new Date().toISOString().slice(0, 10),
      }
      if (idx >= 0) draft.attendance[idx] = record
      else draft.attendance.push(record)
    })
    flash('Attendance saved for ' + attDate + '.')
  }

  const [noteTitle, setNoteTitle] = useState('')
  const [noteBody, setNoteBody] = useState('')
  const [noteFile, setNoteFile] = useState(null)
  const [noteError, setNoteError] = useState('')
  const [noteBusy, setNoteBusy] = useState(false)

  const [noticeTitle, setNoticeTitle] = useState('')
  const [noticeBody, setNoticeBody] = useState('')
  const [noticeType, setNoticeType] = useState('Notice')
  const [noticeEventDate, setNoticeEventDate] = useState('')
  const [noticeFile, setNoticeFile] = useState(null)
  const [noticeError, setNoticeError] = useState('')
  const [noticeBusy, setNoticeBusy] = useState(false)

  const [resultStudentId, setResultStudentId] = useState(myStudents[0]?.id || '')
  const [resultTestName, setResultTestName] = useState('')

  const [testName, setTestName] = useState('')
  const [testDate, setTestDate] = useState('')
  const [testSyllabus, setTestSyllabus] = useState('')
  const [testError, setTestError] = useState('')
  const upcomingList = upcomingForBatch(db, currentUser.batchId)
  const previousList = previousTestsForBatch(db, currentUser.batchId)
  const testNames = allTestNamesForBatch(db, currentUser.batchId)
  const [resultDate, setResultDate] = useState('')
  const [resultScore, setResultScore] = useState('')
  const [resultMax, setResultMax] = useState('')

  const [scheduleDraft, setScheduleDraft] = useState(batch?.tuitionTime || '')

  function flash(msg) {
    setToast(msg)
    setTimeout(() => setToast(''), 2200)
  }

  async function handleUploadNote(e) {
    e.preventDefault()
    setNoteError('')
    if (!noteTitle.trim() || (!noteBody.trim() && !noteFile)) {
      setNoteError('Add a title, and either a description or a file.')
      return
    }
    setNoteBusy(true)
    try {
      let attachment = null
      if (noteFile) {
        const { dataUrl, fileName, fileType, fileSize } = await fileToDataURL(noteFile)
        attachment = { dataUrl, fileName, fileType, fileSize }
      }
      updateDB((draft) => {
        draft.notes.push({
          id: uid('N'),
          batchId: currentUser.batchId,
          title: noteTitle.trim(),
          body: noteBody.trim(),
          attachment,
          uploadedOn: new Date().toISOString().slice(0, 10),
        })
      })
      setNoteTitle('')
      setNoteBody('')
      setNoteFile(null)
      e.target.reset()
      flash('Notes uploaded for your batch.')
    } catch (err) {
      setNoteError(err.message || 'Something went wrong uploading that file.')
    } finally {
      setNoteBusy(false)
    }
  }

  async function handleAddNotice(e) {
    e.preventDefault()
    setNoticeError('')
    if (!noticeTitle.trim()) {
      setNoticeError('Add a title for the notice.')
      return
    }
    if (!noticeFile || !isPdf(noticeFile)) {
      setNoticeError('Notices must be uploaded as a PDF file.')
      return
    }
    if (noticeType === 'Event' && !noticeEventDate) {
      setNoticeError('Pick a date for the event.')
      return
    }
    setNoticeBusy(true)
    try {
      let attachment = null
      if (noticeFile) {
        const { dataUrl, fileName, fileType, fileSize } = await fileToDataURL(noticeFile)
        attachment = { dataUrl, fileName, fileType, fileSize }
      }
      updateDB((draft) => {
        draft.notices.push({
          id: uid('NOT'),
          batchId: currentUser.batchId,
          type: noticeType,
          title: noticeTitle.trim(),
          body: noticeBody.trim(),
          eventDate: noticeType === 'Event' ? noticeEventDate : null,
          attachment,
          postedBy: currentUser.name,
          postedOn: new Date().toISOString().slice(0, 10),
        })
      })
      setNoticeTitle('')
      setNoticeBody('')
      setNoticeType('Notice')
      setNoticeEventDate('')
      setNoticeFile(null)
      e.target.reset()
      flash(`${noticeType} posted to your batch.`)
    } catch (err) {
      setNoticeError(err.message || 'Something went wrong uploading that file.')
    } finally {
      setNoticeBusy(false)
    }
  }

  function removeNotice(id) {
    updateDB((draft) => {
      draft.notices = draft.notices.filter((n) => n.id !== id)
    })
    flash('Removed.')
  }

  function handleAddUpcomingTest(e) {
    e.preventDefault()
    setTestError('')
    if (!testName.trim() || !testDate) {
      setTestError('Add a test name and a date.')
      return
    }
    if (testDate < todayISO) {
      setTestError('An upcoming test needs a date from today onwards.')
      return
    }
    updateDB((draft) => {
      draft.upcomingTests.push({
        id: uid('UT'),
        batchId: currentUser.batchId,
        name: testName.trim(),
        date: testDate,
        syllabus: testSyllabus.trim() || 'To be announced',
        postedBy: currentUser.name,
      })
    })
    setTestName('')
    setTestDate('')
    setTestSyllabus('')
    flash('Upcoming test added — students can see it now.')
  }

  function removeUpcomingTest(id) {
    updateDB((draft) => {
      draft.upcomingTests = draft.upcomingTests.filter((t) => t.id !== id)
    })
    flash('Upcoming test removed.')
  }

  function handleUploadResult(e) {
    e.preventDefault()
    if (!resultStudentId || !resultTestName.trim() || !resultDate || !resultScore || !resultMax) return
    updateDB((draft) => {
      const student = draft.students.find((s) => s.id === resultStudentId)
      student.testScores.push({
        id: uid('TS'),
        name: resultTestName.trim(),
        date: resultDate,
        score: Number(resultScore),
        maxScore: Number(resultMax),
      })
    })
    setResultTestName('')
    setResultDate('')
    setResultScore('')
    setResultMax('')
    flash('Result recorded.')
  }

  function handleUpdateSchedule(e) {
    e.preventDefault()
    if (!scheduleDraft.trim()) return
    updateDB((draft) => {
      const b = draft.batches.find((x) => x.id === currentUser.batchId)
      b.tuitionTime = scheduleDraft.trim()
    })
    flash('Tuition timing updated.')
  }

  return (
    <div className="shell">
      <Sidebar
        roleLabel="Teacher"
        userName={currentUser.name}
        userSub={`${currentUser.subject} · ${batch?.name || 'Unassigned'}`}
        items={NAV}
        active={tab}
        onSelect={setTab}
      />

      <main className="main">
        {tab === 'overview' && (
          <>
            <div className="page-head">
              <h1>Welcome, {currentUser.name.split(' ')[0]}</h1>
              <p>A snapshot of {batch?.name || 'your batch'}.</p>
            </div>

            <div className="stat-row">
              <div className="stat-card">
                <div className="label">Students in batch</div>
                <div className="value">{myStudents.length}</div>
              </div>
              <div className="stat-card">
                <div className="label">Notes shared</div>
                <div className="value">{myNotes.length}</div>
              </div>
              <div className="stat-card">
                <div className="label">Tuition timing</div>
                <div className="value" style={{ fontSize: 15 }}>{batch?.tuitionTime}</div>
              </div>
              <div className="stat-card">
                <div className="label">This month's salary</div>
                <div className="value" style={{ fontSize: 15 }}>
                  {currentUser.salary[currentUser.salary.length - 1]?.status || '—'}
                </div>
              </div>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Batch roster</h2>
                <span className="sub">{myStudents.length} students</span>
              </div>
              {myStudents.map((s) => (
                <div className="list-item" key={s.id}>
                  <div className="title">{s.name}</div>
                  <span className={`badge ${s.fees.some((f) => f.status === 'Due') ? 'bad' : 'good'}`}>
                    {s.fees.some((f) => f.status === 'Due') ? 'Fee due' : 'Fees clear'}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'students' && (
          <>
            <div className="page-head">
              <h1>My students</h1>
              <p>Everyone enrolled in {batch?.name}.</p>
            </div>
            <div className="panel">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Fee status</th>
                    <th>Latest score</th>
                    <th>Upcoming test</th>
                  </tr>
                </thead>
                <tbody>
                  {myStudents.map((s) => {
                    const latest = [...s.testScores].sort((a, b) => new Date(b.date) - new Date(a.date))[0]
                    const nextTest = upcomingForStudent(db, s)[0]
                    return (
                      <tr key={s.id}>
                        <td>{s.name}</td>
                        <td>
                          <span className={`badge ${s.fees.some((f) => f.status === 'Due') ? 'bad' : 'good'}`}>
                            {s.fees.some((f) => f.status === 'Due') ? 'Due' : 'Clear'}
                          </span>
                        </td>
                        <td>{latest ? `${latest.score}/${latest.maxScore}` : '—'}</td>
                        <td>{nextTest ? nextTest.date : '—'}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'attendance' && (
          <>
            <div className="page-head">
              <h1>Attendance</h1>
              <p>Mark your own attendance and every student's for a given class day.</p>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Mark attendance</h2>
              </div>
              <form onSubmit={handleSaveAttendance}>
                <div className="field" style={{ maxWidth: 220 }}>
                  <label>Date</label>
                  <input type="date" value={attDate} max={todayISO} onChange={(e) => setAttDate(e.target.value)} />
                </div>

                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>{currentUser.name} <span className="chip" style={{ marginLeft: 8 }}>You</span></td>
                      <td>
                        <select value={attTeacherStatus} onChange={(e) => setAttTeacherStatus(e.target.value)}>
                          <option value="Present">Present</option>
                          <option value="Absent">Absent</option>
                        </select>
                      </td>
                    </tr>
                    {myStudents.map((s) => (
                      <tr key={s.id}>
                        <td>{s.name}</td>
                        <td>
                          <select
                            value={attStudentStatus[s.id] || 'Present'}
                            onChange={(e) => setStudentAttendance(s.id, e.target.value)}
                          >
                            <option value="Present">Present</option>
                            <option value="Absent">Absent</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <button className="btn-primary" style={{ width: 'auto', marginTop: 16 }} type="submit">
                  Save attendance for {attDate}
                </button>
              </form>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>History</h2>
                <span className="sub">{myAttendance.length} days recorded</span>
              </div>
              {myAttendance.length === 0 ? (
                <div className="empty-state">No attendance recorded yet.</div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>You</th>
                      <th>Students present</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myAttendance.map((a) => (
                      <tr key={a.id}>
                        <td>{a.date}</td>
                        <td><span className={`badge ${a.teacherStatus === 'Present' ? 'good' : 'bad'}`}>{a.teacherStatus}</span></td>
                        <td>{a.students.filter((s) => s.status === 'Present').length} / {a.students.length}</td>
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
              <p>Upload study material visible to every student in your batch.</p>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Upload new note</h2>
              </div>
              {noteError && <div className="error-msg">{noteError}</div>}
              <form onSubmit={handleUploadNote}>
                <div className="field">
                  <label>Title</label>
                  <input value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} placeholder="e.g. Trigonometry — Key Formulas" />
                </div>
                <div className="field">
                  <label>Description (optional if attaching a file)</label>
                  <textarea value={noteBody} onChange={(e) => setNoteBody(e.target.value)} placeholder="Summary, references, or instructions for students" />
                </div>
                <div className="field">
                  <label>Attach a file — PDF, Word, PPT, or any document (optional)</label>
                  <div className="file-drop">
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,image/*"
                      onChange={(e) => setNoteFile(e.target.files?.[0] || null)}
                    />
                  </div>
                </div>
                <button className="btn-primary" style={{ width: 'auto' }} type="submit" disabled={noteBusy}>
                  {noteBusy ? 'Uploading…' : 'Upload notes'}
                </button>
              </form>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Previously uploaded</h2>
              </div>
              {myNotes.length === 0 ? (
                <div className="empty-state">Nothing uploaded yet.</div>
              ) : (
                myNotes.map((n) => (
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
              <p>Post to {batch?.name || 'your batch'}. Centre-wide notices from admin also show up here.</p>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Post a notice or event</h2>
              </div>
              {noticeError && <div className="error-msg">{noticeError}</div>}
              <form onSubmit={handleAddNotice}>
                <div className="inline-form">
                  <div className="field">
                    <label>Type</label>
                    <select value={noticeType} onChange={(e) => setNoticeType(e.target.value)}>
                      <option value="Notice">Notice</option>
                      <option value="Event">Upcoming event</option>
                    </select>
                  </div>
                  {noticeType === 'Event' && (
                    <div className="field">
                      <label>Event date</label>
                      <input type="date" value={noticeEventDate} onChange={(e) => setNoticeEventDate(e.target.value)} />
                    </div>
                  )}
                  <div className="field" style={{ gridColumn: noticeType === 'Event' ? 'auto' : '1 / -1' }}>
                    <label>Title</label>
                    <input value={noticeTitle} onChange={(e) => setNoticeTitle(e.target.value)} placeholder="e.g. Unit Test 3 postponed" />
                  </div>
                </div>
                <div className="field" style={{ marginTop: 4 }}>
                  <label>Short summary (optional)</label>
                  <textarea value={noticeBody} onChange={(e) => setNoticeBody(e.target.value)} placeholder="One or two lines shown above the PDF" />
                </div>
                <div className="field">
                  <label>Notice PDF (required)</label>
                  <div className="file-drop">
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      onChange={(e) => setNoticeFile(e.target.files?.[0] || null)}
                    />
                  </div>
                </div>
                <button className="btn-primary" style={{ width: 'auto' }} type="submit" disabled={noticeBusy}>
                  {noticeBusy ? 'Posting…' : 'Post to batch'}
                </button>
              </form>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Posted so far</h2>
              </div>
              {myNotices.length === 0 ? (
                <div className="empty-state">Nothing posted yet.</div>
              ) : (
                myNotices.map((n) => (
                  <NoticeCard
                    key={n.id}
                    notice={n}
                    scopeLabel={n.batchId === null ? 'All batches — posted by admin' : null}
                    onDelete={n.batchId === currentUser.batchId ? removeNotice : null}
                  />
                ))
              )}
            </div>
          </>
        )}

        {tab === 'analysis' && (
          <>
            <div className="page-head">
              <h1>Result analysis</h1>
              <p>How {batch?.name || 'your batch'} is performing — averages, toppers, and who needs help.</p>
            </div>
            <ResultAnalysis students={myStudents} />
          </>
        )}

        {tab === 'tests' && (
          <>
            <div className="page-head">
              <h1>Tests</h1>
              <p>Schedule upcoming tests for {batch?.name || 'your batch'} and look back at the ones already held.</p>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Add an upcoming test</h2>
                <span className="sub">Shows on every student's Tests tab straight away</span>
              </div>
              {testError && <div className="error-msg">{testError}</div>}
              <form onSubmit={handleAddUpcomingTest} className="inline-form">
                <div className="field">
                  <label>Test name</label>
                  <input value={testName} onChange={(e) => setTestName(e.target.value)} placeholder="Unit Test 4 — Physics" />
                </div>
                <div className="field">
                  <label>Date</label>
                  <input type="date" min={todayISO} value={testDate} onChange={(e) => setTestDate(e.target.value)} />
                </div>
                <div className="field">
                  <label>Syllabus</label>
                  <input value={testSyllabus} onChange={(e) => setTestSyllabus(e.target.value)} placeholder="Chapters 7–9" />
                </div>
                <button className="btn-primary" type="submit">Add test</button>
              </form>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Upcoming tests</h2>
                <span className="sub">{upcomingList.length} scheduled</span>
              </div>
              {upcomingList.length === 0 ? (
                <div className="empty-state">No tests scheduled — add one above.</div>
              ) : (
                upcomingList.map((t) => (
                  <div className="list-item" key={t.id}>
                    <div>
                      <div className="title">{t.name}</div>
                      <div className="meta">Syllabus: {t.syllabus}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className="chip">{t.date}</span>
                      <button className="btn-danger" onClick={() => removeUpcomingTest(t.id)}>Remove</button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Previous tests</h2>
                <span className="sub">{previousList.length} held</span>
              </div>
              {previousList.length === 0 ? (
                <div className="empty-state">No tests have been held for this batch yet.</div>
              ) : (
                previousList.map((t) => (
                  <details className="test-row" key={t.name}>
                    <summary>
                      <span className="test-row-name">{t.name}</span>
                      <span className="test-row-date">{t.date}</span>
                      {t.status === 'Results published' ? (
                        <span className="test-row-stats">
                          {t.rows.length} appeared, avg {Math.round(t.avg)}%, high {Math.round(t.high.pct)}%, low {Math.round(t.low.pct)}%
                        </span>
                      ) : (
                        <span className="badge wait">Results pending</span>
                      )}
                    </summary>
                    {t.rows.length === 0 ? (
                      <p className="test-row-empty">
                        This test has passed but no scores are published. Add them from the Test results tab.
                      </p>
                    ) : (
                      <table>
                        <thead>
                          <tr><th>Student</th><th>Score</th><th>Percent</th></tr>
                        </thead>
                        <tbody>
                          {[...t.rows].sort((a, b) => b.pct - a.pct).map((r) => (
                            <tr key={r.student}>
                              <td>{r.student}</td>
                              <td>{r.score} / {r.maxScore}</td>
                              <td>{Math.round(r.pct)}%</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </details>
                ))
              )}
            </div>
          </>
        )}

        {tab === 'results' && (
          <>
            <div className="page-head">
              <h1>Test results</h1>
              <p>Publish a score directly to a student's record.</p>
            </div>

            <div className="panel">
              <form onSubmit={handleUploadResult} className="inline-form">
                <div className="field">
                  <label>Student</label>
                  <select value={resultStudentId} onChange={(e) => setResultStudentId(e.target.value)}>
                    {myStudents.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Test name</label>
                  <input list="known-tests" value={resultTestName} onChange={(e) => setResultTestName(e.target.value)} placeholder="Unit Test 3" />
                  <datalist id="known-tests">
                    {testNames.map((n) => <option key={n} value={n} />)}
                  </datalist>
                </div>
                <div className="field">
                  <label>Date</label>
                  <input type="date" value={resultDate} onChange={(e) => setResultDate(e.target.value)} />
                </div>
                <div className="field">
                  <label>Score</label>
                  <input type="number" min="0" value={resultScore} onChange={(e) => setResultScore(e.target.value)} placeholder="42" />
                </div>
                <div className="field">
                  <label>Out of</label>
                  <input type="number" min="1" value={resultMax} onChange={(e) => setResultMax(e.target.value)} placeholder="50" />
                </div>
                <button className="btn-primary" type="submit">Publish result</button>
              </form>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Recent results</h2>
              </div>
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Test</th>
                    <th>Date</th>
                    <th>Score</th>
                  </tr>
                </thead>
                <tbody>
                  {myStudents.flatMap((s) => s.testScores.map((t) => ({ ...t, student: s.name })))
                    .sort((a, b) => new Date(b.date) - new Date(a.date))
                    .slice(0, 8)
                    .map((t) => (
                      <tr key={t.id}>
                        <td>{t.student}</td>
                        <td>{t.name}</td>
                        <td>{t.date}</td>
                        <td>{t.score}/{t.maxScore}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'schedule' && (
          <>
            <div className="page-head">
              <h1>Tuition timing</h1>
              <p>Update the schedule shown to students in {batch?.name}.</p>
            </div>
            <div className="panel">
              <form onSubmit={handleUpdateSchedule} className="inline-form">
                <div className="field" style={{ gridColumn: '1 / -1' }}>
                  <label>Schedule</label>
                  <input value={scheduleDraft} onChange={(e) => setScheduleDraft(e.target.value)} placeholder="Mon, Wed, Fri · 4:00–5:30 PM" />
                </div>
                <button className="btn-primary" type="submit">Save timing</button>
              </form>
            </div>
          </>
        )}

        {tab === 'salary' && (
          <>
            <div className="page-head">
              <h1>My salary</h1>
              <p>Payments recorded by the admin.</p>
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
                  {currentUser.salary.map((s) => (
                    <tr key={s.id}>
                      <td>{s.month}</td>
                      <td>₹{s.amount.toLocaleString('en-IN')}</td>
                      <td><SalaryBadge status={s.status} /></td>
                      <td>{s.paidOn || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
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

        {toast && <div className="toast">{toast}</div>}
      </main>
    </div>
  )
}

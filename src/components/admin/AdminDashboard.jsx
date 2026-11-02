import React, { useState } from 'react'
import { useAuth } from '../../context/AuthContext.jsx'
import Sidebar from '../Sidebar.jsx'
import GallerySlider from '../GallerySlider.jsx'
import NoticeCard from '../NoticeCard.jsx'
import { uid } from '../../utils/storage.js'
import { fileToResizedDataURL } from '../../utils/image.js'
import ResultAnalysis, { analyseStudents } from '../ResultAnalysis.jsx'
import BarChart from '../BarChart.jsx'
import { fileToDataURL, isPdf } from '../../utils/file.js'

const NAV = [
  { key: 'overview', label: 'Overview' },
  { key: 'teachers', label: 'Teachers' },
  { key: 'students', label: 'Students' },
  { key: 'batches', label: 'Batches' },
  { key: 'attendance', label: 'Attendance' },
  { key: 'analysis', label: 'Result analysis' },
  { key: 'fees', label: 'Fees collected' },
  { key: 'salary', label: 'Salary payouts' },
  { key: 'gallery', label: 'Gallery' },
  { key: 'notices', label: 'Notices & events' },
  { key: 'enquiries', label: 'Enquiries' },
  { key: 'policies', label: 'Policies' },
]

export default function AdminDashboard() {
  const { db, currentUser, updateDB } = useAuth()
  const [tab, setTab] = useState('overview')
  const [toast, setToast] = useState('')

  function flash(msg) {
    setToast(msg)
    setTimeout(() => setToast(''), 2200)
  }

  const totalCollected = db.students.reduce(
    (sum, s) => sum + s.fees.filter((f) => f.status === 'Paid').reduce((a, f) => a + f.amount, 0),
    0
  )
  const totalDue = db.students.reduce(
    (sum, s) => sum + s.fees.filter((f) => f.status === 'Due').reduce((a, f) => a + f.amount, 0),
    0
  )
  const totalSalaryPaid = db.teachers.reduce(
    (sum, t) => sum + t.salary.filter((s) => s.status === 'Paid').reduce((a, s) => a + s.amount, 0),
    0
  )
  const totalSalaryPending = db.teachers.reduce(
    (sum, t) => sum + t.salary.filter((s) => s.status === 'Pending').reduce((a, s) => a + s.amount, 0),
    0
  )

  // ---- Batches ----
  const [bName, setBName] = useState('')
  const [bTiming, setBTiming] = useState('')
  const [bFee, setBFee] = useState('')
  const [bTeacherId, setBTeacherId] = useState('')

  function handleAddBatch(e) {
    e.preventDefault()
    if (!bName.trim() || !bTiming.trim()) return
    updateDB((draft) => {
      draft.batches.push({
        id: uid('B'),
        name: bName.trim(),
        tuitionTime: bTiming.trim(),
        fee: Number(bFee) || 0,
        teacherId: bTeacherId || null,
      })
    })
    setBName(''); setBTiming(''); setBFee(''); setBTeacherId('')
    flash('Batch created.')
  }

  function removeBatch(id) {
    const studentCount = db.students.filter((s) => s.batchId === id).length
    const teacherCount = db.teachers.filter((t) => t.batchId === id).length
    if (studentCount > 0 || teacherCount > 0) {
      const ok = window.confirm(
        `This batch has ${studentCount} student(s) and ${teacherCount} teacher(s) assigned. Deleting it will unassign them, but won't remove their records. Continue?`
      )
      if (!ok) return
    }
    updateDB((draft) => {
      draft.batches = draft.batches.filter((b) => b.id !== id)
      draft.teachers.forEach((t) => { if (t.batchId === id) t.batchId = null })
      draft.students.forEach((s) => { if (s.batchId === id) s.batchId = null })
    })
    flash('Batch deleted.')
  }

  // ---- Add teacher form ----
  const [tName, setTName] = useState('')
  const [tUsername, setTUsername] = useState('')
  const [tPassword, setTPassword] = useState('')
  const [tSubject, setTSubject] = useState('')
  const [tBatchId, setTBatchId] = useState(db.batches[0]?.id || '')
  const [tSalary, setTSalary] = useState('')

  function handleAddTeacher(e) {
    e.preventDefault()
    if (!tName.trim() || !tUsername.trim() || !tPassword.trim()) return
    const salaryAmount = Number(tSalary) || 0
    updateDB((draft) => {
      draft.teachers.push({
        id: uid('T'),
        username: tUsername.trim(),
        password: tPassword.trim(),
        name: tName.trim(),
        subject: tSubject.trim() || 'General',
        batchId: tBatchId || null,
        salary: salaryAmount > 0
          ? [{
              id: uid('SAL'),
              month: new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' }),
              amount: salaryAmount,
              status: 'Pending',
              paidOn: null,
            }]
          : [],
      })
    })
    setTName(''); setTUsername(''); setTPassword(''); setTSubject(''); setTSalary('')
    flash('Teacher added.')
  }

  function removeTeacher(id) {
    updateDB((draft) => {
      draft.teachers = draft.teachers.filter((t) => t.id !== id)
    })
    flash('Teacher removed.')
  }

  function paySalary(teacherId, salaryId) {
    updateDB((draft) => {
      const teacher = draft.teachers.find((t) => t.id === teacherId)
      const record = teacher.salary.find((s) => s.id === salaryId)
      record.status = 'Paid'
      record.paidOn = new Date().toISOString().slice(0, 10)
    })
    flash('Salary marked as paid.')
  }

  function updatePendingSalaryAmount(teacherId, salaryId, amount) {
    updateDB((draft) => {
      const teacher = draft.teachers.find((t) => t.id === teacherId)
      const record = teacher.salary.find((s) => s.id === salaryId)
      record.amount = Number(amount) || 0
    })
  }

  const [salaryDrafts, setSalaryDrafts] = useState({})

  function setSalaryDraft(teacherId, field, value) {
    setSalaryDrafts((prev) => ({ ...prev, [teacherId]: { ...prev[teacherId], [field]: value } }))
  }

  function addSalaryRecord(teacherId) {
    const draft = salaryDrafts[teacherId] || {}
    const amount = Number(draft.amount)
    if (!amount || amount <= 0) return
    const month = (draft.month || '').trim() || new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' })
    updateDB((d) => {
      const teacher = d.teachers.find((t) => t.id === teacherId)
      teacher.salary.push({ id: uid('SAL'), month, amount, status: 'Pending', paidOn: null })
    })
    setSalaryDrafts((prev) => ({ ...prev, [teacherId]: { month: '', amount: '' } }))
    flash('Salary amount set for ' + month + '.')
  }

  // ---- Add student form ----
  const [sName, setSName] = useState('')
  const [sUsername, setSUsername] = useState('')
  const [sPassword, setSPassword] = useState('')
  const [sBatchId, setSBatchId] = useState(db.batches[0]?.id || '')
  const [sFee, setSFee] = useState(db.batches[0]?.fee ?? '')
  const [sFeeTouched, setSFeeTouched] = useState(false)

  function handleBatchChangeForStudent(batchId) {
    setSBatchId(batchId)
    if (!sFeeTouched) {
      const batch = db.batches.find((b) => b.id === batchId)
      setSFee(batch?.fee ?? '')
    }
  }

  function handleAddStudent(e) {
    e.preventDefault()
    if (!sName.trim() || !sUsername.trim() || !sPassword.trim()) return
    const feeAmount = Number(sFee) || 0
    updateDB((draft) => {
      draft.students.push({
        id: uid('S'),
        username: sUsername.trim(),
        password: sPassword.trim(),
        name: sName.trim(),
        batchId: sBatchId || null,
        fees: feeAmount > 0
          ? [{
              id: uid('F'),
              month: new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' }),
              amount: feeAmount,
              status: 'Due',
              paidOn: null,
            }]
          : [],
        upcomingTests: [],
        testScores: [],
      })
    })
    setSName(''); setSUsername(''); setSPassword('')
    setSFee(db.batches.find((b) => b.id === sBatchId)?.fee ?? '')
    setSFeeTouched(false)
    flash('Student added.')
  }

  function removeStudent(id) {
    updateDB((draft) => {
      draft.students = draft.students.filter((s) => s.id !== id)
    })
    flash('Student removed.')
  }

  function markFeePaidAdmin(studentId, feeId) {
    updateDB((draft) => {
      const student = draft.students.find((s) => s.id === studentId)
      const fee = student.fees.find((f) => f.id === feeId)
      fee.status = 'Paid'
      fee.paidOn = new Date().toISOString().slice(0, 10)
    })
    flash('Fee marked as paid.')
  }

  // ---- Result analysis ----
  const [analysisBatchId, setAnalysisBatchId] = useState('')

  // ---- Gallery ----
  const [photoCaption, setPhotoCaption] = useState('')
  const [photoCategory, setPhotoCategory] = useState('Student')
  const [photoStudentId, setPhotoStudentId] = useState(db.students[0]?.id || '')
  const [photoEventDate, setPhotoEventDate] = useState('')
  const [photoFile, setPhotoFile] = useState(null)
  const [photoError, setPhotoError] = useState('')
  const [photoBusy, setPhotoBusy] = useState(false)
  const [previewFilter, setPreviewFilter] = useState('All')

  const studentPhotos = db.gallery.filter((p) => p.category === 'Student')
  const eventPhotos = db.gallery.filter((p) => p.category === 'Event')
  const upcomingPhotos = db.gallery
    .filter((p) => p.category === 'Upcoming event')
    .sort((a, b) => new Date(a.eventDate) - new Date(b.eventDate))
  const previewPhotos = previewFilter === 'All' ? db.gallery : db.gallery.filter((p) => p.category === previewFilter)

  async function handleAddPhoto(e) {
    e.preventDefault()
    setPhotoError('')
    if (!photoFile) {
      setPhotoError('Choose a photo to upload.')
      return
    }
    if (photoCategory === 'Upcoming event' && !photoEventDate) {
      setPhotoError('Pick the date of the upcoming event.')
      return
    }
    setPhotoBusy(true)
    try {
      const dataUrl = await fileToResizedDataURL(photoFile)
      const defaultCaption =
        photoCategory === 'Student'
          ? db.students.find((s) => s.id === photoStudentId)?.name || 'Untitled photo'
          : 'Untitled photo'
      updateDB((draft) => {
        draft.gallery.push({
          id: uid('G'),
          caption: photoCaption.trim() || defaultCaption,
          category: photoCategory,
          studentId: photoCategory === 'Student' ? photoStudentId : null,
          eventDate: photoCategory === 'Upcoming event' ? photoEventDate : null,
          url: dataUrl,
          uploadedOn: new Date().toISOString().slice(0, 10),
        })
      })
      setPhotoCaption('')
      setPhotoEventDate('')
      setPhotoFile(null)
      e.target.reset()
      flash(`Photo added to ${photoCategory.toLowerCase()} photos.`)
    } catch (err) {
      setPhotoError(err.message || 'Something went wrong uploading that photo.')
    } finally {
      setPhotoBusy(false)
    }
  }

  function removePhoto(id) {
    updateDB((draft) => {
      draft.gallery = draft.gallery.filter((p) => p.id !== id)
    })
    flash('Photo removed.')
  }

  // ---- Notices & events ----
  const [noticeTitle, setNoticeTitle] = useState('')
  const [noticeBody, setNoticeBody] = useState('')
  const [noticeType, setNoticeType] = useState('Notice')
  const [noticeEventDate, setNoticeEventDate] = useState('')
  const [noticeTargetBatch, setNoticeTargetBatch] = useState('')
  const [noticeFile, setNoticeFile] = useState(null)
  const [noticeError, setNoticeError] = useState('')
  const [noticeBusy, setNoticeBusy] = useState(false)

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
          batchId: noticeTargetBatch || null,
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
      setNoticeTargetBatch('')
      setNoticeFile(null)
      e.target.reset()
      flash(`${noticeType} posted.`)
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

  // ---- Enquiries ----
  function markEnquiryHandled(id) {
    updateDB((draft) => {
      const enq = draft.enquiries.find((e) => e.id === id)
      enq.status = 'Handled'
    })
    flash('Enquiry marked as handled.')
  }

  function removeEnquiry(id) {
    updateDB((draft) => {
      draft.enquiries = draft.enquiries.filter((e) => e.id !== id)
    })
    flash('Enquiry removed.')
  }

  // ---- Policies ----
  const [policyText, setPolicyText] = useState('')

  function handleAddPolicy(e) {
    e.preventDefault()
    if (!policyText.trim()) return
    updateDB((draft) => {
      draft.policies.push({ id: uid('POL'), text: policyText.trim() })
    })
    setPolicyText('')
    flash('Policy added.')
  }

  function removePolicy(id) {
    updateDB((draft) => {
      draft.policies = draft.policies.filter((p) => p.id !== id)
    })
    flash('Policy removed.')
  }

  function batchName(id) {
    return db.batches.find((b) => b.id === id)?.name || 'Unassigned'
  }

  return (
    <div className="shell">
      <Sidebar
        roleLabel="Admin"
        userName={currentUser.name}
        userSub="Centre administrator"
        items={NAV}
        active={tab}
        onSelect={setTab}
      />

      <main className="main">
        {tab === 'overview' && (
          <>
            <div className="page-head">
              <h1>Centre overview</h1>
              <p>Fees, payroll and headcount at a glance.</p>
            </div>

            <div className="stat-row">
              <div className="stat-card">
                <div className="label">Fees collected</div>
                <div className="value">₹{totalCollected.toLocaleString('en-IN')}</div>
              </div>
              <div className="stat-card">
                <div className="label">Fees due</div>
                <div className="value">₹{totalDue.toLocaleString('en-IN')}</div>
              </div>
              <div className="stat-card">
                <div className="label">Salary paid</div>
                <div className="value">₹{totalSalaryPaid.toLocaleString('en-IN')}</div>
              </div>
              <div className="stat-card">
                <div className="label">Salary pending</div>
                <div className="value">₹{totalSalaryPending.toLocaleString('en-IN')}</div>
              </div>
              <div className="stat-card">
                <div className="label">Gallery photos</div>
                <div className="value">{db.gallery.length}</div>
              </div>
              <div className="stat-card">
                <div className="label">New enquiries</div>
                <div className="value">{db.enquiries.filter((e) => e.status !== 'Handled').length}</div>
              </div>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Batches</h2>
              </div>
              {db.batches.map((b) => (
                <div className="list-item" key={b.id}>
                  <div>
                    <div className="title">{b.name}</div>
                    <div className="meta">
                      {db.teachers.find((t) => t.id === b.teacherId)?.name || 'No teacher assigned'} ·{' '}
                      {db.students.filter((s) => s.batchId === b.id).length} students
                    </div>
                  </div>
                  <span className="chip">{b.tuitionTime}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'teachers' && (
          <>
            <div className="page-head">
              <h1>Teachers</h1>
              <p>Add, remove and manage teaching staff.</p>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Add a teacher</h2>
                <span className="sub">Sets their pay for this month — adjust it later from Salary payouts</span>
              </div>
              <form onSubmit={handleAddTeacher} className="inline-form">
                <div className="field">
                  <label>Full name</label>
                  <input value={tName} onChange={(e) => setTName(e.target.value)} placeholder="Anjali Rao" />
                </div>
                <div className="field">
                  <label>Subject</label>
                  <input value={tSubject} onChange={(e) => setTSubject(e.target.value)} placeholder="Physics" />
                </div>
                <div className="field">
                  <label>Batch</label>
                  <select value={tBatchId} onChange={(e) => setTBatchId(e.target.value)}>
                    {db.batches.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Monthly salary (₹)</label>
                  <input type="number" min="0" value={tSalary} onChange={(e) => setTSalary(e.target.value)} placeholder="18000" />
                </div>
                <div className="field">
                  <label>Username</label>
                  <input value={tUsername} onChange={(e) => setTUsername(e.target.value)} placeholder="teacher.anjali" />
                </div>
                <div className="field">
                  <label>Password</label>
                  <input value={tPassword} onChange={(e) => setTPassword(e.target.value)} placeholder="Set a temporary password" />
                </div>
                <button className="btn-primary" type="submit">Add teacher</button>
              </form>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>All teachers</h2>
                <span className="sub">{db.teachers.length} on staff</span>
              </div>
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Subject</th>
                    <th>Batch</th>
                    <th>Username</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {db.teachers.map((t) => (
                    <tr key={t.id}>
                      <td>{t.name}</td>
                      <td>{t.subject}</td>
                      <td>{batchName(t.batchId)}</td>
                      <td>{t.username}</td>
                      <td>
                        <button className="btn-danger" onClick={() => removeTeacher(t.id)}>Remove</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'students' && (
          <>
            <div className="page-head">
              <h1>Students</h1>
              <p>Add, remove and manage enrolled students.</p>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Add a student</h2>
                <span className="sub">Sets what they owe for this month — adjust it later from Fees collected</span>
              </div>
              <form onSubmit={handleAddStudent} className="inline-form">
                <div className="field">
                  <label>Full name</label>
                  <input value={sName} onChange={(e) => setSName(e.target.value)} placeholder="Neha Kapoor" />
                </div>
                <div className="field">
                  <label>Batch</label>
                  <select value={sBatchId} onChange={(e) => handleBatchChangeForStudent(e.target.value)}>
                    {db.batches.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Monthly fee (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={sFee}
                    onChange={(e) => { setSFee(e.target.value); setSFeeTouched(true) }}
                    placeholder="2500"
                  />
                </div>
                <div className="field">
                  <label>Username</label>
                  <input value={sUsername} onChange={(e) => setSUsername(e.target.value)} placeholder="neha.kapoor" />
                </div>
                <div className="field">
                  <label>Password</label>
                  <input value={sPassword} onChange={(e) => setSPassword(e.target.value)} placeholder="Set a temporary password" />
                </div>
                <button className="btn-primary" type="submit">Add student</button>
              </form>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>All students</h2>
                <span className="sub">{db.students.length} enrolled</span>
              </div>
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Batch</th>
                    <th>Fee status</th>
                    <th>Username</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {db.students.map((s) => (
                    <tr key={s.id}>
                      <td>{s.name}</td>
                      <td>{batchName(s.batchId)}</td>
                      <td>
                        <span className={`badge ${s.fees.some((f) => f.status === 'Due') ? 'bad' : 'good'}`}>
                          {s.fees.some((f) => f.status === 'Due') ? 'Due' : 'Clear'}
                        </span>
                      </td>
                      <td>{s.username}</td>
                      <td>
                        <button className="btn-danger" onClick={() => removeStudent(s.id)}>Remove</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'batches' && (
          <>
            <div className="page-head">
              <h1>Batches</h1>
              <p>Create the batches your centre runs, and retire ones you no longer need.</p>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Create a batch</h2>
              </div>
              <form onSubmit={handleAddBatch} className="inline-form">
                <div className="field">
                  <label>Batch name</label>
                  <input value={bName} onChange={(e) => setBName(e.target.value)} placeholder="Class 11 — Physics" />
                </div>
                <div className="field">
                  <label>Timing</label>
                  <input value={bTiming} onChange={(e) => setBTiming(e.target.value)} placeholder="Mon, Wed, Fri · 6:00–7:30 PM" />
                </div>
                <div className="field">
                  <label>Monthly fee (₹)</label>
                  <input type="number" min="0" value={bFee} onChange={(e) => setBFee(e.target.value)} placeholder="2500" />
                </div>
                <div className="field">
                  <label>Assign teacher</label>
                  <select value={bTeacherId} onChange={(e) => setBTeacherId(e.target.value)}>
                    <option value="">Unassigned for now</option>
                    {db.teachers.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <button className="btn-primary" type="submit">Create batch</button>
              </form>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>All batches</h2>
                <span className="sub">{db.batches.length} active</span>
              </div>
              {db.batches.length === 0 ? (
                <div className="empty-state">No batches yet — create one above.</div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Timing</th>
                      <th>Fee</th>
                      <th>Teacher</th>
                      <th>Students</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {db.batches.map((b) => (
                      <tr key={b.id}>
                        <td>{b.name}</td>
                        <td>{b.tuitionTime}</td>
                        <td>₹{(b.fee || 0).toLocaleString('en-IN')}</td>
                        <td>{db.teachers.find((t) => t.id === b.teacherId)?.name || '—'}</td>
                        <td>{db.students.filter((s) => s.batchId === b.id).length}</td>
                        <td>
                          <button className="btn-danger" onClick={() => removeBatch(b.id)}>Delete</button>
                        </td>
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
              <p>Read-only — attendance is marked by each teacher for their own batch.</p>
            </div>

            {db.batches.map((b) => {
              const records = db.attendance
                .filter((a) => a.batchId === b.id)
                .sort((a, b2) => new Date(b2.date) - new Date(a.date))
              const teacher = db.teachers.find((t) => t.id === b.teacherId)
              const totalMarks = records.reduce((sum, r) => sum + r.students.length, 0)
              const totalPresent = records.reduce(
                (sum, r) => sum + r.students.filter((s) => s.status === 'Present').length,
                0
              )
              const rate = totalMarks ? Math.round((totalPresent / totalMarks) * 100) : null

              return (
                <div className="panel" key={b.id}>
                  <div className="panel-head">
                    <h2>{b.name}</h2>
                    <span className="sub">
                      {teacher?.name || 'No teacher'} · {records.length} day(s) marked
                      {rate !== null ? ` · ${rate}% average attendance` : ''}
                    </span>
                  </div>
                  {records.length === 0 ? (
                    <div className="empty-state">Nothing marked yet.</div>
                  ) : (
                    <table>
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Teacher</th>
                          <th>Students present</th>
                        </tr>
                      </thead>
                      <tbody>
                        {records.map((r) => (
                          <tr key={r.id}>
                            <td>{r.date}</td>
                            <td>
                              <span className={`badge ${r.teacherStatus === 'Present' ? 'good' : 'bad'}`}>{r.teacherStatus}</span>
                            </td>
                            <td>{r.students.filter((s) => s.status === 'Present').length} / {r.students.length}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )
            })}
          </>
        )}

        {tab === 'analysis' && (() => {
          const selectedId = analysisBatchId || db.batches[0]?.id || ''
          const selectedBatch = db.batches.find((b) => b.id === selectedId)
          const batchRows = db.batches
            .map((b) => {
              const a = analyseStudents(db.students.filter((s) => s.batchId === b.id))
              return { label: b.name, value: a.batchAvg === null ? null : Math.round(a.batchAvg * 10) / 10 }
            })
            .filter((r) => r.value !== null)
            .map((r) => ({ ...r, tone: r.value < 60 ? 'bad' : undefined }))
          return (
            <>
              <div className="page-head">
                <h1>Result analysis</h1>
                <p>Compare batches, then drill into one to see highest, lowest and average scores.</p>
              </div>

              <div className="panel">
                <div className="panel-head">
                  <h2>Chart — batch averages</h2>
                  <span className="sub">Average % across every test</span>
                </div>
                <BarChart rows={batchRows} marker={60} />
              </div>

              <div className="field" style={{ maxWidth: 320 }}>
                <label>Batch</label>
                <select value={selectedId} onChange={(e) => setAnalysisBatchId(e.target.value)}>
                  {db.batches.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>

              {selectedBatch && (
                <ResultAnalysis students={db.students.filter((s) => s.batchId === selectedBatch.id)} />
              )}
            </>
          )
        })()}

        {tab === 'fees' && (
          <>
            <div className="page-head">
              <h1>Fees collected</h1>
              <p>Every student's fee record. Admin can mark a due fee as paid — the record itself is set when the student is enrolled.</p>
            </div>

            {db.students.map((s) => (
              <div className="panel" key={s.id}>
                <div className="panel-head">
                  <h2>{s.name}</h2>
                  <span className="sub">{batchName(s.batchId)}</span>
                </div>
                <table>
                  <thead>
                    <tr>
                      <th>Month</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Paid on</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {s.fees.map((f) => (
                      <tr key={f.id}>
                        <td>{f.month}</td>
                        <td>₹{f.amount.toLocaleString('en-IN')}</td>
                        <td>
                          <span className={`badge ${f.status === 'Paid' ? 'good' : 'bad'}`}>{f.status}</span>
                        </td>
                        <td>{f.paidOn || '—'}</td>
                        <td>
                          {f.status !== 'Paid' && (
                            <button className="btn-secondary" onClick={() => markFeePaidAdmin(s.id, f.id)}>
                              Mark paid
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </>
        )}

        {tab === 'salary' && (
          <>
            <div className="page-head">
              <h1>Salary payouts</h1>
              <p>Admin decides how much each teacher is paid each month, then marks it as paid once settled.</p>
            </div>

            {db.teachers.map((t) => (
              <div className="panel" key={t.id}>
                <div className="panel-head">
                  <h2>{t.name}</h2>
                  <span className="sub">{t.subject} · {batchName(t.batchId)}</span>
                </div>
                {t.salary.length === 0 ? (
                  <div className="empty-state">No salary records yet.</div>
                ) : (
                  <table>
                    <thead>
                      <tr>
                        <th>Month</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Paid on</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {t.salary.map((s) => (
                        <tr key={s.id}>
                          <td>{s.month}</td>
                          <td>
                            {s.status === 'Paid' ? (
                              `₹${s.amount.toLocaleString('en-IN')}`
                            ) : (
                              <input
                                type="number"
                                min="0"
                                value={s.amount}
                                onChange={(e) => updatePendingSalaryAmount(t.id, s.id, e.target.value)}
                                style={{ width: 110, padding: '6px 8px', border: '1px solid var(--line-strong)' }}
                              />
                            )}
                          </td>
                          <td>
                            <span className={`badge ${s.status === 'Paid' ? 'good' : 'wait'}`}>{s.status}</span>
                          </td>
                          <td>{s.paidOn || '—'}</td>
                          <td>
                            {s.status !== 'Paid' && (
                              <button className="btn-secondary" onClick={() => paySalary(t.id, s.id)}>
                                Mark paid
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                <div className="inline-form" style={{ marginTop: 16 }}>
                  <div className="field">
                    <label>Month</label>
                    <input
                      value={salaryDrafts[t.id]?.month || ''}
                      onChange={(e) => setSalaryDraft(t.id, 'month', e.target.value)}
                      placeholder={new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' })}
                    />
                  </div>
                  <div className="field">
                    <label>Amount to pay (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={salaryDrafts[t.id]?.amount || ''}
                      onChange={(e) => setSalaryDraft(t.id, 'amount', e.target.value)}
                      placeholder="e.g. 18000"
                    />
                  </div>
                  <button className="btn-secondary" onClick={() => addSalaryRecord(t.id)} type="button">
                    Set salary for month
                  </button>
                </div>
              </div>
            ))}
          </>
        )}

        {tab === 'gallery' && (
          <>
            <div className="page-head">
              <h1>Gallery</h1>
              <p>Student photos and event photos, shown to everyone at the centre.</p>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Preview</h2>
              </div>
              <div className="tabs">
                {['All', 'Student', 'Event', 'Upcoming event'].map((f) => (
                  <button
                    key={f}
                    className={previewFilter === f ? 'active' : ''}
                    onClick={() => setPreviewFilter(f)}
                    type="button"
                  >
                    {f === 'All' ? 'All photos' : `${f} photos`}
                  </button>
                ))}
              </div>
              <GallerySlider photos={previewPhotos} />
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Add a photo</h2>
              </div>
              {photoError && <div className="error-msg">{photoError}</div>}
              <form onSubmit={handleAddPhoto}>
                <div className="inline-form">
                  <div className="field">
                    <label>Category</label>
                    <select value={photoCategory} onChange={(e) => setPhotoCategory(e.target.value)}>
                      <option value="Student">Student photo</option>
                      <option value="Event">Event photo</option>
                      <option value="Upcoming event">Upcoming event photo</option>
                    </select>
                  </div>
                  {photoCategory === 'Upcoming event' && (
                    <div className="field">
                      <label>Event date</label>
                      <input type="date" value={photoEventDate} onChange={(e) => setPhotoEventDate(e.target.value)} />
                    </div>
                  )}
                  {photoCategory === 'Student' && (
                    <div className="field">
                      <label>Student</label>
                      <select value={photoStudentId} onChange={(e) => setPhotoStudentId(e.target.value)}>
                        {db.students.map((s) => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                    </div>
                  )}
                  <div className="field" style={{ gridColumn: photoCategory === 'Event' ? '1 / -1' : 'auto' }}>
                    <label>Caption</label>
                    <input
                      value={photoCaption}
                      onChange={(e) => setPhotoCaption(e.target.value)}
                      placeholder={photoCategory === 'Student' ? 'e.g. Unit Test 1 topper' : photoCategory === 'Upcoming event' ? 'e.g. Annual Science Exhibition' : 'e.g. Annual day celebrations, 2026'}
                    />
                  </div>
                </div>
                <div className="field" style={{ marginTop: 4 }}>
                  <label>Photo</label>
                  <div className="file-drop">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                    />
                  </div>
                </div>
                <button className="btn-primary" style={{ width: 'auto' }} type="submit" disabled={photoBusy}>
                  {photoBusy ? 'Uploading…' : 'Add to gallery'}
                </button>
              </form>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Student photos</h2>
                <span className="sub">{studentPhotos.length} photos</span>
              </div>
              {studentPhotos.length === 0 ? (
                <div className="empty-state">No student photos uploaded yet.</div>
              ) : (
                <div className="gallery-grid">
                  {studentPhotos.map((p) => (
                    <div className="gallery-thumb" key={p.id}>
                      <img src={p.url} alt={p.caption} />
                      <div className="gallery-thumb-body">
                        <div className="title">{p.caption}</div>
                        <div className="meta">Added {p.uploadedOn}</div>
                        <button className="btn-danger" onClick={() => removePhoto(p.id)}>Remove</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Upcoming event photos</h2>
                <span className="sub">{upcomingPhotos.length} scheduled — also shown on the home page</span>
              </div>
              {upcomingPhotos.length === 0 ? (
                <div className="empty-state">No upcoming event photos yet.</div>
              ) : (
                <div className="gallery-grid">
                  {upcomingPhotos.map((p) => (
                    <div className="gallery-thumb" key={p.id}>
                      <img src={p.url} alt={p.caption} />
                      <div className="gallery-thumb-body">
                        <div className="title">{p.caption}</div>
                        <div className="meta">On {p.eventDate}</div>
                        <button className="btn-danger" onClick={() => removePhoto(p.id)}>Remove</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Event photos</h2>
                <span className="sub">{eventPhotos.length} photos</span>
              </div>
              {eventPhotos.length === 0 ? (
                <div className="empty-state">No event photos uploaded yet.</div>
              ) : (
                <div className="gallery-grid">
                  {eventPhotos.map((p) => (
                    <div className="gallery-thumb" key={p.id}>
                      <img src={p.url} alt={p.caption} />
                      <div className="gallery-thumb-body">
                        <div className="title">{p.caption}</div>
                        <div className="meta">Added {p.uploadedOn}</div>
                        <button className="btn-danger" onClick={() => removePhoto(p.id)}>Remove</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {tab === 'notices' && (
          <>
            <div className="page-head">
              <h1>Notices & events</h1>
              <p>Post centre-wide, or target a single batch. Teachers can also post to their own batch.</p>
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
                  <div className="field">
                    <label>Audience</label>
                    <select value={noticeTargetBatch} onChange={(e) => setNoticeTargetBatch(e.target.value)}>
                      <option value="">All batches</option>
                      {db.batches.map((b) => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                      ))}
                    </select>
                  </div>
                  {noticeType === 'Event' && (
                    <div className="field">
                      <label>Event date</label>
                      <input type="date" value={noticeEventDate} onChange={(e) => setNoticeEventDate(e.target.value)} />
                    </div>
                  )}
                  <div className="field" style={{ gridColumn: '1 / -1' }}>
                    <label>Title</label>
                    <input value={noticeTitle} onChange={(e) => setNoticeTitle(e.target.value)} placeholder="e.g. Annual day rehearsal schedule" />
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
                  {noticeBusy ? 'Posting…' : 'Post notice'}
                </button>
              </form>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>All notices & events</h2>
                <span className="sub">{db.notices.length} posted</span>
              </div>
              {db.notices.length === 0 ? (
                <div className="empty-state">Nothing posted yet.</div>
              ) : (
                [...db.notices]
                  .sort((a, b) => new Date(b.postedOn) - new Date(a.postedOn))
                  .map((n) => (
                    <NoticeCard
                      key={n.id}
                      notice={n}
                      scopeLabel={n.batchId === null ? 'All batches' : batchName(n.batchId)}
                      onDelete={removeNotice}
                    />
                  ))
              )}
            </div>
          </>
        )}

        {tab === 'enquiries' && (
          <>
            <div className="page-head">
              <h1>Enquiries</h1>
              <p>Messages submitted through the "Contact" section of the website.</p>
            </div>

            <div className="panel">
              {db.enquiries.length === 0 ? (
                <div className="empty-state">No enquiries yet.</div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Contact</th>
                      <th>Message</th>
                      <th>Submitted</th>
                      <th>Status</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...db.enquiries].reverse().map((e) => (
                      <tr key={e.id}>
                        <td>{e.name}</td>
                        <td>{e.contact}</td>
                        <td style={{ maxWidth: 260 }}>{e.message}</td>
                        <td>{e.submittedOn}</td>
                        <td>
                          <span className={`badge ${e.status === 'Handled' ? 'good' : 'wait'}`}>{e.status}</span>
                        </td>
                        <td style={{ display: 'flex', gap: 8 }}>
                          {e.status !== 'Handled' && (
                            <button className="btn-secondary" onClick={() => markEnquiryHandled(e.id)}>Mark handled</button>
                          )}
                          <button className="btn-danger" onClick={() => removeEnquiry(e.id)}>Remove</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}

        {tab === 'policies' && (
          <>
            <div className="page-head">
              <h1>Policies</h1>
              <p>Rules that govern adding or removing teachers and students.</p>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Add a policy</h2>
              </div>
              <form onSubmit={handleAddPolicy} className="inline-form">
                <div className="field" style={{ gridColumn: '1 / -1' }}>
                  <label>Policy statement</label>
                  <textarea value={policyText} onChange={(e) => setPolicyText(e.target.value)} placeholder="e.g. Teachers may be added only after document verification is complete." />
                </div>
                <button className="btn-primary" type="submit">Add policy</button>
              </form>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>Current policies</h2>
              </div>
              {db.policies.length === 0 ? (
                <div className="empty-state">No policies recorded yet.</div>
              ) : (
                db.policies.map((p) => (
                  <div className="list-item" key={p.id}>
                    <div className="title" style={{ maxWidth: 560, fontWeight: 500 }}>{p.text}</div>
                    <button className="btn-danger" onClick={() => removePolicy(p.id)}>Remove</button>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {toast && <div className="toast">{toast}</div>}
      </main>
    </div>
  )
}

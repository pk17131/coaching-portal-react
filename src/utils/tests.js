// Upcoming tests are stored per batch (db.upcomingTests). Older saved data may
// still carry per-student upcomingTests, so both are merged and de-duplicated.

const todayISO = () => new Date().toISOString().slice(0, 10)

export function upcomingForBatch(db, batchId) {
  const today = todayISO()
  return db.upcomingTests
    .filter((t) => t.batchId === batchId && t.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
}

export function upcomingForStudent(db, student) {
  const today = todayISO()
  const seen = new Set()
  return [...db.upcomingTests.filter((t) => t.batchId === student.batchId), ...(student.upcomingTests || [])]
    .filter((t) => t.date >= today)
    .filter((t) => {
      const key = `${t.name}|${t.date}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .sort((a, b) => a.date.localeCompare(b.date))
}

// Tests that have already happened: any test with published results, plus
// scheduled tests whose date has passed but have no results yet.
export function previousTestsForBatch(db, batchId) {
  const today = todayISO()
  const students = db.students.filter((s) => s.batchId === batchId)
  const held = {}
  students.forEach((st) =>
    st.testScores.forEach((t) => {
      if (!held[t.name]) held[t.name] = { name: t.name, date: t.date, rows: [] }
      held[t.name].rows.push({ student: st.name, score: t.score, maxScore: t.maxScore, pct: t.maxScore ? (t.score / t.maxScore) * 100 : 0 })
    })
  )
  const conducted = Object.values(held).map((t) => ({
    ...t,
    status: 'Results published',
    avg: t.rows.reduce((a, r) => a + r.pct, 0) / t.rows.length,
    high: t.rows.reduce((a, r) => (r.pct > a.pct ? r : a)),
    low: t.rows.reduce((a, r) => (r.pct < a.pct ? r : a)),
  }))
  const pending = db.upcomingTests
    .filter((t) => t.batchId === batchId && t.date < today && !held[t.name])
    .map((t) => ({ name: t.name, date: t.date, syllabus: t.syllabus, rows: [], status: 'Results pending' }))
  return [...conducted, ...pending].sort((a, b) => b.date.localeCompare(a.date))
}

export function allTestNamesForBatch(db, batchId) {
  const names = new Set()
  db.upcomingTests.filter((t) => t.batchId === batchId).forEach((t) => names.add(t.name))
  db.students.filter((s) => s.batchId === batchId).forEach((s) => s.testScores.forEach((t) => names.add(t.name)))
  return [...names]
}

import React from 'react'
import BarChart from './BarChart.jsx'

export const ATTENTION_LINE = 60 // students averaging below this % are flagged

const pct = (score, max) => (max ? (score / max) * 100 : 0)
const mean = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : null)
const r1 = (n) => Math.round(n * 10) / 10

// Shared by teacher and admin views.
export function analyseStudents(students) {
  const perStudent = students.map((st) => {
    const results = st.testScores.map((t) => ({ ...t, pct: pct(t.score, t.maxScore) }))
    const avg = mean(results.map((r) => r.pct))
    const best = results.length ? results.reduce((a, r) => (r.pct > a.pct ? r : a)) : null
    const worst = results.length ? results.reduce((a, r) => (r.pct < a.pct ? r : a)) : null
    return { id: st.id, name: st.name, results, avg, best, worst }
  })

  const ranked = perStudent.filter((s) => s.avg !== null).sort((a, b) => b.avg - a.avg)

  const testMap = {}
  students.forEach((st) =>
    st.testScores.forEach((t) => {
      if (!testMap[t.name]) testMap[t.name] = []
      testMap[t.name].push({ student: st.name, ...t, pct: pct(t.score, t.maxScore) })
    })
  )
  const perTest = Object.entries(testMap)
    .map(([name, rows]) => ({
      name,
      date: rows[0].date,
      count: rows.length,
      avg: mean(rows.map((r) => r.pct)),
      high: rows.reduce((a, r) => (r.pct > a.pct ? r : a)),
      low: rows.reduce((a, r) => (r.pct < a.pct ? r : a)),
    }))
    .sort((a, b) => new Date(a.date) - new Date(b.date))

  const allPcts = perStudent.flatMap((s) => s.results.map((r) => r.pct))
  return { perStudent, ranked, perTest, batchAvg: mean(allPcts), totalResults: allPcts.length }
}

export default function ResultAnalysis({ students }) {
  const a = analyseStudents(students)

  if (a.totalResults === 0) {
    return <div className="panel"><div className="empty-state">No test results published for this batch yet.</div></div>
  }

  const top = a.ranked[0]
  const bottom = a.ranked[a.ranked.length - 1]
  const needAttention = a.ranked.filter((s) => s.avg < ATTENTION_LINE).reverse()

  return (
    <>
      <div className="stat-row">
        <div className="stat-card">
          <div className="label">Batch average</div>
          <div className="value">{r1(a.batchAvg)}%</div>
        </div>
        <div className="stat-card">
          <div className="label">Highest average</div>
          <div className="value" style={{ fontSize: 16 }}>{top.name}</div>
          <div className="stat-sub">{r1(top.avg)}%</div>
        </div>
        <div className="stat-card">
          <div className="label">Lowest average</div>
          <div className="value" style={{ fontSize: 16 }}>{bottom.name}</div>
          <div className="stat-sub">{r1(bottom.avg)}%</div>
        </div>
        <div className="stat-card">
          <div className="label">Tests conducted</div>
          <div className="value">{a.perTest.length}</div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h2>Chart — student averages</h2>
          <span className="sub">Average % across all tests</span>
        </div>
        <BarChart
          marker={ATTENTION_LINE}
          rows={a.ranked.map((s, i) => ({
            label: s.name,
            value: r1(s.avg),
            tone: i === 0 ? 'good' : s.avg < ATTENTION_LINE ? 'bad' : undefined,
          }))}
        />
      </div>

      <div className="panel">
        <div className="panel-head">
          <h2>Chart — average by test</h2>
          <span className="sub">How the whole batch did on each test</span>
        </div>
        <BarChart
          marker={ATTENTION_LINE}
          rows={a.perTest.map((t) => ({
            label: t.name,
            value: r1(t.avg),
            tone: t.avg < ATTENTION_LINE ? 'bad' : undefined,
          }))}
        />
      </div>

      <div className="panel">
        <div className="panel-head">
          <h2>Test-wise: highest, lowest, average</h2>
        </div>
        <table>
          <thead>
            <tr>
              <th>Test</th>
              <th>Date</th>
              <th>Appeared</th>
              <th>Average</th>
              <th>Highest</th>
              <th>Lowest</th>
            </tr>
          </thead>
          <tbody>
            {a.perTest.map((t) => (
              <tr key={t.name}>
                <td>{t.name}</td>
                <td>{t.date}</td>
                <td>{t.count}</td>
                <td>{r1(t.avg)}%</td>
                <td>{t.high.student} — {t.high.score}/{t.high.maxScore}</td>
                <td>{t.low.student} — {t.low.score}/{t.low.maxScore}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h2>Student ranking</h2>
          <span className="sub">Flagged below {ATTENTION_LINE}%</span>
        </div>
        <table>
          <thead>
            <tr>
              <th>Rank</th>
              <th>Student</th>
              <th>Tests</th>
              <th>Average</th>
              <th>Best test</th>
              <th>Weakest test</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {a.ranked.map((s, i) => (
              <tr key={s.id}>
                <td>{i + 1}</td>
                <td>{s.name}</td>
                <td>{s.results.length}</td>
                <td>{r1(s.avg)}%</td>
                <td>{s.best.name.split(' — ')[0]} ({r1(s.best.pct)}%)</td>
                <td>{s.worst.name.split(' — ')[0]} ({r1(s.worst.pct)}%)</td>
                <td>
                  {i === 0 ? (
                    <span className="badge good">Top</span>
                  ) : s.avg < ATTENTION_LINE ? (
                    <span className="badge bad">Needs attention</span>
                  ) : (
                    <span className="badge wait">On track</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h2>Who got less</h2>
          <span className="sub">Students averaging under {ATTENTION_LINE}%</span>
        </div>
        {needAttention.length === 0 ? (
          <div className="empty-state">Everyone in this batch is averaging {ATTENTION_LINE}% or above.</div>
        ) : (
          needAttention.map((s) => (
            <div className="list-item" key={s.id}>
              <div>
                <div className="title">{s.name}</div>
                <div className="meta">Weakest: {s.worst.name} — {s.worst.score}/{s.worst.maxScore}</div>
              </div>
              <span className="badge bad">{r1(s.avg)}% avg</span>
            </div>
          ))
        )}
      </div>
    </>
  )
}

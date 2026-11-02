import React from 'react'

// Plain CSS horizontal bar chart — no charting library needed.
// rows: [{ label, value, display?, tone? ('good' | 'bad' | undefined) }]
export default function BarChart({ rows, max = 100, unit = '%', marker = null }) {
  if (rows.length === 0) {
    return <div className="empty-state">Nothing to chart yet.</div>
  }

  return (
    <div className="bar-chart">
      {rows.map((r) => (
        <div className="bar-row" key={r.label}>
          <span className="bar-label" title={r.label}>{r.label}</span>
          <div className="bar-track">
            <div
              className={`bar-fill ${r.tone || ''}`}
              style={{ width: `${Math.max(0, Math.min(100, (r.value / max) * 100))}%` }}
            />
            {marker !== null && <span className="bar-marker" style={{ left: `${(marker / max) * 100}%` }} />}
          </div>
          <span className="bar-value">{r.display ?? `${r.value}${unit}`}</span>
        </div>
      ))}
      {marker !== null && (
        <div className="bar-legend">
          <span className="bar-marker-key" /> {marker}{unit} line
        </div>
      )}
    </div>
  )
}

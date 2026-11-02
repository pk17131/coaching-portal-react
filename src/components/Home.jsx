import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import GallerySlider from './GallerySlider.jsx'
import { uid } from '../utils/storage.js'

const NAV_LINKS = [
  { href: '#about', label: 'About' },
  { href: '#programs', label: 'Programs' },
  { href: '#faculty', label: 'Faculty' },
  { href: '#events', label: 'Events' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#youtube', label: 'YouTube' },
  { href: '#policies', label: 'Policies' },
  { href: '#contact', label: 'Contact' },
]

export default function Home({ onLoginClick }) {
  const { db, updateDB } = useAuth()

  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)

  const upcomingEvents = db.gallery
    .filter((p) => p.category === 'Upcoming event')
    .sort((a, b) => new Date(a.eventDate) - new Date(b.eventDate))

  function handleEnquiry(e) {
    e.preventDefault()
    if (!name.trim() || !contact.trim() || !message.trim()) return
    updateDB((draft) => {
      draft.enquiries.push({
        id: uid('ENQ'),
        name: name.trim(),
        contact: contact.trim(),
        message: message.trim(),
        submittedOn: new Date().toISOString().slice(0, 10),
        status: 'New',
      })
    })
    setName('')
    setContact('')
    setMessage('')
    setSent(true)
    setTimeout(() => setSent(false), 4000)
  }

  return (
    <div className="site">
      <header className="site-nav">
        <div className="site-nav-mark">
          <span className="dot" />
          Vidyalaya Desk
        </div>
        <nav className="site-nav-links">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href}>{l.label}</a>
          ))}
        </nav>
        <button className="btn-primary" style={{ width: 'auto' }} onClick={onLoginClick} type="button">
          Portal login
        </button>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <h1>Focused coaching for Class 10 to 12, built around every student's progress.</h1>
          <p>
            Small batches, weekly tests and a portal that keeps students, parents and
            teachers looking at the same numbers — fees, attendance, and scores, always
            up to date.
          </p>
          <div className="hero-actions">
            <a className="btn-primary" style={{ width: 'auto' }} href="#contact">Book a free demo class</a>
            <a className="btn-secondary" href="#programs">View programs</a>
          </div>
        </div>

        <div className="hero-stats">
          <div>
            <span>Active batches</span>
            <strong>{db.batches.length}</strong>
          </div>
          <div>
            <span>Faculty members</span>
            <strong>{db.teachers.length}</strong>
          </div>
          <div>
            <span>Students enrolled</span>
            <strong>{db.students.length}+</strong>
          </div>
          <div>
            <span>Established</span>
            <strong>2014</strong>
          </div>
        </div>
      </section>

      <section className="site-section" id="about">
        <h2>Teaching that's tracked, not just delivered.</h2>
        <div className="about-grid">
          <p>
            Vidyalaya Desk runs focused, small-batch coaching for secondary and senior
            secondary students. Every batch is capped so each student gets weekly
            attention, and every class, test and fee is logged on the same portal —
            so nothing depends on a phone call or a notice-board.
          </p>
          <p>
            Our approach is simple: short, frequent tests instead of one big exam at
            the end of the term, notes shared the same day as class, and a fee and
            attendance record that parents can check whenever they want to, not just
            at admission time.
          </p>
        </div>
      </section>

      <section className="site-section alt" id="programs">
        <h2>Current batches</h2>
        <div className="program-grid">
          {db.batches.map((b) => {
            const teacher = db.teachers.find((t) => t.id === b.teacherId)
            const strength = db.students.filter((s) => s.batchId === b.id).length
            return (
              <div className="program-card" key={b.id}>
                <h3>{b.name}</h3>
                <p className="program-teacher">Taught by {teacher?.name || 'TBA'}</p>
                <ul className="program-meta">
                  <li><strong>Timing</strong><span>{b.tuitionTime}</span></li>
                  <li><strong>Monthly fee</strong><span>₹{b.fee?.toLocaleString('en-IN') || '—'}</span></li>
                  <li><strong>Batch strength</strong><span>{strength} students</span></li>
                </ul>
                <a className="btn-secondary" href="#contact">Enquire about this batch</a>
              </div>
            )
          })}
        </div>
      </section>

      <section className="site-section" id="faculty">
        <h2>Meet the teachers</h2>
        <div className="faculty-grid">
          {db.teachers.map((t) => {
            const batch = db.batches.find((b) => b.id === t.batchId)
            return (
              <div className="faculty-card" key={t.id}>
                <div className="faculty-avatar">{t.name.split(' ').map((p) => p[0]).join('')}</div>
                <h3>{t.name}</h3>
                <p>{t.subject}</p>
                <span className="chip">{batch?.name || 'Unassigned'}</span>
              </div>
            )
          })}
        </div>
      </section>

      {upcomingEvents.length > 0 && (
        <section className="site-section" id="events">
          <h2>Upcoming events</h2>
          <div className="event-grid">
            {upcomingEvents.map((ev) => (
              <div className="event-card" key={ev.id}>
                <img src={ev.url} alt={ev.caption} />
                <div className="event-card-body">
                  <span className="badge wait">{ev.eventDate}</span>
                  <h3>{ev.caption}</h3>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="site-section alt" id="gallery">
        <h2>Life at the centre</h2>
        <div className="home-gallery">
          <GallerySlider photos={db.gallery} />
        </div>
      </section>

      <section className="site-section" id="youtube">
        <h2>On our YouTube channel</h2>
        <div className="youtube-block">
          <div className="youtube-about">
            <div className="youtube-icon" aria-hidden="true">▶</div>
            <h3>{db.youtubeChannel.name}</h3>
            <p className="youtube-handle">{db.youtubeChannel.handle} · {db.youtubeChannel.subscriberLabel}</p>
            <p className="youtube-desc">{db.youtubeChannel.description}</p>
            <a
              className="btn-primary"
              style={{ width: 'auto' }}
              href={db.youtubeChannel.channelUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Subscribe on YouTube
            </a>
          </div>

          <div className="video-grid">
            {db.youtubeVideos.map((v) => (
              <div className="video-card" key={v.id}>
                <div className="video-thumb">
                  <img src={`https://picsum.photos/seed/${v.thumbnailSeed}/480/270`} alt={v.title} />
                  <span className="video-play">▶</span>
                  <span className="video-duration">{v.duration}</span>
                </div>
                <p className="video-title">{v.title}</p>
                <span className="video-views">{v.views}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="site-section" id="policies">
        <h2>How we run things</h2>
        {db.policies.length === 0 ? (
          <div className="empty-state">No policies published yet.</div>
        ) : (
          <div className="policy-list">
            {db.policies.map((p, i) => (
              <div className="policy-row" key={p.id}>
                <span className="policy-index">Rule {i + 1}</span>
                <p>{p.text}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="site-section alt" id="testimonials-section">
        <h2>Parents, students and faculty</h2>
        <div className="testimonial-grid">
          {db.testimonials.map((t) => (
            <div className="testimonial-card" key={t.id}>
              <p>“{t.quote}”</p>
              <div className="testimonial-who">
                <strong>{t.name}</strong>
                <span>{t.role}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="site-section" id="contact">
        <h2>Ask us anything</h2>
        <div className="contact-grid">
          <div className="contact-details">
            <div className="contact-row">
              <strong>Address</strong>
              <span>2nd Floor, Ashok Complex, Station Road, Sherghati, Bihar</span>
            </div>
            <div className="contact-row">
              <strong>Phone</strong>
              <span>+91 98765 43210</span>
            </div>
            <div className="contact-row">
              <strong>Email</strong>
              <span>hello@vidyalayadesk.example</span>
            </div>
            <div className="contact-row">
              <strong>Office hours</strong>
              <span>Mon–Sat, 9:00 AM – 7:00 PM</span>
            </div>
          </div>

          <form className="contact-form panel" onSubmit={handleEnquiry}>
            {sent && <div className="success-msg">Thanks — we'll get back to you shortly.</div>}
            <div className="field">
              <label>Your name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" required />
            </div>
            <div className="field">
              <label>Phone or email</label>
              <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="How we should reach you" required />
            </div>
            <div className="field">
              <label>Message</label>
              <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Which class or subject are you asking about?" required />
            </div>
            <button className="btn-primary" type="submit">Send enquiry</button>
          </form>
        </div>
      </section>

      <footer className="site-footer">
        <div className="site-nav-mark">
          <span className="dot" />
          Vidyalaya Desk
        </div>
        <p>© {new Date().getFullYear()} Vidyalaya Desk Coaching Centre. All rights reserved.</p>
        <button className="btn-secondary" onClick={onLoginClick} type="button">Portal login</button>
      </footer>
    </div>
  )
}

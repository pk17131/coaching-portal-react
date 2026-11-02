import React, { useState, useEffect } from 'react'

export default function GallerySlider({ photos }) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (index >= photos.length) setIndex(0)
  }, [photos.length, index])

  if (photos.length === 0) {
    return <div className="empty-state">No photos in the gallery yet.</div>
  }

  const current = photos[index]

  function prev() {
    setIndex((i) => (i - 1 + photos.length) % photos.length)
  }

  function next() {
    setIndex((i) => (i + 1) % photos.length)
  }

  return (
    <div className="gallery-slider">
      <div className="gallery-slide">
        <img src={current.url} alt={current.caption} />
        {current.category && <span className="gallery-tag">{current.category}</span>}
        <div className="gallery-caption">
          <span>{current.caption}{current.eventDate ? ` — ${current.eventDate}` : ''}</span>
          <span className="gallery-count">{index + 1} / {photos.length}</span>
        </div>
        {photos.length > 1 && (
          <>
            <button className="gallery-arrow left" onClick={prev} type="button" aria-label="Previous photo">‹</button>
            <button className="gallery-arrow right" onClick={next} type="button" aria-label="Next photo">›</button>
          </>
        )}
      </div>

      {photos.length > 1 && (
        <div className="gallery-dots">
          {photos.map((p, i) => (
            <button
              key={p.id}
              className={i === index ? 'active' : ''}
              onClick={() => setIndex(i)}
              type="button"
              aria-label={`Go to photo ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}

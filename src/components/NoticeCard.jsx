import React from 'react'
import { fileExtLabel, formatFileSize, openDataUrlInNewTab } from '../utils/file.js'

export default function NoticeCard({ notice, scopeLabel, onDelete }) {
  return (
    <div className="notice-card">
      <div className="notice-card-head">
        <span className={`badge ${notice.type === 'Event' ? 'wait' : 'good'}`}>{notice.type}</span>
        {scopeLabel && <span className="notice-scope">{scopeLabel}</span>}
        {onDelete && (
          <button className="btn-danger" style={{ marginLeft: 'auto' }} onClick={() => onDelete(notice.id)}>
            Delete
          </button>
        )}
      </div>
      <h4>{notice.title}</h4>
      {notice.eventDate && <div className="notice-date">On {notice.eventDate}</div>}
      {notice.body && <p>{notice.body}</p>}
      {notice.attachment && (
        <div className="notice-files">
          <a className="file-chip" href={notice.attachment.dataUrl} download={notice.attachment.fileName}>
            <span className="file-chip-ext">{fileExtLabel(notice.attachment.fileName)}</span>
            <span className="file-chip-name">{notice.attachment.fileName}</span>
            <span className="file-chip-size">{formatFileSize(notice.attachment.fileSize)}</span>
          </a>
          {fileExtLabel(notice.attachment.fileName) === 'PDF' && (
            <button className="btn-secondary" type="button" onClick={() => openDataUrlInNewTab(notice.attachment.dataUrl)}>
              Open PDF
            </button>
          )}
        </div>
      )}
      <div className="meta">Posted by {notice.postedBy} · {notice.postedOn}</div>
    </div>
  )
}

// Reads an arbitrary file (PDF, DOC, DOCX, PPT, XLS, etc.) as a base64 data
// URL so it can be stored alongside a note and downloaded again later.
// Unlike images, documents aren't resized — only a size ceiling is enforced
// so a single large upload can't blow past localStorage's limits.

const MAX_SIZE_MB = 30

export function fileToDataURL(file, maxSizeMB = MAX_SIZE_MB) {
  return new Promise((resolve, reject) => {
    if (file.size > maxSizeMB * 1024 * 1024) {
      reject(new Error(`That file is larger than ${maxSizeMB}MB — please attach a smaller file.`))
      return
    }
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read that file.'))
    reader.onload = () => {
      resolve({
        dataUrl: reader.result,
        fileName: file.name,
        fileType: file.type || 'application/octet-stream',
        fileSize: file.size,
      })
    }
    reader.readAsDataURL(file)
  })
}

export function fileExtLabel(fileName = '') {
  const parts = fileName.split('.')
  if (parts.length < 2) return 'FILE'
  return parts[parts.length - 1].toUpperCase().slice(0, 4)
}

export function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function isPdf(file) {
  if (!file) return false
  return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
}

// Chrome blocks navigating to data: URLs, so convert to a blob URL to open a PDF in a new tab.
export function openDataUrlInNewTab(dataUrl) {
  try {
    const [meta, b64] = dataUrl.split(',')
    const mime = meta.match(/data:(.*?);base64/)?.[1] || 'application/pdf'
    const bin = atob(b64)
    const bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
    const url = URL.createObjectURL(new Blob([bytes], { type: mime }))
    window.open(url, '_blank', 'noopener')
  } catch {
    // fall back silently; the download chip still works
  }
}

import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatedArrow } from './AnimatedArrow'
import { RollingText, cx } from './RollingText'
import { useToast } from './Toast'

type CopyStatus = 'idle' | 'copied' | 'error'

type CopyButtonProps = {
  value: string
  idleLabel?: string
  copiedLabel?: string
  errorLabel?: string
  successToast?: string
  errorToast?: string
  ariaLabel?: string
  className?: string
  onStatusChange?: (status: CopyStatus) => void
}

async function copyToClipboard(text: string): Promise<void> {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text)
      return
    } catch {
      // Fall back to execCommand when Clipboard API permissions are restricted.
    }
  }
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.left = '-9999px'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  } finally {
    document.body.removeChild(textarea)
  }
  if (!ok) {
    throw new Error('Clipboard copy failed')
  }
}

export function CopyButton({
  value,
  idleLabel = '点击复制',
  copiedLabel = '已复制',
  errorLabel = '复制失败',
  successToast = '复制成功',
  errorToast = '复制失败，请重试',
  ariaLabel,
  className,
  onStatusChange,
}: CopyButtonProps) {
  const [status, setStatus] = useState<CopyStatus>('idle')
  const timer = useRef<number>(0)
  const { showToast } = useToast()

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const updateStatus = useCallback(
    (next: CopyStatus) => {
      setStatus(next)
      onStatusChange?.(next)
    },
    [onStatusChange]
  )

  const handleClick = useCallback(async () => {
    window.clearTimeout(timer.current)
    try {
      await copyToClipboard(value)
      updateStatus('copied')
      showToast({ status: 'success', message: successToast, duration: 2000 })
    } catch {
      updateStatus('error')
      showToast({ status: 'error', message: errorToast, duration: 2000 })
    }
    timer.current = window.setTimeout(() => {
      updateStatus('idle')
    }, 2000)
  }, [errorToast, showToast, successToast, updateStatus, value])

  const displayLabel = status === 'copied' ? copiedLabel : status === 'error' ? errorLabel : idleLabel

  return (
    <button
      type="button"
      className={cx('ui-copy-btn ui-button-trigger', className)}
      aria-label={ariaLabel}
      data-status={status}
      onClick={handleClick}
    >
      <RollingText text={displayLabel} disabled={status !== 'idle'} />
      {status === 'copied' ? (
        <span className="ui-status-icon ui-status-icon--success" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M3.2 8.4L6.5 11.7L12.8 4.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      ) : status === 'error' ? (
        <span className="ui-status-icon ui-status-icon--error" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M4.5 4.5L11.5 11.5M11.5 4.5L4.5 11.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </span>
      ) : (
        <AnimatedArrow direction="up-right" size={16} />
      )}
    </button>
  )
}

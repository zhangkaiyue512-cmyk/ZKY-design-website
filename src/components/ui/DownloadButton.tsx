import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react'
import { AnimatedArrow } from './AnimatedArrow'
import { RollingText, cx } from './RollingText'
import { useToast } from './Toast'

type DownloadStatus = 'idle' | 'preparing' | 'started' | 'error'

type DownloadButtonProps = {
  href: string
  downloadName: string
  label: string
  ariaLabel?: string
  iconVariant?: 'nav' | 'footer'
  iconSize?: number
  className?: string
  translate?: 'yes' | 'no'
  onDownloadStart?: () => void
}

export function DownloadButton({
  href,
  downloadName,
  label,
  ariaLabel,
  iconVariant = 'footer',
  iconSize,
  className,
  translate,
  onDownloadStart,
}: DownloadButtonProps) {
  const [status, setStatus] = useState<DownloadStatus>('idle')
  const busy = useRef(false)
  const resetTimer = useRef<number>(0)
  const revokeTimer = useRef<number>(0)
  const { showToast } = useToast()

  useEffect(
    () => () => {
      window.clearTimeout(resetTimer.current)
      window.clearTimeout(revokeTimer.current)
    },
    []
  )

  const resolvedIconSize = iconSize ?? (iconVariant === 'nav' ? 20 : 18)

  const handleClick = useCallback(
    async (event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault()
      if (busy.current) {
        return
      }
      busy.current = true
      window.clearTimeout(resetTimer.current)
      onDownloadStart?.()
      setStatus('preparing')

      try {
        const response = await fetch(href)
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }
        const blob = await response.blob()
        if (blob.size === 0) {
          throw new Error('Empty file response')
        }

        const blobUrl = URL.createObjectURL(blob)
        const anchor = document.createElement('a')
        anchor.href = blobUrl
        anchor.download = downloadName
        anchor.style.display = 'none'
        document.body.appendChild(anchor)
        anchor.click()
        document.body.removeChild(anchor)

        revokeTimer.current = window.setTimeout(() => {
          URL.revokeObjectURL(blobUrl)
        }, 1500)

        setStatus('started')
        showToast({ status: 'success', message: '已发起简历下载', duration: 2000 })
      } catch {
        setStatus('error')
        showToast({ status: 'error', message: '下载失败，请重新下载', duration: 2000 })
      } finally {
        busy.current = false
        resetTimer.current = window.setTimeout(() => {
          setStatus('idle')
        }, 2000)
      }
    },
    [downloadName, href, onDownloadStart, showToast]
  )

  const displayLabel =
    status === 'preparing'
      ? '准备下载'
      : status === 'started'
        ? '已发起下载'
        : status === 'error'
          ? '重新下载'
          : label

  return (
    <a
      className={cx('ui-download-btn ui-button-trigger', className)}
      href={href}
      download={downloadName}
      aria-label={ariaLabel ?? label}
      aria-busy={status === 'preparing' ? 'true' : undefined}
      data-status={status}
      translate={translate}
      onClick={handleClick}
    >
      <RollingText text={displayLabel} disabled={status !== 'idle'} />
      {status === 'started' ? (
        <span className="ui-status-icon ui-status-icon--success" aria-hidden="true">
          <svg width={resolvedIconSize} height={resolvedIconSize} viewBox="0 0 18 18" fill="none">
            <path d="M3.8 9.4L7.4 13L14.2 5.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      ) : status === 'error' ? (
        <span className="ui-status-icon ui-status-icon--error" aria-hidden="true">
          <svg width={resolvedIconSize} height={resolvedIconSize} viewBox="0 0 18 18" fill="none">
            <path d="M5 5L13 13M13 5L5 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </span>
      ) : (
        <AnimatedArrow direction="download" size={resolvedIconSize} variant={iconVariant} />
      )}
    </a>
  )
}

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { cx } from './RollingText'

export type ToastStatus = 'success' | 'error' | 'info'

export type ToastPayload = {
  status: ToastStatus
  message: string
  duration?: number
}

type ToastState = ToastPayload & {
  id: number
  visible: boolean
}

type ToastContextValue = {
  showToast: (payload: ToastPayload) => void
}

const noop = () => {}
const ToastContext = createContext<ToastContextValue>({ showToast: noop })

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null)
  const hideTimer = useRef<number>(0)
  const removeTimer = useRef<number>(0)
  const seq = useRef(0)

  const clearTimers = useCallback(() => {
    window.clearTimeout(hideTimer.current)
    window.clearTimeout(removeTimer.current)
  }, [])

  useEffect(() => clearTimers, [clearTimers])

  const showToast = useCallback(
    ({ status, message, duration = 2000 }: ToastPayload) => {
      clearTimers()
      const id = ++seq.current
      setToast({ id, status, message, duration, visible: false })
      window.requestAnimationFrame(() => {
        setToast(prev => (prev && prev.id === id ? { ...prev, visible: true } : prev))
      })
      hideTimer.current = window.setTimeout(() => {
        setToast(prev => (prev && prev.id === id ? { ...prev, visible: false } : prev))
        removeTimer.current = window.setTimeout(() => {
          setToast(prev => (prev && prev.id === id ? null : prev))
        }, 260)
      }, duration)
    },
    [clearTimers]
  )

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        className={cx('ui-toast-region', toast?.visible && 'is-visible')}
        role={toast?.status === 'error' ? 'alert' : 'status'}
        aria-live="polite"
        aria-atomic="true"
      >
        {toast && (
          <div className="ui-toast" data-status={toast.status}>
            {toast.status !== 'info' && (
              <span className={'ui-toast__badge ui-toast__badge--' + toast.status} aria-hidden="true">
                {toast.status === 'success' ? (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2.5 6.2L5 8.7L9.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M3.25 3.25L8.75 8.75M8.75 3.25L3.25 8.75" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                )}
              </span>
            )}
            <span>{toast.message}</span>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}

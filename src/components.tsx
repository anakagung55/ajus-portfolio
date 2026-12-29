import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowRight, Copy } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ToastContext, useToast } from './use-toast'
import { useSite } from './use-site'

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null)
  const toastId = useRef(0)
  const timeout = useRef<number | null>(null)

  const showToast = useCallback((message: string) => {
    if (timeout.current !== null) window.clearTimeout(timeout.current)
    toastId.current += 1
    setToast({ id: toastId.current, message })
    timeout.current = window.setTimeout(() => {
      setToast(null)
      timeout.current = null
    }, 2500)
  }, [])

  useEffect(() => () => {
    if (timeout.current !== null) window.clearTimeout(timeout.current)
  }, [])

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && <div aria-live="polite" className="toast-notice" key={toast.id} role="status">{toast.message}</div>}
    </ToastContext.Provider>
  )
}

export function ActionLink({
  to,
  children,
  secondary = false,
}: {
  to: string
  children: ReactNode
  secondary?: boolean
}) {
  return (
    <Link className={`action-link${secondary ? ' secondary' : ''}`} to={to}>
      {children}
      {!secondary && <ArrowRight aria-hidden="true" size={16} />}
    </Link>
  )
}

export function CopyInviteLink() {
  const { t } = useSite()
  const { showToast } = useToast()

  async function copyInviteLink() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/recommend`)
      showToast(t('inviteLinkCopied'))
    } catch {
      showToast(t('copyFailed'))
    }
  }

  return (
    <button className="small-action copy-invite-link" onClick={() => void copyInviteLink()} type="button">
      <Copy aria-hidden="true" size={13} />
      {t('copyInviteLink')}
    </button>
  )
}

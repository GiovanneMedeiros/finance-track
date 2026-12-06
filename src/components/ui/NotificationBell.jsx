import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, Bell, CheckCircle2, Info, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

import { useInvoices } from '@/hooks/useInvoices'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { useMonthlyBudgets } from '@/hooks/useMonthlyBudgets'
import { useTransactions } from '@/hooks/useTransactions'
import { useUserPlan } from '@/hooks/useUserPlan'
import { buildNotifications } from '@/utils/notifications'

const READ_KEY = 'finance-track:notifications-read'
const MAX_REMEMBERED = 200

const TONES = {
  danger: { icon: AlertTriangle, box: 'bg-rose-500/10 text-rose-600 dark:text-rose-300' },
  warning: { icon: AlertTriangle, box: 'bg-amber-500/10 text-amber-600 dark:text-amber-300' },
  info: { icon: Info, box: 'bg-sky-500/10 text-sky-600 dark:text-sky-300' },
  announce: { icon: Sparkles, box: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300' },
}

function currentMonth() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
}

export function NotificationBell() {
  const { transactions } = useTransactions()
  const { invoices } = useInvoices()
  const { isPremium } = useUserPlan()
  const { budgets } = useMonthlyBudgets(currentMonth())
  const [readIds, setReadIds] = useLocalStorage(READ_KEY, [])
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)

  const notifications = useMemo(
    () => buildNotifications({ transactions, invoices, budgets, isPremium }),
    [transactions, invoices, budgets, isPremium],
  )

  const readSet = useMemo(() => new Set(Array.isArray(readIds) ? readIds : []), [readIds])
  const unread = notifications.filter((item) => !readSet.has(item.id)).length

  useEffect(() => {
    if (!open) return undefined
    const onPointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const toggle = () => {
    const next = !open
    setOpen(next)
    if (next && unread > 0) {
      const merged = [...new Set([...(Array.isArray(readIds) ? readIds : []), ...notifications.map((item) => item.id)])]
      setReadIds(merged.slice(-MAX_REMEMBERED))
    }
  }

  return (
    <div ref={rootRef} className="sm:relative">
      <button
        type="button"
        onClick={toggle}
        aria-label={unread > 0 ? `Notificações, ${unread} nova${unread === 1 ? '' : 's'}` : 'Notificações'}
        aria-expanded={open}
        aria-haspopup="true"
        className="relative inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-900/10 bg-slate-900/[0.04] text-slate-900 transition duration-200 hover:-translate-y-0.5 hover:bg-slate-900/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70 dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.1]"
      >
        <Bell size={18} />
        {unread > 0 ? (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[11px] font-bold leading-none text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          role="region"
          aria-label="Notificações"
          className="absolute inset-x-3 top-full z-50 mt-2 overflow-hidden sm:inset-x-auto sm:right-0 sm:w-[22rem] rounded-3xl border border-slate-900/10 bg-white shadow-2xl shadow-slate-900/15 dark:border-white/10 dark:bg-slate-900"
        >
          <div className="border-b border-slate-900/10 px-4 py-3 dark:border-white/10">
            <p className="text-sm font-semibold text-slate-950 dark:text-white">Notificações</p>
          </div>
          <ul className="max-h-[60vh] divide-y sm:max-h-[22rem] divide-slate-900/5 overflow-y-auto dark:divide-white/5">
            {notifications.length === 0 ? (
              <li className="flex items-center gap-3 px-4 py-6 text-sm text-[var(--text-secondary)]">
                <CheckCircle2 size={18} className="text-emerald-500" />
                Tudo em dia por aqui.
              </li>
            ) : (
              notifications.map((item) => {
                const tone = TONES[item.id.startsWith('announce:') ? 'announce' : item.tone] || TONES.info
                const Icon = tone.icon
                const body = (
                  <div className="flex items-start gap-3 px-4 py-3">
                    <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${tone.box}`}>
                      <Icon size={16} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-slate-950 dark:text-white">{item.title}</span>
                      <span className="mt-0.5 block text-[13px] leading-5 text-[var(--text-secondary)]">{item.description}</span>
                    </span>
                  </div>
                )
                return (
                  <li key={item.id}>
                    {item.to ? (
                      <Link to={item.to} onClick={() => setOpen(false)} className="block transition hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.05]">
                        {body}
                      </Link>
                    ) : body}
                  </li>
                )
              })
            )}
          </ul>
        </div>
      ) : null}
    </div>
  )
}

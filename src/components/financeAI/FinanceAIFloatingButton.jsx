import { Bot } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'

import { useUserPlan } from '@/hooks/useUserPlan'

export function FinanceAIFloatingButton() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { isPremium } = useUserPlan()

  const openAssistant = () => {
    if (pathname === '/finance-ai') {
      document.getElementById('finance-ai-composer')?.focus()
      return
    }

    navigate('/finance-ai')
  }

  if (!isPremium) return null

  return (
    <button
      type="button"
      onClick={openAssistant}
      aria-label="Abrir Finance AI"
      title="Abrir Finance AI"
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full border border-emerald-200/30 bg-[linear-gradient(145deg,#34d399,#0d9488)] text-slate-950 shadow-[0_12px_36px_rgba(16,185,129,0.38)] transition hover:scale-105 hover:shadow-[0_16px_44px_rgba(16,185,129,0.48)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300/50 sm:bottom-7 sm:right-7"
    >
      <Bot size={23} strokeWidth={2.2} />
      <span className="absolute -right-0.5 -top-0.5 h-3.5 w-3.5 rounded-full border-2 border-slate-950 bg-emerald-200" />
    </button>
  )
}

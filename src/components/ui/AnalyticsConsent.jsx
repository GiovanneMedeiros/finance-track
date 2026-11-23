import { useState } from 'react'
import { Link } from 'react-router-dom'

import { analyticsEnabled, getConsent, setConsent } from '@/services/analytics'

// Aviso curto de medição de anúncios. Só aparece quando o pixel está configurado
// e a pessoa ainda não escolheu.
export function AnalyticsConsent() {
  const [visible, setVisible] = useState(() => analyticsEnabled && getConsent() === null)

  if (!visible) return null

  const choose = (granted) => {
    setConsent(granted)
    setVisible(false)
  }

  return (
    <div
      role="dialog"
      aria-label="Medição de anúncios"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-xl flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-700 shadow-lg sm:flex-row sm:items-center dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
    >
      <p className="flex-1">
        Usamos cookies de medição para entender quais anúncios funcionam. Você pode recusar sem perder nada no app.{' '}
        <Link to="/privacidade" className="underline">Saiba mais</Link>
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => choose(false)}
          className="rounded-xl border border-slate-300 px-3 py-2 font-medium hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800"
        >
          Recusar
        </button>
        <button
          type="button"
          onClick={() => choose(true)}
          className="rounded-xl bg-slate-900 px-3 py-2 font-medium text-white hover:bg-slate-700 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
        >
          Aceitar
        </button>
      </div>
    </div>
  )
}

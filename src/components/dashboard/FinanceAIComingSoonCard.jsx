import { Bot } from 'lucide-react'

import { Card } from '@/components/ui/Card'
import { PremiumBadge } from '@/components/ui/PremiumBadge'

export function FinanceAIComingSoonCard() {
  return (
    <Card className="animated-enter flex flex-col gap-4 border-emerald-400/15 p-5 sm:flex-row sm:items-center sm:p-6" strong>
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-300">
        <Bot size={22} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-lg font-semibold text-slate-950 dark:text-white">FinanceTrack IA</h3>
          <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-200">
            Em breve
          </span>
          <PremiumBadge />
        </div>
        <p className="mt-1 text-sm leading-6 text-[var(--text-secondary)]">
          Um assistente com IA que analisa seus gastos e sugere ajustes. Logo logo disponível para assinantes Premium.
        </p>
      </div>
    </Card>
  )
}

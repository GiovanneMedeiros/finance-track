import { Bot, Sparkles } from 'lucide-react'

import { AppShell } from '@/app/AppShell'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'
import { Card } from '@/components/ui/Card'
import { PremiumBadge } from '@/components/ui/PremiumBadge'
import { useUserPlan } from '@/hooks/useUserPlan'
import { formatLongDate } from '@/utils/formatters'

const PLANNED = [
  'Conversar com um assistente que conhece as suas transações',
  'Descobrir padrões de gasto que passam despercebidos',
  'Receber sugestões de ajuste no orçamento do mês',
]

export function FinanceAIComingSoonPage({ onSignOut }) {
  const { profile, isPremium } = useUserPlan()

  return (
    <AppShell
      sidebar={<Sidebar plan={profile?.plan} isPremium={isPremium} monthlyGoal={null} />}
      header={<Header currentDateLabel={formatLongDate(new Date())} onSignOut={onSignOut} />}
    >
      <Card className="mx-auto max-w-2xl overflow-hidden border-emerald-400/15 p-8 text-center sm:p-10" strong>
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-300">
          <Bot size={30} />
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-700 dark:text-emerald-200">
            <Sparkles size={12} />
            Em breve
          </span>
          <PremiumBadge />
        </div>
        <h1 className="mt-4 text-2xl font-semibold text-slate-950 dark:text-white sm:text-3xl">FinanceTrack IA</h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[var(--text-secondary)]">
          Estamos preparando um assistente financeiro com inteligência artificial para o plano Premium. Logo
          logo ele estará disponível por aqui.
        </p>
        <ul className="mx-auto mt-6 max-w-md space-y-2 text-left text-sm text-slate-700 dark:text-slate-300">
          {PLANNED.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
              {item}
            </li>
          ))}
        </ul>
        <p className="mt-7 text-xs text-[var(--text-secondary)]">
          Quando estiver no ar, você verá o aviso no sino de notificações.
        </p>
      </Card>
    </AppShell>
  )
}

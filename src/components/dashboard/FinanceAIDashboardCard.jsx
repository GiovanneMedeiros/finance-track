import { ArrowRight, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { buildFinanceAiContext } from '@/services/financeAiService'

export function FinanceAIDashboardCard({ transactions = [] }) {
  const navigate = useNavigate()
  const context = buildFinanceAiContext(transactions)
  const topInsight = context.insights[0]

  return (
    <Card className="animated-enter overflow-hidden border-emerald-400/15 p-5 sm:p-6" strong>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-emerald-700 dark:text-emerald-200">
            <Sparkles size={12} />
            Finance AI
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--text-secondary)]">Insight principal</p>
            <h3 className="mt-2 text-xl text-slate-950 dark:text-white">{topInsight?.title || 'Resumo financeiro'}</h3>
          </div>

          <p className="max-w-xl text-sm leading-6 text-[var(--text-secondary)]">
            {topInsight?.description || 'Analise sua rotina financeira com contexto real e recomendações claras.'}
          </p>
        </div>

        <div className="flex flex-col items-stretch gap-3 sm:min-w-[210px]">
          <div className="rounded-2xl border border-slate-900/10 bg-slate-900/[0.04] px-4 py-3 dark:border-white/10 dark:bg-white/[0.04]">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-secondary)]">Prioridade</p>
            <strong className="mt-2 block text-lg text-slate-950 dark:text-white">{topInsight?.priority || 'Informativo'}</strong>
          </div>

          <Button className="w-full justify-center" variant="primary" onClick={() => navigate('/finance-ai')}>
            Abrir Finance AI
            <ArrowRight size={16} />
          </Button>
        </div>
      </div>
    </Card>
  )
}
